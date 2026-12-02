"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COPY } from "@/data/copy";
import { playGameSfx } from "./game/gameAudio";
import {
  INTERACTABLE_BY_ID,
  findNearestInteractable,
  type InteractableId,
} from "./game/interactables";
import {
  INTERACT_DISTANCE,
  KOKA_POSITION,
  distanceToKoka,
  type AnchorTarget,
  type CameraStateRef,
  type CommandRef,
  type GameCommand,
  type KokaReactionRef,
  type LozaMode,
  type LozaRuntime,
} from "./game/types";
import { resolveCollision } from "./game/world";
import {
  actionFinished,
  isActionState,
  isPoseState,
  locomotionMode,
  settleState,
} from "./game/state";

export type LozaInput = {
  x: number;
  z: number;
  run: boolean;
};

export type LozaRef = { current: THREE.Object3D | null };
export type LozaInputRef = { current: LozaInput };

export function createLozaInput(): LozaInput {
  return { x: 0, z: 0, run: false };
}

const WALK_SPEED = 1.55;
const RUN_SPEED = 2.95;
/** Rate at which the character reaches its target velocity. */
const ACCEL_LAMBDA = 11;
/** Rate at which it coasts to a stop — quicker than accelerating, so it feels crisp. */
const DECEL_LAMBDA = 15;
const TURN_LAMBDA = 11;
/** Below this speed a character counts as standing still. */
const MOVE_EPSILON = 0.06;
const GRAVITY = 12.5;
const JUMP_VELOCITY = 3.55;
/** أقل مدة نقعد/نام فيها قبل ما أي حركة تطلّعنا (تمنع القعدة بالغلط). */
const ANCHOR_GRACE = 0.28;

/**
 * أرقام الـanchors محسوبة على أبعاد الأثاث الحقيقية في الموديل:
 * قعدة الكرسي سطحه 0.54، مرتبة السرير 0.67، وكوكا/لوزة نايمين
 * على الأرض.
 */
const CHAIR_ANCHOR: AnchorTarget = {
  kind: "chair",
  x: -1.15,
  z: -1.4,
  rotY: Math.PI / 2,
  yOffset: -0.22,
  exitX: -1.15,
  exitZ: -0.78,
};

const BED_ANCHOR: AnchorTarget = {
  kind: "bed",
  x: 1.8,
  z: 1.7,
  rotY: Math.PI,
  // Rolled 90° onto the mattress, whose top sits at ~0.68.
  yOffset: -0.04,
  exitX: 1.8,
  exitZ: 0.56,
};

const CUDDLE_ANCHOR: AnchorTarget = {
  kind: "cuddle",
  x: 1.12,
  z: -1.2,
  rotY: 0,
  yOffset: -0.58,
  exitX: 1.45,
  exitZ: -0.86,
};

function nearItem(id: InteractableId, x: number, z: number) {
  const item = INTERACTABLE_BY_ID.get(id);
  if (!item) return false;
  return Math.hypot(item.x - x, item.z - z) <= item.radius + 0.08;
}

const MOVE_KEYS = new Set([
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "shift",
]);

const ACTION_KEYS: Record<string, GameCommand> = {
  " ": "jump",
  spacebar: "jump",
  c: "sit",
  x: "sleep",
  e: "interact",
  f: "kiss",
  g: "hug",
  j: "punch",
  q: "wave",
  v: "camera",
};

function isTypingTarget(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  if (!element) return false;
  return element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.isContentEditable;
}

function faceAngle(x: number, z: number) {
  const dx = KOKA_POSITION.x - x;
  const dz = KOKA_POSITION.z - z;
  return Math.atan2(-dz, dx);
}

function turnTowards(current: number, target: number, lambda: number, dt: number) {
  const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + difference * Math.min(1, lambda * dt);
}

export function useLozaKeyboard(
  inputRef: LozaInputRef,
  enabled: boolean,
  onCommand?: (command: GameCommand) => void,
) {
  const commandRef = useRef(onCommand);
  commandRef.current = onCommand;

  useEffect(() => {
    const reset = () => {
      inputRef.current.x = 0;
      inputRef.current.z = 0;
      inputRef.current.run = false;
    };

    if (!enabled) {
      reset();
      return;
    }

    const pressed = new Set<string>();

    const sync = () => {
      const left = pressed.has("a") || pressed.has("arrowleft");
      const right = pressed.has("d") || pressed.has("arrowright");
      const up = pressed.has("w") || pressed.has("arrowup");
      const down = pressed.has("s") || pressed.has("arrowdown");
      inputRef.current.x = (right ? 1 : 0) - (left ? 1 : 0);
      inputRef.current.z = (down ? 1 : 0) - (up ? 1 : 0);
      inputRef.current.run = pressed.has("shift");
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const key = event.key.toLowerCase();
      const action = ACTION_KEYS[key];

      if (action) {
        event.preventDefault();
        if (!event.repeat) commandRef.current?.(action);
        return;
      }

      if (!MOVE_KEYS.has(key)) return;
      event.preventDefault();
      pressed.add(key);
      sync();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      pressed.delete(event.key.toLowerCase());
      sync();
    };

    const clear = () => {
      pressed.clear();
      sync();
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, [enabled, inputRef]);
}

export function LozaPlayer({
  lozaRef,
  inputRef,
  runtimeRef,
  commandRef,
  kokaReactionRef,
  cameraRef,
  enabled,
  onNearChange,
  onInteractableChange,
  onKokaEvent,
  onKokaGreeting,
  onCuddle,
  onHint,
  onModeChange,
  initialPose,
  onPoseChange,
  onSeated,
  collected,
}: {
  lozaRef: LozaRef;
  inputRef: LozaInputRef;
  runtimeRef: { current: LozaRuntime };
  commandRef: CommandRef;
  kokaReactionRef: KokaReactionRef;
  cameraRef: CameraStateRef;
  enabled: boolean;
  onNearChange?: (near: boolean) => void;
  onInteractableChange?: (id: InteractableId | null) => void;
  onKokaEvent?: (kind: "hit" | "kiss" | "hug") => void;
  onKokaGreeting?: () => void;
  onCuddle?: () => void;
  onHint?: (text: string) => void;
  onModeChange?: (mode: LozaMode) => void;
  initialPose?: { x: number; z: number; yaw: number } | null;
  onPoseChange?: (pose: { x: number; z: number; yaw: number }) => void;
  /** بيتنادى مرة واحدة لما لوزة تستقر قاعدة على كرسي الكمبيوتر. */
  onSeated?: () => void;
  /** النجوم اللي اتجمعت — عشان ما نفضلش نطالبها بنجمة خلصت. */
  collected?: readonly string[];
}) {
  const collectedRef = useRef<readonly string[]>(collected ?? []);
  collectedRef.current = collected ?? [];
  const lastNear = useRef<boolean | null>(null);
  const lastSaved = useRef(0);
  const lastGreeting = useRef(-Infinity);
  const lastInteractable = useRef<InteractableId | null | undefined>(undefined);

  useFrame((state, rawDelta) => {
    const loza = lozaRef.current;
    if (!loza) return;

    const runtime = runtimeRef.current;
    const delta = Math.min(rawDelta, 0.05);
    const now = state.clock.elapsedTime;

    // استرجاع آخر موضع آمن بعد فتح الغرفة من جديد.
    if (!runtime.restored) {
      runtime.restored = true;
      if (initialPose) {
        const safe = resolveCollision(initialPose.x, initialPose.z);
        loza.position.x = safe.x;
        loza.position.z = safe.z;
        loza.rotation.y = initialPose.yaw;
      }
    }

    const changeMode = (next: LozaMode) => {
      if (runtime.mode === next) return;
      runtime.mode = next;
      runtime.modeStarted = now;
      runtime.punchLanded = false;
      runtime.kissLanded = false;
      runtime.hugLanded = false;
      onModeChange?.(next);
    };

    // طلب التفاعل لازم يتنفّذ قبل ما نوقف التحكم، لأن لوحة المحتوى
    // بتقفل الحركة في نفس اللحظة اللي العنصر بيتفتح فيها.
    if (runtime.pendingInteract) {
      runtime.pendingInteract = false;
      if (!runtime.airborne && !isActionState(runtime.mode)) {
        changeMode("interact");
      }
    }

    // قعدة الكمبيوتر: بنستنى لحد ما تستقر على الكرسي، وبعدها بنفتح
    // الديسكتوب — عشان ما تتفتحش وهي لسه بتتحرك ناحية الكرسي.
    if (
      runtime.computerPending &&
      runtime.anchor?.kind === "chair" &&
      runtime.mode === "sit" &&
      now - runtime.modeStarted > 0.45
    ) {
      runtime.computerPending = false;
      onSeated?.();
    }

    if (!enabled) {
      inputRef.current.x = 0;
      inputRef.current.z = 0;
      inputRef.current.run = false;
      runtime.airborne = false;
      runtime.jumpY = 0;
      runtime.jumpVel = 0;
      runtime.moving = false;
      runtime.speed = 0;
      runtime.velX = 0;
      runtime.velZ = 0;
      lastNear.current = null;

      // لوزة تفضل باصة ناحية العنصر المفتوح.
      runtime.lookHold = Math.max(0, runtime.lookHold - delta);
      if (runtime.lookHold > 0 && runtime.lookTarget) {
        loza.rotation.y = turnTowards(
          loza.rotation.y,
          Math.atan2(
            -(runtime.lookTarget.z - loza.position.z),
            runtime.lookTarget.x - loza.position.x
          ),
          9,
          delta
        );
      }
      return;
    }

    const wakeKoka = () => {
      if (kokaReactionRef.current.kind === "sleep") {
        kokaReactionRef.current = {
          kind: "idle",
          started: now,
          id: kokaReactionRef.current.id + 1,
        };
      }
    };

    const wakeFromAnchor = () => {
      const anchor = runtime.anchor;
      if (anchor) {
        const safe = resolveCollision(anchor.exitX, anchor.exitZ);
        loza.position.x = safe.x;
        loza.position.z = safe.z;
        runtime.anchor = null;
        runtime.lift = 0;
      }
      if (runtime.cuddle) {
        runtime.cuddle = false;
        wakeKoka();
      }
      if (runtime.mode === "sit" || runtime.mode === "sleep") changeMode("idle");
    };

    const distance = distanceToKoka(loza.position.x, loza.position.z);
    const near = distance < INTERACT_DISTANCE;
    runtime.nearKoka = near;
    if (lastNear.current !== near) {
      const wasNear = lastNear.current === true;
      lastNear.current = near;
      onNearChange?.(near);

      // كوكا بيلوّح مرة كل فترة لما لوزة تظهر جنبه — مش كل مرة.
      if (
        near &&
        !wasNear &&
        now - lastGreeting.current > 28 &&
        kokaReactionRef.current.kind === "idle"
      ) {
        lastGreeting.current = now;
        kokaReactionRef.current = {
          kind: "wave",
          started: now,
          id: kokaReactionRef.current.id + 1,
        };
        onKokaGreeting?.();
      }
    }

    const input = inputRef.current;
    const magnitude = Math.min(1, Math.hypot(input.x, input.z));
    const command = commandRef.current;
    commandRef.current = null;

    const reaction = (kind: "hit" | "kiss" | "hug") => {
      kokaReactionRef.current = {
        kind,
        started: now,
        id: kokaReactionRef.current.id + 1,
      };
      onKokaEvent?.(kind);
    };

    const actionBusy = isActionState(runtime.mode);

    if (command) {
      if (command === "jump") {
        if (!runtime.airborne && !actionBusy) {
          if (runtime.anchor) wakeFromAnchor();
          else if (runtime.mode === "sit" || runtime.mode === "sleep") changeMode("idle");
          runtime.airborne = true;
          runtime.jumpVel = JUMP_VELOCITY;
          playGameSfx("jump");
        }
      } else if (command === "computer") {
        if (!runtime.airborne && !actionBusy) {
          if (runtime.anchor?.kind === "chair") {
            runtime.computerPending = true;
          } else if (nearItem("chair", loza.position.x, loza.position.z)) {
            // تقعد الأول بشكل طبيعي، وبعدين الشاشة تفتح.
            runtime.anchor = CHAIR_ANCHOR;
            runtime.computerPending = true;
            changeMode("sit");
            playGameSfx("land");
          } else {
            onHint?.(COPY.game.sitFar);
          }
        }
      } else if (command === "sit") {
        if (!runtime.airborne && !actionBusy) {
          if (runtime.anchor) {
            wakeFromAnchor();
          } else if (runtime.mode === "sit") {
            changeMode("idle");
          } else if (nearItem("chair", loza.position.x, loza.position.z)) {
            runtime.anchor = CHAIR_ANCHOR;
            changeMode("sit");
            playGameSfx("land");
          } else {
            onHint?.(COPY.game.sitFar);
          }
        }
      } else if (command === "sleep") {
        if (!runtime.airborne && !actionBusy) {
          if (runtime.mode === "sleep" || runtime.anchor) {
            wakeFromAnchor();
          } else if (nearItem("bed", loza.position.x, loza.position.z)) {
            runtime.anchor = BED_ANCHOR;
            runtime.cuddle = false;
            wakeKoka();
            changeMode("sleep");
            playGameSfx("land");
          } else if (near) {
            runtime.anchor = CUDDLE_ANCHOR;
            runtime.cuddle = true;
            changeMode("sleep");
            kokaReactionRef.current = {
              kind: "sleep",
              started: now,
              id: kokaReactionRef.current.id + 1,
            };
            playGameSfx("heart");
            onCuddle?.();
          } else {
            onHint?.(COPY.game.sleepFar);
          }
        }
      } else if (command === "punch") {
        if (!actionBusy) {
          if (!near) onHint?.(COPY.game.hintFar);
          else if (!runtime.airborne && !runtime.anchor) {
            playGameSfx("whoosh");
            changeMode("punch");
          }
        }
      } else if (command === "kiss") {
        if (!actionBusy) {
          if (!near) onHint?.(COPY.game.hintFar);
          else if (!runtime.airborne && !runtime.anchor) {
            changeMode("kiss");
            playGameSfx("heart");
          }
        }
      } else if (command === "hug") {
        if (!actionBusy) {
          if (!near) onHint?.(COPY.game.hintFar);
          else if (!runtime.airborne && !runtime.anchor) {
            changeMode("hug");
            playGameSfx("heart");
          }
        }
      } else if (command === "wave") {
        if (!actionBusy && !runtime.anchor) changeMode("wave");
      }
    }

    // أي حركة بتوقّظ لوزة وتطلّعها من السرير/الكرسي (بعد لحظة سماح)
    if (
      magnitude > 0.06 &&
      (runtime.anchor || runtime.mode === "sit" || runtime.mode === "sleep") &&
      now - runtime.modeStarted > ANCHOR_GRACE
    ) {
      wakeFromAnchor();
      if (runtime.mode === "sit" || runtime.mode === "sleep") changeMode("idle");
    }

    if (runtime.airborne) {
      runtime.jumpVel -= GRAVITY * delta;
      runtime.jumpY += runtime.jumpVel * delta;
      if (runtime.jumpY <= 0) {
        runtime.jumpY = 0;
        runtime.jumpVel = 0;
        runtime.airborne = false;
        playGameSfx("land");
      }
    }

    const actionElapsed = now - runtime.modeStarted;
    const actionLocked = isActionState(runtime.mode);

    if (runtime.mode === "punch" || runtime.mode === "kiss" || runtime.mode === "hug") {
      const minDistance = runtime.mode === "kiss" ? 0.56 : runtime.mode === "hug" ? 0.62 : 0.74;

      if (distance > minDistance) {
        const step = Math.min(distance - minDistance, 3.1 * delta);
        loza.position.x += ((KOKA_POSITION.x - loza.position.x) / distance) * step;
        loza.position.z += ((KOKA_POSITION.z - loza.position.z) / distance) * step;
      }

      loza.rotation.y = turnTowards(
        loza.rotation.y,
        faceAngle(loza.position.x, loza.position.z),
        18,
        delta
      );

      if (runtime.mode === "punch") {
        if (!runtime.punchLanded && actionElapsed >= 0.27) {
          runtime.punchLanded = true;
          reaction("hit");
        }
        if (actionElapsed > 0.92) changeMode("idle");
      } else if (runtime.mode === "kiss") {
        if (!runtime.kissLanded && actionElapsed >= 0.72) {
          runtime.kissLanded = true;
          reaction("kiss");
        }
        if (actionElapsed > 1.9) changeMode("idle");
      } else {
        if (!runtime.hugLanded && actionElapsed >= 0.55) {
          runtime.hugLanded = true;
          reaction("hug");
        }
        if (actionElapsed > 2.05) changeMode("idle");
      }
    } else if (actionFinished(runtime, actionElapsed)) {
      changeMode(settleState(runtime));
    }

    // النظر ناحية العنصر اللي لوزة لسه تفاعلت معاه.
    runtime.lookHold = Math.max(0, runtime.lookHold - delta);
    if (runtime.lookHold > 0 && runtime.lookTarget && !runtime.moving) {
      loza.rotation.y = turnTowards(
        loza.rotation.y,
        Math.atan2(
          -(runtime.lookTarget.z - loza.position.z),
          runtime.lookTarget.x - loza.position.x
        ),
        11,
        delta
      );
    }

    // تثبيت لوزة على الكرسي/السرير
    if (runtime.anchor) {
      const anchor = runtime.anchor;
      loza.position.x = THREE.MathUtils.damp(loza.position.x, anchor.x, 12, delta);
      loza.position.z = THREE.MathUtils.damp(loza.position.z, anchor.z, 12, delta);
      loza.rotation.y = turnTowards(loza.rotation.y, anchor.rotY, 12, delta);
      runtime.moving = false;
      runtime.speed = 0;
    } else {
      const poseLocked = isPoseState(runtime.mode);
      const canMove = !actionLocked && !poseLocked;

      // 1) Input -> a camera-relative direction. Movement direction is decided
      //    here and nowhere else.
      const cameraYaw = cameraRef.current.yaw;
      const inputLength = Math.hypot(input.x, input.z);
      const hasInput = canMove && inputLength > 0.08;

      let desiredX = 0;
      let desiredZ = 0;
      if (hasInput) {
        const nx = input.x / inputLength;
        const nz = input.z / inputLength;
        // W is always "away from the camera". Camera sits at +sin/+cos of yaw
        // around the character, so forward is the negative of that.
        desiredX = Math.sin(cameraYaw) * nz + Math.cos(cameraYaw) * nx;
        desiredZ = Math.cos(cameraYaw) * nz - Math.sin(cameraYaw) * nx;
      }

      // 2) Velocity: smooth acceleration, quicker deceleration. Exponential
      //    damping is frame-rate independent, unlike a fixed step per frame.
      const wantsRun = input.run && hasInput;
      const topSpeed = wantsRun ? RUN_SPEED : WALK_SPEED;
      const analog = THREE.MathUtils.clamp(inputLength, 0, 1);
      const targetVX = desiredX * topSpeed * analog;
      const targetVZ = desiredZ * topSpeed * analog;
      const lambda = hasInput ? ACCEL_LAMBDA : DECEL_LAMBDA;
      const blend = 1 - Math.exp(-lambda * delta);
      runtime.velX += (targetVX - runtime.velX) * blend;
      runtime.velZ += (targetVZ - runtime.velZ) * blend;
      if (Math.abs(runtime.velX) < 0.004) runtime.velX = 0;
      if (Math.abs(runtime.velZ) < 0.004) runtime.velZ = 0;

      const speed = Math.hypot(runtime.velX, runtime.velZ);
      runtime.speed = speed;
      runtime.moving = speed > MOVE_EPSILON;

      // 3) Physics: integrate, then slide along walls. Velocity is recomputed
      //    from the actual displacement so it never builds up into obstacles.
      if (runtime.moving) {
        const fromX = loza.position.x;
        const fromZ = loza.position.z;
        const resolved = resolveCollision(fromX + runtime.velX * delta, fromZ + runtime.velZ * delta);
        loza.position.x = resolved.x;
        loza.position.z = resolved.z;
        if (delta > 0) {
          runtime.velX = (resolved.x - fromX) / delta;
          runtime.velZ = (resolved.z - fromZ) / delta;
        }
        const actualSpeed = Math.hypot(runtime.velX, runtime.velZ);
        runtime.speed = actualSpeed;
        runtime.moving = actualSpeed > MOVE_EPSILON;
      }

      // 4) Orientation: face where we are actually travelling. In first person
      //    the body follows the camera instead, so the view never fights it.
      if (canMove) {
        if (cameraRef.current.view === "first") {
          loza.rotation.y = turnTowards(
            loza.rotation.y,
            Math.PI / 2 + cameraYaw,
            TURN_LAMBDA,
            delta
          );
        } else if (runtime.moving) {
          const angle = Math.atan2(-runtime.velZ, runtime.velX);
          loza.rotation.y = turnTowards(loza.rotation.y, angle, TURN_LAMBDA, delta);
        }
      }

      // 5) Animation state from speed alone, so it stays decoupled from input.
      if (canMove) {
        runtime.walkPhase += delta * (runtime.speed > WALK_SPEED ? 14 : 9.5);
        const running = runtime.speed > (WALK_SPEED + RUN_SPEED) / 2;
        changeMode(locomotionMode(runtime.speed, running));
      }
    }

    const targetLift = runtime.anchor?.yOffset ?? 0;
    runtime.lift = THREE.MathUtils.damp(runtime.lift, targetLift, 8, delta);

    // حفظ آخر موضع آمن من غير ما نضرب الـlocalStorage كل frame.
    if (onPoseChange && now - lastSaved.current > 2.5) {
      lastSaved.current = now;
      onPoseChange({ x: loza.position.x, z: loza.position.z, yaw: loza.rotation.y });
    }
    // الارتفاع النهائي بيتحسب في CharacterAnimator (بما فيه النطة والميل).

    // البرومبت بيتحدّث حسب اللي لوزة واقفة قدامه
    let interactable: InteractableId | null = null;
    if (runtime.anchor?.kind === "chair") {
      interactable = "computer";
    } else if (runtime.anchor?.kind === "bed") {
      interactable = "bed";
    } else if (runtime.anchor?.kind === "cuddle") {
      interactable = "koka";
    } else {
      interactable = findNearestInteractable(
        loza.position.x,
        loza.position.z,
        loza.rotation.y,
        (item) => Boolean(item.collectible && collectedRef.current.includes(item.collectible))
      )?.id ?? null;
    }

    if (lastInteractable.current !== interactable) {
      lastInteractable.current = interactable;
      onInteractableChange?.(interactable);
    }
  });

  // لو الشاشة اتقفلت، بنمسي أي طلب قديم عشان ما تفتحش لوحدها تاني.
  useEffect(() => {
    if (enabled) return;
    runtimeRef.current.computerPending = false;
  }, [enabled, runtimeRef]);

  return null;
}

export function TouchJoystick({ inputRef, visible }: { inputRef: LozaInputRef; visible: boolean }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const [thumb, setThumb] = useState({ x: 0, y: 0 });
  const radius = 44;
  /** Anything inside this fraction of the radius is treated as "no input". */
  const deadZone = 0.16;

  const reset = useCallback(() => {
    active.current = false;
    setThumb({ x: 0, y: 0 });
    inputRef.current.x = 0;
    inputRef.current.z = 0;
    inputRef.current.run = false;
  }, [inputRef]);

  const move = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const base = baseRef.current;
      if (!base || !active.current) return;

      const rect = base.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      let dx = event.clientX - centerX;
      let dy = event.clientY - centerY;
      const length = Math.hypot(dx, dy);

      if (length > radius) {
        dx = (dx / length) * radius;
        dy = (dy / length) * radius;
      }

      const nx = dx / radius;
      const ny = dy / radius;
      const magnitude = Math.hypot(nx, ny);

      setThumb({ x: dx, y: dy });

      if (magnitude < deadZone) {
        inputRef.current.x = 0;
        inputRef.current.z = 0;
        inputRef.current.run = false;
        return;
      }

      // Rescale past the dead zone so movement still starts gently instead of
      // jumping to the dead zone's edge.
      const scaled = (magnitude - deadZone) / (1 - deadZone);
      const unitX = nx / magnitude;
      const unitY = ny / magnitude;
      inputRef.current.x = unitX * scaled;
      inputRef.current.z = unitY * scaled;
      inputRef.current.run = scaled > 0.8;
    },
    [inputRef],
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    active.current = true;
    move(event);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (active.current) move(event);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    reset();
  };

  useEffect(() => {
    if (!visible) reset();
  }, [reset, visible]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-28 z-30 flex justify-start px-4 md:hidden"
      dir="ltr"
    >
      <div className="pointer-events-auto select-none" dir="rtl">
        <div
          ref={baseRef}
          role="application"
          aria-label="جويستيك تحريك لوزة"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative grid h-28 w-28 touch-none place-items-center rounded-full border border-paper/20 bg-night/45 shadow-[0_0_30px_rgba(0,0,0,0.35)] backdrop-blur-md"
        >
          <span className="absolute inset-3 rounded-full border border-dashed border-paper/10" aria-hidden />
          <span
            className="pointer-events-none grid h-12 w-12 place-items-center rounded-full border border-gold/40 bg-gold/85 text-lg text-night shadow-lg transition-transform duration-75"
            style={{ transform: `translate(${thumb.x}px, ${thumb.y}px)` }}
            aria-hidden
          >
            🐰
          </span>
        </div>
        <p className="mt-1.5 text-center font-ui text-[10px] text-paper/55">حرّكيها</p>
      </div>
    </div>
  );
}

export function KeyboardHint({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none absolute bottom-28 left-4 z-20 hidden max-w-[calc(100%-2rem)] flex-wrap items-center gap-2 rounded-2xl border border-paper/10 bg-night/55 px-3 py-1.5 font-ui text-[10px] text-paper/65 backdrop-blur-md md:flex"
      dir="rtl"
    >
      <span className="text-paper/85">WASD حركة</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>Space نطة</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>E تفاعل</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>F بوسة</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>G حضن</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>V كاميرا</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>C قعدة</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>X نوم</span>
    </div>
  );
}
