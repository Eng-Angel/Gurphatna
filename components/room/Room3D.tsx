"use client";

import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { HotspotId } from "@/data/hotspots";
import { COPY } from "@/data/copy";
import {
  KeyboardHint,
  LozaPlayer,
  TouchJoystick,
  createLozaInput,
  useLozaKeyboard,
  type LozaInput,
} from "./LozaController";

type Select = (id: HotspotId) => void;
export type ThreeFocus = "room" | "bed";

const MODEL_URL = "/models/cozy_room_with_koka_and_loza.glb";
const NODE_TO_HOTSPOT: Record<string, HotspotId> = {
  book: "book",
  computer: "computer",
  polaroids: "polaroids",
  cinema: "cinema",
  window: "window",
  mailbox: "mailbox",
  record_player: "record",
  shelf: "shelf",
  door: "door",
  plant: "plant",
  mug: "mug",
  frame: "frame",
  koka: "koka",
  koka_spot: "koka",
  loza: "loza",
  loza_spot: "loza",
};

function Model({
  onSelect,
  onReady,
  lozaRef,
}: {
  onSelect: Select;
  onReady?: () => void;
  lozaRef: { current: THREE.Object3D | null };
}) {
  const { scene, animations } = useGLTF(MODEL_URL);
  const { gl } = useThree();
  const model = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => {
        if (material) material.needsUpdate = true;
      });
    });
    onReady?.();
  }, [model, onReady]);

  useEffect(() => {
    const loza = model.getObjectByName("Loza");
    if (!loza) return;
    loza.userData.baseY = loza.position.y;
    lozaRef.current = loza;
    return () => {
      if (lozaRef.current === loza) lozaRef.current = null;
    };
  }, [lozaRef, model]);

  useEffect(() => {
    if (!animations.length) return;
    const mixer = new THREE.AnimationMixer(model);
    animations.forEach((clip) => mixer.clipAction(clip).play());
    let frame = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      mixer.update(clock.getDelta());
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      mixer.stopAllAction();
    };
  }, [animations, model]);

  const findHotspot = (object: THREE.Object3D) => {
    let current: THREE.Object3D | null = object;
    while (current) {
      const id = NODE_TO_HOTSPOT[current.name.toLowerCase()];
      if (id) return id;
      current = current.parent;
    }
    return null;
  };

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const id = findHotspot(event.object);
    if (id) onSelect(id);
  };

  const onMove = (event: ThreeEvent<PointerEvent>) => {
    gl.domElement.style.cursor = findHotspot(event.object) ? "pointer" : "grab";
  };

  return (
    <primitive
      object={model}
      onClick={onClick}
      onPointerMove={onMove}
      onPointerOut={() => {
        gl.domElement.style.cursor = "grab";
      }}
    />
  );
}

type CompanionId = "panda" | "duck";

const COMPANIONS: Record<
  CompanionId,
  { url: string; position: [number, number, number]; scale: number; rotationY: number; phase: number }
> = {
  panda: {
    url: "/models/panda.glb",
    position: [1.25, 1.014, 1.7],
    scale: 0.42,
    rotationY: 0.63,
    phase: 0,
  },
  duck: {
    url: "/models/duck.glb",
    position: [1.7, 0.965, 1.2],
    scale: 0.55,
    rotationY: 2.57,
    phase: 1.7,
  },
};

function Companion({
  id,
  onSelect,
}: {
  id: CompanionId;
  onSelect: (id: CompanionId) => void;
}) {
  const cfg = COMPANIONS[id];
  const { scene } = useGLTF(cfg.url);
  const model = useMemo(() => scene.clone(true), [scene]);
  const ref = useRef<THREE.Group>(null);
  const { gl } = useThree();

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => {
        if (material) material.needsUpdate = true;
      });
    });
  }, [model]);

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    const t = clock.elapsedTime;
    group.position.y = cfg.position[1] + Math.sin(t * 1.15 + cfg.phase) * 0.012;
    group.rotation.z = Math.sin(t * 1.4 + cfg.phase) * 0.018;
  });

  return (
    <group
      ref={ref}
      position={cfg.position}
      rotation={[0, cfg.rotationY, 0]}
      scale={cfg.scale}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        gl.domElement.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        gl.domElement.style.cursor = "grab";
      }}
    >
      <primitive object={model} />
    </group>
  );
}

function Companions({ onSelect }: { onSelect: (id: CompanionId) => void }) {
  return (
    <>
      <CompanionBoundary>
        <Suspense fallback={null}>
          <Companion id="panda" onSelect={onSelect} />
        </Suspense>
      </CompanionBoundary>
      <CompanionBoundary>
        <Suspense fallback={null}>
          <Companion id="duck" onSelect={onSelect} />
        </Suspense>
      </CompanionBoundary>
    </>
  );
}

class CompanionBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function CameraRig({
  focus,
  play,
  lozaRef,
}: {
  focus: ThreeFocus;
  play: boolean;
  lozaRef: { current: THREE.Object3D | null };
}) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const controls = useThree((s) => s.controls) as {
    target: THREE.Vector3;
    enabled?: boolean;
    update?: () => void;
    addEventListener?: (type: string, listener: () => void) => void;
    removeEventListener?: (type: string, listener: () => void) => void;
  } | null;
  const initialized = useRef(false);
  const camLook = useRef(new THREE.Vector3(0, 1.5, -0.4));
  const desiredPosition = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const anim = useRef<{
    fromPos: THREE.Vector3;
    toPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
    t: number;
    active: boolean;
  } | null>(null);

  useEffect(() => {
    if (!controls) return;

    if (play) {
      anim.current = null;
      controls.enabled = false;
      camLook.current.copy(controls.target);
      return;
    }

    controls.enabled = true;
    const aspect = size.width / Math.max(1, size.height);
    const cam = camera as THREE.PerspectiveCamera;

    let fov: number;
    let pos: [number, number, number];
    let target: [number, number, number];

    if (focus === "bed") {
      fov = aspect < 0.78 ? 76 : 62;
      pos = [-0.5, 2.0, -0.5];
      target = [1.8, 0.9, 1.6];
    } else if (aspect < 0.78) {
      fov = 76;
      pos = [-0.4, 1.7, 2.7];
      target = [0, 1.5, -0.4];
    } else if (aspect < 1.25) {
      fov = 68;
      pos = [0, 1.66, 1.95];
      target = [0, 1.5, -0.4];
    } else {
      fov = 62;
      pos = [0, 1.62, 1.32];
      target = [0, 1.5, -0.4];
    }

    cam.fov = fov;
    cam.updateProjectionMatrix();

    const toPos = new THREE.Vector3(...pos);
    const toTarget = new THREE.Vector3(...target);

    if (!initialized.current) {
      cam.position.copy(toPos);
      controls.target.copy(toTarget);
      camLook.current.copy(toTarget);
      controls.update?.();
      initialized.current = true;
      return;
    }

    anim.current = {
      fromPos: cam.position.clone(),
      toPos,
      fromTarget: controls.target.clone(),
      toTarget,
      t: 0,
      active: true,
    };
  }, [camera, size, controls, focus, play]);

  useEffect(() => {
    if (!play) return;
    const aspect = size.width / Math.max(1, size.height);
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = aspect < 0.78 ? 76 : 62;
    cam.updateProjectionMatrix();
  }, [camera, size, play]);

  useEffect(() => {
    if (!controls?.addEventListener) return;
    const stop = () => {
      if (anim.current) anim.current.active = false;
    };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener?.("start", stop);
  }, [controls]);

  useFrame((_, delta) => {
    if (play) {
      const loza = lozaRef.current;
      if (!loza) return;

      const aspect = size.width / Math.max(1, size.height);
      const mobile = aspect < 0.78;
      const offsetX = mobile ? 0.35 : 0.5;
      const offsetY = mobile ? 2.85 : 2.45;
      const offsetZ = mobile ? 3.8 : 3.3;

      const target = desiredLook.current.set(loza.position.x, 1.05, loza.position.z);
      const desired = desiredPosition.current.set(
        loza.position.x + offsetX,
        offsetY,
        loza.position.z + offsetZ,
      );

      desired.x = THREE.MathUtils.clamp(desired.x, -2.75, 2.75);
      desired.y = THREE.MathUtils.clamp(desired.y, 1.45, 3);
      desired.z = THREE.MathUtils.clamp(desired.z, -2.55, 2.4);

      const horizontal = Math.hypot(desired.x - target.x, desired.z - target.z);
      if (horizontal < 1.15) {
        desired.y = Math.min(3, desired.y + (1.15 - horizontal) * 0.9);
      }

      camera.position.lerp(desired, 1 - Math.exp(-5.5 * delta));
      camLook.current.lerp(target, 1 - Math.exp(-8 * delta));
      camera.lookAt(camLook.current);
      controls?.target.copy(camLook.current);
      return;
    }

    const a = anim.current;
    if (!a?.active || !controls) return;
    a.t = Math.min(1, a.t + delta * 2.4);
    const eased = 1 - Math.pow(1 - a.t, 3);
    camera.position.lerpVectors(a.fromPos, a.toPos, eased);
    controls.target.lerpVectors(a.fromTarget, a.toTarget, eased);
    controls.update?.();
    if (a.t >= 1) a.active = false;
  });

  return null;
}

function Scene({
  onSelect,
  onCompanion,
  onReady,
  lozaRef,
  inputRef,
  interactive,
}: {
  onSelect: Select;
  onCompanion: (id: CompanionId) => void;
  onReady?: () => void;
  lozaRef: { current: THREE.Object3D | null };
  inputRef: { current: LozaInput };
  interactive: boolean;
}) {
  return (
    <>
      <color attach="background" args={["#100d1e"]} />
      <fog attach="fog" args={["#100d1e", 6, 11]} />
      <hemisphereLight intensity={1.1} color="#b6a5ff" groundColor="#241225" />
      <ambientLight intensity={1.05} color="#e2bbff" />
      <pointLight position={[0, 4.8, 1]} intensity={38} distance={11} color="#ffc16d" castShadow />
      <spotLight
        position={[-3.5, 4.6, 2.8]}
        angle={0.78}
        penumbra={0.9}
        intensity={35}
        distance={12}
        color="#ffbd70"
        castShadow
      />
      <pointLight position={[2.3, 2.7, -3.3]} intensity={12} distance={5} color="#bf9cff" />
      <Model onSelect={onSelect} onReady={onReady} lozaRef={lozaRef} />
      <LozaPlayer lozaRef={lozaRef} inputRef={inputRef} enabled={interactive} />
      <CompanionBoundary>
        <Suspense fallback={null}>
          <Companions onSelect={onCompanion} />
        </Suspense>
      </CompanionBoundary>
    </>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode; onBack: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="grid h-full w-full place-items-center bg-night px-6 text-center">
          <div className="max-w-sm space-y-3">
            <p className="text-4xl" aria-hidden>🪄</p>
            <p className="font-title text-2xl text-paper">{COPY.scene.errorTitle}</p>
            <p className="font-ui text-xs leading-6 text-paper/60">{COPY.scene.errorNote}</p>
            <button
              type="button"
              onClick={this.props.onBack}
              className="rounded-full bg-gold px-5 py-2 font-ui text-sm text-night transition active:scale-95"
            >
              {COPY.scene.errorBack}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Room3D({
  onSelect,
  onCompanion,
  onReady,
  onBack,
  focus,
  play,
  interactive,
}: {
  onSelect: Select;
  onCompanion: (id: CompanionId) => void;
  onReady?: () => void;
  onBack: () => void;
  focus: ThreeFocus;
  play: boolean;
  interactive: boolean;
}) {
  const lozaRef = useRef<THREE.Object3D | null>(null);
  const inputRef = useRef<LozaInput>(createLozaInput());

  useLozaKeyboard(inputRef, interactive);

  return (
    <SceneErrorBoundary onBack={onBack}>
      <div className="relative h-full w-full">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 1.62, 1.32], fov: 62 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.22 }}
          fallback={
            <div className="grid h-full w-full place-items-center bg-night px-6 text-center">
              <div className="max-w-sm space-y-3">
                <p className="font-title text-2xl text-paper">{COPY.scene.errorTitle}</p>
                <p className="font-ui text-xs leading-6 text-paper/60">{COPY.scene.errorNote}</p>
                <button
                  type="button"
                  onClick={onBack}
                  className="rounded-full bg-gold px-5 py-2 font-ui text-sm text-night"
                >
                  {COPY.scene.errorBack}
                </button>
              </div>
            </div>
          }
          onCreated={({ gl }) => {
            gl.shadowMap.type = THREE.PCFShadowMap;
            gl.setClearColor("#100d1e");
          }}
        >
          <CameraRig focus={focus} play={play} lozaRef={lozaRef} />
          <Suspense fallback={null}>
            <Scene
              onSelect={onSelect}
              onCompanion={onCompanion}
              onReady={onReady}
              lozaRef={lozaRef}
              inputRef={inputRef}
              interactive={interactive}
            />
          </Suspense>
          <OrbitControls
            makeDefault
            enabled={!play}
            enablePan={false}
            enableZoom
            zoomSpeed={0.7}
            rotateSpeed={0.6}
            minDistance={1}
            maxDistance={6.5}
            minPolarAngle={0.85}
            maxPolarAngle={2.25}
          />
        </Canvas>
        <TouchJoystick inputRef={inputRef} visible={interactive} />
        <KeyboardHint visible={interactive} />
      </div>
    </SceneErrorBoundary>
  );
}

useGLTF.preload(MODEL_URL);
