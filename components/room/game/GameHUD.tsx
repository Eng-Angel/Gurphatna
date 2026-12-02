"use client";

import { AnimatePresence, motion } from "framer-motion";
import { COPY } from "@/data/copy";
import {
  INTERACTABLE_BY_ID,
  interactableAction,
  type InteractableId,
} from "./interactables";
import type {
  CameraView,
  GameCommand,
  HeldCompanion,
  LozaMode,
} from "./types";

const POSE_LABEL: Record<LozaMode, string> = {
  idle: COPY.game.pose.idle,
  walk: COPY.game.pose.walk,
  run: COPY.game.pose.run,
  sit: COPY.game.pose.sit,
  sleep: COPY.game.pose.sleep,
  punch: COPY.game.pose.punch,
  kiss: COPY.game.pose.kiss,
  hug: COPY.game.pose.hug,
  wave: COPY.game.pose.wave,
  interact: COPY.game.pose.interact,
};

const HELD_LABEL: Record<Exclude<HeldCompanion, null>, string> = {
  panda: "الباندا 🐼",
  duck: "البطة 🦆",
};

export function GameHUD({
  visible,
  near,
  meter,
  pose,
  hint,
  nearest,
  held,
  cameraView,
  onCommand,
}: {
  visible: boolean;
  near: boolean;
  meter: number;
  pose: LozaMode;
  hint: string | null;
  nearest: InteractableId | null;
  held: HeldCompanion;
  cameraView: CameraView;
  onCommand: (command: GameCommand) => void;
}) {
  if (!visible) return null;

  const rounded = Math.round(meter);
  const sleeping = pose === "sleep";
  const item = nearest ? INTERACTABLE_BY_ID.get(nearest) ?? null : null;
  const dropInstead = Boolean(held) && nearest !== held;
  const interactLabel = sleeping
    ? "اصحي من النوم"
    : dropInstead
      ? "نزّلي اللي في إيدك"
      : item
        ? item.id === "koka"
          ? "احضني كوكا"
          : item.kind === "companion"
            ? held === item.id
              ? "نزّليها"
              : "شيليها"
            : interactableAction(item)
        : held
          ? "نزّلي اللي في إيدك"
          : null;
  const contextIcon = sleeping ? "😴" : item?.icon ?? "✋";

  const actions: {
    command: GameCommand;
    icon: string;
    label: string;
    keyHint: string;
    tone: "normal" | "love" | "hit";
    dimmed: boolean;
  }[] = [
    {
      command: "interact",
      icon: "✋",
      label: "تفاعل",
      keyHint: "E",
      tone: "normal",
      dimmed: !nearest && !held && !sleeping,
    },
    { command: "jump", icon: "🦘", label: COPY.game.actions.jump, keyHint: "Space", tone: "normal", dimmed: false },
    {
      command: "camera",
      icon: cameraView === "first" ? "👁️" : "🎥",
      label: cameraView === "first" ? "أول" : "ثالث",
      keyHint: "V",
      tone: "normal",
      dimmed: false,
    },
    { command: "sit", icon: "🪑", label: COPY.game.actions.sit, keyHint: "C", tone: "normal", dimmed: false },
    { command: "sleep", icon: "😴", label: COPY.game.actions.sleep, keyHint: "X", tone: "normal", dimmed: false },
    { command: "wave", icon: "👋", label: COPY.game.actions.wave, keyHint: "Q", tone: "normal", dimmed: false },
    { command: "hug", icon: "🤗", label: COPY.game.actions.hug, keyHint: "G", tone: "love", dimmed: !near },
    { command: "kiss", icon: "💋", label: COPY.game.actions.kiss, keyHint: "F", tone: "love", dimmed: !near },
    { command: "punch", icon: "👊", label: COPY.game.actions.punch, keyHint: "J", tone: "hit", dimmed: !near },
  ];

  return (
    <>
      <div
        className="pointer-events-none fixed left-1/2 top-[4.75rem] z-40 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2"
        dir="rtl"
      >
        <div className="glass rounded-2xl px-3.5 py-2.5 shadow-[0_12px_34px_rgba(0,0,0,0.32)]">
          <div className="flex items-center justify-between gap-3 font-ui text-[11px]">
            <span className="flex items-center gap-1.5 text-paper/90">
              <span aria-hidden>💗</span>
              {COPY.game.meterLabel}
            </span>
            <span className="rounded-full bg-paper/10 px-2 py-0.5 text-[10px] text-paper/70">
              {POSE_LABEL[pose]}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper/10">
            <div
              className="h-full rounded-full bg-gradient-to-l from-rose to-gold-light transition-[width] duration-300"
              style={{ width: `${rounded}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between font-ui text-[9px] text-paper/45">
            <span>{rounded.toLocaleString("ar-EG")}٪</span>
            <span>{near ? COPY.game.nearShort : COPY.game.farShort}</span>
          </div>

          {(interactLabel || held || nearest) && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-gold/20 bg-night/45 px-2.5 py-1.5 font-ui text-[10px] text-paper/85">
              <span className="flex min-w-0 items-center gap-1.5">
                <span aria-hidden>{contextIcon}</span>
                <span className="truncate">
                  {sleeping
                    ? "نايمة… دوسي E تصحى"
                    : !dropInstead && nearest === "koka"
                      ? "كوكا قريب… E حضن · F بوسة · X ناموا مع بعض"
                      : interactLabel ?? "E نزّلي اللي في إيدك"}
                </span>
              </span>
              {held && (
                <span className="shrink-0 rounded-full bg-rose/20 px-2 py-0.5 text-[9px] text-rose">
                  شايلة {HELD_LABEL[held]}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-44 right-4 z-40 md:bottom-24" dir="rtl">
        <div className="glass grid grid-cols-3 gap-1.5 rounded-2xl p-2">
          {actions.map((action) => (
            <button
              key={action.command}
              type="button"
              onClick={() => onCommand(action.command)}
              aria-label={`${action.label} (${action.keyHint})`}
              aria-disabled={action.dimmed}
              title={`${action.label} — ${action.keyHint}`}
                              className={`group grid h-11 w-11 place-items-center rounded-xl border text-lg transition active:scale-90 ${
                action.command === "camera"
                  ? "border-lavender/45 bg-lavender/15 hover:bg-lavender/25"
                  : action.tone === "love"
                    ? "border-rose/45 bg-rose/20 hover:bg-rose/30"
                    : action.tone === "hit"
                      ? "border-gold/45 bg-gold/20 hover:bg-gold/30"
                      : "border-paper/15 bg-paper/[0.07] hover:bg-paper/15"
              } ${action.dimmed ? "opacity-40 grayscale" : ""}`}
            >
              <span aria-hidden>{action.icon}</span>
              <span className="mt-0.5 font-ui text-[8px] leading-none text-paper/70">{action.label}</span>
            </button>
          ))}
        </div>
        <p className="mt-1 text-center font-ui text-[9px] text-paper/45">{COPY.game.actionsHint}</p>
      </div>

      <div
        className={`pointer-events-none fixed bottom-28 left-1/2 z-30 hidden max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border px-3 py-1.5 text-center font-ui text-[10px] shadow-lg backdrop-blur-md md:block ${
          nearest || near
            ? "border-rose/40 bg-rose/15 text-paper"
            : "border-paper/10 bg-night/60 text-paper/55"
        }`}
        dir="rtl"
      >
        {sleeping
          ? "نايمة… دوسي E تصحى"
          : !dropInstead && nearest === "koka"
            ? COPY.game.nearPrompt
            : nearest || held
              ? `${contextIcon} ${interactLabel ?? "تفاعلي"} — دوسي E`
              : near
                ? COPY.game.nearPrompt
                : COPY.game.explorePrompt}
      </div>

      <AnimatePresence>
        {hint && (
          <motion.div
            key={hint}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed left-1/2 top-[12.6rem] z-40 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl border border-gold/30 bg-night/85 px-4 py-2 text-center font-ui text-[11px] leading-6 text-paper/90 shadow-xl backdrop-blur-md"
            dir="rtl"
          >
            {hint}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
