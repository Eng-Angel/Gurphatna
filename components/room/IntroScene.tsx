"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { Howl } from "howler";
import { COPY } from "@/data/copy";
import { OUR_SONGS } from "@/data/music";
import { armAudio, pauseAmbient, resumeAmbient, setMuted } from "@/lib/sound";
import { useStore } from "@/lib/store";

type Phase = "welcome" | "curtain" | "message" | "enter";

const EASE = [0.22, 1, 0.36, 1] as const;
const WELCOME_MS = 5200;
const WELCOME_REDUCED_MS = 1200;
const CURTAIN_HOLD_MS = 2100;
const CURTAIN_REDUCED_HOLD_MS = 120;
const CURTAIN_OPEN_MS = 1850;
const CURTAIN_OPEN_REDUCED_MS = 350;
const MESSAGE_END_HOLD_MS = 1200;
const MESSAGE_END_REDUCED_HOLD_MS = 200;

const EHSASY_MAAK_SRC =
  OUR_SONGS.find((song) => song.id === "ehsasy-maak")?.src ??
  "/music/Albumaty.Com_ramy_sbri_ehsasy_maak.mp3";

const PARTICLES = Array.from({ length: 26 }, (_, index) => index);

function CinematicBackground() {
  return (
    <>
      <img
        src="/room/night.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-[3px]"
        draggable={false}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-night/82 via-night/58 to-night/96" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(1200px_700px_at_50%_-10%,rgba(196,146,58,.18),transparent_62%),radial-gradient(800px_600px_at_50%_110%,rgba(207,88,120,.14),transparent_65%)]"
        aria-hidden
      />
    </>
  );
}

function CinematicParticles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((index) => (
        <span
          key={index}
          className="cinematic-particle"
          style={{
            left: `${(index * 37 + 11) % 100}%`,
            top: `${(index * 53 + 7) % 100}%`,
            animationDelay: `${(index % 13) * 0.37}s`,
            animationDuration: `${8 + (index % 6) * 1.25}s`,
          }}
        />
      ))}
    </div>
  );
}

function WelcomeScene({ onComplete, reduced }: { onComplete: () => void; reduced: boolean }) {
  const title = COPY.intro.title;
  const words = title.split(/\s+/).filter(Boolean);
  const wordStagger = reduced ? 0 : 0.14;
  const wordDuration = reduced ? 0.22 : 0.92;
  const wordDelay = reduced ? 0.04 : 0.36;

  useEffect(() => {
    const timer = window.setTimeout(onComplete, reduced ? WELCOME_REDUCED_MS : WELCOME_MS);
    return () => window.clearTimeout(timer);
  }, [onComplete, reduced]);

  return (
    <motion.div
      key="scene-welcome"
      className="fixed inset-0 z-50 overflow-hidden bg-night px-5 py-8 text-center sm:px-8"
      initial={{ opacity: 0, scale: 1.025, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 1.05, y: -12, filter: "blur(12px)" }}
      transition={{ duration: reduced ? 0.24 : 0.95, ease: EASE }}
      aria-label={title}
    >
      <CinematicBackground />
      <CinematicParticles />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(246,236,214,.09),transparent_48%)]" aria-hidden />

      <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center">
        <motion.div
          className="relative max-w-5xl px-3"
          style={{ perspective: 1100, transformStyle: "preserve-3d" }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
        >
          <motion.h1
            dir="rtl"
            lang="ar"
            className="font-title text-[clamp(2.25rem,7vw,5.5rem)] font-bold leading-[1.42] text-paper"
            style={{
              textShadow:
                "0 1px 0 rgba(255,255,255,.28), 0 18px 55px rgba(0,0,0,.62), 0 0 42px rgba(196,146,58,.22)",
              transformStyle: "preserve-3d",
            }}
          >
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                <motion.span
                  className="inline-block whitespace-nowrap will-change-transform"
                  style={{ transformStyle: "preserve-3d", transformOrigin: "50% 65%" }}
                  initial={
                    reduced
                      ? { opacity: 0, y: 0, rotateX: 0, filter: "blur(0px)", scale: 1 }
                      : { opacity: 0, y: 34, z: -80, rotateX: 18, filter: "blur(12px)", scale: 0.92 }
                  }
                  animate={{ opacity: 1, y: 0, z: 0, rotateX: 0, filter: "blur(0px)", scale: 1 }}
                  transition={{
                    duration: wordDuration,
                    delay: wordDelay + index * wordStagger,
                    ease: EASE,
                  }}
                >
                  {word}
                </motion.span>
                {index < words.length - 1 ? " " : null}
              </span>
            ))}
          </motion.h1>

          <motion.div
            className="mx-auto mt-7 h-px w-28 bg-gradient-to-r from-transparent via-gold-light to-transparent"
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: reduced ? 0.2 : 1.1, delay: reduced ? 0.08 : 1.25, ease: EASE }}
            style={{ transformOrigin: "center" }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

function CurtainPanel({
  side,
  open,
  reduced,
  onComplete,
}: {
  side: "left" | "right";
  open: boolean;
  reduced: boolean;
  onComplete?: () => void;
}) {
  const isLeft = side === "left";
  const closedX = 0;
  const openX = isLeft ? "-100%" : "100%";
  const initialX = reduced ? closedX : isLeft ? "-5%" : "5%";

  return (
    <motion.div
      aria-hidden
      className={[
        "absolute inset-y-0 w-1/2 overflow-hidden",
        isLeft ? "left-0" : "right-0",
        isLeft ? "rounded-r-[2rem]" : "rounded-l-[2rem]",
      ].join(" ")}
      style={{
        willChange: "transform, opacity",
        background:
          "linear-gradient(90deg, rgba(255,255,255,.07), transparent 18%, rgba(0,0,0,.34) 100%), repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 2px, transparent 2px 12px), linear-gradient(180deg, #451b2a 0%, #2b1220 48%, #170c14 100%)",
        boxShadow: isLeft
          ? "inset -28px 0 55px rgba(0,0,0,.48), 18px 0 55px rgba(0,0,0,.35)"
          : "inset 28px 0 55px rgba(0,0,0,.48), -18px 0 55px rgba(0,0,0,.35)",
      }}
      initial={{ x: initialX, opacity: 0 }}
      animate={{ x: open ? openX : closedX, opacity: 1 }}
      transition={{
        duration: reduced ? CURTAIN_OPEN_REDUCED_MS / 1000 : CURTAIN_OPEN_MS / 1000,
        ease: EASE,
      }}
      onAnimationComplete={onComplete}
    >
      <div
        className={[
          "absolute inset-y-0 w-10 bg-gradient-to-b from-gold-light/50 via-gold/20 to-gold-light/40",
          isLeft ? "right-0" : "left-0",
        ].join(" ")}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(232,192,122,.12),transparent_45%)]" />
    </motion.div>
  );
}

function CurtainScene({ onOpened, reduced }: { onOpened: () => void; reduced: boolean }) {
  const [open, setOpen] = useState(false);
  const openedRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), reduced ? CURTAIN_REDUCED_HOLD_MS : CURTAIN_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const handlePanelComplete = useCallback(() => {
    if (!open || openedRef.current) return;
    openedRef.current = true;
    onOpened();
  }, [onOpened, open]);

  return (
    <motion.div
      key="scene-curtain"
      className="fixed inset-0 z-50 overflow-hidden bg-night"
      initial={{ opacity: 0, scale: 1.01 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0.2 : 0.75, ease: EASE } }}
      transition={{ duration: reduced ? 0.22 : 0.85, ease: EASE }}
      role="presentation"
    >
      <CinematicBackground />
      <CinematicParticles />

      {/* Decorative center light revealed by the curtains. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(246,236,214,.18),transparent_52%)]"
      />

      <CurtainPanel side="left" open={open} reduced={reduced} onComplete={handlePanelComplete} />
      <CurtainPanel side="right" open={open} reduced={reduced} />
    </motion.div>
  );
}

const messageContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.3,
      delayChildren: 0.18,
    },
  },
};

function PersonalMessage({
  message,
  onComplete,
  reduced,
}: {
  message: string;
  onComplete: () => void;
  reduced: boolean;
}) {
  const musicRef = useRef<Howl | null>(null);
  const completeTimerRef = useRef<number | undefined>(undefined);
  const completedRef = useRef(false);
  const soundOn = useStore((s) => s.soundOn);

  // Split only for choreography. The original `message` remains untouched, and
  // rendered paragraphs preserve all words, punctuation, and line breaks.
  const paragraphs = useMemo(() => message.split(/\r?\n\r?\n/).filter((part) => part.length > 0), [message]);

  const paragraphVariants = useMemo<Variants>(
    () => ({
      hidden: { opacity: 0, y: reduced ? 0 : 24, filter: reduced ? "blur(0px)" : "blur(8px)", scale: reduced ? 1 : 0.985 },
      visible: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        scale: 1,
        transition: { duration: reduced ? 0.22 : 1.18, ease: EASE },
      },
    }),
    [reduced],
  );

  const containerVariants = useMemo<Variants>(
    () => ({
      ...messageContainerVariants,
      visible: {
        transition: {
          staggerChildren: reduced ? 0 : 0.32,
          delayChildren: reduced ? 0 : 0.18,
        },
      },
    }),
    [reduced],
  );

  useEffect(() => {
    armAudio();
    pauseAmbient();

    const music = new Howl({
      src: [EHSASY_MAAK_SRC],
      volume: 0.52,
      html5: true,
      preload: true,
    });

    musicRef.current = music;
    music.play();

    return () => {
      music.stop();
      music.unload();
      musicRef.current = null;
      resumeAmbient();
    };
  }, []);

  useEffect(() => {
    setMuted(!soundOn);
  }, [soundOn]);

  const handleMessageComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    completeTimerRef.current = window.setTimeout(
      onComplete,
      reduced ? MESSAGE_END_REDUCED_HOLD_MS : MESSAGE_END_HOLD_MS,
    );
  }, [onComplete, reduced]);

  useEffect(() => {
    return () => {
      if (completeTimerRef.current) window.clearTimeout(completeTimerRef.current);
    };
  }, []);

  return (
    <motion.div
      key="scene-personal-message"
      className="fixed inset-0 z-50 overflow-hidden bg-night px-4 py-6 sm:px-8 sm:py-10"
      initial={{ opacity: 0, scale: 1.015, filter: "blur(8px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.985, filter: "blur(8px)" }}
      transition={{ duration: reduced ? 0.22 : 1.05, ease: EASE }}
    >
      <CinematicBackground />
      <CinematicParticles />

      <section
        dir="rtl"
        lang="ar"
        className="relative z-10 mx-auto flex h-[100dvh] max-w-3xl flex-col justify-center"
        aria-label="الرسالة الشخصية"
      >
        <div className="rounded-[2rem] bg-[rgba(20,16,38,.05)] p-1.5 ring-1 ring-gold/20">
          <div className="max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-[calc(2rem-0.375rem)] bg-night-soft/78 p-5 shadow-[0_30px_90px_-40px_rgba(0,0,0,.9),inset_0_1px_1px_rgba(255,255,255,.08)] ring-1 ring-paper/10 backdrop-blur-md sm:p-8">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              onAnimationComplete={handleMessageComplete}
              className="space-y-5"
            >
              {paragraphs.map((paragraph, index) => (
                <motion.p
                  key={`${index}-${paragraph.slice(0, 24)}`}
                  variants={paragraphVariants}
                  className="whitespace-pre-wrap break-words font-poem text-[clamp(1.02rem,2.4vw,1.32rem)] leading-[2.05] text-paper/95"
                  style={{ textShadow: "0 1px 12px rgba(0,0,0,.35)" }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

function EnterMuseumScene({ onDone, reduced }: { onDone: () => void; reduced: boolean }) {
  const ctaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => ctaRef.current?.focus(), reduced ? 80 : 420);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <motion.div
      key="scene-enter-museum"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-night px-5 py-8 text-center"
      initial={{ opacity: 0, scale: 1.02, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 1.04, filter: "blur(12px)" }}
      transition={{ duration: reduced ? 0.22 : 1.0, ease: EASE }}
      role="dialog"
      aria-modal="true"
      aria-label={COPY.intro.cta}
    >
      <CinematicBackground />
      <CinematicParticles />

      <motion.div
        className="relative z-10 max-w-2xl"
        initial={{ opacity: 0, y: 22, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduced ? 0.22 : 0.9, delay: reduced ? 0 : 0.18, ease: EASE }}
      >
        <motion.button
          ref={ctaRef}
          type="button"
          onClick={onDone}
          aria-label={COPY.intro.cta}
          className="group relative w-full rounded-full bg-gradient-to-b from-[#e8c07a] via-[#d9a94f] to-[#b47d27] px-8 py-5 font-title text-[clamp(1.45rem,4vw,2.25rem)] font-bold text-[#241a2e] shadow-[0_24px_70px_-24px_rgba(196,146,58,.85),inset_0_1px_1px_rgba(255,255,255,.45)] ring-1 ring-gold-light/45 transition active:scale-[0.98]"
          whileHover={reduced ? undefined : { scale: 1.025, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="relative z-10">{COPY.intro.cta}</span>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_-20%,rgba(255,255,255,.35),transparent_55%)] opacity-70 transition group-hover:opacity-100"
          />
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

export default function IntroScene({ message, onDone }: { message: string; onDone: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>("welcome");

  const goToCurtain = useCallback(() => setPhase("curtain"), []);
  const goToMessage = useCallback(() => setPhase("message"), []);
  const goToEnter = useCallback(() => setPhase("enter"), []);

  return (
    <AnimatePresence mode="wait">
      {phase === "welcome" && <WelcomeScene onComplete={goToCurtain} reduced={reduced} />}

      {phase === "curtain" && <CurtainScene onOpened={goToMessage} reduced={reduced} />}

      {phase === "message" && <PersonalMessage message={message} onComplete={goToEnter} reduced={reduced} />}

      {phase === "enter" && <EnterMuseumScene onDone={onDone} reduced={reduced} />}
    </AnimatePresence>
  );
}
