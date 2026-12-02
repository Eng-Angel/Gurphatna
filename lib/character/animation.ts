import * as THREE from "three";
import { buildClips, type ClipName, type ClipSet } from "./clips";
import { rigCharacter, type CharacterRig } from "./rig";

/**
 * Drives the generated skeletons with THREE.AnimationMixer.
 *
 * This is deliberately separate from the movement controller: the controller
 * only ever writes the character's root position/rotation, while everything
 * inside the body is owned by the mixer. Movement can never stomp a pose, and a
 * pose can never drag the character around the room.
 */

export type CharacterAnimation = {
  rig: CharacterRig;
  mixer: THREE.AnimationMixer;
  clips: ClipSet;
  actions: Record<ClipName, THREE.AnimationAction>;
  current: ClipName;
  /** Base local Y of the root, restored every frame. */
  rootY: number;
  /** Blend speed for the last crossfade. */
  fade: number;
};

const ONE_SHOT: ReadonlySet<ClipName> = new Set([
  "wave",
  "punch",
  "kiss",
  "hug",
  "interact",
  "jump",
  "land",
  "recoil",
]);

export function createCharacterAnimation(root: THREE.Object3D): CharacterAnimation | null {
  const rig = rigCharacter(root);
  if (!rig) return null;

  const mixer = new THREE.AnimationMixer(root);
  const clips = buildClips(rig);

  const actions = {} as Record<ClipName, THREE.AnimationAction>;
  (Object.keys(clips) as ClipName[]).forEach((name) => {
    const action = mixer.clipAction(clips[name]);
    if (ONE_SHOT.has(name)) {
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
    } else {
      action.setLoop(THREE.LoopRepeat, Infinity);
    }
    action.enabled = true;
    action.setEffectiveWeight(0);
    actions[name] = action;
  });

  const first = actions.idle;
  first.setEffectiveWeight(1);
  first.play();

  return {
    rig,
    mixer,
    clips,
    actions,
    current: "idle",
    rootY: root.position.y,
    fade: 0.22,
  };
}

/**
 * Crossfades to `name`. Re-requesting the current clip is a no-op unless
 * `restart` is set, so per-frame updates stay cheap.
 */
export function playClip(
  anim: CharacterAnimation,
  name: ClipName,
  fade = 0.22,
  restart = false,
) {
  if (anim.current === name && !restart) return;

  const next = anim.actions[name];
  const prev = anim.actions[anim.current];

  if (next === prev) {
    if (restart) {
      next.setEffectiveWeight(1);
      next.reset().play();
    }
    return;
  }

  next.reset();
  next.setEffectiveWeight(1);
  next.setEffectiveTimeScale(1);
  next.play();

  if (prev) {
    prev.crossFadeTo(next, fade, false);
  }

  anim.current = name;
  anim.fade = fade;
}

/** Re-triggers a one-shot clip from the start even if it is already active. */
export function triggerClip(anim: CharacterAnimation, name: ClipName, fade = 0.12) {
  const action = anim.actions[name];
  action.reset();
  action.setEffectiveWeight(1);
  action.setEffectiveTimeScale(1);
  action.play();

  const prev = anim.actions[anim.current];
  if (prev && prev !== action) prev.crossFadeTo(action, fade, false);

  anim.current = name;
  anim.fade = fade;
}

export function updateAnimation(anim: CharacterAnimation, dt: number) {
  anim.mixer.update(dt);
}

/** Plays clips the right speed for the character's actual velocity. */
export function syncLocomotionSpeed(anim: CharacterAnimation, speed: number) {
  const action = anim.actions[anim.current];
  if (!action) return;
  if (anim.current === "walk") {
    action.setEffectiveTimeScale(THREE.MathUtils.clamp(speed / 1.55, 0.65, 1.55));
  } else if (anim.current === "run") {
    action.setEffectiveTimeScale(THREE.MathUtils.clamp(speed / 3.1, 0.75, 1.5));
  }
}

export function disposeAnimation(anim: CharacterAnimation) {
  anim.mixer.stopAllAction();
  anim.mixer.uncacheRoot(anim.rig.root);
  anim.rig.mesh.geometry.dispose();
}
