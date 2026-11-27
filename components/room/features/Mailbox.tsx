"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COPY } from "@/data/copy";
import { ar } from "@/data/time";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";
import Counters from "./Counters";

type LetterDto = { id: string; title: string; unlockAt: string; body: string | null; sticker?: string | null };

export default function Mailbox() {
  const unlock = useStore((s) => s.unlock);
  const [letters, setLetters] = useState<LetterDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [opened, setOpened] = useState<LetterDto | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/letters")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad response"))))
      .then((data: LetterDto[]) => {
        if (!alive) return;
        setLetters([...data].sort((a, b) => +new Date(a.unlockAt) - +new Date(b.unlockAt)));
      })
      .catch(() => alive && setFailed(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const now = Date.now();
  const unlockedCount = useMemo(
    () => letters.filter((l) => l.body && new Date(l.unlockAt).getTime() <= now).length,
    [letters, now],
  );

  const openLetter = (letter: LetterDto) => {
    if (!letter.body) return;
    setOpened(letter);
    unlock("first_letter");
    playSfx("mail-open");
  };

  return (
    <div className="space-y-5">
      <Counters />

      <AnimatePresence mode="wait">
        {opened ? (
          <motion.article
            key={opened.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="relative overflow-hidden rounded-2xl bg-[#fffaf0] p-5 ring-1 ring-earth/10 sm:p-6"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-gold/60 to-transparent" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-ui text-[10px] tracking-[0.25em] text-earth/45">رسالة من كوكا</p>
                <h3 className="mt-1 font-title text-2xl text-earth sm:text-3xl">
                  {opened.sticker && <span className="mr-1">{opened.sticker}</span>}
                  {opened.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpened(null)}
                className="shrink-0 rounded-full bg-earth/10 px-3 py-1.5 font-ui text-[11px] text-earth transition hover:bg-earth/20"
              >
                {COPY.features.mailbox.back}
              </button>
            </div>
            <div className="mt-4 whitespace-pre-line border-t border-dashed border-earth/15 pt-4 font-poem text-lg leading-9 text-ink/90">
              {opened.body}
            </div>
            <p className="mt-4 text-left font-ui text-[10px] text-earth/40">
              {new Date(opened.unlockAt).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </motion.article>
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-2xl text-earth">الرسايل</h3>
              <span className="rounded-full bg-earth/10 px-2.5 py-1 font-ui text-[10px] text-earth/70">
                {ar(unlockedCount)} / {ar(letters.length)} مفتوحة
              </span>
            </div>

            {loading && (
              <div className="space-y-2" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-20 animate-pulse rounded-2xl bg-earth/[0.06]" />
                ))}
              </div>
            )}

            {!loading && failed && (
              <p className="rounded-2xl bg-rose/10 p-4 text-center font-ui text-sm text-earth">
                حصلت مشكلة وأنا بجيب الرسايل… جرّبي تحديث الصفحة.
              </p>
            )}

            {!loading && !failed && letters.length === 0 && (
              <p className="rounded-2xl border border-dashed border-earth/20 p-6 text-center font-ui text-sm text-earth/60">
                {COPY.features.mailbox.empty}
              </p>
            )}

            {letters.map((letter) => {
              const locked = !letter.body;
              const date = new Date(letter.unlockAt);
              const days = Math.ceil((date.getTime() - Date.now()) / 86400000);
              return (
                <button
                  key={letter.id}
                  type="button"
                  disabled={locked}
                  onClick={() => openLetter(letter)}
                  className={`group flex w-full items-center gap-3 rounded-2xl border p-3.5 text-right transition sm:p-4 ${
                    locked
                      ? "cursor-not-allowed border-earth/10 bg-white/35 opacity-75"
                      : "border-earth/15 bg-white/60 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md active:translate-y-0"
                  }`}
                >
                  <span
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl ${
                      locked ? "bg-earth/10" : "bg-gold/15 ring-1 ring-gold/25"
                    }`}
                    aria-hidden
                  >
                    {locked ? "🔒" : letter.sticker || "✉️"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-title text-lg text-earth">{letter.title}</span>
                      {!locked && (
                        <span className="rounded-full bg-mint/20 px-2 py-0.5 font-ui text-[9px] text-earth/70">
                          مفتوحة
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block font-ui text-[11px] text-earth/55">
                      {locked ? COPY.features.mailbox.locked(date.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" })) : COPY.features.mailbox.open}
                      {locked && days > 0 ? ` · بعد ${ar(days)} يوم` : ""}
                    </span>
                  </span>
                  {!locked && <span className="text-earth/40 transition group-hover:-translate-x-1" aria-hidden>←</span>}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
