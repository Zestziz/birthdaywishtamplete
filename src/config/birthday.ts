export type BirthdayConfig = {
  recipient: { name: string; shortName: string; age: number; wish: string };
  experienceTitle: string;
  theme: { midnight: string; lavender: string; blush: string; gold: string };
  messages: { opening: string; garden: string[]; letter: string; finale: string };
  audio: { src: string; label: string };
};

export const birthday: BirthdayConfig = {
  recipient: { name: "Jannatul Raisa Tanha", shortName: "Tanha", age: 14, wish: "Happy 14th Birthday" },
  experienceTitle: "A Little World for Tanha",
  theme: { midnight: "#17152F", lavender: "#9C83C9", blush: "#F2BFD4", gold: "#F5D994" },
  messages: {
    opening: "Somewhere in this little universe, a special day is waiting...",
    garden: ["May today bring a little extra sparkle.", "May laughter find you wherever you go.", "May your dreams keep growing, one bright day at a time."],
    letter: "Dear Tanha,\n\nToday is a special day, and I hope your life is always filled with happiness, laughter, beautiful memories and countless little reasons to smile.\n\nKeep being your wonderful self. May every dream you carry find its way into reality.\n\nWishing you a lifetime of magic, love and happiness.\n\nHappy Birthday!",
    finale: "May your little world always be filled with magic.",
  },
  audio: { src: "/audio/dreamy-instrumental.mp3", label: "Dreamy instrumental" },
};
