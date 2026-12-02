import type { LozaMode, LozaRuntime } from "./types";

/**
 * State Machine واضحة لحركة لوزة. القواعد هنا مرة واحدة، والـ controller
 * بيسألها بدل ما يكرر شروط متفرقة.
 *
 * idle ──walk── run ──jump── fall ──land── idle
 *   │               └─ sit / sleep (بـanchor) ─ interact ─ react (punch/kiss/hug/wave)
 */

export type LozaState = LozaMode;

/** حالات بتخلص لوحدها بعد مدة. */
export const ONE_SHOT_SECONDS: Partial<Record<LozaMode, number>> = {
  punch: 0.92,
  kiss: 1.9,
  hug: 2.05,
  wave: 1.35,
  interact: 0.85,
};

/** حالات قعدة/نوم مربوطة بـInteraction Anchor. */
export const POSE_STATES: ReadonlySet<LozaMode> = new Set(["sit", "sleep"]);

/** حالات حركة أرضية بتتحدد من السرعة. */
export const LOCOMOTION_STATES: ReadonlySet<LozaMode> = new Set(["idle", "walk", "run"]);

export function isActionState(mode: LozaMode) {
  return ONE_SHOT_SECONDS[mode] !== undefined;
}

export function isPoseState(mode: LozaMode) {
  return POSE_STATES.has(mode);
}

export function isLocomotionState(mode: LozaMode) {
  return LOCOMOTION_STATES.has(mode);
}

/**
 * هل نقدر نبدأ أكشن جديد دلوقتي؟ ممنوع في الهوا، أو في anchor،
 * أو وأكشن تاني شغال.
 */
export function canStartAction(runtime: LozaRuntime) {
  return !runtime.airborne && !runtime.anchor && !isActionState(runtime.mode);
}

/** الحركة الأرضية من السرعة — مصدر واحد للحقيقة. */
export function locomotionMode(speed: number, running: boolean): LozaMode {
  if (speed <= 0.06) return "idle";
  return running ? "run" : "walk";
}

/**
 * الأكشن خلص؟ بنقارن الزمن المنقضي بالمدة المعرّفة،
 * وبنرجّع حالة مناسبة (idle أو قعدة/نوم لو لسه في anchor).
 */
export function actionFinished(runtime: LozaRuntime, elapsed: number) {
  const duration = ONE_SHOT_SECONDS[runtime.mode];
  if (duration === undefined) return false;
  if (runtime.mode === "interact") return elapsed > 0.3;
  return elapsed > duration;
}

/** أقرب حالة مريحة بعد ما الأكشن يخلص. */
export function settleState(runtime: LozaRuntime): LozaMode {
  if (runtime.anchor?.kind === "chair") return "sit";
  if (runtime.anchor?.kind === "bed" || runtime.anchor?.kind === "cuddle") return "sleep";
  return "idle";
}
