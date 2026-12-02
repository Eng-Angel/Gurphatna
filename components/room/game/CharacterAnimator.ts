import * as THREE from "three";
import {
  createCharacterAnimation,
  playClip,
  syncLocomotionSpeed,
  triggerClip,
  updateAnimation,
  type CharacterAnimation,
} from "@/lib/character/animation";
import type { ClipName } from "@/lib/character/clips";
import type { BoneName } from "@/lib/character/rig";
import {
  INTERACT_DISTANCE,
  KOKA_POSITION,
  type KokaReaction,
  type LozaRuntime,
} from "./types";

/**
 * Loza and Koka live inside the room GLB as plain Tripo surface meshes: no
 * skeleton, no weights, no clips. Whole-model bob/tilt was the old fallback and
 * it read as a statue sliding around.
 *
 * Both characters are now rigged at load time (see lib/character/rig.ts) and
 * driven by real animation clips through THREE.AnimationMixer. The root node is
 * still the thing the controller moves, so all existing anchors, collisions and
 * poses keep working — only the body inside is now articulated.
 */

type FacePoint = { x: number; y: number; z: number };

const LOZA_FACE: FacePoint = { x: 0.145, y: 0.318, z: 0.078 };
const KOKA_FACE: FacePoint = { x: 0.108, y: 0.308, z: 0.086 };

/** Height above the floor of Koka's centre when he lies down. */
const KOKA_LIE_CENTER = 0.198;

type FaceExtras = {
  blush: THREE.Group;
  kissMark: THREE.Group | null;
};

type AnimatedCharacter = {
  anim: CharacterAnimation;
  root: THREE.Object3D;
  /** Local Y the root sits at when standing. */
  baseY: number;
  face: FacePoint;
  extras: FaceExtras;
  /** Smoothed vertical lift from anchors (bed/chair/cuddle). */
  lift: number;
  /** Smoothed jump height. */
  jumpY: number;
  /**
   * Body roll applied to the root's Z axis. Navigation owns yaw; this owns
   * lying down, so the two never fight over the transform.
   */
  roll: number;
  /** Fast vertical damping used for Koka's lie-down transition. */
  drop: number;
  dropTarget: number;
  wasAirborne: boolean;
  landing: number;
};

export type CharacterAnimator = {
  loza: AnimatedCharacter;
  koka: AnimatedCharacter;
  bone: (who: "loza" | "koka", name: BoneName) => THREE.Bone | null;
};

/**
 * Face details are positioned relative to the face point so the group origin
 * sits exactly on the face; the caller then places that origin on the head bone.
 */
function buildFaceExtras(face: FacePoint, withKissMark: boolean): FaceExtras {
  const blush = new THREE.Group();
  blush.name = "blush";
  const blushMaterial = new THREE.MeshBasicMaterial({
    color: "#e06788",
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });

  for (const side of [-1, 1]) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), blushMaterial);
    mesh.position.set(0, 0, side * face.z);
    mesh.scale.set(0.42, 0.62, 0.5);
    blush.add(mesh);
  }
  blush.visible = false;

  let kissMark: THREE.Group | null = null;
  if (withKissMark) {
    kissMark = new THREE.Group();
    kissMark.name = "kiss-mark";
    const material = new THREE.MeshBasicMaterial({ color: "#cf5878", depthWrite: false });
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), material);
    upper.position.set(0.004, -0.05, face.z - 0.006);
    upper.scale.set(0.35, 0.7, 0.55);
    const lower = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), material);
    lower.position.set(0.004, -0.072, face.z - 0.006);
    lower.scale.set(0.35, 0.55, 0.5);
    kissMark.add(upper, lower);
    kissMark.visible = false;
  }

  return { blush, kissMark };
}

function setup(
  model: THREE.Object3D,
  name: "Loza" | "Koka",
  face: FacePoint,
  withKissMark: boolean,
): AnimatedCharacter | null {
  const root = model.getObjectByName(name);
  if (!root) return null;

  root.rotation.order = "YXZ";
  const baseY = root.position.y;

  const anim = createCharacterAnimation(root);
  if (!anim) return null;

  const extras = buildFaceExtras(face, withKissMark);

  // Face details ride on the head bone so they follow every head turn. The face
  // point is expressed in the root's space, so re-base it into the head bone's
  // space or the blush would float a head-height above the character.
  const head = anim.rig.bones.head;
  root.updateWorldMatrix(true, true);
  const headLocal = new THREE.Vector3();
  head.getWorldPosition(headLocal);
  root.worldToLocal(headLocal);
  const offset = new THREE.Vector3(face.x - headLocal.x, face.y - headLocal.y, face.z - headLocal.z);

  extras.blush.position.copy(offset);
  head.add(extras.blush);
  if (extras.kissMark) {
    extras.kissMark.position.copy(offset);
    head.add(extras.kissMark);
  }

  return {
    anim,
    root,
    baseY,
    face,
    extras,
    lift: 0,
    jumpY: 0,
    roll: 0,
    drop: 0,
    dropTarget: 0,
    wasAirborne: false,
    landing: 0,
  };
}

export function buildCharacterAnimator(model: THREE.Object3D): CharacterAnimator | null {
  const loza = setup(model, "Loza", LOZA_FACE, false);
  const koka = setup(model, "Koka", KOKA_FACE, true);
  if (!loza || !koka) return null;

  return {
    loza,
    koka,
    bone: (who, name) => {
      const map = who === "loza" ? loza.anim.rig.bones : koka.anim.rig.bones;
      return map[name] ?? null;
    },
  };
}

const damp = THREE.MathUtils.damp;

/** The clip a Loza mode should play. */
function clipForMode(runtime: LozaRuntime): ClipName {
  if (runtime.airborne) return "jump";
  switch (runtime.mode) {
    case "walk":
    case "run":
    case "sit":
    case "sleep":
    case "wave":
    case "punch":
    case "kiss":
    case "hug":
    case "interact":
      return runtime.mode;
    default:
      return "idle";
  }
}

function updateLoza(
  character: AnimatedCharacter,
  runtime: LozaRuntime,
  dt: number,
  visible: boolean,
) {
  const { anim, root } = character;

  // Landing squash: detect the airborne -> grounded edge.
  if (!character.wasAirborne && runtime.airborne) character.wasAirborne = true;
  if (character.wasAirborne && !runtime.airborne) {
    character.wasAirborne = false;
    character.landing = 1;
    triggerClip(anim, "land", 0.08);
  }
  character.landing = Math.max(0, character.landing - dt * 3.4);

  const wanted = clipForMode(runtime);
  if (character.landing > 0.35 && !runtime.airborne) {
    // Let the landing clip own the body while it plays.
  } else {
    playClip(anim, wanted, wanted === "run" || anim.current === "run" ? 0.16 : 0.2);
    syncLocomotionSpeed(anim, runtime.speed);
  }

  character.lift = damp(character.lift, runtime.anchor?.yOffset ?? 0, 8, dt);
  character.jumpY = damp(character.jumpY, runtime.jumpY, 26, dt);

  // Sleeping rolls the body onto its side; the rig supplies the curl.
  const targetRoll = runtime.mode === "sleep" ? Math.PI / 2 : 0;
  character.roll = damp(character.roll, targetRoll, 8, dt);

  root.position.y = character.baseY + character.lift + character.jumpY;
  root.rotation.z = character.roll;
  root.visible = visible;

  updateAnimation(anim, dt);

  // Blush intensity follows the mood, same personality as before.
  let blushLevel = runtime.nearKoka ? 0.26 : 0;
  if (runtime.mode === "kiss") blushLevel = 1;
  else if (runtime.mode === "hug") blushLevel = 0.9;
  else if (runtime.mode === "sleep") blushLevel = Math.max(blushLevel, 0.14);
  else if (runtime.mode === "sit") blushLevel = Math.max(blushLevel, 0.2);

  if (character.extras.blush) {
    character.extras.blush.visible = visible && blushLevel > 0.05;
    const target = 0.7 + Math.min(1, blushLevel) * 0.35;
    character.extras.blush.scale.setScalar(
      damp(character.extras.blush.scale.x, target, 12, dt),
    );
  }
}

function reactionClip(kind: KokaReaction["kind"]): ClipName {
  switch (kind) {
    case "wave":
      return "wave";
    case "hit":
      return "recoil";
    case "kiss":
      return "kiss";
    case "hug":
      return "hug";
    case "sleep":
      return "sleep";
    default:
      return "idle";
  }
}

function updateKoka(
  character: AnimatedCharacter,
  reaction: KokaReaction,
  loza: THREE.Object3D | null,
  now: number,
  dt: number,
) {
  const { anim, root } = character;
  const age = now - reaction.started;
  const active = reaction.kind === "sleep" || (reaction.kind !== "idle" && age < 2.4);

  const wanted = active ? reactionClip(reaction.kind) : "idle";
  if (wanted === "recoil" || wanted === "wave") {
    if (anim.current !== wanted) triggerClip(anim, wanted, 0.1);
  } else {
    playClip(anim, wanted, 0.25);
  }

  // Face Loza when she is close, otherwise look into the room.
  const distance = loza
    ? Math.hypot(loza.position.x - KOKA_POSITION.x, loza.position.z - KOKA_POSITION.z)
    : Infinity;
  const near = distance < INTERACT_DISTANCE;
  const targetYaw =
    reaction.kind === "sleep"
      ? 0
      : near && loza
        ? Math.atan2(
            -(loza.position.z - KOKA_POSITION.z),
            loza.position.x - KOKA_POSITION.x,
          )
        : -Math.PI / 2;
  root.rotation.y = damp(root.rotation.y, targetYaw, 6.5, dt);

  // Lying down sinks the body to the floor; the rig folds the pose.
  character.dropTarget = reaction.kind === "sleep" ? KOKA_LIE_CENTER - character.baseY : 0;
  character.drop = damp(character.drop, character.dropTarget, 6, dt);
  character.roll = damp(character.roll, reaction.kind === "sleep" ? Math.PI / 2 : 0, 7, dt);
  root.position.y = character.baseY + character.drop;
  root.rotation.z = character.roll;

  updateAnimation(anim, dt);

  if (character.extras.blush) {
    const level = active && reaction.kind === "kiss" ? 1 : active && reaction.kind === "hug" ? 0.85 : active && reaction.kind === "sleep" ? 0.12 : 0;
    character.extras.blush.visible = level > 0.05;
    character.extras.blush.scale.setScalar(
      damp(character.extras.blush.scale.x, 0.7 + Math.min(1, level) * 0.32, 13, dt),
    );
  }
  if (character.extras.kissMark) {
    const mark = active && reaction.kind === "kiss" && age > 0.6 ? 1 : 0;
    character.extras.kissMark.visible = mark > 0.05;
    character.extras.kissMark.scale.setScalar(
      damp(character.extras.kissMark.scale.x, Math.max(0.001, mark), 15, dt),
    );
  }
}

export function animateCharacters(
  animator: CharacterAnimator,
  runtime: LozaRuntime,
  reaction: KokaReaction,
  lozaRef: { current: THREE.Object3D | null },
  now: number,
  dt: number,
  options: { lozaVisible: boolean },
) {
  updateLoza(animator.loza, runtime, dt, options.lozaVisible);
  updateKoka(animator.koka, reaction, lozaRef.current, now, dt);
}
