"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FEATURE_HINT_ORDER, HOTSPOTS, ROOM_ASPECT, type Hotspot as HotspotData, type HotspotId } from "@/data/hotspots";
import { COPY } from "@/data/copy";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import { playSfx } from "@/lib/sound";
import DayNight, { useRoomMode } from "./DayNight";
import Hotspot from "./Hotspot";
import Characters from "./Characters";
import Overlay from "./Overlay";
import IntroScene from "./IntroScene";
import SceneAudio from "./SceneAudio";
import AchievementCounter from "@/components/ui/AchievementCounter";
import Toast, { type ToastData } from "@/components/ui/Toast";
import FeatureContent from "./FeatureContent";

const IDLE_HINT_MS = 20_000;
const FOUND_PREFIX = "found_";

export default function Room() {
  const mounted = useMounted();
  const reduced = useReducedMotion() ?? false;
  const mode = useRoomMode();

  const achievements = useStore((s) => s.achievements);
  const unlock = useStore((s) => s.unlock);
  const introSeen = useStore((s) => s.introSeen);
  const setIntroSeen = useStore((s) => s.setIntroSeen);

  const scroller = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lastTouch = useRef(Date.now());

  const [debug, setDebug] = useState(false);
  const [probe, setProbe] = useState<string>("");
  const [intro, setIntro] = useState<"pending" | "playing" | "done">("pending");
  const [openId, setOpenId] = useState<HotspotId | null>(null);
  const [hintId, setHintId] = useState<HotspotId | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const found = useMemo(
    () => new Set(achievements.filter((a) => a.startsWith(FOUND_PREFIX)).map((a) => a.slice(FOUND_PREFIX.length))),
    [achievements],
  );

  // قراءة الـ query + تحديد هل المشهد الافتتاحي يتعرض
  useEffect(() => {
    if (!mounted) return;
    const q = new URLSearchParams(window.location.search);
    setDebug(q.get("debug") === "1");
    setIntro(q.get("intro") === "1" || !introSeen ? "playing" : "done");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // الغرفة أعرض من الشاشة: نبدأ متمركزين على المكتب
  useEffect(() => {
    const el = scroller.current;
    if (!mounted || !el) return;
    el.scrollLeft = Math.max(0, el.scrollWidth * 0.42 - el.clientWidth / 2);
  }, [mounted]);

  const finishIntro = useCallback(() => {
    setIntro("done");
    setIntroSeen();
    lastTouch.current = Date.now();
  }, [setIntroSeen]);

  const showToast = useCallback((text: string, sub?: string) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, sub });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const onOpen = useCallback(
    (h: HotspotData) => {
      lastTouch.current = Date.now();
      setHintId(null);
      playSfx(h.sfx);
      const isNew = unlock(FOUND_PREFIX + h.id);
      if (h.kind === "egg") {
        showToast(h.message ?? "", isNew ? COPY.toast.newFound : undefined);
        if (isNew) setTimeout(() => playSfx("ding"), 250);
      } else {
        setOpenId(h.id);
        if (isNew) setTimeout(() => playSfx("ding"), 350);
      }
    },
    [unlock, showToast],
  );

  // تلميح بعد ٢٠ ثانية خمول: أول عنصر لسه ما اتفتحش
  useEffect(() => {
    if (intro !== "done") return;
    const reset = () => {
      lastTouch.current = Date.now();
      setHintId(null);
    };
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    const scrollEl = scroller.current;
    scrollEl?.addEventListener("scroll", reset, { passive: true });

    const t = setInterval(() => {
      if (openId || Date.now() - lastTouch.current < IDLE_HINT_MS) return;
      const next = FEATURE_HINT_ORDER.find((id) => !found.has(id));
      if (next) setHintId(next);
    }, 1000);

    return () => {
      evs.forEach((e) => window.removeEventListener(e, reset));
      scrollEl?.removeEventListener("scroll", reset);
      clearInterval(t);
    };
  }, [intro, openId, found]);

  const onProbe = (e: React.PointerEvent) => {
    if (!debug || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setProbe(`x ${x.toFixed(1)}  y ${y.toFixed(1)}`);
  };

  const open = HOTSPOTS.find((h) => h.id === openId);
  const total = HOTSPOTS.length;

  if (!mounted) return <div className="fixed inset-0 bg-night" />;

  return (
    <main aria-label={COPY.room.aria} className="fixed inset-0 overflow-hidden bg-night">
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: "42% 45%" }}
        initial={{ scale: reduced ? 1 : 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 3.2, ease: "easeOut" }}
      >
        <div
          ref={scroller}
          dir="ltr"
          className="absolute inset-0 snap-x snap-proximity overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div
            ref={stage}
            onPointerMove={onProbe}
            className="absolute left-0 top-1/2 -translate-y-1/2"
            style={{ width: `max(100vw, calc(100dvh * ${ROOM_ASPECT}))`, aspectRatio: String(ROOM_ASPECT) }}
          >
            {/* نقاط التوقف للسحب: أول الغرفة، المكتب، آخرها */}
            <span aria-hidden className="absolute left-0 top-0 h-px w-px snap-start" />
            <span aria-hidden className="absolute left-[42%] top-0 h-px w-px snap-center" />
            <span aria-hidden className="absolute right-0 top-0 h-px w-px snap-end" />

            <DayNight mode={mode} />
            <Characters />

            {HOTSPOTS.map((h, i) => (
              <Hotspot
                key={h.id}
                h={h}
                index={i}
                found={found.has(h.id)}
                hint={hintId === h.id}
                debug={debug}
                reduced={reduced}
                onOpen={onOpen}
              />
            ))}
          </div>
        </div>
      </motion.div>

      <SceneAudio />
      <AchievementCounter found={found.size} total={total} />
      <Toast toast={toast} />

      {debug && (
        <div dir="ltr" className="pointer-events-none fixed bottom-3 left-3 z-50 rounded bg-black/80 px-2 py-1 font-mono text-xs text-lime-300">
          debug · {mode} · {probe || "حرّك الماوس على الغرفة"}
        </div>
      )}

      <Overlay open={Boolean(open)} title={open?.title ?? ""} onClose={() => setOpenId(null)}>
        {open && <FeatureContent id={open.id} onClose={() => setOpenId(null)} />}
      </Overlay>

      <AnimatePresence>{intro === "playing" && <IntroScene key="intro" onDone={finishIntro} />}</AnimatePresence>
    </main>
  );
}
