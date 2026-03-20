export type UserMood = "happy" | "sad" | "frustrated" | "excited" | "anxious" | "neutral";

const MOOD_SIGNALS: Record<UserMood, string[]> = {
  happy: ["😊", "🎉", "great", "awesome", "yay", "love", "happy", "wonderful", "sooper", "nice"],
  sad: ["😢", "😞", "☹️", "sad", "miss", "alone", "bad day", "depressed", "low"],
  frustrated: ["😤", "🙄", "ugh", "why", "not working", "hate", "tired", "irritated", "kadupagida"],
  excited: ["🔥", "🚀", "💯", "amazing", "can't wait", "finally", "yes yes", "sooper", "🎊"],
  anxious: ["🤔", "😰", "not sure", "worried", "what if", "scared", "nervous", "tension"],
  neutral: [],
};

export function detectMood(message: string): UserMood {
  const scores: Record<UserMood, number> = {
    happy: 0, sad: 0, frustrated: 0, excited: 0, anxious: 0, neutral: 0
  };
  const lower = message.toLowerCase();
  for (const [mood, signals] of Object.entries(MOOD_SIGNALS) as [UserMood, string[]][]) {
    for (const signal of signals) {
      if (lower.includes(signal)) scores[mood]++;
    }
  }
  const top = Object.entries(scores).sort(([, a], [, b]) => b - a)[0];
  return (top[1] > 0 ? top[0] : "neutral") as UserMood;
}

export function getMoodAdjustment(mood: UserMood): string {
  const map: Record<UserMood, string> = {
    happy: "User seems happy. Match their energy, be warm.",
    sad: "User seems sad. Be extra warm, supportive, understanding.",
    frustrated: "User seems frustrated. Stay calm, be understanding, don't escalate.",
    excited: "User is excited. Match their energy and enthusiasm.",
    anxious: "User seems anxious. Be reassuring and clear.",
    neutral: "",
  };
  return map[mood];
}
