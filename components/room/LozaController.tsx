"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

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

const PLAYER_RADIUS = 0.28;
const WALK_SPEED = 1.55;
const RUN_SPEED = 2.65;
const TURN_LAMBDA = 12;
const BOB_HEIGHT = 0.012;

// حدود الأرضية داخل جدران الغرفة
const BOUNDS = {
  minX: -2.62,
  maxX: 2.62,
  minZ: -2.28,
  maxZ: 2.28,
};

// صناديق تقريبية للأثاث، مأخوذة من أبعاد موديل الغرفة
const FURNITURE = [
  { minX: 0.94, maxX: 2.96, minZ: 0.97, maxZ: 2.43 }, // السرير
  { minX: -1.95, maxX: -0.45, minZ: -2.49, maxZ: -1.81 }, // المكتب
  { minX: -1.4, maxX: -0.9, minZ: -1.65, maxZ: -1.15 }, // الكرسي
  { minX: -3.0, maxX: -2.58, minZ: -1.63, maxZ: 0.43 }, // المكتبة
  { minX: -2.73, maxX: -0.95, minZ: 1.15, maxZ: 2.5 }, // السينما
  { minX: -2.95, maxX: -2.45, minZ: 0.65, maxZ: 1.15 }, // الفونوغراف
  { minX: 2.04, maxX: 2.96, minZ: -2.65, maxZ: -1.29 }, // الزرعة
  { minX: 2.65, maxX: 3.0, minZ: -1.32, maxZ: -0.28 }, // الباب
];

// كوكا واقف في نص الغرفة، بنخليه عائق دائري صغير
const KOKA = { x: 1.01, z: -1.89, radius: 0.29 };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function blocked(x: number, z: number) {
  if (x < BOUNDS.minX || x > BOUNDS.maxX || z < BOUNDS.minZ || z > BOUNDS.maxZ) return true;

  for (const box of FURNITURE) {
    if (
      x + PLAYER_RADIUS > box.minX &&
      x - PLAYER_RADIUS < box.maxX &&
      z + PLAYER_RADIUS > box.minZ &&
      z - PLAYER_RADIUS < box.maxZ
    ) {
      return true;
    }
  }

  if (Math.hypot(x - KOKA.x, z - KOKA.z) < KOKA.radius + PLAYER_RADIUS) return true;

  return false;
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

function isTypingTarget(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  if (!element) return false;
  return element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.isContentEditable;
}

export function useLozaKeyboard(inputRef: LozaInputRef, enabled: boolean) {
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
  enabled,
}: {
  lozaRef: LozaRef;
  inputRef: LozaInputRef;
  enabled: boolean;
}) {
  const walkPhase = useRef(0);

  useFrame((_, delta) => {
    const loza = lozaRef.current;
    if (!loza) return;

    const baseY =
      typeof loza.userData.baseY === "number" ? (loza.userData.baseY as number) : loza.position.y;
    const input = inputRef.current;
    const magnitude = Math.min(1, Math.hypot(input.x, input.z));

    if (!enabled || magnitude < 0.06) {
      loza.position.y = THREE.MathUtils.damp(loza.position.y, baseY, 10, delta);
      loza.rotation.z = THREE.MathUtils.damp(loza.rotation.z, 0, 10, delta);
      return;
    }

    const length = Math.max(0.0001, Math.hypot(input.x, input.z));
    const directionX = input.x / length;
    const directionZ = input.z / length;
    const speed = (input.run ? RUN_SPEED : WALK_SPEED) * magnitude;
    const step = speed * Math.min(delta, 0.05);

    const nextX = clamp(loza.position.x + directionX * step, BOUNDS.minX, BOUNDS.maxX);
    if (!blocked(nextX, loza.position.z)) loza.position.x = nextX;

    const nextZ = clamp(loza.position.z + directionZ * step, BOUNDS.minZ, BOUNDS.maxZ);
    if (!blocked(loza.position.x, nextZ)) loza.position.z = nextZ;

    // الموديل باصص ناحية +X محليًا، فبنلفّه ناحية اتجاه الحركة
    const targetAngle = Math.atan2(-directionZ, directionX);
    const difference = Math.atan2(
      Math.sin(targetAngle - loza.rotation.y),
      Math.cos(targetAngle - loza.rotation.y),
    );
    loza.rotation.y += difference * Math.min(1, TURN_LAMBDA * delta);

    walkPhase.current += delta * (input.run ? 14 : 10);
    loza.position.y = baseY + Math.abs(Math.sin(walkPhase.current)) * BOB_HEIGHT;
    loza.rotation.z = Math.sin(walkPhase.current) * 0.018;
  });

  return null;
}

export function TouchJoystick({ inputRef, visible }: { inputRef: LozaInputRef; visible: boolean }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const [thumb, setThumb] = useState({ x: 0, y: 0 });
  const radius = 44;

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
      setThumb({ x: dx, y: dy });
      inputRef.current.x = nx;
      inputRef.current.z = ny;
      inputRef.current.run = Math.hypot(nx, ny) > 0.82;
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
      className="pointer-events-none absolute bottom-28 left-4 z-20 hidden items-center gap-2 rounded-full border border-paper/10 bg-night/55 px-3 py-1.5 font-ui text-[10px] text-paper/65 backdrop-blur-md md:flex"
      dir="rtl"
    >
      <span className="text-paper/85">WASD / الأسهم</span>
      <span className="h-1 w-1 rounded-full bg-paper/30" aria-hidden />
      <span>Shift للجري</span>
    </div>
  );
}
