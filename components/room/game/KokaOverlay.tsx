"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { KOKA_POSITION, type KokaLine } from "./types";

export function KokaOverlay({ near, line }: { near: boolean; line: KokaLine | null }) {
  const ringMaterial = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!ringMaterial.current) return;
    const pulse = 0.28 + Math.sin(clock.elapsedTime * 3.2) * 0.1;
    ringMaterial.current.opacity = near ? pulse : 0;
  });

  return (
    <>
      <mesh position={[KOKA_POSITION.x, 0.012, KOKA_POSITION.z]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.34, 0.43, 40]} />
        <meshBasicMaterial
          ref={ringMaterial}
          color="#f0b5c6"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {line && (
        <Html
          position={[KOKA_POSITION.x, 2.02, KOKA_POSITION.z]}
          center
          zIndexRange={[28, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div
            key={line.id}
            dir="rtl"
            className={`relative max-w-[230px] rounded-2xl border px-3.5 py-2 text-center font-ui text-[13px] leading-6 shadow-[0_12px_40px_rgba(0,0,0,0.5)] ${
              line.kind === "kiss" || line.kind === "hug"
                ? "border-rose/50 bg-[#321426]/92 text-paper"
                : line.kind === "sleep"
                  ? "border-lavender/50 bg-[#1a1830]/92 text-paper"
                  : "border-gold/40 bg-[#1b1428]/92 text-paper"
            }`}
            style={{ animation: "koka-bubble .28s cubic-bezier(.2,.8,.3,1)" }}
          >
            <span className="mr-1" aria-hidden>
              {line.kind === "kiss" ? "💗" : line.kind === "hug" ? "🫂" : line.kind === "sleep" ? "😴" : "💬"}
            </span>
            {line.text}
            <span
              className={`absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r ${
                line.kind === "kiss" || line.kind === "hug"
                  ? "border-rose/50 bg-[#321426]"
                  : line.kind === "sleep"
                    ? "border-lavender/50 bg-[#1a1830]"
                    : "border-gold/40 bg-[#1b1428]"
              }`}
              aria-hidden
            />
          </div>
        </Html>
      )}
    </>
  );
}
