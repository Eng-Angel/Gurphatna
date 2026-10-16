import { create } from "zustand";
import { persist } from "zustand/middleware";

type GhurfatnaState = {
  soundOn: boolean;
  achievements: string[];
  introSeen: boolean;
  setSoundOn: (on: boolean) => void;
  toggleSound: () => void;
  setIntroSeen: () => void;
  unlock: (key: string) => boolean; // true لو الإنجاز جديد
  has: (key: string) => boolean;
};

export const useStore = create<GhurfatnaState>()(
  persist(
    (set, get) => ({
      soundOn: true,
      achievements: [],
      introSeen: false,
      setSoundOn: (on) => set({ soundOn: on }),
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
      setIntroSeen: () => set({ introSeen: true }),
      unlock: (key) => {
        if (get().achievements.includes(key)) return false;
        set((s) => ({ achievements: [...s.achievements, key] }));
        return true;
      },
      has: (key) => get().achievements.includes(key),
    }),
    {
      name: "ghurfatna-store",
      version: 1,
      partialize: (s) => ({ soundOn: s.soundOn, achievements: s.achievements, introSeen: s.introSeen }),
    },
  ),
);
