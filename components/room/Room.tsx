"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FEATURE_HINT_ORDER,
  HOTSPOTS,
  type Hotspot as HotspotData,
  type HotspotId,
} from "@/data/hotspots";
import { COPY } from "@/data/copy";
import { useStore, type SceneMode } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import { playSfx } from "@/lib/sound";
import { useRoomMode } from "./DayNight";
import Overlay from "./Overlay";
import IntroScene from "./IntroScene";
import SceneAudio from "./SceneAudio";
import TopBar from "./TopBar";
import Dock from "./Dock";
import AchievementsPanel from "./AchievementsPanel";
import HelpPanel from "./HelpPanel";
import Toast, { type ToastData } from "@/components/ui/Toast";
import FeatureContent from "./FeatureContent";
import Room2D from "./Room2D";
import type { ThreeFocus } from "./Room3D";

const Room3D = dynamic(() => import("./Room3D"), { ssr: false });

const IDLE_HINT_MS = 20_000;
const FOUND_PREFIX = "found_";
const PAPER_FEATURES = new Set<HotspotId>(["book", "door", "mailbox"]);

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
];

type Panel = "achievements" | "help" | null;

export default function Room() {
  const mounted = useMounted();
  const reduced = useReducedMotion() ?? false;
  const { mode, toggle: toggleMode } = useRoomMode();

  const achievements = useStore((s) => s.achievements);
  const unlock = useStore((s) => s.unlock);
  const introSeen = useStore((s) => s.introSeen);
  const setIntroSeen = useStore((s) => s.setIntroSeen);
  const scene = useStore((s) => s.scene);
  const setScene = useStore((s) => s.setScene);
  const soundOn = useStore((s) => s.soundOn);
  const toggleSound = useStore((s) => s.toggleSound);
  const threeHintSeen = useStore((s) => s.threeHintSeen);
  const setThreeHintSeen = useStore((s) => s.setThreeHintSeen);
  const resetProgress = useStore((s) => s.resetProgress);

  const lastTouch = useRef(Date.now());
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const konamiIndex = useRef(0);
  const allFoundShown = useRef(false);

  const [debug, setDebug] = useState(false);
  const [intro, setIntro] = useState<"pending" | "playing" | "done">("pending");
  const [openId, setOpenId] = useState<HotspotId | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [hintId, setHintId] = useState<HotspotId | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [threeLoading, setThreeLoading] = useState(false);
  const [threeFocus, setThreeFocus] = useState<ThreeFocus>("room");
  const [threePlay, setThreePlay] = useState(false);
  const playHintShown = useRef(false);

  const found = useMemo(
    () => new Set(achievements.filter((a) => a.startsWith(FOUND_PREFIX)).map((a) => a.slice(FOUND_PREFIX.length))),
    [achievements],
  );

  const foundFeatures = useMemo(
    () => FEATURE_HINT_ORDER.filter((id) => found.has(id)).length,
    [found],
  );

  const showToast = useCallback((text: string, sub?: string) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, sub });
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  // قراءة الـ query + تحديد هل المشهد الافتتاحي يتعرض
  useEffect(() => {
    if (!mounted) return;
    const q = new URLSearchParams(window.location.search);
    setDebug(q.get("debug") === "1");
    setIntro(q.get("intro") === "1" || !introSeen ? "playing" : "done");
    if (scene === "3d") setThreeLoading(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  const finishIntro = useCallback(() => {
    setIntro("done");
    setIntroSeen();
    lastTouch.current = Date.now();
  }, [setIntroSeen]);

  const closeFeature = useCallback(() => setOpenId(null), []);

  const openHotspot = useCallback(
    (h: HotspotData) => {
      lastTouch.current = Date.now();
      setHintId(null);
      setPanel(null);
      playSfx(h.sfx);

      if (h.kind === "egg") {
        const isNew = unlock(FOUND_PREFIX + h.id);
        showToast(h.message ?? "", isNew ? COPY.toast.newFound : undefined);
        if (isNew) window.setTimeout(() => playSfx("ding"), 250);
        return;
      }

      const isNew = unlock(FOUND_PREFIX + h.id);
      setOpenId(h.id);
      if (isNew) window.setTimeout(() => playSfx("ding"), 350);
    },
    [unlock, showToast],
  );

  const openFromDock = useCallback(
    (h: HotspotData) => {
      if (h.kind === "feature") {
        const isNew = unlock(FOUND_PREFIX + h.id);
        setOpenId(h.id);
        setPanel(null);
        lastTouch.current = Date.now();
        playSfx(h.sfx);
        if (isNew) window.setTimeout(() => playSfx("ding"), 350);
        return;
      }
      openHotspot(h);
    },
    [openHotspot, unlock],
  );

  const navigateFeature = useCallback(
    (id: HotspotId) => {
      const h = HOTSPOTS.find((x) => x.id === id);
      if (!h) return;
      if (h.kind === "feature") {
        unlock(FOUND_PREFIX + h.id);
        setOpenId(h.id);
        lastTouch.current = Date.now();
        playSfx(h.sfx);
      } else {
        openHotspot(h);
      }
    },
    [openHotspot, unlock],
  );

  const openPanel = useCallback((next: Exclude<Panel, null>) => {
    setOpenId(null);
    setPanel(next);
  }, []);

  const toggleSceneMode = useCallback(() => {
    setThreeFocus("room");
    setThreePlay(false);
    if (scene === "2d") {
      setScene("3d");
      setThreeLoading(true);
    } else {
      setScene("2d");
      setThreeLoading(false);
    }
    lastTouch.current = Date.now();
  }, [scene, setScene]);

  const backTo2D = useCallback(() => {
    setScene("2d");
    setThreeLoading(false);
    setThreeFocus("room");
    setThreePlay(false);
    lastTouch.current = Date.now();
  }, [setScene]);

  const onThreeReady = useCallback(() => {
    setThreeLoading(false);
    if (!threeHintSeen) {
      setThreeHintSeen();
      showToast(COPY.scene.dragHint, COPY.scene.threeD);
    }
  }, [setThreeHintSeen, showToast, threeHintSeen]);

  const toggleThreePlay = useCallback(() => {
    const next = !threePlay;
    setThreePlay(next);
    setThreeFocus("room");
    lastTouch.current = Date.now();
    if (next && !playHintShown.current) {
      playHintShown.current = true;
      showToast(COPY.scene.playHint, COPY.scene.playTitle);
    }
  }, [showToast, threePlay]);

  const doReset = useCallback(() => {
    resetProgress();
    allFoundShown.current = false;
    setOpenId(null);
    setHintId(null);
    setThreeLoading(false);
    setThreeFocus("room");
    setThreePlay(false);
    setIntro("playing");
    showToast(COPY.toast.reset);
  }, [resetProgress, showToast]);

  // تلميح بعد ٢٠ ثانية خمول: أول ركن لسه ما اتفتحش
  useEffect(() => {
    if (intro !== "done") return;
    const reset = () => {
      lastTouch.current = Date.now();
      setHintId(null);
    };
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    const t = window.setInterval(() => {
      if (openId || panel || scene === "3d") return;
      if (Date.now() - lastTouch.current < IDLE_HINT_MS) return;
      const next = FEATURE_HINT_ORDER.find((id) => !found.has(id));
      if (next) setHintId(next);
    }, 1000);

    return () => {
      evs.forEach((e) => window.removeEventListener(e, reset));
      clearInterval(t);
    };
  }, [intro, openId, panel, scene, found]);

  // سر الكيبورد
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (e.key === KONAMI[konamiIndex.current]) {
        konamiIndex.current += 1;
        if (konamiIndex.current === KONAMI.length) {
          konamiIndex.current = 0;
          if (unlock("konami")) {
            playSfx("ding");
            showToast(COPY.toast.konami, COPY.toast.newFound);
          }
        }
        return;
      }
      konamiIndex.current = e.key === KONAMI[0] ? 1 : 0;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [unlock, showToast]);

  // بومة الليل
  useEffect(() => {
    if (!mounted) return;
    const hour = new Date().getHours();
    if (hour !== 0) return;
    if (new Date().getMinutes() >= 10) return;
    if (unlock("night_owl")) {
      showToast(COPY.toast.nightOwl, COPY.toast.newFound);
    }
  }, [mounted, unlock, showToast]);

  // خلّصتي كل الأركان
  useEffect(() => {
    if (foundFeatures < FEATURE_HINT_ORDER.length) {
      allFoundShown.current = false;
      return;
    }
    if (allFoundShown.current) return;
    allFoundShown.current = true;
    unlock("all_found");
    showToast(COPY.toast.allFound);
  }, [foundFeatures, unlock, showToast]);

  const open = HOTSPOTS.find((h) => h.id === openId) ?? null;
  const total = FEATURE_HINT_ORDER.length;
  const eyebrow = open && open.short !== open.title ? open.short : undefined;

  if (!mounted) return <div className="fixed inset-0 bg-night" />;

  return (
    <main aria-label={COPY.room.aria} className="fixed inset-0 overflow-hidden bg-night">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      >
        {scene === "2d" ? (
          <Room2D
            mode={mode}
            found={found}
            hintId={hintId}
            debug={debug}
            onOpen={openHotspot}
            onCharacter={(who) => {
              const h = HOTSPOTS.find((x) => x.id === who);
              if (h) openHotspot(h);
            }}
          />
        ) : (
          <Room3D
            onSelect={(id) => {
              const hotspot = HOTSPOTS.find((item) => item.id === id);
              if (hotspot) openHotspot(hotspot);
            }}
            onCompanion={(id) => {
              playSfx("click-soft");
              showToast(id === "panda" ? COPY.scene.panda : COPY.scene.duck);
            }}
            onReady={onThreeReady}
            onBack={backTo2D}
            focus={threeFocus}
            play={threePlay}
            interactive={threePlay && !openId && !panel}
          />
        )}
      </motion.div>

      <SceneAudio />
      <TopBar
        mode={mode}
        soundOn={soundOn}
        found={foundFeatures}
        total={total}
        onToggleMode={toggleMode}
        onToggleSound={toggleSound}
        onHelp={() => openPanel("help")}
        onAchievements={() => openPanel("achievements")}
      />

      <Dock
        found={found}
        activeId={openId}
        scene={scene}
        onOpen={openFromDock}
        onToggleScene={toggleSceneMode}
      />

      {scene === "3d" && !threeLoading && intro === "done" && !openId && !panel && (
        <div className="fixed bottom-28 right-4 z-30 flex flex-col items-end gap-2" dir="rtl">
          <button
            type="button"
            onClick={toggleThreePlay}
            aria-pressed={threePlay}
            className={`rounded-full px-4 py-2 font-ui text-xs shadow-lg backdrop-blur-md transition active:scale-95 ${
              threePlay
                ? "border border-paper/15 bg-night/75 text-paper/90 hover:bg-night/90"
                : "bg-gold text-night hover:bg-gold-light"
            }`}
          >
            {threePlay ? COPY.scene.playExit : COPY.scene.play}
          </button>
          {!threePlay && (
            <button
              type="button"
              onClick={() => setThreeFocus((f) => (f === "room" ? "bed" : "room"))}
              className="rounded-full border border-paper/15 bg-night/75 px-4 py-2 font-ui text-xs text-paper/90 shadow-lg backdrop-blur-md transition hover:bg-night/90 active:scale-95"
            >
              {threeFocus === "room" ? COPY.scene.bedFocus : COPY.scene.bedBack}
            </button>
          )}
        </div>
      )}

      <Toast toast={toast} />

      {debug && (
        <div
          dir="ltr"
          className="pointer-events-none fixed bottom-24 left-3 z-50 rounded bg-black/80 px-2 py-1 font-mono text-[10px] text-lime-300"
        >
          debug · {mode} · {scene} · {foundFeatures}/{total} · {found.size} secrets
        </div>
      )}

      <Overlay
        open={Boolean(open)}
        title={open?.title ?? ""}
        eyebrow={eyebrow}
        variant={open && PAPER_FEATURES.has(open.id) ? "paper" : "night"}
        onClose={closeFeature}
      >
        {open && (
          <FeatureContent key={open.id} id={open.id} onClose={closeFeature} onNavigate={navigateFeature} />
        )}
      </Overlay>

      <AchievementsPanel open={panel === "achievements"} onClose={() => setPanel(null)} />
      <HelpPanel
        open={panel === "help"}
        onClose={() => setPanel(null)}
        mode={mode}
        scene={scene}
        soundOn={soundOn}
        onToggleMode={toggleMode}
        onToggleScene={toggleSceneMode}
        onToggleSound={toggleSound}
        onReset={doReset}
      />

      {/* شاشة تحميل الغرفة ثلاثية الأبعاد */}
      <AnimatePresence>
        {scene === "3d" && threeLoading && (
          <motion.div
            key="three-loading"
            className="fixed inset-0 z-40 grid place-items-center bg-night/92 px-6 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="w-full max-w-xs text-center" dir="rtl">
              <div className="relative mx-auto mb-5 h-16 w-16">
                <span className="absolute inset-0 rounded-2xl border border-gold/25" />
                <span className="absolute inset-0 animate-spin-slow rounded-2xl border-2 border-transparent border-t-gold-light" />
                <span className="absolute inset-0 grid place-items-center text-2xl" aria-hidden>
                  🧊
                </span>
              </div>
              <p className="font-title text-2xl text-paper">{COPY.scene.loadingTitle}</p>
              <p className="mt-2 font-ui text-xs leading-6 text-paper/55">{COPY.scene.loadingNote}</p>
              <button
                type="button"
                onClick={backTo2D}
                className="mt-5 rounded-full bg-paper/10 px-5 py-2 font-ui text-xs text-paper/85 transition hover:bg-paper/20 active:scale-95"
              >
                {COPY.scene.loadingCancel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {intro === "playing" && <IntroScene key="intro" onDone={finishIntro} />}
      </AnimatePresence>
    </main>
  );
}
