"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ar } from "@/data/time";
import type { AppProps } from "@/lib/computer/appTypes";
import { playSfx } from "@/lib/sound";

const PAGE_COUNT = 20;
/** مقاس صفحات الكتاب (A4) — قيمة مبدئية لحد ما الصورة نفسها تحمّل. */
const PAGE_NATURAL = { w: 1323, h: 1871 };
/** حشوة حوالين الصفحة جوه منطقة العرض (p-3). */
const PAGE_PADDING = 12;
const ZOOM_STEP = 1.25;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 6;

const srcFor = (page: number) => `/book/page-${String(page).padStart(2, "0")}.webp`;
const STORAGE_KEY = "ghurfatna-book-page";

/**
 * الكتاب الرقمي — نفس صفحات الكتاب الورقي في الغرفة (نفس الملفات)،
 * بيتفتح على آخر صفحة اتقرأت، وبيتنقّل بالأسهم أو بالسحب.
 *
 * الصفحة بتتحسب بالبكسل (مش بـ max-height/css) عشان تفضل كاملة وبنفس
 * نسبة الأبعاد جوه أي مقاس نافذة: `fit` = مقياس يخلّي الصفحة كلها باينة،
 * و`zoom` نسبة إضافية فوقه (١ = ملاءمة).
 */
export default function BookApp({ onRequestMaximize, maximized }: AppProps) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [failed, setFailed] = useState(false);
  const [natural, setNatural] = useState(PAGE_NATURAL);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  /** ١ = ملاءمة الصفحة للنافذة، وأكبر/أصغر = تكبير/تصغير. */
  const [zoom, setZoom] = useState(1);
  const dragStart = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = Number.parseInt(localStorage.getItem(STORAGE_KEY) ?? "", 10);
    if (Number.isFinite(saved) && saved >= 0 && saved < PAGE_COUNT) setPage(saved);
  }, []);

  // مساحة العرض المتاحة — بنعيد الحساب مع كل تغيير في حجم النافذة.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const measure = () =>
      setViewport({ w: element.clientWidth, h: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(PAGE_COUNT - 1, next));
      setPage((current) => {
        if (clamped === current) return current;
        setDirection(clamped > current ? 1 : -1);
        localStorage.setItem(STORAGE_KEY, String(clamped));
        playSfx("page-flip");
        setFailed(false);
        return clamped;
      });
    },
    [],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(page + 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(page - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, page]);

  // تحميل مسبق للصفحة اللي بعدها.
  useEffect(() => {
    [page + 1, page - 1].forEach((index) => {
      if (index < 0 || index >= PAGE_COUNT) return;
      const img = new Image();
      img.src = srcFor(index + 1);
    });
  }, [page]);

  /** مقياس «الصفحة كلها باينة» — contain، بتراعي الحشوة والحواف. */
  const fitScale = useMemo(() => {
    if (!viewport.w || !viewport.h) return 0;
    const availableW = Math.max(24, viewport.w - PAGE_PADDING * 2);
    const availableH = Math.max(24, viewport.h - PAGE_PADDING * 2);
    return Math.min(availableW / natural.w, availableH / natural.h);
  }, [natural.h, natural.w, viewport.h, viewport.w]);

  const scale = fitScale > 0 ? fitScale * zoom : 0;

  const zoomBy = useCallback((factor: number) => {
    setZoom((value) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value * factor)));
  }, []);

  const actualSize = useCallback(() => {
    if (fitScale <= 0) return;
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, 1 / fitScale)));
  }, [fitScale]);

  const atStart = page === 0;
  const atEnd = page === PAGE_COUNT - 1;

  const onSwipeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    // لو الصفحة مكبّرة وبقت بتتحرك بالاسكرول، السحب بيسكرول مش بيقلّب.
    const element = scrollRef.current;
    if (element && element.scrollWidth > element.clientWidth + 4) return;
    dragStart.current = event.clientX;
  };

  const onSwipeEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (start === null) return;
    const delta = event.clientX - start;
    if (Math.abs(delta) < 60) return;
    goTo(page + (delta > 0 ? -1 : 1));
  };

  return (
    <div className="flex h-full flex-col bg-[#20162a] text-paper" dir="rtl">
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          data-book-viewport
          className="h-full w-full overflow-auto bg-[#130d1c]"
        >
          <div
            className="flex min-h-full w-max min-w-full items-center justify-center p-3"
            onPointerDown={onSwipeStart}
            onPointerUp={onSwipeEnd}
            onPointerCancel={() => {
              dragStart.current = null;
            }}
          >
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={page}
                custom={direction}
                initial={{ opacity: 0, x: direction * 34, rotateY: direction * 8 }}
                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                exit={{ opacity: 0, x: direction * -28 }}
                transition={{ duration: 0.26, ease: [0.22, 0.61, 0.36, 1] }}
                className="shrink-0"
              >
                {failed ? (
                  <p className="rounded-2xl bg-white/5 px-6 py-5 text-center font-ui text-xs text-paper/70">
                    الصفحة دي مش بتتحمّل… جرّبي تقلّبي.
                  </p>
                ) : (
                  <img
                    src={srcFor(page + 1)}
                    alt={`صفحة ${ar(page + 1)}`}
                    width={Math.round(natural.w * scale) || undefined}
                    height={Math.round(natural.h * scale) || undefined}
                    style={
                      scale > 0
                        ? {
                            width: Math.round(natural.w * scale),
                            height: Math.round(natural.h * scale),
                          }
                        : { visibility: "hidden" }
                    }
                    className="block max-w-none rounded-md bg-[#f7f1e4] object-contain shadow-[0_20px_50px_rgba(0,0,0,.55)]"
                    onLoad={(event) => {
                      const img = event.currentTarget;
                      if (
                        img.naturalWidth > 0 &&
                        img.naturalHeight > 0 &&
                        (img.naturalWidth !== natural.w || img.naturalHeight !== natural.h)
                      ) {
                        setNatural({ w: img.naturalWidth, h: img.naturalHeight });
                      }
                    }}
                    onError={() => setFailed(true)}
                    draggable={false}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <button
          type="button"
          disabled={atStart}
          onClick={() => goTo(page - 1)}
          aria-label="الصفحة اللي قبلها"
          className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-2xl text-white backdrop-blur-sm transition hover:bg-black/65 active:scale-90 disabled:opacity-25"
        >
          ›
        </button>
        <button
          type="button"
          disabled={atEnd}
          onClick={() => goTo(page + 1)}
          aria-label="الصفحة اللي بعدها"
          className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-2xl text-white backdrop-blur-sm transition hover:bg-black/65 active:scale-90 disabled:opacity-25"
        >
          ‹
        </button>
      </div>

      <div className="shrink-0 border-t border-paper/10 bg-[#1b1529] px-3 py-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span className="whitespace-nowrap font-ui text-[11px] text-paper/60">
            صفحة {ar(page + 1)} من {ar(PAGE_COUNT)}
          </span>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => zoomBy(1 / ZOOM_STEP)}
              aria-label="تصغير الصفحة"
              className="grid h-6 w-6 place-items-center rounded-md bg-paper/10 font-ui text-sm leading-none text-paper/80 transition hover:bg-paper/20 active:scale-90"
            >
              −
            </button>
            <span
              data-book-zoom
              className="w-11 text-center font-ui text-[10px] tabular-nums text-paper/60"
            >
              {ar(Math.round(scale * 100))}٪
            </span>
            <button
              type="button"
              onClick={() => zoomBy(ZOOM_STEP)}
              aria-label="تكبير الصفحة"
              className="grid h-6 w-6 place-items-center rounded-md bg-paper/10 font-ui text-sm leading-none text-paper/80 transition hover:bg-paper/20 active:scale-90"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx("click-soft");
                setZoom(1);
              }}
              aria-label="ملاءمة الصفحة للنافذة"
              aria-pressed={zoom === 1}
              className={`h-6 rounded-md px-2 font-ui text-[10px] transition active:scale-95 ${
                zoom === 1
                  ? "bg-gold/25 text-gold-light"
                  : "bg-paper/10 text-paper/80 hover:bg-paper/20"
              }`}
            >
              ملاءمة
            </button>
            <button
              type="button"
              onClick={actualSize}
              aria-label="الحجم الفعلي"
              className="h-6 rounded-md bg-paper/10 px-2 font-ui text-[10px] text-paper/80 transition hover:bg-paper/20 active:scale-95"
            >
              ١:١
            </button>
            {!maximized && (
              <button
                type="button"
                onClick={onRequestMaximize}
                className="h-6 rounded-md bg-paper/10 px-2 font-ui text-[10px] text-paper/80 transition hover:bg-paper/20 active:scale-95"
              >
                كل الشاشة
              </button>
            )}
          </div>
        </div>

        <div className="relative mt-1.5 h-1 overflow-hidden rounded-full bg-paper/10">
          <span
            className="absolute inset-y-0 right-0 rounded-full bg-gold/80 transition-all duration-300"
            style={{ width: `${((page + 1) / PAGE_COUNT) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
