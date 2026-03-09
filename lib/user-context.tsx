import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode, useRef } from "react";
import { UserData, loadUserData, saveUserData, addXp, checkAndAwardBadges, updateStreak } from "./store";

interface UserContextValue {
  userData: UserData;
  isLoading: boolean;
  earnXp: (amount: number) => void;
  incrementScripts: () => void;
  incrementAnalyzes: () => void;
  incrementPractices: () => void;
  completeChallenge: (id: number) => void;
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

  useEffect(() => {
    loadUserData().then((data) => {
      const updated = updateStreak(data);
      setUserData(updated);
      saveUserData(updated);
      setIsLoading(false);
    });
  }, []);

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

  const value = useMemo(() => ({
    userData,
    isLoading,
    earnXp,
    incrementScripts,
    incrementAnalyzes,
    incrementPractices,
    completeChallenge,
  }), [userData, isLoading, earnXp, incrementScripts, incrementAnalyzes, incrementPractices, completeChallenge]);

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
