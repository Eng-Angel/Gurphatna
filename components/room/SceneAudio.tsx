"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import { armAudio, pauseAmbient, primeIntroMusic, setMuted, startAmbient } from "@/lib/sound";

/** يسلّح الصوت عند أول لمسة ويشغّل الأمبيانس — من غير أي واجهة. */
export default function SceneAudio({ intro = false }: { intro?: boolean }) {
  const mounted = useMounted();
  const soundOn = useStore((s) => s.soundOn);
  const introRef = useRef(intro);

  useEffect(() => {
    introRef.current = intro;
  }, [intro]);

  useEffect(() => {
    const arm = () => {
      armAudio();
      if (introRef.current) {
        // Personal intro music has priority over room ambient music.
        // Unlock it inside this real gesture so it can start with the curtain.
        pauseAmbient();
        primeIntroMusic();
        return;
      }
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

  return null;
}
