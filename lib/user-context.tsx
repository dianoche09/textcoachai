import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserData, loadUserData, saveUserData, addXp, checkAndAwardBadges, updateStreak } from "./store";

const DAILY_KEY = "@textcoach_daily";
const PRO_KEY = "@textcoach_pro";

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
  isPro: boolean;
  showPaywall: boolean;
  openPaywall: () => void;
  closePaywall: () => void;
  activatePro: () => void;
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
  const [isPro, setIsPro] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    Promise.all([loadUserData(), loadDailyUsage(), AsyncStorage.getItem(PRO_KEY)]).then(([data, daily, proVal]) => {
      const updated = updateStreak(data);
      setUserData(updated);
      saveUserData(updated);
      setDailyUsage(daily);
      if (proVal === "true") setIsPro(true);
      setIsLoading(false);
    });
  }, []);

  const openPaywall = useCallback(() => setShowPaywall(true), []);
  const closePaywall = useCallback(() => setShowPaywall(false), []);

  const activatePro = useCallback(() => {
    setIsPro(true);
    setShowPaywall(false);
    AsyncStorage.setItem(PRO_KEY, "true");
  }, []);

  const consumeDailyUse = useCallback((type: keyof typeof DAILY_LIMITS): boolean => {
    if (isPro) return true;
    const today = new Date().toDateString();
    const current = dailyUsage.date === today ? dailyUsage : { ...DEFAULT_DAILY, date: today };
    if (current[type] >= DAILY_LIMITS[type]) return false;
    const next = { ...current, [type]: current[type] + 1 };
    setDailyUsage(next);
    saveDailyUsage(next);
    return true;
  }, [dailyUsage, isPro]);

  const getRemainingUses = useCallback(
    (type: keyof typeof DAILY_LIMITS): number => {
      if (isPro) return DAILY_LIMITS[type];
      const today = new Date().toDateString();
      const count = dailyUsage.date === today ? dailyUsage[type] : 0;
      return Math.max(0, DAILY_LIMITS[type] - count);
    },
    [dailyUsage, isPro]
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
      isPro,
      showPaywall,
      openPaywall,
      closePaywall,
      activatePro,
      earnXp,
      incrementScripts,
      incrementAnalyzes,
      incrementPractices,
      completeChallenge,
      consumeDailyUse,
      getRemainingUses,
    }),
    [userData, isLoading, dailyUsage, isPro, showPaywall, openPaywall, closePaywall, activatePro, earnXp, incrementScripts, incrementAnalyzes, incrementPractices, completeChallenge, consumeDailyUse, getRemainingUses]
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
