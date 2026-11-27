"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import { armAudio, setMuted, startAmbient } from "@/lib/sound";

/** يسلّح الصوت عند أول لمسة ويشغّل الأمبيانس — من غير أي واجهة. */
export default function SceneAudio() {
  const mounted = useMounted();
  const soundOn = useStore((s) => s.soundOn);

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

  return null;
}
