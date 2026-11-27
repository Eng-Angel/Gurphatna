"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { COPY } from "@/data/copy";
import { ar } from "@/data/time";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

type Sticker = { key: string; src: string; label: string };
type Card = Sticker & { uid: string };

const STICKERS: Sticker[] = [
  { key: "koka-happy", src: "/stickers/koka-happy.webp", label: "كوكا مبسوط" },
  { key: "koka-love", src: "/stickers/koka-love.webp", label: "كوكا بيحب" },
  { key: "koka-angry", src: "/stickers/koka-angry.webp", label: "كوكا زعلان" },
  { key: "loza-happy", src: "/stickers/loza-happy.webp", label: "لوزة مبسوطة" },
  { key: "loza-love", src: "/stickers/loza-love.webp", label: "لوزة بتحب" },
  { key: "loza-angry", src: "/stickers/loza-angry.webp", label: "لوزة زعلانة" },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function buildDeck(): Card[] {
  const pairs = STICKERS.flatMap((s) => [
    { ...s, uid: `${s.key}-a` },
    { ...s, uid: `${s.key}-b` },
  ]);
  return shuffle(pairs);
}

export default function MemoryGame() {
  const unlock = useStore((s) => s.unlock);
  const [deck, setDeck] = useState<Card[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);

  const won = matched.size === STICKERS.length;

  useEffect(() => {
    if (won) {
      unlock("memory_win");
      playSfx("ding");
    }
  }, [won, unlock]);

  const flip = (i: number) => {
    const card = deck[i];
    if (!card || flipped.length === 2 || flipped.includes(i) || matched.has(card.key)) return;
    playSfx("click-soft");
    const next = [...flipped, i];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      const ca = deck[a!];
      const cb = deck[b!];
      if (ca && cb && ca.key === cb.key) {
        window.setTimeout(() => {
          setMatched((prev) => new Set(prev).add(ca.key));
          setFlipped([]);
          playSfx("ding");
        }, 420);
      } else {
        window.setTimeout(() => setFlipped([]), 850);
      }
    }
  };

  const restart = () => {
    setDeck(buildDeck());
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
  };

  const c = COPY.features.games.memory;
  const progress = useMemo(() => matched.size / STICKERS.length, [matched.size]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between font-ui text-[11px] text-paper/60">
        <span>{c.title}</span>
        <span>{c.moves(moves)}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-paper/10">
        <div
          className="h-full rounded-full bg-gradient-to-l from-gold-light to-mint transition-[width] duration-500"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {won ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4 rounded-2xl bg-mint/10 p-6 text-center ring-1 ring-mint/30"
        >
          <p className="text-5xl" aria-hidden>🧠</p>
          <p className="font-title text-3xl text-mint">{c.win}</p>
          <p className="font-ui text-xs text-paper/60">{c.moves(moves)}</p>
          <button
            type="button"
            onClick={restart}
            className="rounded-full bg-gradient-to-b from-[#e4b75f] to-[#b47d27] px-6 py-2.5 font-ui text-sm text-night shadow transition active:scale-95"
          >
            {c.again}
          </button>
        </motion.div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-2.5">
            {deck.map((card, i) => {
              const isOpen = flipped.includes(i) || matched.has(card.key);
              return (
                <motion.button
                  key={card.uid}
                  type="button"
                  onClick={() => flip(i)}
                  aria-label={isOpen ? card.label : "كارت مقفول"}
                  aria-pressed={isOpen}
                  className="relative aspect-[3/4] rounded-xl outline-none [perspective:800px] focus-visible:ring-2 focus-visible:ring-gold"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.25 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div
                    className="relative h-full w-full transition-transform duration-500 ease-soft"
                    style={{ transformStyle: "preserve-3d", transform: isOpen ? "rotateY(180deg)" : "rotateY(0deg)" }}
                  >
                    <div
                      className="absolute inset-0 grid place-items-center rounded-xl bg-[linear-gradient(145deg,#2a2148,#181228)] ring-1 ring-paper/10"
                      style={{ backfaceVisibility: "hidden" }}
                    >
                      <span className="text-2xl text-gold/50" aria-hidden>♥</span>
                    </div>
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl bg-[#fbf4e4] p-1.5 ring-1 ring-gold/30"
                      style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                    >
                      <img src={card.src} alt="" className="h-[78%] w-full object-contain" draggable={false} loading="lazy" />
                      <span className="font-ui text-[8px] leading-tight text-earth/70 sm:text-[9px]">{card.label}</span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
          <p className="text-center font-ui text-[11px] text-paper/45">{c.hint}</p>
          <p className="text-center font-ui text-[10px] text-paper/30">{ar(matched.size)} / {ar(STICKERS.length)} أزواج</p>
        </>
      )}
    </div>
  );
}
