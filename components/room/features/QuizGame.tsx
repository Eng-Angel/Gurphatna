"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QUIZ_QUESTIONS, getQuizResultMessage } from "@/data/quiz";
import { COPY } from "@/data/copy";
import { ar } from "@/data/time";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

export default function QuizGame() {
  const unlock = useStore((s) => s.unlock);
  const total = QUIZ_QUESTIONS.length;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = QUIZ_QUESTIONS[index]!;
  const c = COPY.features.games.quiz;

  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correct) {
      setScore((s) => s + 1);
      playSfx("ding");
    } else {
      playSfx("click-soft");
    }
  };

  const next = () => {
    if (index === total - 1) {
      setDone(true);
      if (score === total) unlock("quiz_perfect");
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    const perfect = score === total;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-5 text-center"
      >
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gold/15 text-5xl ring-1 ring-gold/30">
          {perfect ? "🏆" : score / total >= 0.7 ? "💛" : "🤍"}
        </div>
        <div>
          <p className="font-ui text-xs tracking-[0.3em] text-paper/50">{c.result}</p>
          <p className="mt-1 font-title text-4xl text-gold-light">{c.score(score, total)}</p>
          <p className="mx-auto mt-2 max-w-sm font-poem text-lg leading-8 text-paper/80">
            {perfect ? c.perfect : getQuizResultMessage(score, total)}
          </p>
        </div>
        <button
          type="button"
          onClick={restart}
          className="rounded-full bg-gradient-to-b from-[#e4b75f] to-[#b47d27] px-6 py-2.5 font-ui text-sm text-night shadow transition active:scale-95"
        >
          {c.again}
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between font-ui text-[11px] text-paper/55">
        <span>{c.question(index + 1, total)}</span>
        <span>{ar(score)} ✓</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-paper/10">
        <div
          className="h-full rounded-full bg-gradient-to-l from-gold-light to-rose transition-[width] duration-500"
          style={{ width: `${((index + (selected !== null ? 1 : 0)) / total) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <h3 className="rounded-2xl bg-paper/[0.06] p-4 text-center font-title text-2xl leading-relaxed text-paper ring-1 ring-paper/10">
            {q.q}
          </h3>

          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((opt, i) => {
              const isCorrect = selected !== null && i === q.correct;
              const isWrong = selected === i && i !== q.correct;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={selected !== null}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-right font-ui text-sm transition ${
                    isCorrect
                      ? "border-mint/60 bg-mint/15 text-mint"
                      : isWrong
                        ? "border-rose/60 bg-rose/15 text-rose-soft"
                        : selected !== null
                          ? "border-paper/10 bg-paper/[0.03] text-paper/45"
                          : "border-paper/12 bg-paper/[0.05] text-paper/85 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-paper/10 active:translate-y-0"
                  }`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-paper/10 font-ui text-[11px]">
                    {isCorrect ? "✓" : isWrong ? "✕" : ar(i + 1)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <p className={`font-ui text-sm ${selected === q.correct ? "text-mint" : "text-rose-soft"}`}>
                {selected === q.correct ? c.correct : c.wrong}
              </p>
              {q.funFact && <p className="text-center font-poem text-sm text-paper/55">{q.funFact}</p>}
              <button
                type="button"
                onClick={next}
                className="rounded-full bg-gradient-to-b from-[#e4b75f] to-[#b47d27] px-6 py-2.5 font-ui text-sm text-night shadow transition active:scale-95"
              >
                {index === total - 1 ? c.result : c.next}
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
