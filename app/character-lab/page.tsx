"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createCharacterAnimation, type CharacterAnimation } from "@/lib/character/animation";
import type { ClipName } from "@/lib/character/clips";

/**
 * TEMPORARY rig-verification route. Rigs Loza and Koka exactly as the game
 * does, then freezes a chosen clip at a chosen time so poses and skin weights
 * can be inspected. Deleted once the character work is signed off.
 */

function useQuery() {
  const [q, setQ] = useState<Record<string, string>>({});
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQ(Object.fromEntries(params.entries()));
  }, []);
  return q;
}

function Rigged({
  clip,
  time,
  side,
  who,
  skel,
  bonesDebug,
  rolled,
}: {
  clip: ClipName;
  time: number;
  side: boolean;
  who: string;
  skel: boolean;
  bonesDebug: boolean;
  rolled: boolean;
}) {
  const { scene } = useGLTF("/models/cozy_room_with_koka_and_loza.glb");
  const model = useMemo(() => scene.clone(true), [scene]);
  const anims = useRef<{ name: string; anim: CharacterAnimation }[]>([]);

  useEffect(() => {
    const names = ["Loza", "Koka"] as const;
    const keep = new Set<THREE.Object3D>();
    for (const name of names) {
      const root = model.getObjectByName(name);
      if (!root) continue;
      root.traverse((o) => keep.add(o));
      let p: THREE.Object3D | null = root;
      while (p) {
        keep.add(p);
        p = p.parent;
      }
    }
    model.traverse((o) => {
      if (!keep.has(o) && (o as THREE.Mesh).isMesh) o.visible = false;
    });

    const out: { name: string; anim: CharacterAnimation }[] = [];
    for (const [i, name] of names.entries()) {
      const root = model.getObjectByName(name);
      if (!root) continue;
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      root.parent?.remove(root);

      const anim = createCharacterAnimation(root);
      if (!anim) continue;

      const holder = new THREE.Group();
      holder.name = `holder-${name}`;
      // Stand them on the grid. The node origin is mid-height, so lift by the
      // distance from origin down to the soles.
      const worldFeet = anim.rig.feetY * root.scale.y;
      holder.position.y = -worldFeet;
      // Separate along the axis perpendicular to the camera so neither hides
      // the other in the side view.
      if (side) holder.position.z = i === 0 ? 0.62 : -0.62;
      else holder.position.x = i === 0 ? -0.55 : 0.55;
      holder.add(root);
      model.add(holder);
      out.push({ name, anim });
    }

    if (bonesDebug) {
      for (const { anim } of out) paintByBone(anim);
    }

    anims.current = out;
    (window as unknown as Record<string, unknown>).__rigs = out.map(({ name, anim }) => ({
      name,
      mesh: anim.rig.mesh,
      bones: anim.rig.bones,
    }));
    (window as unknown as Record<string, unknown>).__rigQuads = out.map(({ name, anim }) => ({
      root: name,
      height: +(anim.rig.height * anim.rig.root.scale.y).toFixed(3),
      verts: anim.rig.mesh.geometry.getAttribute("position").count,
      rigMs: anim.rig.rigMs,
    }));
  }, [model, side]);

  useEffect(() => {
    for (const { name, anim } of anims.current) {
      const holder = anim.rig.root.parent;
      if (holder) holder.visible = who === "both" || who === name.toLowerCase();
      const action = anim.actions[clip];
      if (!action) continue;
      for (const key of Object.keys(anim.actions) as ClipName[]) {
        anim.actions[key].stop();
        anim.actions[key].setEffectiveWeight(0);
      }
      action.reset();
      action.setEffectiveWeight(1);
      action.play();
      anim.mixer.setTime(time);
    }
    // Re-apply after the mixer settles.
    for (const { anim } of anims.current) {
      if (side) anim.rig.root.rotation.y = Math.PI / 2;
      if (rolled) anim.rig.root.rotation.z = Math.PI / 2;
    }
  }, [clip, time, side, who, rolled]);

  return (
    <>
      <primitive object={model} />
      {skel &&
        anims.current.map(({ name, anim }) => (
          <SkeletonHelperLine key={name} object={anim.rig.root} />
        ))}
    </>
  );
}

/** Colours every vertex by the bone that owns it, for weight inspection. */
function paintByBone(anim: CharacterAnimation) {
  const geo = anim.rig.mesh.geometry;
  const si = geo.getAttribute("skinIndex");
  const names = anim.rig.skeleton.bones.map((b) => b.name);
  const colors = new Float32Array(si.count * 3);
  // Hands in pure red, everything else grey: unambiguous isolation.
  for (let i = 0; i < si.count; i += 1) {
    const boneIndex = si.getComponent(i, 0);
    const name = names[boneIndex] ?? "?";
    const isHand = name === "handL" || name === "handR";
    colors[i * 3] = isHand ? 1 : 0.62;
    colors[i * 3 + 1] = isHand ? 0 : 0.62;
    colors[i * 3 + 2] = isHand ? 0 : 0.62;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.MeshBasicMaterial({ vertexColors: true });
  anim.rig.mesh.material = material;
}

function SkeletonHelperLine({ object }: { object: THREE.Object3D }) {
  const helper = useMemo(() => {
    const h = new THREE.SkeletonHelper(object);
    const mat = h.material as THREE.LineBasicMaterial;
    mat.depthTest = false;
    mat.linewidth = 2;
    h.renderOrder = 999;
    return h;
  }, [object]);
  return <primitive object={helper} />;
}

function Aim({ focus }: { focus: [number, number, number] }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(focus[0], focus[1], focus[2]);
  }, [camera, focus]);
  return null;
}

export default function Probe() {
  const q = useQuery();
  const clip = (q.clip ?? "idle") as ClipName;
  const time = Number(q.time ?? "0");
  const side = q.side === "1";
  const who = q.who ?? "both";
  const zoom = Number(q.zoom ?? "3.5");
  const skel = q.skel === "1";
  const bonesDebug = q.bones === "1";
  const rolled = q.roll === "1";
  const focus: [number, number, number] = (
    q.focus ? q.focus.split(",").map(Number) : [0, 0.88, 0]
  ) as [number, number, number];

  return (
    <div style={{ position: "fixed", inset: 0, background: "#22262f" }}>
      <Canvas
        camera={{
          position: [side ? zoom : 0.1, focus[1], side ? 0.1 : zoom],
          fov: 34,
        }}
      >
        <Aim focus={focus} />
        <color attach="background" args={["#22262f"]} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 5, 4]} intensity={2.1} />
        <directionalLight position={[-4, 2, -3]} intensity={0.8} />
        <gridHelper args={[8, 16, "#3d4352", "#2d323d"]} />
        <Suspense fallback={null}>
          <Rigged
            clip={clip}
            time={time}
            side={side}
            who={who}
            skel={skel}
            bonesDebug={bonesDebug}
            rolled={rolled}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
