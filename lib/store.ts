import { create } from "zustand";
import { persist } from "zustand/middleware";

export type RoomMode = "day" | "night";
export type SceneMode = "2d" | "3d";

type GhurfatnaState = {
  soundOn: boolean;
  achievements: string[];
  introSeen: boolean;
  mode: RoomMode;
  scene: SceneMode;
  threeHintSeen: boolean;
  setSoundOn: (on: boolean) => void;
  toggleSound: () => void;
  setIntroSeen: () => void;
  toggleMode: () => void;
  setScene: (scene: SceneMode) => void;
  setThreeHintSeen: () => void;
  unlock: (key: string) => boolean; // true لو الإنجاز جديد
  has: (key: string) => boolean;
  resetProgress: () => void;
};

export const useStore = create<GhurfatnaState>()(
  persist(
    (set, get) => ({
      soundOn: true,
      achievements: [],
      introSeen: false,
      mode: "night",
      scene: "2d",
      threeHintSeen: false,
      setSoundOn: (on) => set({ soundOn: on }),
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
      setIntroSeen: () => set({ introSeen: true }),
      toggleMode: () => set((s) => ({ mode: s.mode === "night" ? "day" : "night" })),
      setScene: (scene) => set({ scene }),
      setThreeHintSeen: () => set({ threeHintSeen: true }),
      unlock: (key) => {
        if (get().achievements.includes(key)) return false;
        set((s) => ({ achievements: [...s.achievements, key] }));
        return true;
      },
      has: (key) => get().achievements.includes(key),
      resetProgress: () =>
        set({ achievements: [], introSeen: false, threeHintSeen: false, mode: "night", scene: "2d" }),
    }),
    {
      name: "ghurfatna-store",
      version: 2,
      migrate: (persisted) => {
        const old = (persisted ?? {}) as Partial<GhurfatnaState>;
        return {
          ...old,
          soundOn: old.soundOn ?? true,
          achievements: Array.isArray(old.achievements) ? old.achievements : [],
          introSeen: Boolean(old.introSeen),
          mode: old.mode === "day" ? "day" : "night",
          scene: old.scene === "3d" ? "3d" : "2d",
          threeHintSeen: Boolean(old.threeHintSeen),
        } as GhurfatnaState;
      },
      partialize: (s) => ({
        soundOn: s.soundOn,
        achievements: s.achievements,
        introSeen: s.introSeen,
        mode: s.mode,
        scene: s.scene,
        threeHintSeen: s.threeHintSeen,
      }),
    },
  ),
);
