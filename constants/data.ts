import Colors from "./colors";

export interface Situation {
  id: string;
  label: string;
  icon: string;
  color: string;
  bg: string;
}

export const SITUATIONS: Situation[] = [
  { id: "ex", label: "Texting\nMy Ex", icon: "heart", color: Colors.rose, bg: Colors.roseS },
  { id: "raise", label: "Asking for\na Raise", icon: "dollar-sign", color: Colors.amber, bg: Colors.amberS },
  { id: "boundary", label: "Setting a\nBoundary", icon: "shield", color: Colors.indigo, bg: Colors.indigoS },
  { id: "date", label: "Asking\nSomeone Out", icon: "coffee", color: Colors.emerald, bg: Colors.emeraldS },
  { id: "confront", label: "Confronting\nSomeone", icon: "alert-triangle", color: Colors.rose, bg: Colors.roseS },
  { id: "reply", label: "Tough\nReply", icon: "mail", color: Colors.sky, bg: Colors.skyS },
];

export const TONES = [
  { label: "Confident", icon: "zap", bg: Colors.emeraldS, color: Colors.emerald },
  { label: "Empathetic", icon: "heart", bg: Colors.skyS, color: Colors.sky },
  { label: "Witty", icon: "star", bg: Colors.amberS, color: Colors.amber },
  { label: "Assertive", icon: "trending-up", bg: Colors.roseS, color: Colors.rose },
];

export const PRACTICE_SCENES = [
  { icon: "dollar-sign", label: "Salary Talk", prompt: "my boss during a salary negotiation.", bg: Colors.amberS, color: Colors.amber },
  { icon: "heart", label: "Breakup", prompt: "my partner. I need to end things kindly.", bg: Colors.roseS, color: Colors.rose },
  { icon: "shield", label: "Roommate", prompt: "my roommate about messy habits.", bg: Colors.indigoS, color: Colors.indigo },
  { icon: "coffee", label: "First Date", prompt: "someone on a first date.", bg: Colors.emeraldS, color: Colors.emerald },
  { icon: "book-open", label: "Interview", prompt: "a hiring manager for my dream job.", bg: Colors.skyS, color: Colors.sky },
];

export const DAILY_CHALLENGES = [
  { id: 1, title: "Compliment a stranger", xp: 50, icon: "star", bg: Colors.amberS, color: Colors.amber },
  { id: 2, title: "Say no without apologizing", xp: 75, icon: "shield", bg: Colors.indigoS, color: Colors.indigo },
  { id: 3, title: "Start a convo with someone new", xp: 100, icon: "message-circle", bg: Colors.emeraldS, color: Colors.emerald },
  { id: 4, title: "Send that avoided text", xp: 80, icon: "send", bg: Colors.skyS, color: Colors.sky },
];

export const BADGES = [
  { id: "first", icon: "edit-3", name: "First Script", bg: Colors.indigoS, color: Colors.indigo },
  { id: "analyzer", icon: "search", name: "Text Analyst", bg: Colors.skyS, color: Colors.sky },
  { id: "practice5", icon: "message-circle", name: "5 Practices", bg: Colors.emeraldS, color: Colors.emerald },
  { id: "streak3", icon: "trending-up", name: "3-Day Streak", bg: Colors.amberS, color: Colors.amber },
  { id: "scripts10", icon: "award", name: "10 Scripts", bg: Colors.roseS, color: Colors.rose },
  { id: "master", icon: "star", name: "TextCoach Pro", bg: Colors.violetS, color: Colors.violet },
];
