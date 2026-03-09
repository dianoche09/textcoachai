import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext } from "react";

const STORE_KEY = "@textcoach_data";

export interface UserData {
  xp: number;
  level: number;
  scriptsGenerated: number;
  textsAnalyzed: number;
  practicesSessions: number;
  badges: string[];
  completedChallenges: number[];
  streak: number;
  lastActiveDate: string;
}

const DEFAULT_DATA: UserData = {
  xp: 0,
  level: 1,
  scriptsGenerated: 0,
  textsAnalyzed: 0,
  practicesSessions: 0,
  badges: [],
  completedChallenges: [],
  streak: 0,
  lastActiveDate: "",
};

export async function loadUserData(): Promise<UserData> {
  try {
    const raw = await AsyncStorage.getItem(STORE_KEY);
    if (raw) {
      return { ...DEFAULT_DATA, ...JSON.parse(raw) };
    }
    return { ...DEFAULT_DATA };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

export async function saveUserData(data: UserData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save user data:", e);
  }
}

export function getXpForLevel(level: number): number {
  return level * 150;
}

export function addXp(data: UserData, amount: number): UserData {
  let newXp = data.xp + amount;
  let newLevel = data.level;
  let threshold = getXpForLevel(newLevel);

  while (newXp >= threshold) {
    newXp -= threshold;
    newLevel++;
    threshold = getXpForLevel(newLevel);
  }

  return { ...data, xp: newXp, level: newLevel };
}

export function checkAndAwardBadges(data: UserData): UserData {
  const newBadges = [...data.badges];

  if (data.scriptsGenerated >= 1 && !newBadges.includes("first")) {
    newBadges.push("first");
  }
  if (data.textsAnalyzed >= 1 && !newBadges.includes("analyzer")) {
    newBadges.push("analyzer");
  }
  if (data.practicesSessions >= 5 && !newBadges.includes("practice5")) {
    newBadges.push("practice5");
  }
  if (data.streak >= 3 && !newBadges.includes("streak3")) {
    newBadges.push("streak3");
  }
  if (data.scriptsGenerated >= 10 && !newBadges.includes("scripts10")) {
    newBadges.push("scripts10");
  }
  if (newBadges.length >= 5 && !newBadges.includes("master")) {
    newBadges.push("master");
  }

  return { ...data, badges: newBadges };
}

export function updateStreak(data: UserData): UserData {
  const today = new Date().toDateString();
  if (data.lastActiveDate === today) {
    return data;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const newStreak = data.lastActiveDate === yesterday.toDateString()
    ? data.streak + 1
    : 1;

  return { ...data, streak: newStreak, lastActiveDate: today };
}
