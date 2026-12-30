export type BirthdayConfig = {
  recipient: { name: string; shortName: string; age: number; wish: string };
  experienceTitle: string;
  theme: { midnight: string; lavender: string; blush: string; gold: string };
  messages: { opening: string; garden: string[]; letter: string; finale: string };
  videos: { src: string; title: string }[];
  audio: { src: string; label: string };
};

export const birthday: BirthdayConfig = {
  recipient: { name: "Jannatul Raisa Tanha", shortName: "Tanha", age: 14, wish: "Happy 14th Birthday" },
  experienceTitle: "A Little World for Tanha",
  theme: { midnight: "#17152F", lavender: "#9C83C9", blush: "#F2BFD4", gold: "#F5D994" },
  messages: {
    opening: "Somewhere in this little universe, a special day is waiting...",
    garden: ["May today bring a little extra sparkle.", "May laughter find you wherever you go.", "May your dreams keep growing, one bright day at a time."],
    letter: "Dear Tanha,\n\nHappy 14th birthday, little sis! I hope your year brings lots of laughter, fun surprises, and bright new dreams.\n\nKeep being your lovely, wonderful self. I’m always cheering you on and wishing you every happiness.\n\nHave the happiest birthday!",
    finale: "May your little world always be filled with magic.",
  },
  videos: [
    { src: "/videos/birthday-clip-01.mp4", title: "A little hello" },
    { src: "/videos/birthday-clip-02.mp4", title: "A little sparkle" },
    { src: "/videos/birthday-clip-03.mp4", title: "Just for you" },
  ],
  audio: { src: "/audio/dreamy-instrumental.wav", label: "Dreamy instrumental" },
};
