"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COLLECTIBLES } from "@/data/collectibles";

function starShape(outer = 0.085, inner = 0.038) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

const STAR_GEOMETRY = new THREE.ExtrudeGeometry(starShape(), {
  depth: 0.02,
  bevelEnabled: false,
});
STAR_GEOMETRY.center();

const GLOW_GEOMETRY = new THREE.SphereGeometry(0.16, 14, 10);

/** نجوم الغرفة — بتدور وتلمع، وبتختفي أول ما تتجمع. */
export function Collectibles({ collected }: { collected: readonly string[] }) {
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const collectedSet = useMemo(() => new Set(collected), [collected]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    COLLECTIBLES.forEach((star, index) => {
      const group = groupRefs.current[index];
      if (!group) return;
      group.visible = !collectedSet.has(star.id);
      if (!group.visible) return;
      const bob = Math.sin(t * 1.6 + index * 1.3) * 0.045;
      group.position.y = star.y + bob;
      group.rotation.y = t * 0.8 + index;
      group.rotation.z = Math.sin(t * 0.9 + index) * 0.12;
    });
  });

  return (
    <group>
      {COLLECTIBLES.map((star, index) => (
        <group
          key={star.id}
          position={[star.x, star.y, star.z]}
          ref={(node) => {
            groupRefs.current[index] = node;
          }}
        >
          <mesh geometry={STAR_GEOMETRY}>
            <meshStandardMaterial
              color="#ffd98a"
              emissive="#ffbe4d"
              emissiveIntensity={1.6}
              roughness={0.35}
              toneMapped={false}
            />
          </mesh>
          <mesh geometry={GLOW_GEOMETRY}>
            <meshBasicMaterial
              color="#ffe6a8"
              transparent
              opacity={0.16}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
