"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import { armAudio, setMuted, startAmbient } from "@/lib/sound";
import { COPY } from "@/data/copy";

/** يسلّح الصوت عند أول لمسة، يشغّل الأمبيانس، ويعرض زرار الكتم. */
export default function SceneAudio() {
  const mounted = useMounted();
  const soundOn = useStore((s) => s.soundOn);
  const toggle = useStore((s) => s.toggleSound);

  useEffect(() => {
    const arm = () => {
      armAudio();
      startAmbient();
    };
    const opts = { once: true } as const;
    window.addEventListener("pointerdown", arm, opts);
    window.addEventListener("keydown", arm, opts);
    return () => {
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
    };
  }, []);

  useEffect(() => {
    if (mounted) setMuted(!soundOn);
  }, [mounted, soundOn]);

  if (!mounted) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!soundOn}
      aria-label={soundOn ? COPY.sound.muteLabel : COPY.sound.unmuteLabel}
      className="fixed left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 grid h-11 w-11 place-items-center rounded-full bg-night/70 text-paper backdrop-blur transition active:scale-90"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
        {soundOn ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
      </svg>
    </button>
  );
}
