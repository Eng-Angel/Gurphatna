"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { KOKA_POSITION } from "./types";

export type EffectKind = "hit" | "kiss" | "sparkle";

function heartShape() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.18);
  shape.bezierCurveTo(0.18, 0.42, 0.46, 0.24, 0, -0.24);
  shape.bezierCurveTo(-0.46, 0.24, -0.18, 0.42, 0, 0.18);
  return shape;
}

const HEART_SHAPE = heartShape();
const HEART_GEOMETRY = new THREE.ExtrudeGeometry(HEART_SHAPE, {
  depth: 0.035,
  bevelEnabled: false,
});
HEART_GEOMETRY.center();

function seeded(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function GameEffect({
  kind,
  origin,
  onDone,
}: {
  kind: EffectKind;
  /** مكان الانفجار (لنجوم الغرفة) بدل مكان كوكا. */
  origin?: [number, number, number];
  onDone: () => void;
}) {
  const start = useRef<number | null>(null);
  const group = useRef<THREE.Group>(null);
  const heartRefs = useRef<(THREE.Mesh | null)[]>([]);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const flash = useRef<THREE.Mesh>(null);
  const flashMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const ring = useRef<THREE.Mesh>(null);
  const ringMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const light = useRef<THREE.PointLight>(null);

  const hearts = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        dx: (seeded(i, 1) - 0.5) * 0.5,
        dz: (seeded(i, 2) - 0.5) * 0.32,
        delay: seeded(i, 3) * 0.32,
        speed: 0.55 + seeded(i, 4) * 0.55,
        scale: 0.65 + seeded(i, 5) * 0.65,
        spin: (seeded(i, 6) - 0.5) * 2.4,
      })),
    [],
  );

  const shards = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        dx: (seeded(i, 11) - 0.5) * 1.5,
        dy: (seeded(i, 12) - 0.5) * 1.15,
        dz: (seeded(i, 13) - 0.5) * 1.2,
        spin: 5 + seeded(i, 14) * 9,
        scale: 0.45 + seeded(i, 15) * 0.8,
        color: i % 3 === 0 ? "#fff3b0" : i % 3 === 1 ? "#ffb27a" : "#ffe8ec",
      })),
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(onDone, 1500);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  useFrame(({ clock, camera }) => {
    if (start.current === null) start.current = clock.elapsedTime;
    const t = clock.elapsedTime - start.current;

    if (kind === "kiss") {
      if (group.current) {
        group.current.position.y = 1.58 + Math.sin(t * 2.4) * 0.025;
      }
      hearts.forEach((heart, i) => {
        const mesh = heartRefs.current[i];
        if (!mesh) return;
        const local = Math.max(0, t - heart.delay);
        const progress = Math.min(1, local / 1.35);
        mesh.position.set(
          heart.dx + Math.sin(local * 2.2 + i) * 0.045,
          local * heart.speed,
          heart.dz + Math.cos(local * 1.8 + i) * 0.04,
        );
        const pop = Math.min(1, local / 0.2);
        mesh.scale.setScalar(Math.max(0.001, heart.scale * pop * (1 - progress * 0.35)));
        mesh.rotation.z = heart.spin * local;
        mesh.lookAt(camera.position);
      });
      if (light.current) light.current.intensity = Math.max(0, 3.5 - t * 3);
    } else {
      if (group.current) {
        group.current.position.y =
          kind === "sparkle" ? center[1] + Math.sin(t * 2.6) * 0.02 : 1.2;
      }
      shards.forEach((shard, i) => {
        const mesh = shardRefs.current[i];
        if (!mesh) return;
        const p = Math.min(1, t / 0.58);
        mesh.position.set(
          shard.dx * p,
          shard.dy * p - 0.45 * p * p,
          shard.dz * p,
        );
        mesh.rotation.set(t * shard.spin, t * shard.spin * 0.7, t * shard.spin * 0.4);
        mesh.scale.setScalar(Math.max(0.001, shard.scale * (1 - p)));
      });
      if (flash.current) {
        const s = 1 + t * 7;
        flash.current.scale.setScalar(s);
        flash.current.rotation.z = t * 2;
      }
      if (flashMaterial.current) flashMaterial.current.opacity = Math.max(0, 0.9 - t * 7);
      if (ring.current) {
        ring.current.scale.setScalar(0.35 + t * 3.4);
        ring.current.rotation.z = t * 0.5;
      }
      if (ringMaterial.current) ringMaterial.current.opacity = Math.max(0, 0.75 - t * 2.2);
      if (light.current) light.current.intensity = Math.max(0, 8 - t * 22);
    }
  });

  const center: [number, number, number] =
    kind === "sparkle"
      ? origin ?? [0, 0.8, 0]
      : kind === "kiss"
        ? [KOKA_POSITION.x, 1.58, KOKA_POSITION.z]
        : [KOKA_POSITION.x, 1.2, KOKA_POSITION.z];

  return (
    <group ref={group} position={center}>
      <pointLight
        ref={light}
        color={kind === "kiss" ? "#ff86ae" : "#ffd27a"}
        intensity={kind === "kiss" ? 3.5 : 8}
        distance={2.2}
        decay={2}
      />

      {kind === "kiss" &&
        hearts.map((heart, i) => (
          <mesh
            key={i}
            ref={(node) => {
              heartRefs.current[i] = node;
            }}
            geometry={HEART_GEOMETRY}
          >
            <meshBasicMaterial color={i % 2 === 0 ? "#f0699a" : "#ff9fc0"} />
          </mesh>
        ))}

      {kind !== "kiss" && (
        <>
          <mesh ref={flash}>
            <octahedronGeometry args={[kind === "sparkle" ? 0.07 : 0.09, 0]} />
            <meshBasicMaterial
              ref={flashMaterial}
              color={kind === "sparkle" ? "#ffe6a8" : "#fff4c2"}
              transparent
              opacity={0.9}
            />
          </mesh>
          <mesh ref={ring} rotation={[0, 0, 0.3]}>
            <ringGeometry args={[0.16, 0.22, 28]} />
            <meshBasicMaterial
              ref={ringMaterial}
              color={kind === "sparkle" ? "#ffd98a" : "#fff1b8"}
              transparent
              opacity={0.75}
              side={THREE.DoubleSide}
            />
          </mesh>
          {shards.map((shard, i) => (
            <mesh
              key={i}
              ref={(node) => {
                shardRefs.current[i] = node;
              }}
            >
              <octahedronGeometry args={[0.035, 0]} />
              <meshBasicMaterial color={shard.color} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}
