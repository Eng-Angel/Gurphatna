"use client";

import { useEffect, useState } from "react";
import { COUPLE_SINCE, FRIENDS_SINCE, formatElapsed, formatSince } from "@/data/time";
import { COPY } from "@/data/copy";

export default function Counters() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!now) return null;

  const c = COPY.features.mailbox.counters;

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-2xl bg-white/55 p-3.5 ring-1 ring-earth/10">
          <p className="font-ui text-[11px] text-earth/60">{c.friends}</p>
          <p className="mt-0.5 font-poem text-xl text-earth">{formatSince(FRIENDS_SINCE, now)}</p>
        </div>
        <div className="rounded-2xl bg-white/55 p-3.5 ring-1 ring-earth/10">
          <p className="font-ui text-[11px] text-earth/60">{c.couple}</p>
          <p className="mt-0.5 font-poem text-xl text-rose">{formatSince(COUPLE_SINCE, now)}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-earth/[0.06] px-3.5 py-2.5 ring-1 ring-earth/10">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose/60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose" />
        </span>
        <p className="font-ui text-[11px] leading-6 text-earth/75">
          <span className="text-earth/50">{c.elapsed} </span>
          <span className="font-semibold text-earth">{formatElapsed(COUPLE_SINCE, now)}</span>
        </p>
      </div>

      <p className="text-center font-poem text-sm text-earth/60">{c.live}</p>
    </div>
  );
}
