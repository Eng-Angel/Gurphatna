"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { COPY } from "@/data/copy";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

export default function ScratchCard() {
  const unlock = useStore((s) => s.unlock);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const moveCount = useRef(0);
  const revealedRef = useRef(false);
  const [revealed, setRevealed] = useState(false);
  const [ready, setReady] = useState(false);

  const init = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || revealedRef.current) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#e9c983");
    grad.addColorStop(0.35, "#c4923a");
    grad.addColorStop(0.6, "#f0d79b");
    grad.addColorStop(1, "#a9772a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // لمعة
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#fff8e6";
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 1.6 + 0.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = "rgba(42,27,18,.62)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 15px 'Reem Kufi', 'Lemonada', sans-serif";
    ctx.fillText("اكشطي هنا بإصبعك", w / 2, h / 2 - 8);
    ctx.font = "400 11px 'Reem Kufi', 'Lemonada', sans-serif";
    ctx.fillStyle = "rgba(42,27,18,.45)";
    ctx.fillText("✦ ✦ ✦", w / 2, h / 2 + 16);

    moveCount.current = 0;
    setReady(true);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(init);
    const wrap = wrapRef.current;
    if (!wrap) return () => cancelAnimationFrame(raf);
    const ro = new ResizeObserver(() => {
      if (!revealedRef.current) init();
    });
    ro.observe(wrap);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [init]);

  const reveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    unlock("scratch");
    playSfx("ding");
  }, [unlock]);

  const erase = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const radius = 24;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    const prev = lastPoint.current;
    if (prev) {
      ctx.lineWidth = radius * 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    lastPoint.current = { x, y };
    ctx.globalCompositeOperation = "source-over";

    moveCount.current += 1;
    if (moveCount.current % 12 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 32) {
        total++;
        if (data[i] === 0) clear++;
      }
      if (total > 0 && clear / total > 0.52) reveal();
    }
  };

  const reset = () => {
    revealedRef.current = false;
    setRevealed(false);
    lastPoint.current = null;
    requestAnimationFrame(init);
  };

  const c = COPY.features.games.scratch;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between font-ui text-[11px] text-paper/60">
        <span>{c.title}</span>
        <span>{revealed ? "✨" : "🎟️"}</span>
      </div>

      <motion.div
        ref={wrapRef}
        className="relative h-64 w-full overflow-hidden rounded-2xl bg-[#fbf4e4] ring-1 ring-gold/30 sm:h-72"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {/* الكارت المخفي */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
          <div className="pointer-events-none absolute inset-3 rounded-xl border-2 border-dashed border-earth/25" />
          <p className="text-4xl" aria-hidden>🎟️</p>
          <p className="font-title text-3xl text-earth">{c.revealed}</p>
          <p className="max-w-xs font-poem text-base leading-7 text-ink/80">{c.body}</p>
          <span className="mt-1 rounded-full bg-earth/10 px-3 py-1 font-ui text-[10px] tracking-[0.2em] text-earth/70">
            LOZA · FOREVER
          </span>
        </div>

        <canvas
          ref={canvasRef}
          aria-hidden={revealed}
          className={`absolute inset-0 z-10 h-full w-full touch-none rounded-2xl transition-opacity duration-700 ${
            revealed ? "pointer-events-none opacity-0" : "cursor-crosshair opacity-100"
          }`}
          onPointerDown={(e) => {
            if (revealed) return;
            drawing.current = true;
            lastPoint.current = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            erase(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!drawing.current || revealed) return;
            erase(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            drawing.current = false;
            lastPoint.current = null;
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {}
          }}
          onPointerLeave={() => {
            drawing.current = false;
            lastPoint.current = null;
          }}
        />

        {!ready && <div className="absolute inset-0 z-20 shimmer bg-gold/40" aria-hidden />}
      </motion.div>

      <p className="text-center font-ui text-xs text-paper/55" aria-live="polite">
        {revealed ? c.revealed : c.hint}
      </p>

      {revealed && (
        <div className="text-center">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-paper/10 px-5 py-2 font-ui text-xs text-paper/80 ring-1 ring-paper/15 transition hover:bg-paper/15 active:scale-95"
          >
            {c.again}
          </button>
        </div>
      )}
    </div>
  );
}
