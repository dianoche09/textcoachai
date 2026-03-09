export interface Situation {
  id: string;
  label: string;
  sub: string;
  icon: string;
  color: string;
  examples: string[];
}

export const SITUATIONS: Situation[] = [
  {
    id: "ex",
    label: "My Ex",
    sub: "Navigate the minefield",
    icon: "heart",
    color: "#F43F5E",
    examples: [
      "I want to text my ex after 3 months of no contact",
      "My ex texted me 'I miss you' at 2am",
      "I need closure but don't want to seem desperate",
      "My ex is dating someone new and I want to reach out",
    ],
  },
  {
    id: "raise",
    label: "Get a Raise",
    sub: "Know your worth",
    icon: "dollar-sign",
    color: "#F59E0B",
    examples: [
      "I've been at my job 2 years with no raise",
      "My coworker doing the same job makes more than me",
      "I got a competing offer and want to leverage it",
      "My boss said 'not in the budget' - what now?",
    ],
  },
  {
    id: "boundary",
    label: "Boundaries",
    sub: "Protect your peace",
    icon: "shield",
    color: "#8B5CF6",
    examples: [
      "My friend keeps borrowing money and not paying back",
      "My parents are too involved in my personal life",
      "A coworker keeps dumping their work on me",
      "Someone keeps crossing a line I've already set",
    ],
  },
  {
    id: "date",
    label: "Ask Out",
    sub: "Shoot your shot",
    icon: "coffee",
    color: "#10B981",
    examples: [
      "I like someone at work but don't want to make it weird",
      "We've been texting for weeks but nobody makes a move",
      "I want to ask out the barista who's always nice to me",
      "They said 'we should hang out' - how do I pin it down?",
    ],
  },
  {
    id: "confront",
    label: "Confront",
    sub: "Say what's needed",
    icon: "alert-triangle",
    color: "#EF4444",
    examples: [
      "My friend has been talking behind my back",
      "My roommate keeps eating my food",
      "Someone owes me money and keeps avoiding it",
      "A friend cancelled on me for the 5th time",
    ],
  },
  {
    id: "reply",
    label: "Tough Reply",
    sub: "Handle with care",
    icon: "mail",
    color: "#0EA5E9",
    examples: [
      "My boss sent me a passive-aggressive email",
      "A client is being unreasonable and rude",
      "Someone criticized me publicly and I need to respond",
      "I got bad feedback and need to reply professionally",
    ],
  },
];

export const TONES = [
  { label: "Confident", icon: "zap", color: "#10B981" },
  { label: "Empathetic", icon: "heart", color: "#0EA5E9" },
  { label: "Witty", icon: "star", color: "#F59E0B" },
  { label: "Assertive", icon: "trending-up", color: "#F43F5E" },
];

export const PRACTICE_SCENES = [
  { icon: "dollar-sign", label: "Salary Talk", prompt: "my boss during a salary negotiation.", color: "#F59E0B" },
  { icon: "heart", label: "Breakup", prompt: "my partner. I need to end things kindly.", color: "#F43F5E" },
  { icon: "shield", label: "Roommate", prompt: "my roommate about messy habits.", color: "#8B5CF6" },
  { icon: "coffee", label: "First Date", prompt: "someone on a first date.", color: "#10B981" },
  { icon: "book-open", label: "Interview", prompt: "a hiring manager for my dream job.", color: "#0EA5E9" },
];

export const DAILY_CHALLENGES = [
  { id: 1, title: "Compliment a stranger", xp: 50, icon: "star", color: "#F59E0B" },
  { id: 2, title: "Say no without apologizing", xp: 75, icon: "shield", color: "#8B5CF6" },
  { id: 3, title: "Start a convo with someone new", xp: 100, icon: "message-circle", color: "#10B981" },
  { id: 4, title: "Send that avoided text", xp: 80, icon: "send", color: "#0EA5E9" },
];

export const BADGES = [
  { id: "first", icon: "edit-3", name: "First Script", color: "#8B5CF6" },
  { id: "analyzer", icon: "search", name: "Mind Reader", color: "#0EA5E9" },
  { id: "practice5", icon: "message-circle", name: "Method Actor", color: "#F59E0B" },
  { id: "streak3", icon: "trending-up", name: "Streak Master", color: "#F43F5E" },
  { id: "scripts10", icon: "award", name: "Butterfly", color: "#A78BFA" },
  { id: "master", icon: "star", name: "Rising Star", color: "#10B981" },
];

export const ONBOARDING_SLIDES = [
  { icon: "message-circle", title: "Meet TextCoach", sub: "Your AI coach for every text, conversation, and awkward situation.", color: "#8B5CF6" },
  { icon: "target", title: "Pick a Situation", sub: "Choose from real scenarios or describe your own. Get coached instantly.", color: "#10B981" },
  { icon: "book-open", title: "Learn Why", sub: "Every script explains the psychology. You understand, not just copy.", color: "#0EA5E9" },
  { icon: "zap", title: "Level Up", sub: "Daily challenges, XP, streaks. Become a better communicator every day.", color: "#F59E0B" },
];
