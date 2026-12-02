import { useEffect, useRef } from "react";
import { QUESTS, questProgress, questRewardKey } from "@/data/quests";
import { useStore } from "./store";

/**
 * بيتابع تقدّم المهام ويصرف المكافأة مرة واحدة بس.
 * أول تحميل بيسجّل المهام اللي خلصت قبل كده من غير إشعارات،
 * وبعد كده أي مهمة جديدة بتظهر كإشعار لطيف.
 */
export function useQuestTracker(notify?: (questTitle: string) => void) {
  const discoveries = useStore((s) => s.discoveries);
  const collectibles = useStore((s) => s.collectibles);
  const achievements = useStore((s) => s.achievements);
  const unlock = useStore((s) => s.unlock);

  const seen = useRef<Set<string> | null>(null);

  useEffect(() => {
    const state = { discoveries, collectibles, achievements };
    const completed = QUESTS.filter((quest) => questProgress(quest, state).done);

    if (seen.current === null) {
      seen.current = new Set(completed.map((quest) => quest.id));
      completed.forEach((quest) => unlock(questRewardKey(quest)));
      return;
    }

    for (const quest of completed) {
      if (seen.current.has(quest.id)) continue;
      seen.current.add(quest.id);
      unlock(questRewardKey(quest));
      notify?.(quest.title);
    }
  }, [achievements, collectibles, discoveries, notify, unlock]);
}
