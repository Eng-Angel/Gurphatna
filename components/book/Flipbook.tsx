"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

const PAGE_COUNT = 20;
const RTL_PAGE_ORDER = Array.from({ length: PAGE_COUNT }, (_, i) => PAGE_COUNT - i);

export default function Flipbook() {
  const unlock = useStore((s) => s.unlock);
  const [currentPage, setCurrentPage] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [lastPageRead, setLastPageRead] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("ghurfatna-book-page");
    if (saved) {
      const page = parseInt(saved, 10);
      if (page >= 0 && page < PAGE_COUNT) setCurrentPage(page);
    }
  }, []);

  const goToPage = useCallback((page: number) => {
    const clamped = Math.max(0, Math.min(PAGE_COUNT - 1, page));
    setCurrentPage(clamped);
    localStorage.setItem("ghurfatna-book-page", String(clamped));
    if (clamped > lastPageRead) {
      setLastPageRead(clamped);
      if (clamped === PAGE_COUNT - 1) {
        unlock("finished_book");
      }
    }
    playSfx("page-flip");
  }, [lastPageRead, unlock]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    (e.currentTarget as HTMLElement).dataset.touchStartX = String(touch.clientX);
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    const startX = parseFloat((e.currentTarget as HTMLElement).dataset.touchStartX ?? "0");
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const diff = startX - endX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToPage(currentPage + 1);
      } else {
        goToPage(currentPage - 1);
      }
    }
  }, [currentPage, goToPage]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goToPage(currentPage - 1);
      if (e.key === "ArrowLeft") goToPage(currentPage + 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentPage, goToPage]);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        setScale(Math.min(1, width / 400));
      }
    });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const pageNum = RTL_PAGE_ORDER[currentPage];
  const pageSrc = `/book/page-${String(pageNum).padStart(2, "0")}.webp`;
  const prevPage = currentPage > 0 ? RTL_PAGE_ORDER[currentPage - 1] : null;
  const nextPage = currentPage < PAGE_COUNT - 1 ? RTL_PAGE_ORDER[currentPage + 1] : null;

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center gap-4"
      dir="rtl"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full max-w-md" style={{ aspectRatio: "148/210", transform: `scale(${scale})` }}>
        <div className="relative h-full w-full overflow-hidden rounded-lg shadow-2xl">
          <img
            key={`page-${currentPage}`}
            src={pageSrc}
            alt={`صفحة ${pageNum}`}
            className="h-full w-full object-contain"
            draggable={false}
          />
        </div>

        {prevPage !== null && (
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            className="absolute right-0 top-0 h-full w-1/3 cursor-pointer opacity-0"
            aria-label="الصفحة التالية"
          />
        )}
        {nextPage !== null && (
          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            className="absolute left-0 top-0 h-full w-1/3 cursor-pointer opacity-0"
            aria-label="الصفحة السابقة"
          />
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 0}
          className="rounded-full bg-gold px-5 py-2 font-ui text-lg text-night transition active:scale-95 disabled:opacity-40"
        >
          السابق
        </button>
        <span className="font-ui text-sm text-paper">
          {currentPage + 1} / {PAGE_COUNT}
        </span>
        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === PAGE_COUNT - 1}
          className="rounded-full bg-gold px-5 py-2 font-ui text-lg text-night transition active:scale-95 disabled:opacity-40"
        >
          التالي
        </button>
      </div>

      <a
        href="/book/koka-and-loza-booklet.pdf"
        download="koka-and-loza-booklet.pdf"
        className="mt-2 rounded-full bg-earth px-5 py-2 font-ui text-sm text-paper transition active:scale-95"
      >
        📥 احفظي الكتيب
      </a>
    </div>
  );
}
