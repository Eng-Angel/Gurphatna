"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COPY } from "@/data/copy";
import QuizGame from "./QuizGame";
import MemoryGame from "./MemoryGame";
import ScratchCard from "./ScratchCard";

type Tab = "quiz" | "memory" | "scratch";

const TABS: { id: Tab; icon: string }[] = [
  { id: "quiz", icon: "💯" },
  { id: "memory", icon: "🧠" },
  { id: "scratch", icon: "🎟️" },
];

export default function GamesHub() {
  const [tab, setTab] = useState<Tab>("quiz");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-paper/[0.05] p-1.5 ring-1 ring-paper/10">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 font-ui text-xs transition active:scale-95 ${
              tab === t.id
                ? "bg-gold/20 text-gold-light ring-1 ring-gold/30"
                : "text-paper/60 hover:bg-paper/10 hover:text-paper/90"
            }`}
          >
            <span aria-hidden>{t.icon}</span>
            {COPY.features.games.tabs[t.id]}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {tab === "quiz" && <QuizGame />}
          {tab === "memory" && <MemoryGame />}
          {tab === "scratch" && <ScratchCard />}
        </motion.div>
      </AnimatePresence>

      <p className="text-center font-ui text-[10px] text-paper/35">كل لعبة بتفتح إنجاز… جرّبي تكسّبي الكل 🤍</p>
    </div>
  );
}
