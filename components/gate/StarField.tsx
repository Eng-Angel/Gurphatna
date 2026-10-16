"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type StarFieldHandle = {
  /** النجوم تتجمع وتكوّن قلب. بتخلص (resolve) لما القلب يكتمل. */
  formHeart: () => Promise<void>;
};

type Star = {
  nx: number; // موضع عشوائي 0..1
  ny: number;
  r: number;
  phase: number;
  speed: number;
  hx: number; // موضع النجمة في القلب (وحدات القلب)
  hy: number;
  sx: number; // موضع البداية وقت التجمّع (px)
  sy: number;
  gold: boolean;
};

const COUNT = 170;

function heartPoint(t: number) {
  return {
    x: 16 * Math.sin(t) ** 3,
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
  };
}

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

function makeStars(): Star[] {
  return Array.from({ length: COUNT }, (_, i) => {
    const outline = i < COUNT * 0.65;
    const t = (i / (COUNT * 0.65)) * Math.PI * 2;
    const p = heartPoint(t);
    const k = outline ? 1 : Math.sqrt(Math.random()) * 0.92;
    return {
      nx: Math.random(),
      ny: Math.random(),
      r: Math.random() * 1.4 + 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.4,
      hx: p.x * k,
      hy: p.y * k,
      sx: 0,
      sy: 0,
      gold: Math.random() < 0.28,
    };
  });
}

const StarField = forwardRef<StarFieldHandle>(function StarField(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const gatherRef = useRef<{ start: number; duration: number; done: () => void } | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const reducedRef = useRef(false);

  useImperativeHandle(ref, () => ({
    formHeart: () =>
      new Promise<void>((resolve) => {
        const { w, h } = sizeRef.current;
        const now = performance.now();
        for (const s of starsRef.current) {
          s.sx = s.nx * w;
          s.sy = s.ny * h;
        }
        gatherRef.current = { start: now, duration: reducedRef.current ? 350 : 2200, done: resolve };
      }),
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    starsRef.current = makeStars();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let finished = false;

    const frame = (now: number) => {
      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);

      const g = gatherRef.current;
      const p = g ? ease(Math.min(1, (now - g.start) / g.duration)) : 0;
      const scale = Math.min(w * 0.82, h * 0.5) / 34;
      const cx = w / 2;
      const cy = h * 0.42;
      const t = now / 1000;

      for (const s of starsRef.current) {
        const idleX = s.nx * w + (reducedRef.current ? 0 : Math.sin(t * 0.15 + s.phase) * 6);
        const idleY = s.ny * h + (reducedRef.current ? 0 : Math.cos(t * 0.12 + s.phase) * 6);
        let x = idleX;
        let y = idleY;
        if (g) {
          const tx = cx + s.hx * scale;
          const ty = cy + s.hy * scale;
          x = s.sx + (tx - s.sx) * p;
          y = s.sy + (ty - s.sy) * p;
        }

        const twinkle = reducedRef.current ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t * s.speed + s.phase));
        const alpha = g ? twinkle * (1 - p) + (0.75 + 0.25 * twinkle) * p : twinkle;
        const radius = s.r * (1 + p * 0.6);

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? `rgba(196,146,58,${alpha})`
          : p > 0.6
            ? `rgba(246,200,214,${alpha})`
            : `rgba(246,236,214,${alpha})`;
        ctx.fill();

        if (p > 0.85) {
          ctx.beginPath();
          ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(207,88,120,${0.1 * alpha})`;
          ctx.fill();
        }
      }

      if (g && !finished && p >= 1) {
        finished = true;
        g.done();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 h-full w-full" />;
});

export default StarField;
