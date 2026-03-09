import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserData, loadUserData, saveUserData, addXp, checkAndAwardBadges, updateStreak } from "./store";

const DAILY_KEY = "@textcoach_daily";

export const DAILY_LIMITS = {
  coach: 3,
  analyze: 2,
  practice: 3,
};

interface DailyUsage {
  date: string;
  coach: number;
  analyze: number;
  practice: number;
}

const DEFAULT_DAILY: DailyUsage = {
  date: "",
  coach: 0,
  analyze: 0,
  practice: 0,
};

interface UserContextValue {
  userData: UserData;
  isLoading: boolean;
  dailyUsage: DailyUsage;
  earnXp: (amount: number) => void;
  incrementScripts: () => void;
  incrementAnalyzes: () => void;
  incrementPractices: () => void;
  completeChallenge: (id: number) => void;
  consumeDailyUse: (type: keyof typeof DAILY_LIMITS) => boolean;
  getRemainingUses: (type: keyof typeof DAILY_LIMITS) => number;
}

const UserContext = createContext<UserContextValue | null>(null);

function updateAndPersist(
  setUserData: React.Dispatch<React.SetStateAction<UserData>>,
  updater: (prev: UserData) => UserData,
) {
  setUserData((prev) => {
    const updated = checkAndAwardBadges(updater(prev));
    saveUserData(updated);
    return updated;
  });
}

async function loadDailyUsage(): Promise<DailyUsage> {
  try {
    const raw = await AsyncStorage.getItem(DAILY_KEY);
    if (raw) {
      const parsed: DailyUsage = JSON.parse(raw);
      const today = new Date().toDateString();
      if (parsed.date === today) return parsed;
    }
  } catch {}
  return { ...DEFAULT_DAILY, date: new Date().toDateString() };
}

async function saveDailyUsage(data: DailyUsage): Promise<void> {
  try {
    await AsyncStorage.setItem(DAILY_KEY, JSON.stringify(data));
  } catch {}
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState<UserData>({
    xp: 0,
    level: 1,
    scriptsGenerated: 0,
    textsAnalyzed: 0,
    practicesSessions: 0,
    badges: [],
    completedChallenges: [],
    streak: 0,
    lastActiveDate: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [dailyUsage, setDailyUsage] = useState<DailyUsage>({ ...DEFAULT_DAILY, date: new Date().toDateString() });

  useEffect(() => {
    Promise.all([loadUserData(), loadDailyUsage()]).then(([data, daily]) => {
      const updated = updateStreak(data);
      setUserData(updated);
      saveUserData(updated);
      setDailyUsage(daily);
      setIsLoading(false);
    });
  }, []);

  const consumeDailyUse = useCallback((type: keyof typeof DAILY_LIMITS): boolean => {
    let allowed = false;
    setDailyUsage((prev) => {
      const today = new Date().toDateString();
      const current = prev.date === today ? prev : { ...DEFAULT_DAILY, date: today };
      if (current[type] < DAILY_LIMITS[type]) {
        allowed = true;
        const next = { ...current, [type]: current[type] + 1 };
        saveDailyUsage(next);
        return next;
      }
      return current;
    });
    return allowed;
  }, []);

  const getRemainingUses = useCallback(
    (type: keyof typeof DAILY_LIMITS): number => {
      const today = new Date().toDateString();
      const count = dailyUsage.date === today ? dailyUsage[type] : 0;
      return Math.max(0, DAILY_LIMITS[type] - count);
    },
    [dailyUsage]
  );

  const earnXp = useCallback((amount: number) => {
    updateAndPersist(setUserData, (prev) => addXp(prev, amount));
  }, []);

  const incrementScripts = useCallback(() => {
    updateAndPersist(setUserData, (prev) =>
      addXp({ ...prev, scriptsGenerated: prev.scriptsGenerated + 1 }, 25)
    );
  }, []);

  const incrementAnalyzes = useCallback(() => {
    updateAndPersist(setUserData, (prev) =>
      addXp({ ...prev, textsAnalyzed: prev.textsAnalyzed + 1 }, 30)
    );
  }, []);

  const incrementPractices = useCallback(() => {
    updateAndPersist(setUserData, (prev) =>
      addXp({ ...prev, practicesSessions: prev.practicesSessions + 1 }, 40)
    );
  }, []);

  const completeChallenge = useCallback((id: number) => {
    updateAndPersist(setUserData, (prev) => {
      if (prev.completedChallenges.includes(id)) return prev;
      return { ...prev, completedChallenges: [...prev.completedChallenges, id] };
    });
  }, []);

  const value = useMemo(
    () => ({
      userData,
      isLoading,
      dailyUsage,
      earnXp,
      incrementScripts,
      incrementAnalyzes,
      incrementPractices,
      completeChallenge,
      consumeDailyUse,
      getRemainingUses,
    }),
    [userData, isLoading, dailyUsage, earnXp, incrementScripts, incrementAnalyzes, incrementPractices, completeChallenge, consumeDailyUse, getRemainingUses]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
