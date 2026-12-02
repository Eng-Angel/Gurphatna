"use client";

import { useMemo } from "react";

/**
 * خلفية الديسكتوب — ليل غرفتنا: قمر دافي، نجوم، وكثبان ضبابية.
 * كلها CSS، فمفيش صور بتتحمّل ولا تكلفة GPU زيادة.
 */
export default function Wallpaper() {
  const stars = useMemo(() => {
    // مواقع ثابتة (seed ثابت) عشان الخلفية ما ترقصش مع كل render.
    let seed = 20260825;
    const random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    return Array.from({ length: 46 }, () => ({
      left: random() * 100,
      top: random() * 62,
      size: random() > 0.82 ? 2.5 : 1.4,
      opacity: 0.25 + random() * 0.55,
      delay: random() * 6,
    }));
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(160deg,#1b1332 0%,#221838 38%,#2c1c46 62%,#3a2150 100%)",
        }}
      />

      {/* القمر */}
      <div
        className="absolute rounded-full"
        style={{
          right: "13%",
          top: "9%",
          width: 190,
          height: 190,
          background:
            "radial-gradient(circle at 34% 30%, #fff8e6 0%, #f4e2bd 45%, #dcc190 78%, #c9a877 100%)",
          boxShadow: "0 0 90px 26px rgba(232,192,122,.28), 0 0 220px 70px rgba(232,192,122,.12)",
        }}
      />
      <div
        className="absolute rounded-full opacity-25"
        style={{
          right: "15.5%",
          top: "12%",
          width: 34,
          height: 34,
          background: "radial-gradient(circle at 40% 40%, rgba(140,110,70,.35), transparent 70%)",
        }}
      />

      {stars.map((star, index) => (
        <span
          key={index}
          className="absolute rounded-full bg-paper"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            animation: `ghurfatna-twinkle 5.5s ease-in-out ${star.delay}s infinite`,
          }}
        />
      ))}

      {/* كثبان ضبابية */}
      <div
        className="absolute inset-x-0 bottom-0 h-[46%]"
        style={{
          background: "linear-gradient(180deg, transparent, rgba(20,14,34,.55) 55%, rgba(15,10,26,.9))",
        }}
      />
      <div
        className="absolute bottom-0 left-[-12%] h-[38%] w-[82%] opacity-70"
        style={{
          background: "linear-gradient(180deg, rgba(90,58,110,.55), rgba(30,20,48,.95))",
          borderRadius: "50% 60% 0 0 / 100% 100% 0 0",
        }}
      />
      <div
        className="absolute bottom-0 right-[-16%] h-[30%] w-[78%] opacity-60"
        style={{
          background: "linear-gradient(180deg, rgba(72,44,86,.5), rgba(22,15,38,.95))",
          borderRadius: "55% 45% 0 0 / 100% 100% 0 0",
        }}
      />

      {/* اسم الغرفة بخط عربي — باهت، زي علامة مائية على شاشة */}
      <p
        className="absolute left-[6%] top-[9%] font-title text-[30px] tracking-wide text-paper/[0.10]"
        dir="rtl"
      >
        غرفتنا
      </p>

      {/* توهج دافي من تحت */}
      <div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{
          background:
            "linear-gradient(0deg, rgba(196,146,58,.18), rgba(196,146,58,.04) 55%, transparent)",
        }}
      />
    </div>
  );
}
