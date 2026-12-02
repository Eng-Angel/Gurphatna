"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Interactable } from "./interactables";

/**
 * حلقة ذهبية خفيفة تحت أقرب عنصر قابل للتفاعل — تلميح بصري
 * بدل ما اللاعب يخمّن فين يقف.
 */
export function InteractionMarker({ item }: { item: Interactable | null }) {
  const ring = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const mesh = ring.current;
    if (!mesh) return;
    if (!item) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    const t = clock.elapsedTime;
    mesh.position.set(item.x, 0.02, item.z);
    const scale = 1 + Math.sin(t * 3.1) * 0.07;
    mesh.scale.setScalar(scale);
    if (material.current) {
      material.current.opacity = 0.3 + Math.sin(t * 3.1) * 0.1;
    }
  });

  return (
    <mesh ref={ring} rotation-x={-Math.PI / 2} visible={false} renderOrder={2}>
      <ringGeometry args={[0.26, 0.33, 36]} />
      <meshBasicMaterial
        ref={material}
        color="#f2d28a"
        transparent
        opacity={0.32}
        depthWrite={false}
      />
    </mesh>
  );
}
