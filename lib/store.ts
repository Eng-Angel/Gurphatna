import { create } from "zustand";
import { persist } from "zustand/middleware";

export type RoomMode = "day" | "night";
export type SceneMode = "2d" | "3d";
export type SavedView = "first" | "third";

export type SavedPose = {
  x: number;
  z: number;
  yaw: number;
  view: SavedView;
};

type GhurfatnaState = {
  soundOn: boolean;
  achievements: string[];
  introSeen: boolean;
  mode: RoomMode;
  scene: SceneMode;
  threeHintSeen: boolean;
  /** اكتشافات الغرفة (عناصر، صور، حاجات مخفية) — IDs ثابتة. */
  discoveries: string[];
  /** نجوم/مقتنيات اتجمعت. */
  collectibles: string[];
  /** آخر موضع آمن للوزة وآخر منظور. */
  playerPose: SavedPose | null;
  setSoundOn: (on: boolean) => void;
  toggleSound: () => void;
  setIntroSeen: () => void;
  toggleMode: () => void;
  setScene: (scene: SceneMode) => void;
  setThreeHintSeen: () => void;
  unlock: (key: string) => boolean; // true لو الإنجاز جديد
  has: (key: string) => boolean;
  discover: (key: string) => boolean; // true لو الاكتشاف جديد
  collect: (id: string) => boolean; // true لو اتجمعت أول مرة
  setPlayerPose: (pose: SavedPose) => void;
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
      discoveries: [],
      collectibles: [],
      playerPose: null,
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
      discover: (key) => {
        if (get().discoveries.includes(key)) return false;
        set((s) => ({ discoveries: [...s.discoveries, key] }));
        return true;
      },
      collect: (id) => {
        if (get().collectibles.includes(id)) return false;
        set((s) => ({ collectibles: [...s.collectibles, id] }));
        return true;
      },
      setPlayerPose: (pose) => set({ playerPose: pose }),
      resetProgress: () =>
        set({
          achievements: [],
          introSeen: false,
          threeHintSeen: false,
          mode: "night",
          scene: "2d",
          discoveries: [],
          collectibles: [],
          playerPose: null,
        }),
    }),
    {
      name: "ghurfatna-store",
      version: 3,
      migrate: (persisted) => {
        const old = (persisted ?? {}) as Partial<GhurfatnaState>;
        const pose = old.playerPose;
        return {
          ...old,
          soundOn: old.soundOn ?? true,
          achievements: Array.isArray(old.achievements) ? old.achievements : [],
          introSeen: Boolean(old.introSeen),
          mode: old.mode === "day" ? "day" : "night",
          scene: old.scene === "3d" ? "3d" : "2d",
          threeHintSeen: Boolean(old.threeHintSeen),
          discoveries: Array.isArray(old.discoveries) ? old.discoveries : [],
          collectibles: Array.isArray(old.collectibles) ? old.collectibles : [],
          // بيانات قديمة/ناقصة ما تكسرش اللعبة — بنتأكد من الشكل بس.
          playerPose:
            pose && Number.isFinite(pose.x) && Number.isFinite(pose.z) && Number.isFinite(pose.yaw)
              ? { x: pose.x, z: pose.z, yaw: pose.yaw, view: pose.view === "first" ? "first" : "third" }
              : null,
        } as GhurfatnaState;
      },
      partialize: (s) => ({
        soundOn: s.soundOn,
        achievements: s.achievements,
        introSeen: s.introSeen,
        mode: s.mode,
        scene: s.scene,
        threeHintSeen: s.threeHintSeen,
        discoveries: s.discoveries,
        collectibles: s.collectibles,
        playerPose: s.playerPose,
      }),
    },
  ),
);
