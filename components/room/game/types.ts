export type GameCommand =
  | "jump"
  | "sit"
  | "sleep"
  | "punch"
  | "kiss"
  | "hug"
  | "wave"
  | "interact"
  | "camera"
  | "computer";

export type LozaMode =
  | "idle"
  | "walk"
  | "run"
  | "sit"
  | "sleep"
  | "punch"
  | "kiss"
  | "hug"
  | "wave"
  | "interact";

export type KokaReactionKind = "idle" | "hit" | "kiss" | "hug" | "sleep" | "wave";

export type HeldCompanion = "panda" | "duck" | null;

export type AnchorTarget = {
  kind: "chair" | "bed" | "cuddle";
  x: number;
  z: number;
  rotY: number;
  yOffset: number;
  exitX: number;
  exitZ: number;
};

export type LozaRuntime = {
  mode: LozaMode;
  modeStarted: number;
  walkPhase: number;
  moving: boolean;
  speed: number;
  /** Horizontal velocity in world units/second — owned by the controller. */
  velX: number;
  velZ: number;
  nearKoka: boolean;
  airborne: boolean;
  jumpY: number;
  jumpVel: number;
  punchLanded: boolean;
  kissLanded: boolean;
  hugLanded: boolean;
  held: HeldCompanion;
  anchor: AnchorTarget | null;
  lift: number;
  cuddle: boolean;
  /** العنصر اللي لوزة بتلف نحوه لحظة التفاعل. */
  lookTarget: { x: number; z: number } | null;
  /** كم ثانية باقية على تثبيت النظر على lookTarget. */
  lookHold: number;
  /** آخر موضع محفوظ اتسترجع خلاص؟ */
  restored: boolean;
  /** طلب تفاعل جاي من الـHUD/العالم، بيتنفّذ في الفريم الجاي. */
  pendingInteract: boolean;
  /** اتطلب فتح الكمبيوتر — بيستنى لما تقعد على الكرسي فعليًا. */
  computerPending: boolean;
};

export type CameraView = "first" | "third";

export type CameraState = {
  yaw: number;
  pitch: number;
  view: CameraView;
  /** Third-person boom length multiplier; 1 is the tuned default. */
  zoom: number;
  /** الكاميرا ماسكة على شاشة الكمبيوتر (وضع الديسكتوب). */
  desk: boolean;
};

export type CameraStateRef = { current: CameraState };

export type KokaReaction = {
  kind: KokaReactionKind;
  started: number;
  id: number;
};

export type KokaLine = { text: string; id: number; kind: "hit" | "kiss" | "hug" | "sleep" };

export type CommandRef = { current: GameCommand | null };
export type RuntimeRef = { current: LozaRuntime };
export type KokaReactionRef = { current: KokaReaction };

/** كوكا ثابت في مكانه داخل موديل الغرفة. */
export const KOKA_POSITION = { x: 1.0125, z: -1.895 } as const;

/** أقل مسافة تسمح بلوزة إنها تفاعل مع كوكا. */
export const INTERACT_DISTANCE = 1.35;

/** ارتفاع مركز نود لوزة في الموديل الأصلي (الرجلين عند الأرض). */
export const LOZA_CENTER_HEIGHT = 0.8298876467192512;

export function createLozaRuntime(): LozaRuntime {
  return {
    mode: "idle",
    modeStarted: 0,
    walkPhase: 0,
    moving: false,
    speed: 0,
    velX: 0,
    velZ: 0,
    nearKoka: false,
    airborne: false,
    jumpY: 0,
    jumpVel: 0,
    punchLanded: false,
    kissLanded: false,
    hugLanded: false,
    held: null,
    anchor: null,
    lift: 0,
    cuddle: false,
    lookTarget: null,
    lookHold: 0,
    restored: false,
    pendingInteract: false,
    computerPending: false,
  };
}

export function createCameraState(): CameraState {
  return { yaw: 0, pitch: 0.2, view: "third", zoom: 1, desk: false };
}

export function createKokaReaction(): KokaReaction {
  return { kind: "idle", started: 0, id: 0 };
}

export function distanceToKoka(x: number, z: number) {
  return Math.hypot(x - KOKA_POSITION.x, z - KOKA_POSITION.z);
}
