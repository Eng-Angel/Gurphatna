/**
 * مهام الغرفة — كلها اختيارية، وبتتقدم من نفس بيانات الاكتشافات
 * والمقتنيات والإنجازات المحفوظة. مفيش عدّاد مكرر ولا حالة تانية.
 */
export type QuestId =
  | "little-discovery"
  | "old-memories"
  | "little-library"
  | "missing-stars"
  | "little-surprise"
  | "where-is-koka"
  | "night-explorer";

export type QuestGoal =
  | { type: "discover"; ids: string[]; count?: number }
  | { type: "discoverPrefix"; prefix: string; count: number }
  | { type: "collect"; count?: number }
  | { type: "achievement"; id: string };

export type Quest = {
  id: QuestId;
  title: string;
  description: string;
  icon: string;
  hint: string;
  goal: QuestGoal;
};

export type QuestProgressState = {
  discoveries: readonly string[];
  collectibles: readonly string[];
  achievements: readonly string[];
};

export type QuestProgress = { current: number; total: number; done: boolean };

export function questProgress(quest: Quest, state: QuestProgressState): QuestProgress {
  const goal = quest.goal;

  if (goal.type === "discover") {
    const total = goal.count ?? goal.ids.length;
    const current = goal.ids.filter((id) => state.discoveries.includes(id)).length;
    return { current: Math.min(current, total), total, done: current >= total };
  }

  if (goal.type === "discoverPrefix") {
    const current = state.discoveries.filter((d) => d.startsWith(goal.prefix)).length;
    return {
      current: Math.min(current, goal.count),
      total: goal.count,
      done: current >= goal.count,
    };
  }

  if (goal.type === "collect") {
    const total = goal.count ?? 5;
    const current = state.collectibles.length;
    return { current: Math.min(current, total), total, done: current >= total };
  }

  const done = state.achievements.includes(goal.id);
  return { current: done ? 1 : 0, total: 1, done };
}

export const QUESTS: Quest[] = [
  {
    id: "little-discovery",
    title: "اكتشاف صغير",
    description: "دوّري على حاجتين مخفيّتين في الغرفة.",
    icon: "🔍",
    hint: "الكوباية، النبتة، والإطار الصغير… فيهم أسرار.",
    goal: { type: "discover", ids: ["egg:mug", "egg:plant", "egg:frame"], count: 2 },
  },
  {
    id: "old-memories",
    title: "ذكريات قديمة",
    description: "شوفي ٣ صور من حيطة الذكريات.",
    icon: "🖼️",
    hint: "الصور على الحيطة اللي جنب المكتب.",
    goal: { type: "discoverPrefix", prefix: "photo:", count: 3 },
  },
  {
    id: "little-library",
    title: "المكتبة الصغيرة",
    description: "افتحي الكتاب واقلّبي صفحة.",
    icon: "📖",
    hint: "الكتاب مستني على المكتب.",
    goal: { type: "discover", ids: ["book:opened"] },
  },
  {
    id: "missing-stars",
    title: "النجوم الضايعة",
    description: "اجمعي نجوم الغرفة الخمسة.",
    icon: "⭐",
    hint: "الرف، السرير، الشباك، الأرض، والنبتة.",
    goal: { type: "collect", count: 5 },
  },
  {
    id: "little-surprise",
    title: "مفاجأة صغيرة",
    description: "اكشطي كارت الحظ في رف الألعاب.",
    icon: "🎟️",
    hint: "رف الألعاب جنب الحيطة الشمال.",
    goal: { type: "achievement", id: "scratch" },
  },
  {
    id: "where-is-koka",
    title: "فين كوكا؟",
    description: "روحي لكوكا واحضنيه.",
    icon: "🧸",
    hint: "كوكا واقف جنب السرير.",
    goal: { type: "discover", ids: ["koka:hello"] },
  },
  {
    id: "night-explorer",
    title: "مستكشفة الليل",
    description: "لفّي الغرفة ثلاثية الأبعاد بالليل.",
    icon: "🌙",
    hint: "بدّلي لوضع الليل وادخلي الغرفة 3D.",
    goal: { type: "discover", ids: ["night-explored"] },
  },
];

export const QUEST_REWARD_PREFIX = "quest_";

export function questRewardKey(quest: Quest) {
  return `${QUEST_REWARD_PREFIX}${quest.id}`;
}

export const QUEST_BY_ID = new Map<QuestId, Quest>(QUESTS.map((q) => [q.id, q]));
