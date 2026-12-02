"use client";

import { useState } from "react";
import { COPY } from "@/data/copy";
import { ar } from "@/data/time";
import { COLLECTIBLES } from "@/data/collectibles";
import { HOTSPOTS } from "@/data/hotspots";
import { CINEMA_MEMORIES, MEMORIES } from "@/data/memories";
import { QUESTS, questProgress } from "@/data/quests";
import { SKY_MEMORIES } from "@/data/skyMemories";
import { useStore } from "@/lib/store";
import Overlay from "./Overlay";

type Tab = "quests" | "collectibles" | "discoveries";

const TABS: { id: Tab; icon: string }[] = [
  { id: "quests", icon: "🗒️" },
  { id: "collectibles", icon: "⭐" },
  { id: "discoveries", icon: "🔍" },
];

function discoveryLabel(key: string) {
  const [kind, ...rest] = key.split(":");
  const id = rest.join(":");
  if (kind === "feature" || kind === "egg") {
    return HOTSPOTS.find((h) => h.id === id)?.label ?? id;
  }
  if (kind === "photo") {
    return MEMORIES.find((m) => m.id === id)?.caption ?? "صورة";
  }
  if (kind === "video") {
    return CINEMA_MEMORIES.find((m) => m.id === id)?.caption ?? "فيديو";
  }
  if (kind === "sky") {
    return SKY_MEMORIES.find((m) => m.id === id)?.title ?? "نجمة ذكرى";
  }
  if (key === "book:opened") return "قراءة الكتاب";
  if (key === "koka:hello") return "أول حضن مع كوكا";
  if (key === "night-explored") return "الغرفة بالليل";
  return id || key;
}

export default function JournalPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("quests");
  const discoveries = useStore((s) => s.discoveries);
  const collectibles = useStore((s) => s.collectibles);
  const achievements = useStore((s) => s.achievements);

  const progressState = { discoveries, collectibles, achievements };
  const completed = QUESTS.filter((q) => questProgress(q, progressState).done).length;

  return (
    <Overlay
      open={open}
      onClose={onClose}
      title={COPY.journal.title}
      eyebrow={COPY.journal.sub}
      variant="night"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-paper/[0.05] p-1.5 ring-1 ring-paper/10">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 font-ui text-xs transition active:scale-95 ${
                tab === item.id
                  ? "bg-gold/20 text-gold-light ring-1 ring-gold/30"
                  : "text-paper/60 hover:bg-paper/10 hover:text-paper/90"
              }`}
            >
              <span aria-hidden>{item.icon}</span>
              {COPY.journal.tabs[item.id]}
            </button>
          ))}
        </div>

        {tab === "quests" && (
          <>
            <div className="rounded-2xl bg-paper/[0.05] p-3.5 ring-1 ring-paper/10">
              <div className="flex items-center justify-between font-ui text-[11px] text-paper/60">
                <span>{COPY.journal.tabs.quests}</span>
                <span>
                  {ar(completed)} من {ar(QUESTS.length)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-gold-light to-rose transition-[width] duration-700"
                  style={{ width: `${QUESTS.length ? (completed / QUESTS.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <ul className="space-y-2">
              {QUESTS.map((quest) => {
                const progress = questProgress(quest, progressState);
                const started = progress.current > 0;
                return (
                  <li
                    key={quest.id}
                    className={`rounded-2xl border p-3 ${
                      progress.done
                        ? "border-mint/30 bg-mint/[0.07]"
                        : started
                          ? "border-gold/25 bg-gold/[0.05]"
                          : "border-paper/10 bg-paper/[0.03]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg ${
                          progress.done ? "bg-mint/20 ring-1 ring-mint/30" : "bg-paper/[0.06]"
                        }`}
                        aria-hidden
                      >
                        {progress.done ? "✓" : quest.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className={`font-ui text-sm ${progress.done ? "text-mint" : "text-paper/90"}`}>
                            {quest.title}
                          </p>
                          <span className="rounded-full bg-paper/10 px-2 py-0.5 font-ui text-[9px] text-paper/60">
                            {progress.done
                              ? COPY.journal.status.completed
                              : started
                                ? COPY.journal.status.inProgress
                                : COPY.journal.status.available}
                          </span>
                        </div>
                        <p className="mt-0.5 font-poem text-[13px] leading-6 text-paper/60">
                          {quest.description}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper/10">
                            <div
                              className={`h-full rounded-full ${
                                progress.done ? "bg-mint" : "bg-gold-light/70"
                              }`}
                              style={{ width: `${(progress.current / Math.max(1, progress.total)) * 100}%` }}
                            />
                          </div>
                          <span className="shrink-0 font-ui text-[10px] text-paper/45">
                            {ar(progress.current)} من {ar(progress.total)}
                          </span>
                        </div>
                        {!progress.done && (
                          <p className="mt-1 font-ui text-[10px] text-paper/35">تلميح: {quest.hint}</p>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="text-center font-ui text-[10px] text-paper/35">{COPY.journal.hint}</p>
          </>
        )}

        {tab === "collectibles" && (
          <div className="space-y-3">
            <p className="font-ui text-[11px] text-paper/60">
              {COPY.journal.collectedCount(collectibles.length, COLLECTIBLES.length)}
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {COLLECTIBLES.map((star) => {
                const has = collectibles.includes(star.id);
                return (
                  <li
                    key={star.id}
                    className={`flex items-start gap-3 rounded-2xl border p-3 ${
                      has ? "border-gold/30 bg-gold/[0.08]" : "border-paper/10 bg-paper/[0.03]"
                    }`}
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-base ${
                        has ? "bg-gold/20 text-gold-light" : "bg-paper/[0.06] text-paper/30"
                      }`}
                      aria-hidden
                    >
                      {has ? "⭐" : "✧"}
                    </span>
                    <div className="min-w-0">
                      <p className={`font-ui text-xs ${has ? "text-gold-light" : "text-paper/70"}`}>
                        {has ? star.label : "نجمة لسه ما اتجمعتش"}
                      </p>
                      <p className="mt-0.5 font-poem text-[12px] leading-5 text-paper/45">{star.hint}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {tab === "discoveries" && (
          <div className="space-y-3">
            <p className="font-ui text-[11px] text-paper/60">
              {COPY.journal.discoveryCount(discoveries.length)}
            </p>
            {discoveries.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-paper/15 bg-paper/[0.03] p-6 text-center font-poem text-base text-paper/50">
                {COPY.journal.empty}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {discoveries.map((key) => (
                  <li
                    key={key}
                    className="rounded-full border border-paper/12 bg-paper/[0.06] px-3 py-1.5 font-ui text-[11px] text-paper/80"
                  >
                    {discoveryLabel(key)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </Overlay>
  );
}
