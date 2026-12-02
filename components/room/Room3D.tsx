"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { HotspotId } from "@/data/hotspots";
import { COPY } from "@/data/copy";
import { COLLECTIBLES } from "@/data/collectibles";
import { useStore, type RoomMode, type SavedPose } from "@/lib/store";
import {
  KeyboardHint,
  LozaPlayer,
  TouchJoystick,
  createLozaInput,
  useLozaKeyboard,
  type LozaInput,
} from "./LozaController";
import {
  animateCharacters,
  buildCharacterAnimator,
  type CharacterAnimator,
} from "./game/CharacterAnimator";
import { KokaOverlay } from "./game/KokaOverlay";
import { GameEffect, type EffectKind } from "./game/GameEffects";
import { GameHUD } from "./game/GameHUD";
import { playGameSfx } from "./game/gameAudio";
import { SceneLighting } from "./game/SceneLighting";
import { Collectibles } from "./game/Collectibles";
import { InteractionMarker } from "./game/InteractionMarker";
import { ComputerDesk } from "./game/ComputerDesk";
import { fitCamera, isWalkable } from "./game/world";
import { ScreenProjector } from "@/components/computer/ScreenProjector";
import DesktopOS from "@/components/computer/DesktopOS";
import { DESK_VIEW, DESKTOP_SIZE } from "@/lib/computer/desk";
import { playSfx } from "@/lib/sound";
import {
  INTERACTABLE_BY_ID,
  type InteractableId,
} from "./game/interactables";
import {
  KOKA_POSITION,
  createCameraState,
  createKokaReaction,
  createLozaRuntime,
  type CameraState,
  type CameraStateRef,
  type CameraView,
  type GameCommand,
  type HeldCompanion,
  type KokaLine,
  type KokaReaction,
  type KokaReactionRef,
  type LozaMode,
  type LozaRuntime,
} from "./game/types";

type Select = (id: HotspotId) => void;

const MODEL_URL = "/models/cozy_room_with_koka_and_loza.glb";

/**
 * الشاشات الضيقة (الموبايل) بتاخد نسخة الديسكتوب المدمجة: نوافذ
 * بتملا الشاشة بدل شاشة مونيتور صغيرة في نص الغرفة. ده خيار وعي
 * بالاستخدام، مش مجرد تصغير للواجهة.
 */
function useCompactViewport() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return compact;
}

function Model({
  onReady,
  lozaRef,
  runtimeRef,
  kokaReactionRef,
  cameraViewRef,
  deskRef,
}: {
  onReady?: () => void;
  lozaRef: { current: THREE.Object3D | null };
  runtimeRef: { current: LozaRuntime };
  kokaReactionRef: KokaReactionRef;
  cameraViewRef: { current: CameraView };
  deskRef: { current: boolean };
}) {
  const { scene } = useGLTF(MODEL_URL);
  const gl = useThree((state) => state.gl);
  const model = useMemo(() => scene.clone(true), [scene]);
  const animRef = useRef<CharacterAnimator | null>(null);

  useEffect(() => {
    // "computer" في السكان الأصلي = مونيتور + كيبورد + ماوس مدمجين في الموديل.
    // المونيتور التفاعلي (ComputerDesk) بقى هو الوحيد على المكتب، فبنخفي
    // الأصلي بدل ما يبقى فيه كمبيوترين فوق بعض.
    const scannedComputer = model.getObjectByName("computer");
    if (scannedComputer) scannedComputer.visible = false;

    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      // لوزة وكوكا بيعملوا ظل بسيط تحتهم، فمش محتاجين ظل الـGPU الثقيل.
      let ancestor: THREE.Object3D | null = object;
      let character = false;
      while (ancestor) {
        if (ancestor.name === "Loza" || ancestor.name === "Koka") {
          character = true;
          break;
        }
        ancestor = ancestor.parent;
      }

      object.castShadow = !character;
      object.receiveShadow = !character;
    });
    onReady?.();
  }, [model, onReady]);

  useEffect(() => {
    const loza = model.getObjectByName("Loza");
    if (!loza) return;
    lozaRef.current = loza;

    if (!animRef.current) {
      animRef.current = buildCharacterAnimator(model);
    }

    // ظل الغرفة ثابت (الشخصيات مش بتعمل ظل)، فبنرسمه مرة واحدة بس.
    gl.shadowMap.needsUpdate = true;

    return () => {
      if (lozaRef.current === loza) lozaRef.current = null;
    };
  }, [gl, lozaRef, model]);

  useFrame((state, rawDelta) => {
    const animator = animRef.current;
    if (!animator) return;

    // الموديل الأصلي هو اللي بيتحرك كوحدة واحدة — من غير أي تشويه للفيرتكس.
    animateCharacters(
      animator,
      runtimeRef.current,
      kokaReactionRef.current,
      lozaRef,
      state.clock.elapsedTime,
      Math.min(rawDelta, 0.05),
      // في وضع الكمبيوتر الكاميرا بتقف عند عين لوزة بالظبط، فبنخفيها
      // عشان ما تشغلش الكادر (ونفس الشيء في المنظور الأول).
      { lozaVisible: cameraViewRef.current !== "first" && !deskRef.current }
    );
  });

  return <primitive object={model} />;
}

type CompanionId = "panda" | "duck";

const COMPANIONS: Record<
  CompanionId,
  {
    url: string;
    position: [number, number, number];
    /** ارتفاع الراحة اللي الموديل بيقف عليه على الأرض. */
    restY: number;
    scale: number;
    rotationY: number;
    phase: number;
  }
> = {
  // Kept on the far side of the rug so they never sit between the camera and
  // Loza, and sized like actual plushies rather than room furniture.
  panda: {
    url: "/models/panda.glb",
    position: [0.62, 0.24, -0.18],
    restY: 0.24,
    scale: 0.22,
    rotationY: 0.63,
    phase: 0,
  },
  duck: {
    url: "/models/duck.glb",
    position: [-0.3, 0.17, -0.62],
    restY: 0.17,
    scale: 0.34,
    rotationY: 2.57,
    phase: 1.7,
  },
};

function Companion({
  id,
  lozaRef,
  runtimeRef,
  cameraViewRef,
}: {
  id: CompanionId;
  lozaRef: { current: THREE.Object3D | null };
  runtimeRef: { current: LozaRuntime };
  cameraViewRef: { current: CameraView };
}) {
  const cfg = COMPANIONS[id];
  const { scene } = useGLTF(cfg.url);
  const model = useMemo(() => scene.clone(true), [scene]);
  const ref = useRef<THREE.Group>(null);
  const dropped = useRef<{ x: number; z: number } | null>(null);

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = false;
      object.receiveShadow = false;
    });
  }, [model]);

  useFrame(({ clock }, rawDelta) => {
    const group = ref.current;
    if (!group) return;
    const runtime = runtimeRef.current;
    const delta = Math.min(rawDelta, 0.05);
    const held = runtime.held === id;
    const loza = lozaRef.current;

    if (held && loza) {
      const yaw = loza.rotation.y;
      const forwardX = Math.cos(yaw);
      const forwardZ = -Math.sin(yaw);
      const sideX = Math.sin(yaw);
      const sideZ = Math.cos(yaw);
      const targetX = loza.position.x + forwardX * 0.42 + sideX * 0.13;
      const targetZ = loza.position.z + forwardZ * 0.42 + sideZ * 0.13;
      const targetY = loza.position.y + 0.12;

      group.position.x = THREE.MathUtils.damp(group.position.x, targetX, 18, delta);
      group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 18, delta);
      group.position.z = THREE.MathUtils.damp(group.position.z, targetZ, 18, delta);
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, yaw, 16, delta);
      group.rotation.z = 0;
      group.visible = cameraViewRef.current !== "first";
      dropped.current = { x: loza.position.x, z: loza.position.z };
      return;
    }

    const base = dropped.current;
    const baseX = base?.x ?? cfg.position[0];
    const baseZ = base?.z ?? cfg.position[2];
    const baseY = cfg.restY;
    const t = clock.elapsedTime;

    group.position.x = THREE.MathUtils.damp(group.position.x, baseX, 10, delta);
    group.position.z = THREE.MathUtils.damp(group.position.z, baseZ, 10, delta);
    group.position.y = THREE.MathUtils.damp(
      group.position.y,
      baseY + Math.sin(t * 1.15 + cfg.phase) * 0.012,
      10,
      delta
    );
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, cfg.rotationY, 8, delta);
    group.rotation.z = Math.sin(t * 1.4 + cfg.phase) * 0.018;
    group.visible = true;
  });

  return (
    <group ref={ref} position={cfg.position} rotation={[0, cfg.rotationY, 0]} scale={cfg.scale}>
      <primitive object={model} />
    </group>
  );
}

function Companions({
  lozaRef,
  runtimeRef,
  cameraViewRef,
}: {
  lozaRef: { current: THREE.Object3D | null };
  runtimeRef: { current: LozaRuntime };
  cameraViewRef: { current: CameraView };
}) {
  return (
    <>
      <CompanionBoundary>
        <Suspense fallback={null}>
          <Companion id="panda" lozaRef={lozaRef} runtimeRef={runtimeRef} cameraViewRef={cameraViewRef} />
        </Suspense>
      </CompanionBoundary>
      <CompanionBoundary>
        <Suspense fallback={null}>
          <Companion id="duck" lozaRef={lozaRef} runtimeRef={runtimeRef} cameraViewRef={cameraViewRef} />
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

/** ظل بسيط تحت الشخصيات بدل ظل الـskinning الغالي. */
function CharacterShadows({
  lozaRef,
  runtimeRef,
  kokaReactionRef,
}: {
  lozaRef: { current: THREE.Object3D | null };
  runtimeRef: { current: LozaRuntime };
  kokaReactionRef: KokaReactionRef;
}) {
  const lozaShadow = useRef<THREE.Mesh>(null);
  const kokaShadow = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const loza = lozaRef.current;
    const runtime = runtimeRef.current;
    const lying = runtime.mode === "sleep";

    if (lozaShadow.current && loza) {
      lozaShadow.current.position.set(loza.position.x, 0.008, loza.position.z);
      lozaShadow.current.visible = runtime.anchor?.kind !== "bed";
      lozaShadow.current.scale.set(lying ? 2.5 : 1, lying ? 0.95 : 1, 1);
    }
    if (kokaShadow.current) {
      const kokaLying = kokaReactionRef.current.kind === "sleep";
      kokaShadow.current.scale.set(kokaLying ? 2.4 : 1, kokaLying ? 0.9 : 1, 1);
    }
  });

  return (
    <>
      <mesh ref={lozaShadow} rotation-x={-Math.PI / 2} renderOrder={1}>
        <circleGeometry args={[0.3, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <mesh ref={kokaShadow} position={[KOKA_POSITION.x, 0.008, KOKA_POSITION.z]} rotation-x={-Math.PI / 2} renderOrder={1}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </>
  );
}

/**
 * Read-only snapshot of the live scene for the browser test harness. Only
 * installed in development builds; it never drives anything.
 */
function DebugProbe({
  lozaRef,
  runtimeRef,
  cameraRef,
  computerRef,
  nearestRef,
}: {
  lozaRef: { current: THREE.Object3D | null };
  runtimeRef: { current: LozaRuntime };
  cameraRef: CameraStateRef;
  computerRef: { current: boolean };
  nearestRef: { current: InteractableId | null };
}) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const frames = useRef(0);
  const simulated = useRef(0);

  useFrame((_, rawDelta) => {
    frames.current += 1;
    simulated.current += Math.min(rawDelta, 0.05);
  });

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const snapshot = () => {
      const loza = lozaRef.current;
      const runtime = runtimeRef.current;
      const cam = cameraRef.current;
      return {
        loza: loza
          ? {
              x: +loza.position.x.toFixed(3),
              y: +loza.position.y.toFixed(3),
              z: +loza.position.z.toFixed(3),
              yaw: +loza.rotation.y.toFixed(3),
            }
          : null,
        frames: frames.current,
        simulated: +simulated.current.toFixed(2),
        render: {
          triangles: gl.info.render.triangles,
          drawCalls: gl.info.render.calls,
          textures: gl.info.memory.textures,
          geometries: gl.info.memory.geometries,
        },
        mode: runtime.mode,
        speed: +runtime.speed.toFixed(3),
        moving: runtime.moving,
        airborne: runtime.airborne,
        anchor: runtime.anchor?.kind ?? null,
        nearest: nearestRef.current,
        camera: {
          x: +camera.position.x.toFixed(3),
          y: +camera.position.y.toFixed(3),
          z: +camera.position.z.toFixed(3),
          yaw: +cam.yaw.toFixed(3),
          pitch: +cam.pitch.toFixed(3),
          view: cam.view,
          zoom: +cam.zoom.toFixed(3),
          desk: cam.desk,
          fov: +((camera as THREE.PerspectiveCamera).fov ?? 0).toFixed(1),
        },
        computer: computerRef.current,
      };
    };
    (window as unknown as Record<string, unknown>).__ghurfatnaDebug = { snapshot };
    return () => {
      delete (window as unknown as Record<string, unknown>).__ghurfatnaDebug;
    };
  }, [camera, cameraRef, computerRef, gl, lozaRef, runtimeRef]);

  return null;
}

function CameraRig({
  cameraRef,
  lozaRef,
  runtimeRef,
  shakeRef,
  compact,
}: {
  cameraRef: CameraStateRef;
  lozaRef: { current: THREE.Object3D | null };
  runtimeRef: { current: LozaRuntime };
  shakeRef: { current: number };
  compact: boolean;
}) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const initialized = useRef(false);
  const camLook = useRef(new THREE.Vector3(0, 1.2, -0.5));
  const desiredPosition = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  // Switching between first and third person eases instead of cutting.
  const lastView = useRef<CameraView>(cameraRef.current.view);
  const transitioning = useRef(0);

  useEffect(() => {
    // في وضع الكمبيوتر الـfov بيتحكم فيه الـframe loop (بينعم للـ46).
    if (cameraRef.current.desk) return;
    const mobile = size.width / Math.max(1, size.height) < 0.78;
    const cam = camera as THREE.PerspectiveCamera;
    const fov = mobile ? 75 : 62;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }, [camera, cameraRef, size]);

  useFrame((_, rawDelta) => {
    const loza = lozaRef.current;
    if (!loza) return;

    const camState = cameraRef.current;
    const runtime = runtimeRef.current;
    const delta = Math.min(rawDelta, 0.05);
    const mobile = size.width / Math.max(1, size.height) < 0.78;
    const desired = desiredPosition.current;
    const look = desiredLook.current;
    const actionMode =
      runtime.mode === "punch" || runtime.mode === "kiss" || runtime.mode === "hug";
    let lambda = 7;

    // عدسة وضع الكمبيوتر: أضيق شوية فالشاشة تاخد الكادر وتبقى مقروءة.
    const perspective = camera as THREE.PerspectiveCamera;
    const targetFov = camState.desk
      ? mobile
        ? DESK_VIEW.mobileFov
        : DESK_VIEW.fov
      : mobile
        ? 75
        : 62;
    if (Math.abs(perspective.fov - targetFov) > 0.05) {
      perspective.fov = THREE.MathUtils.damp(perspective.fov, targetFov, 5.5, delta);
      perspective.updateProjectionMatrix();
    }

    if (camState.desk && !compact) {
      // وضع الكمبيوتر: الكاميرا عند عين لوزة وهي قاعدة قدام الشاشة.
      // على الموبايل الواجهة ملء الشاشة، فالكاميرا تفضل على المنظر العادي.
      // الواجهة بتتسقط على الشاشة، فلازم الكادر يكون ثابت ومركّز عليها.
      look.set(DESK_VIEW.look.x, DESK_VIEW.look.y, DESK_VIEW.look.z);
      desired.set(DESK_VIEW.eye.x, DESK_VIEW.eye.y, DESK_VIEW.eye.z);
      const settle = Math.exp(-4.5 * delta);
      camera.position.lerp(desired, 1 - settle);
      camLook.current.lerp(look, 1 - Math.exp(-6 * delta));
      camera.lookAt(camLook.current);
      initialized.current = true;
      shakeRef.current = 0;
      return;
    }

    if (actionMode) {
      const midX = (loza.position.x + KOKA_POSITION.x) / 2;
      const midZ = (loza.position.z + KOKA_POSITION.z) / 2;
      const toCenterX = -midX;
      const toCenterZ = -midZ;
      const length = Math.max(0.001, Math.hypot(toCenterX, toCenterZ));
      const distance = runtime.mode === "kiss" || runtime.mode === "hug" ? 1.62 : 1.95;

      look.set(midX, runtime.mode === "punch" ? 1.12 : 1.24, midZ);
      desired.set(
        midX + (toCenterX / length) * distance,
        runtime.mode === "punch" ? 1.72 : 1.58,
        midZ + (toCenterZ / length) * distance
      );
      desired.x = THREE.MathUtils.clamp(desired.x, -2.45, 2.45);
      desired.z = THREE.MathUtils.clamp(desired.z, -2.1, 2.15);
      lambda = 5.5;
    } else if (runtime.mode === "sleep" && runtime.cuddle) {
      const midX = (loza.position.x + KOKA_POSITION.x) / 2;
      const midZ = (loza.position.z + KOKA_POSITION.z) / 2;
      const toCenterX = -midX;
      const toCenterZ = -midZ;
      const length = Math.max(0.001, Math.hypot(toCenterX, toCenterZ));
      look.set(midX, 0.45, midZ);
      desired.set(
        midX + (toCenterX / length) * 1.9,
        1.45,
        midZ + (toCenterZ / length) * 1.9
      );
      desired.x = THREE.MathUtils.clamp(desired.x, -2.2, 2.2);
      desired.z = THREE.MathUtils.clamp(desired.z, -2.0, 2.15);
      lambda = 4.5;
    } else if (runtime.mode === "sleep" && runtime.anchor?.kind === "bed") {
      look.set(1.8, 0.85, 1.7);
      desired.set(-0.2, mobile ? 2.35 : 2.1, 1.15);
      lambda = 4.5;
    } else if (camState.view === "first") {
      const yaw = camState.yaw;
      const pitch = camState.pitch;
      const eyeHeight =
        runtime.mode === "sleep" ? 0.26 : runtime.mode === "sit" ? 0.5 : 0.58;
      const forwardX = -Math.sin(yaw);
      const forwardZ = -Math.cos(yaw);
      const cosPitch = Math.cos(pitch);

      desired.set(
        loza.position.x + forwardX * 0.08,
        loza.position.y + eyeHeight,
        loza.position.z + forwardZ * 0.08
      );
      look.set(
        desired.x + forwardX * cosPitch * 3,
        desired.y - Math.sin(pitch) * 3,
        desired.z + forwardZ * cosPitch * 3
      );
      lambda = 14;
    } else {
      const yaw = camState.yaw;
      const pitch = camState.pitch;
      // The room is only ~4.6 units deep, so a long boom would spend its life
      // pressed against a wall. A shorter, higher camera frames the character
      // and still shows the room.
      const zoom = THREE.MathUtils.clamp(camState.zoom, 0.5, 1.35);
      const distance = (mobile ? 3.0 : 2.8) * zoom;
      const horizontal = Math.cos(pitch) * distance;

      look.set(
        loza.position.x,
        loza.position.y + (runtime.mode === "sit" ? 0.1 : 0.22),
        loza.position.z
      );
      desired.set(
        look.x + Math.sin(yaw) * horizontal,
        look.y + 0.5 + Math.sin(pitch) * distance,
        look.z + Math.cos(yaw) * horizontal
      );

      desired.x = THREE.MathUtils.clamp(desired.x, -2.6, 2.6);
      desired.y = THREE.MathUtils.clamp(desired.y, 1.05, 3.2);
      desired.z = THREE.MathUtils.clamp(desired.z, -2.3, 2.25);

      const flat = Math.hypot(desired.x - look.x, desired.z - look.z);
      if (flat < 1.05) desired.y = Math.min(3.2, desired.y + (1.05 - flat) * 0.85);

      // الكاميرا ما تدخلش جوه الأثاث ولا جوه الشخصيات: بتعلّي فوق العائق
      // أو تقرّب على خط النظر بحد أدنى آمن بعيد عن جسم لوزة.
      const fitted = fitCamera(look, desired);
      desired.set(fitted.x, fitted.y, fitted.z);

      // Seated at the desk, the chair back sits exactly between the camera and
      // Loza, so lift the camera to look over it.
      if (runtime.mode === "sit") {
        look.y += 0.14;
        desired.y = Math.max(desired.y, 1.95);
      }
      lambda = 9;
    }

    // Ease through a view switch for a quarter of a second.
    if (lastView.current !== camState.view) {
      lastView.current = camState.view;
      transitioning.current = 0.28;
    }
    if (transitioning.current > 0) {
      transitioning.current = Math.max(0, transitioning.current - delta);
      lambda = Math.min(lambda, 5.5);
    }

    if (!initialized.current) {
      camera.position.copy(desired);
      camLook.current.copy(look);
      initialized.current = true;
    } else {
      camera.position.lerp(desired, 1 - Math.exp(-lambda * delta));
      camLook.current.lerp(look, 1 - Math.exp(-(lambda + 2) * delta));
    }

    camera.lookAt(camLook.current);

    const shake = shakeRef.current;
    if (shake > 0.001) {
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake;
      camera.position.z += (Math.random() - 0.5) * shake;
      shakeRef.current = Math.max(0, shake - delta * 1.3);
    }
  });

  return null;
}

function LookControls({
  cameraRef,
  enabled,
}: {
  cameraRef: CameraStateRef;
  enabled: boolean;
}) {
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const onWheel = (event: WheelEvent) => {
      if ((event.target as HTMLElement | null)?.closest("[data-ui]")) return;
      event.preventDefault();
      const next = cameraRef.current.zoom + event.deltaY * 0.0012;
      cameraRef.current.zoom = THREE.MathUtils.clamp(next, 0.5, 1.35);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [cameraRef, enabled]);

  if (!enabled) return null;

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };


  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    active.x = event.clientX;
    active.y = event.clientY;

    cameraRef.current.yaw -= dx * 0.0055;
    cameraRef.current.pitch = THREE.MathUtils.clamp(
      cameraRef.current.pitch + dy * 0.004,
      -0.5,
      0.88
    );
  };

  const end = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === event.pointerId) drag.current = null;
  };

  return (
    <div
      className="absolute inset-0 z-10 touch-none cursor-grab active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onContextMenu={(event) => event.preventDefault()}
      aria-label="اسحبي لتدوير الكاميرا"
    />
  );
}

function Scene({
  onReady,
  lozaRef,
  inputRef,
  interactive,
  nearKoka,
  runtimeRef,
  commandRef,
  kokaReactionRef,
  cameraRef,
  cameraViewRef,
  deskRef,
  deskAwake,
  onKokaEvent,
  onKokaGreeting,
  onCuddle,
  onNearChange,
  onInteractableChange,
  onHint,
  onModeChange,
  onSeated,
  kokaLine,
  effect,
  onEffectDone,
  mode,
  collected,
  initialPose,
  onPoseChange,
  nearest,
}: {
  mode: RoomMode;
  collected: readonly string[];
  nearest: InteractableId | null;
  initialPose?: { x: number; z: number; yaw: number } | null;
  onPoseChange?: (pose: { x: number; z: number; yaw: number }) => void;
  onReady?: () => void;
  lozaRef: { current: THREE.Object3D | null };
  inputRef: { current: LozaInput };
  interactive: boolean;
  nearKoka: boolean;
  runtimeRef: { current: LozaRuntime };
  commandRef: { current: GameCommand | null };
  kokaReactionRef: KokaReactionRef;
  cameraRef: CameraStateRef;
  cameraViewRef: { current: CameraView };
  deskRef: { current: boolean };
  deskAwake: boolean;
  onKokaEvent: (kind: "hit" | "kiss" | "hug") => void;
  onKokaGreeting: () => void;
  onCuddle: () => void;
  onSeated: () => void;
  onNearChange: (near: boolean) => void;
  onInteractableChange: (id: InteractableId | null) => void;
  onHint: (text: string) => void;
  onModeChange: (mode: LozaMode) => void;
  kokaLine: KokaLine | null;
  effect: { kind: EffectKind; id: number; origin?: [number, number, number] } | null;
  onEffectDone: () => void;
}) {
  return (
    <>
      <SceneLighting mode={mode} />
      <Model
        onReady={onReady}
        lozaRef={lozaRef}
        runtimeRef={runtimeRef}
        kokaReactionRef={kokaReactionRef}
        cameraViewRef={cameraViewRef}
        deskRef={deskRef}
      />
      <ComputerDesk awake={deskAwake} />
      <CharacterShadows
        lozaRef={lozaRef}
        runtimeRef={runtimeRef}
        kokaReactionRef={kokaReactionRef}
      />
      <LozaPlayer
        lozaRef={lozaRef}
        inputRef={inputRef}
        runtimeRef={runtimeRef}
        commandRef={commandRef}
        kokaReactionRef={kokaReactionRef}
        cameraRef={cameraRef}
        enabled={interactive}
        onNearChange={onNearChange}
        onInteractableChange={onInteractableChange}
        onKokaEvent={onKokaEvent}
        onKokaGreeting={onKokaGreeting}
        onCuddle={onCuddle}
        onHint={onHint}
        onModeChange={onModeChange}
        onSeated={onSeated}
        initialPose={initialPose}
        onPoseChange={onPoseChange}
        collected={collected}
      />
      <KokaOverlay near={nearKoka} line={kokaLine} />
      <InteractionMarker item={nearest ? INTERACTABLE_BY_ID.get(nearest) ?? null : null} />
      <Collectibles collected={collected} />
      {effect && (
        <GameEffect
          key={effect.id}
          kind={effect.kind}
          origin={effect.origin}
          onDone={onEffectDone}
        />
      )}
      <Companions
        lozaRef={lozaRef}
        runtimeRef={runtimeRef}
        cameraViewRef={cameraViewRef}
      />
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
  onReady,
  onBack,
  interactive,
}: {
  onSelect: Select;
  onReady?: () => void;
  onBack: () => void;
  interactive: boolean;
}) {
  const mode = useStore((s) => s.mode);
  const collected = useStore((s) => s.collectibles);
  const collect = useStore((s) => s.collect);
  const discover = useStore((s) => s.discover);
  const setPlayerPose = useStore((s) => s.setPlayerPose);

  // آخر موضع محفوظ، بس لو كان آمن (مش جوه أثاث ولا بره الغرفة).
  const [restoredPose] = useState<SavedPose | null>(() => {
    const saved = useStore.getState().playerPose;
    return saved && isWalkable(saved.x, saved.z) ? saved : null;
  });
  // أول مرة: لوزة تبدأ في نص الغرفة بصة ناحية الشباك، مش مزنوقة جنب كوكا
  // في الركن (كانت الكاميرا بتزحم هناك).
  // Standing further back leaves the camera boom room to extend instead of
  // being clamped against the rear wall (which framed Loza far too tightly).
  const startPose: SavedPose = restoredPose ?? {
    x: 0,
    z: -0.5,
    yaw: Math.PI / 2,
    view: "third",
  };

  const lozaRef = useRef<THREE.Object3D | null>(null);
  const inputRef = useRef<LozaInput>(createLozaInput());
  const runtimeRef = useRef<LozaRuntime>(createLozaRuntime());
  const commandRef = useRef<GameCommand | null>(null);
  const kokaReactionRef = useRef<KokaReaction>(createKokaReaction());
  const cameraRef = useRef<CameraState>({
    ...createCameraState(),
    yaw: restoredPose ? restoredPose.yaw : 0,
    view: startPose.view,
  });
  const cameraViewRef = useRef<CameraView>(startPose.view);
  const shakeRef = useRef(0);
  const nearestRef = useRef<InteractableId | null>(null);

  const [nearKoka, setNearKoka] = useState(false);
  const [meter, setMeter] = useState(52);
  const [pose, setPose] = useState<LozaMode>("idle");
  const [kokaLine, setKokaLine] = useState<KokaLine | null>(null);
  const [gameHint, setGameHint] = useState<string | null>(null);
  const [effect, setEffect] = useState<{
    kind: EffectKind;
    id: number;
    origin?: [number, number, number];
  } | null>(null);
  const [nearest, setNearest] = useState<InteractableId | null>(null);
  const [held, setHeld] = useState<HeldCompanion>(null);
  const [cameraView, setCameraView] = useState<CameraView>(startPose.view);

  // الكمبيوتر: الحالة المفتوحة، وإطار الواجهة اللي بيتلزق على الشاشة.
  const [computerOpen, setComputerOpen] = useState(false);
  const computerOpenRef = useRef(false);
  const deskRef = useRef(false);
  const desktopFrameRef = useRef<HTMLDivElement>(null);
  const compactDesktop = useCompactViewport();

  const lineTimer = useRef<number | undefined>(undefined);
  const hintTimer = useRef<number | undefined>(undefined);
  const lineCounters = useRef({ hit: 0, kiss: 0, hug: 0 });
  const nearHintShown = useRef(false);

  const showGameHint = useCallback((text: string) => {
    setGameHint(text);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setGameHint(null), 3000);
  }, []);

  const showKokaLine = useCallback((text: string, kind: KokaLine["kind"], timeout = 4300) => {
    setKokaLine({ text, id: Date.now(), kind });
    window.clearTimeout(lineTimer.current);
    lineTimer.current = window.setTimeout(() => setKokaLine(null), timeout);
  }, []);

  const handleKokaEvent = useCallback(
    (kind: "hit" | "kiss" | "hug") => {
      const lines =
        kind === "kiss"
          ? COPY.game.kissLines
          : kind === "hug"
            ? COPY.game.hugLines
            : COPY.game.hitLines;
      const index = lineCounters.current[kind];
      const text = lines[index % lines.length] ?? lines[0] ?? "";
      lineCounters.current[kind] = index + 1;

      discover("koka:hello");
      showKokaLine(text, kind);
      setMeter((value) =>
        Math.min(100, Math.max(0, value + (kind === "hit" ? -13 : kind === "hug" ? 7 : 9)))
      );
      setEffect({ kind: kind === "hit" ? "hit" : "kiss", id: Date.now() });
      shakeRef.current = kind === "hit" ? 0.17 : 0.05;
      playGameSfx(kind === "hit" ? "punch" : kind === "kiss" ? "kiss" : "heart");
    },
    [discover, showKokaLine]
  );

  const greetCount = useRef(0);
  const handleKokaGreeting = useCallback(() => {
    const lines = COPY.game.greetLines;
    const index = greetCount.current;
    greetCount.current = index + 1;
    showKokaLine(lines[index % lines.length] ?? lines[0] ?? "", "hug", 3600);
    playGameSfx("heart");
  }, [showKokaLine]);

  const handleCuddle = useCallback(() => {
    showKokaLine(COPY.game.cuddleLine, "sleep", 6000);
    setMeter((value) => Math.min(100, value + 5));
    setEffect({ kind: "kiss", id: Date.now() });
  }, [showKokaLine]);

  const handleNearChange = useCallback(
    (near: boolean) => {
      setNearKoka(near);
      if (near && !nearHintShown.current) {
        nearHintShown.current = true;
        showGameHint(COPY.game.nearPrompt);
      }
    },
    [showGameHint]
  );

  const handleInteractableChange = useCallback((id: InteractableId | null) => {
    nearestRef.current = id;
    setNearest(id);
  }, []);

  const toggleView = useCallback(() => {
    const next: CameraView = cameraRef.current.view === "third" ? "first" : "third";
    cameraRef.current.view = next;
    cameraViewRef.current = next;
    setCameraView(next);
    showGameHint(next === "first" ? COPY.game.firstPersonHint : COPY.game.thirdPersonHint);
  }, [showGameHint]);

  /** فتح الكمبيوتر بعد ما لوزة تستقر قاعدة على الكرسي. */
  const handleSeated = useCallback(() => {
    computerOpenRef.current = true;
    cameraRef.current.desk = true;
    deskRef.current = true;
    setComputerOpen(true);
    playSfx("boot-chime");
  }, []);

  /** خروج من الكمبيوتر: الكاميرا ترجع للعب العادي واللوزة تقدر تقوم. */
  const closeComputer = useCallback(() => {
    if (!computerOpenRef.current) return;
    computerOpenRef.current = false;
    cameraRef.current.desk = false;
    deskRef.current = false;
    // الكاميرا ترجع ورا لوزة (yaw = 0) عشان تبان قاعدة على المكتب
    // والمونيتور قدامها، مش من ناحية الحيطة ورا الشاشة.
    cameraRef.current.yaw = 0;
    cameraRef.current.pitch = 0.2;
    setComputerOpen(false);
    // نمسح أي طلب فتح قديم عشان ما يفتحش تاني لوحده.
    runtimeRef.current.computerPending = false;
    playSfx("click-soft");
  }, []);

  const performInteract = useCallback(() => {
    const runtime = runtimeRef.current;
    const id = nearestRef.current;

    if (runtime.mode === "sleep") {
      commandRef.current = "sleep";
      return;
    }
    if (runtime.anchor?.kind === "chair") {
      // قاعدة على الكرسي خلاص — افتحي الديسكتوب على طول.
      commandRef.current = "computer";
      return;
    }

    if (runtime.held && id !== runtime.held) {
      runtime.held = null;
      setHeld(null);
      showGameHint(COPY.game.dropHint);
      playGameSfx("land");
      return;
    }

    if (!id) {
      if (runtime.held) {
        runtime.held = null;
        setHeld(null);
        showGameHint(COPY.game.dropHint);
      } else if (runtime.nearKoka) {
        commandRef.current = "hug";
      }
      return;
    }

    const item = INTERACTABLE_BY_ID.get(id);
    if (!item) return;

    if (item.collectible) {
      const star = COLLECTIBLES.find((entry) => entry.id === item.collectible);
      if (!star) return;
      const isNew = collect(star.id);
      if (!isNew) return;
      runtime.lookTarget = { x: star.x, z: star.z };
      runtime.lookHold = 1;
      runtime.pendingInteract = true;
      playGameSfx("heart");
      setEffect({ kind: "sparkle", id: Date.now(), origin: [star.x, star.y, star.z] });
      const next = collected.length + 1;
      showGameHint(
        next >= COLLECTIBLES.length ? COPY.journal.collectedAll : COPY.game.collected(star.label)
      );
      return;
    }

    if (id === "chair") {
      // الكرسي ده كرسي مكتب الكمبيوتر: القعدة جزء من التفاعل مع الجهاز.
      commandRef.current = "computer";
      return;
    }
    if (id === "bed") {
      commandRef.current = "sleep";
      return;
    }
    if (id === "panda" || id === "duck") {
      const next: HeldCompanion = runtime.held === id ? null : id;
      runtime.held = next;
      setHeld(next);
      showGameHint(next === "panda" ? COPY.game.pickPanda : next === "duck" ? COPY.game.pickDuck : COPY.game.dropHint);
      playGameSfx(next ? "heart" : "land");
      return;
    }
    if (id === "koka") {
      commandRef.current = "hug";
      return;
    }
    if (item.hotspot) {
      // لوزة تلف ناحية العنصر وتعمل حركة تفاعل قبل ما المحتوى يفتح.
      const face = item.face ?? { x: item.x, z: item.z };
      runtime.lookTarget = { x: face.x, z: face.z };
      runtime.lookHold = 1.3;
      runtime.pendingInteract = true;
      onSelect(item.hotspot);
    }
  }, [collect, collected.length, onSelect, showGameHint]);

  const dispatchCommand = useCallback(
    (command: GameCommand) => {
      if (command === "camera") {
        toggleView();
        return;
      }
      if (command === "interact") {
        performInteract();
        return;
      }
      if (runtimeRef.current.held && (command === "hug" || command === "kiss" || command === "punch")) {
        showGameHint(COPY.game.hintHeld);
        return;
      }
      commandRef.current = command;
    },
    [performInteract, showGameHint, toggleView]
  );

  const handleEffectDone = useCallback(() => setEffect(null), []);

  const handlePoseChange = useCallback(
    (pose: { x: number; z: number; yaw: number }) => {
      setPlayerPose({ ...pose, view: cameraRef.current.view });
    },
    [setPlayerPose]
  );

  // استكشاف الغرفة بالليل بيفتح مهمة «مستكشفة الليل».
  useEffect(() => {
    if (interactive && mode === "night") discover("night-explored");
  }, [discover, interactive, mode]);

  useEffect(() => {
    runtimeRef.current = createLozaRuntime();
    kokaReactionRef.current = createKokaReaction();
    cameraRef.current = {
      ...createCameraState(),
      yaw: restoredPose ? restoredPose.yaw : 0,
      view: startPose.view,
    };
    cameraViewRef.current = startPose.view;
    setCameraView(startPose.view);
    setMeter(52);
    setPose("idle");
    setHeld(null);
    setNearest(null);
    nearestRef.current = null;
    nearHintShown.current = false;
    lineCounters.current = { hit: 0, kiss: 0, hug: 0 };

    return () => {
      window.clearTimeout(lineTimer.current);
      window.clearTimeout(hintTimer.current);
    };
    // بيشتغل مرة واحدة عند فتح المشهد — restoredPose ثابت بعد أول render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // كل التحكم في الشخصية/الكاميرا بيتقفل لما الديسكتوب يفتح، عشان
  // الحركة أو السحب ما يسرقوش الماوس والكيبورد من الواجهة.
  const controllable = interactive && !computerOpen;

  // بنخفي واجهة الغرفة (الشريط العلوي/زرار الرجوع) طول ما إحنا جوه
  // الكمبيوتر، عشان ما تتلخبطش مع شاشة المونيتور.
  useEffect(() => {
    if (computerOpen) document.body.dataset.computer = "open";
    else delete document.body.dataset.computer;
    return () => {
      delete document.body.dataset.computer;
    };
  }, [computerOpen]);

  useLozaKeyboard(inputRef, controllable, dispatchCommand);

  return (
    <SceneErrorBoundary onBack={onBack}>
      <div className="relative h-full w-full">
        <Canvas
          shadows
          dpr={[0.8, 1.1]}
          camera={{ position: [0, 1.62, 1.32], fov: 62 }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.22,
          }}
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
            gl.shadowMap.autoUpdate = false;
            gl.shadowMap.needsUpdate = true;
            gl.setClearColor("#100d1e");
          }}
        >
          <CameraRig
            cameraRef={cameraRef}
            lozaRef={lozaRef}
            runtimeRef={runtimeRef}
            shakeRef={shakeRef}
            compact={compactDesktop}
          />
          <DebugProbe
            lozaRef={lozaRef}
            runtimeRef={runtimeRef}
            cameraRef={cameraRef}
            computerRef={computerOpenRef}
            nearestRef={nearestRef}
          />
          <ScreenProjector
            frameRef={desktopFrameRef}
            active={computerOpen}
            compact={compactDesktop}
          />
          <Suspense fallback={null}>
            <Scene
              onReady={onReady}
              lozaRef={lozaRef}
              inputRef={inputRef}
              interactive={controllable}
              nearKoka={nearKoka}
              runtimeRef={runtimeRef}
              commandRef={commandRef}
              kokaReactionRef={kokaReactionRef}
              cameraRef={cameraRef}
              cameraViewRef={cameraViewRef}
              deskRef={deskRef}
              deskAwake={computerOpen}
              onKokaEvent={handleKokaEvent}
              onKokaGreeting={handleKokaGreeting}
              onCuddle={handleCuddle}
              onSeated={handleSeated}
              onNearChange={handleNearChange}
              onInteractableChange={handleInteractableChange}
              onHint={showGameHint}
              onModeChange={setPose}
              kokaLine={kokaLine}
              effect={effect}
              onEffectDone={handleEffectDone}
              mode={mode}
              collected={collected}
              nearest={nearest}
              initialPose={{ x: startPose.x, z: startPose.z, yaw: startPose.yaw }}
              onPoseChange={handlePoseChange}
            />
          </Suspense>
        </Canvas>
        <LookControls cameraRef={cameraRef} enabled={controllable} />
        <TouchJoystick inputRef={inputRef} visible={controllable} />
        <KeyboardHint visible={controllable} />
        {computerOpen && (
          <div
            ref={desktopFrameRef}
            data-desktop-frame=""
            className="fixed left-0 top-0 z-50 origin-top-left overflow-hidden"
            style={
              compactDesktop
                ? {
                    left: 0,
                    top: 0,
                    width: "100vw",
                    height: "100dvh",
                    opacity: 1,
                    transform: "none",
                  }
                : {
                    width: DESKTOP_SIZE.width,
                    height: DESKTOP_SIZE.height,
                    opacity: 0,
                  }
            }
          >
            <DesktopOS compact={compactDesktop} onExit={closeComputer} />
          </div>
        )}
        <GameHUD
          visible={controllable}
          near={nearKoka}
          meter={meter}
          pose={pose}
          hint={gameHint}
          nearest={nearest}
          held={held}
          cameraView={cameraView}
          onCommand={dispatchCommand}
        />
      </div>
    </SceneErrorBoundary>
  );
}

useGLTF.preload(MODEL_URL);
