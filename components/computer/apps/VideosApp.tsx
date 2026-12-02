"use client";

import { useEffect, useRef, useState } from "react";
import { CINEMA_MEMORIES } from "@/data/memories";
import { ar } from "@/data/time";
import type { AppProps } from "@/lib/computer/appTypes";
import { playSfx } from "@/lib/sound";

/**
 * مشغّل الفيديو — نفس ملفات السينما في الغرفة، مع تحميل/خطأ واضحين
 * وأدوات تشغيل أصلية (وقت/صوت/ملء الشاشة).
 */
export default function VideosApp({ onRequestMaximize, maximized }: AppProps) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const item = CINEMA_MEMORIES[active];

  useEffect(() => {
    setFailed(false);
    setLoading(true);
  }, [active]);

  useEffect(() => {
    const el = videoRef.current;
    return () => {
      el?.pause();
    };
  }, []);

  const pick = (index: number) => {
    if (index === active) return;
    playSfx("click-soft");
    videoRef.current?.pause();
    setActive(index);
  };

  return (
    <div className="flex h-full flex-col bg-[#12101c] text-paper" dir="rtl">
      <div className="relative min-h-0 flex-1 bg-black">
        {item ? (
          failed ? (
            <div className="grid h-full place-items-center px-6 text-center">
              <div className="space-y-2">
                <p className="text-3xl" aria-hidden>
                  🎬
                </p>
                <p className="font-ui text-sm text-paper/80">الفيديو ده مش بيتحمّل دلوقتي.</p>
                <p className="font-ui text-[11px] text-paper/45">جرّبي فيديو تاني من الشريط تحت.</p>
                <button
                  type="button"
                  onClick={() => {
                    setFailed(false);
                    setLoading(true);
                    videoRef.current?.load();
                  }}
                  className="rounded-full bg-paper/10 px-4 py-1.5 font-ui text-[11px] text-paper transition hover:bg-paper/20"
                >
                  جرّبي تاني
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                key={item.src}
                className="h-full w-full bg-black object-contain"
                controls
                playsInline
                preload="metadata"
                poster={item.poster}
                onCanPlay={() => setLoading(false)}
                onError={() => {
                  setLoading(false);
                  setFailed(true);
                }}
              >
                <source src={item.src} />
              </video>
              {loading && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/45">
                  <span className="h-8 w-8 animate-spin rounded-full border-2 border-paper/25 border-t-gold-light" />
                </div>
              )}
            </>
          )
        ) : (
          <div className="grid h-full place-items-center font-ui text-sm text-paper/60">
            لسه مفيش فيديوهات…
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-paper/10 bg-[#171326] px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate font-poem text-sm text-paper/85">{item?.caption}</p>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="font-ui text-[10px] text-paper/45">
              {ar(active + 1)} / {ar(CINEMA_MEMORIES.length)}
            </span>
            {!maximized && (
              <button
                type="button"
                onClick={onRequestMaximize}
                className="rounded-full bg-paper/10 px-2.5 py-1 font-ui text-[10px] text-paper/80 transition hover:bg-paper/20"
              >
                كبّري
              </button>
            )}
          </div>
        </div>
        <div className="no-scrollbar mt-1.5 flex gap-2 overflow-x-auto pb-0.5">
          {CINEMA_MEMORIES.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => pick(index)}
              aria-label={`فيديو ${ar(index + 1)}`}
              className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                index === active ? "ring-gold" : "ring-transparent opacity-75 hover:opacity-100"
              }`}
            >
              {entry.poster ? (
                <img src={entry.poster} alt="" className="h-full w-full object-cover" draggable={false} />
              ) : (
                <span className="grid h-full w-full place-items-center bg-paper/10 text-lg">🎬</span>
              )}
              <span className="absolute inset-0 grid place-items-center bg-black/25 text-sm text-white">▶</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
