"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";
import { COPY } from "@/data/copy";
import { ar } from "@/data/time";

const PAGE_COUNT = 20;
const PAGE_ORDER = Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);
const srcFor = (page: number) => `/book/page-${String(page).padStart(2, "0")}.webp`;

export default function Flipbook() {
  const unlock = useStore((s) => s.unlock);
  const reduced = useReducedMotion() ?? false;
  const [currentPage, setCurrentPage] = useState(0);
  const [lastPageRead, setLastPageRead] = useState(0);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("ghurfatna-book-page");
    if (saved) {
      const page = Number.parseInt(saved, 10);
      if (Number.isFinite(page) && page >= 0 && page < PAGE_COUNT) {
        setCurrentPage(page);
        setLastPageRead(page);
      }
    }
  }, []);

  const goToPage = useCallback(
    (page: number) => {
      const clamped = Math.max(0, Math.min(PAGE_COUNT - 1, page));
      if (clamped === currentPage) return;
      setCurrentPage(clamped);
      localStorage.setItem("ghurfatna-book-page", String(clamped));
      if (clamped > lastPageRead) {
        setLastPageRead(clamped);
        if (clamped === PAGE_COUNT - 1) unlock("finished_book");
      }
      playSfx("page-flip");
    },
    [currentPage, lastPageRead, unlock],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goToPage(currentPage - 1);
      if (e.key === "ArrowLeft") goToPage(currentPage + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentPage, goToPage]);

  // تحميل مسبق للصفحة اللي بعدها
  useEffect(() => {
    [currentPage - 1, currentPage + 1].forEach((i) => {
      if (i >= 0 && i < PAGE_COUNT) {
        const img = new Image();
        img.src = srcFor(PAGE_ORDER[i]!);
      }
    });
  }, [currentPage]);

  const pageNum = PAGE_ORDER[currentPage]!;
  const finished = currentPage === PAGE_COUNT - 1;
  const c = COPY.features.book;

  return (
    <div
      dir="rtl"
      className="flex flex-col items-center gap-4"
      onTouchStart={(e) => {
        touchStart.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        const end = e.changedTouches[0]?.clientX;
        touchStart.current = null;
        if (start == null || end == null) return;
        const diff = start - end;
        if (Math.abs(diff) > 45) goToPage(currentPage + (diff > 0 ? 1 : -1));
      }}
    >
      <div className="flex w-full items-center gap-2 font-ui text-[11px] text-earth/55">
        <span>{ar(currentPage + 1)} / {ar(PAGE_COUNT)}</span>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-earth/10">
          <div
            className="h-full rounded-full bg-gradient-to-l from-gold to-rose transition-[width] duration-300"
            style={{ width: `${((currentPage + 1) / PAGE_COUNT) * 100}%` }}
          />
        </div>
        {finished && <span className="text-earth">✓</span>}
      </div>

      <div className="relative w-full max-w-md">
        <div className="relative overflow-hidden rounded-xl bg-[#2a1a18] p-1.5 shadow-[0_20px_50px_-18px_rgba(0,0,0,.9)] ring-1 ring-gold/25">
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-3 bg-gradient-to-l from-black/35 to-transparent" aria-hidden />
          <div className="relative aspect-[148/210] overflow-hidden rounded-lg bg-[#fbf4e4]">
            <motion.img
              key={pageNum}
              src={srcFor(pageNum)}
              alt={`${c.page(pageNum)} — غرفتنا`}
              className="h-full w-full object-contain"
              draggable={false}
              loading="eager"
              decoding="async"
              initial={reduced ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* مناطق تقليب شفافة */}
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 0}
          aria-label={c.prev}
          className="absolute right-0 top-0 z-20 h-full w-1/3 cursor-w-resize disabled:cursor-default"
        />
        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={finished}
          aria-label={c.next}
          className="absolute left-0 top-0 z-20 h-full w-1/3 cursor-e-resize disabled:cursor-default"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 0}
          className="rounded-full bg-earth/10 px-4 py-2 font-ui text-sm text-earth ring-1 ring-earth/15 transition hover:bg-earth/15 active:scale-95 disabled:opacity-30"
        >
          {c.prev}
        </button>
        <span className="min-w-[4.5rem] text-center font-ui text-xs text-earth/60">
          {c.page(pageNum)}
        </span>
        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={finished}
          className="rounded-full bg-gradient-to-b from-[#d9a94f] to-[#b47d27] px-4 py-2 font-ui text-sm text-ink shadow transition active:scale-95 disabled:opacity-30"
        >
          {c.next}
        </button>
      </div>

      {finished && (
        <p className="rounded-full bg-mint/15 px-4 py-1.5 font-ui text-xs text-earth ring-1 ring-earth/20">
          {c.finished}
        </p>
      )}

      <a
        href="/book/koka-and-loza-booklet.pdf"
        download="koka-and-loza-booklet.pdf"
        className="rounded-full bg-earth/[0.06] px-4 py-2 font-ui text-[11px] text-earth/70 ring-1 ring-earth/10 transition hover:bg-earth/10 hover:text-earth active:scale-95"
      >
        📥 {c.save}
      </a>
    </div>
  );
}
