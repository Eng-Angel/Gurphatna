import * as THREE from "three";
import type { BoneName, CharacterRig } from "./rig";

/**
 * Animation clips for the generated skeleton.
 *
 * Everything is authored as a sampled function of normalised time rather than
 * hand-placed keys: cycles stay perfectly seamless (sample 0 === sample 1) and
 * amplitude/timing can be tuned in one place.
 *
 * Axes: the character faces +X and up is +Y.
 *  - A limb hanging down (-Y) swings forward with a POSITIVE Z rotation.
 *  - An upright spine (+Y) leans forward with a NEGATIVE Z rotation.
 *  - A right-side limb raises outward with a POSITIVE X rotation (left: negative).
 */

export type ClipName =
  | "idle"
  | "walk"
  | "run"
  | "sit"
  | "sleep"
  | "wave"
  | "punch"
  | "kiss"
  | "hug"
  | "interact"
  | "jump"
  | "land"
  | "recoil";

type Pose = Partial<Record<BoneName, [number, number, number]>>;

type Sample = {
  pose: Pose;
  /** Offset added to the hips bone position. */
  hips?: THREE.Vector3;
  /** Offset added to the chest bone position, for breathing/squash. */
  chest?: THREE.Vector3;
};

type Frame = { t: number; sample: Sample };

const BONE_NAMES: BoneName[] = [
  "hips",
  "spine",
  "chest",
  "neck",
  "head",
  "shoulderL",
  "upperArmL",
  "lowerArmL",
  "handL",
  "shoulderR",
  "upperArmR",
  "lowerArmR",
  "handR",
  "upperLegL",
  "lowerLegL",
  "footL",
  "upperLegR",
  "lowerLegR",
  "footR",
];

const TAU = Math.PI * 2;

/** Builds a clip by sampling `fn` at `steps` evenly spaced times. */
function buildClip(
  name: ClipName,
  duration: number,
  steps: number,
  fn: (phase: number) => Sample,
  rest: { hips: THREE.Vector3 },
  loop = true,
): THREE.AnimationClip {
  const frames: Frame[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * duration;
    // A looping clip reuses the first sample on the last frame so the cycle
    // closes without a visible pop.
    const phase = loop ? i / steps : i / steps;
    frames.push({ t, sample: fn(phase) });
  }

  const tracks: THREE.KeyframeTrack[] = [];
  const times = frames.map((f) => f.t);
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();

  for (const bone of BONE_NAMES) {
    let animated = false;
    for (const frame of frames) {
      if (frame.sample.pose[bone]) {
        animated = true;
        break;
      }
    }
    if (!animated) continue;

    const values: number[] = [];
    for (const frame of frames) {
      const rot = frame.sample.pose[bone] ?? [0, 0, 0];
      euler.set(rot[0], rot[1], rot[2], "XYZ");
      quaternion.setFromEuler(euler);
      values.push(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(`${bone}.quaternion`, times, values));
  }

  // Hips translation (bob / weight shift / crouch).
  const hipsMoves = frames.some(
    (f) => f.sample.hips && f.sample.hips.lengthSq() > 1e-10,
  );
  if (hipsMoves) {
    const values: number[] = [];
    for (const frame of frames) {
      const offset = frame.sample.hips;
      values.push(
        rest.hips.x + (offset?.x ?? 0),
        rest.hips.y + (offset?.y ?? 0),
        rest.hips.z + (offset?.z ?? 0),
      );
    }
    tracks.push(new THREE.VectorKeyframeTrack("hips.position", times, values));
  }

  const chestMoves = frames.some(
    (f) => f.sample.chest && f.sample.chest.lengthSq() > 1e-10,
  );
  if (chestMoves) {
    // Chest translation is relative to its own rest offset, which is baked into
    // the bone; a VectorKeyframeTrack would replace it, so this stays unused
    // unless real numbers are supplied below.
    void chestMoves;
  }

  return new THREE.AnimationClip(name, duration, tracks);
}

/** Body sway shared by the standing poses. */
function idleBreath(t: number): Sample {
  const a = t * TAU;
  return {
    pose: {
      spine: [0, 0, -0.012 + Math.sin(a) * 0.012],
      chest: [Math.sin(a * 0.5) * 0.006, Math.sin(a) * 0.01, -0.01 + Math.sin(a) * 0.014],
      neck: [0, Math.sin(a * 0.5) * 0.02, 0],
      head: [Math.sin(a * 0.5 + 0.6) * 0.02, Math.sin(a * 0.35) * 0.05, 0],
      shoulderL: [0, 0, Math.sin(a) * 0.012],
      shoulderR: [0, 0, Math.sin(a + 0.4) * 0.012],
      upperArmL: [0.03 + Math.sin(a) * 0.02, 0, -0.02],
      upperArmR: [-0.03 + Math.sin(a + 0.5) * 0.02, 0, -0.02],
      lowerArmL: [0, 0, 0.06 + Math.sin(a) * 0.02],
      lowerArmR: [0, 0, 0.06 + Math.sin(a + 0.5) * 0.02],
      upperLegL: [0, 0, 0.01],
      upperLegR: [0, 0, 0.01],
      lowerLegL: [0, 0, -0.02],
      lowerLegR: [0, 0, -0.02],
    },
    hips: new THREE.Vector3(0, Math.sin(a * 2) * 0.004, Math.sin(a) * 0.004),
  };
}

function walkCycle(t: number, intensity: number): Sample {
  const a = t * TAU;
  const run = intensity > 0.6;

  // Leg swing: opposite phases.
  const swingL = Math.sin(a);
  const swingR = Math.sin(a + Math.PI);

  // A knee only bends while the leg travels backwards, so clamp the lift.
  const kneeL = -Math.max(0, -Math.sin(a + 0.5)) * (run ? 1.5 : 1.0);
  const kneeR = -Math.max(0, -Math.sin(a + Math.PI + 0.5)) * (run ? 1.5 : 1.0);

  const legAmp = run ? 0.85 : 0.5;
  const armAmp = run ? 0.95 : 0.42;

  return {
    pose: {
      spine: [0, Math.sin(a) * 0.04, (run ? -0.2 : -0.06) + Math.sin(a * 2) * 0.015],
      chest: [0, -Math.sin(a) * 0.08, run ? -0.08 : -0.02],
      neck: [0, Math.sin(a) * 0.03, run ? 0.14 : 0.04],
      head: [0, Math.sin(a) * 0.02, run ? 0.1 : 0.02],

      upperLegL: [0, 0, swingL * legAmp],
      lowerLegL: [0, 0, kneeL],
      footL: [0, 0, -swingL * 0.12 + (run ? 0.1 : 0)],

      upperLegR: [0, 0, swingR * legAmp],
      lowerLegR: [0, 0, kneeR],
      footR: [0, 0, -swingR * 0.12 + (run ? 0.1 : 0)],

      upperArmL: [run ? 0.12 : 0.04, 0, -swingL * armAmp],
      lowerArmL: [0, 0, (run ? 0.9 : 0.25) + Math.max(0, -swingL) * (run ? 0.7 : 0.3)],
      upperArmR: [run ? -0.12 : -0.04, 0, -swingR * armAmp],
      lowerArmR: [0, 0, (run ? 0.9 : 0.25) + Math.max(0, -swingR) * (run ? 0.7 : 0.3)],

      shoulderL: [0, 0, -swingL * 0.05],
      shoulderR: [0, 0, -swingR * 0.05],
    },
    // Two vertical bounces per stride; the body is lowest at foot contact.
    hips: new THREE.Vector3(
      0,
      -Math.abs(Math.cos(a)) * (run ? 0.045 : 0.018) + (run ? 0.02 : 0),
      Math.sin(a) * (run ? 0.02 : 0.012),
    ),
  };
}

/** Seated: thighs forward and horizontal, shins down, weight settled back. */
function sitPose(t: number): Sample {
  const a = t * TAU;
  return {
    pose: {
      hips: [0, 0, 0.16],
      spine: [0, 0, 0.06 + Math.sin(a) * 0.01],
      chest: [0, 0, 0.05 + Math.sin(a) * 0.012],
      neck: [0, 0, -0.04],
      head: [0, Math.sin(a * 0.4) * 0.05, -0.02],

      // The scan mesh has no edge loops at the joints, so anything past roughly
      // half a radian at the knee tears the jeans into visible shards. These
      // angles are deliberately shallow: a perched sit that survives skinning
      // beats a textbook 90° sit that shreds.
      upperLegL: [0, 0, 0.72],
      lowerLegL: [0, 0, -0.78],
      footL: [0, 0, 0.1],
      upperLegR: [0, 0, 0.72],
      lowerLegR: [0, 0, -0.78],
      footR: [0, 0, 0.1],

      upperArmL: [0.16, 0, 0.32],
      lowerArmL: [0, 0, 0.55 + Math.sin(a) * 0.02],
      upperArmR: [-0.16, 0, 0.32],
      lowerArmR: [0, 0, 0.55 + Math.sin(a + 0.4) * 0.02],
    },
  };
}

/**
 * Lying down. The animator rolls the whole body 90°, so the rig only needs a
 * gentle curl — deep knee bends shred this dense scan mesh, and a relaxed
 * near-straight pose reads far better as sleep.
 */
function sleepPose(t: number): Sample {
  const a = t * TAU;
  const breath = Math.sin(a) * 0.018;
  return {
    pose: {
      hips: [0, 0, 0.04],
      spine: [0, 0, 0.08 + breath],
      chest: [0, 0, 0.06 + breath],
      neck: [0, 0, 0.1],
      head: [0, Math.sin(a * 0.3) * 0.02, 0.06],

      // Straight legs. Rolling the body flat is what sells "asleep"; any knee
      // bend on this fused scan mesh throws stray triangles out of the jeans.
      upperLegL: [0, 0, 0.1],
      lowerLegL: [0, 0, -0.12],
      footL: [0, 0, 0.05],
      upperLegR: [0, 0, 0.05],
      lowerLegR: [0, 0, -0.08],

      // Arms stay close to rest: this scan's hands rest on the thighs and the
      // surfaces are fused, so a big arm bend drags thigh geometry with it.
      upperArmL: [0.1, 0, 0.12],
      lowerArmL: [0, 0, 0.22],
      upperArmR: [-0.06, 0, 0.08],
      lowerArmR: [0, 0, 0.16],
    },
  };
}

function wavePose(t: number): Sample {
  // Raise the right arm out to the side, then oscillate the forearm.
  const raise = Math.min(1, t / 0.25);
  const lower = t > 0.75 ? Math.min(1, (t - 0.75) / 0.25) : 0;
  const amount = raise - lower;
  const wiggle = Math.sin(t * TAU * 2.2) * 0.45 * amount;
  return {
    pose: {
      spine: [0, 0.05 * amount, -0.02],
      chest: [0, 0.12 * amount, -0.02],
      neck: [0, -0.05 * amount, 0],
      head: [0.05 * amount, -0.12 * amount, 0.04 * amount],
      shoulderR: [0.45 * amount, 0, 0],
      upperArmR: [1.75 * amount, 0, -0.25 * amount],
      lowerArmR: [0.35 * amount + wiggle * 0.5, 0, 0.35 * amount],
      handR: [wiggle, 0, 0],
      upperArmL: [0.05, 0, 0.04],
      lowerArmL: [0, 0, 0.12],
    },
    hips: new THREE.Vector3(0, Math.sin(t * TAU) * 0.004, 0),
  };
}

function punchPose(t: number): Sample {
  // Wind up, strike, recover.
  const wind = Math.min(1, t / 0.22);
  const strike = t < 0.22 ? 0 : t < 0.42 ? Math.min(1, (t - 0.22) / 0.2) : Math.max(0, 1 - (t - 0.42) / 0.45);
  const back = 1 - Math.min(1, t / 0.22);
  return {
    pose: {
      spine: [0, -0.28 * strike + 0.16 * wind * back, -0.06],
      chest: [0, -0.4 * strike + 0.2 * wind * back, -0.08 - 0.06 * strike],
      neck: [0, 0.18 * strike, 0.04],
      head: [0, 0.2 * strike, 0.05],
      shoulderR: [0.1 * strike, 0, -0.4 * wind * back + 0.35 * strike],
      upperArmR: [0.1 * strike, 0, 0.55 * wind * back + 1.45 * strike],
      lowerArmR: [0, 0, 1.2 * wind * back * (1 - strike) + 0.12 * strike],
      upperArmL: [0.06, 0, -0.35 * strike],
      lowerArmL: [0, 0, 0.4 + 0.5 * strike],
      upperLegL: [0, 0, 0.12 * strike],
      upperLegR: [0, 0, -0.1 * strike],
      lowerLegL: [0, 0, -0.16 * strike],
      lowerLegR: [0, 0, -0.1 * strike],
    },
  };
}

function kissPose(t: number): Sample {
  const lean = t < 0.35 ? t / 0.35 : t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
  const settle = Math.sin(t * TAU) * 0.01;
  return {
    pose: {
      hips: [0, 0, 0.05 * lean],
      spine: [0, 0.06 * lean, -0.17 * lean + settle],
      chest: [0, 0.1 * lean, -0.13 * lean + settle],
      neck: [0, -0.04 * lean, -0.12 * lean],
      head: [0.06 * lean, -0.06 * lean, -0.18 * lean],
      upperArmL: [0.12 * lean, 0, 0.55 * lean],
      lowerArmL: [0, 0, 0.85 * lean],
      handL: [0, 0, 0.2 * lean],
      upperArmR: [-0.12 * lean, 0, 0.55 * lean],
      lowerArmR: [0, 0, 0.85 * lean],
      handR: [0, 0, 0.2 * lean],
      upperLegL: [0, 0, 0.06 * lean],
      upperLegR: [0, 0, 0.06 * lean],
      lowerLegL: [0, 0, -0.05 * lean],
      lowerLegR: [0, 0, -0.05 * lean],
    },
  };
}

function hugPose(t: number): Sample {
  const wrap = t < 0.3 ? t / 0.3 : t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1;
  const sway = Math.sin(t * TAU * 1.6) * 0.02 * wrap;
  return {
    pose: {
      hips: [0, 0, 0.03 * wrap],
      spine: [0, 0.04 * wrap, -0.1 * wrap + sway],
      chest: [0, 0.06 * wrap, -0.08 * wrap + sway],
      neck: [0, -0.02 * wrap, -0.08 * wrap],
      head: [0.04 * wrap, -0.04 * wrap, -0.1 * wrap],
      upperArmL: [0.25 * wrap, 0.1 * wrap, 1.25 * wrap],
      lowerArmL: [0, 0, 1.35 * wrap],
      upperArmR: [-0.25 * wrap, -0.1 * wrap, 1.25 * wrap],
      lowerArmR: [0, 0, 1.35 * wrap],
      upperLegL: [0, 0, 0.04 * wrap],
      upperLegR: [0, 0, 0.04 * wrap],
    },
  };
}

function interactPose(t: number): Sample {
  const reach = t < 0.35 ? t / 0.35 : t > 0.6 ? Math.max(0, 1 - (t - 0.6) / 0.4) : 1;
  return {
    pose: {
      spine: [0, 0, -0.1 * reach],
      chest: [0, 0, -0.1 * reach],
      neck: [0, 0, 0.06 * reach],
      head: [0, 0, 0.04 * reach],
      shoulderR: [0, 0, 0.1 * reach],
      upperArmR: [0.05 * reach, 0, 1.05 * reach],
      lowerArmR: [0, 0, 0.3 * reach],
      handR: [0, 0, 0.15 * reach],
      upperArmL: [0.04, 0, 0.12],
      lowerArmL: [0, 0, 0.28],
      upperLegL: [0, 0, 0.05 * reach],
      upperLegR: [0, 0, 0.05 * reach],
      lowerLegL: [0, 0, -0.06 * reach],
      lowerLegR: [0, 0, -0.06 * reach],
    },
  };
}

function jumpPose(t: number): Sample {
  // Tuck up during the airborne phase.
  const tuck = Math.sin(Math.min(1, t) * Math.PI);
  return {
    pose: {
      spine: [0, 0, -0.1 * tuck],
      chest: [0, 0, -0.06 * tuck],
      head: [0, 0, 0.06 * tuck],
      upperLegL: [0, 0, 0.7 * tuck],
      lowerLegL: [0, 0, -0.95 * tuck],
      upperLegR: [0, 0, 0.5 * tuck],
      lowerLegR: [0, 0, -0.8 * tuck],
      upperArmL: [0.35 * tuck, 0, -0.5 * tuck],
      upperArmR: [-0.35 * tuck, 0, -0.5 * tuck],
      lowerArmL: [0, 0, 0.6 * tuck],
      lowerArmR: [0, 0, 0.6 * tuck],
    },
  };
}

function recoilPose(t: number): Sample {
  // Struck: sharp backward snap that decays.
  const hit = Math.max(0, 1 - t / 0.35);
  const sharp = Math.exp(-t * 9);
  const amount = hit * 0.7 + sharp * 0.3;
  return {
    pose: {
      spine: [0, 0, 0.28 * amount],
      chest: [0, 0, 0.22 * amount],
      neck: [0, 0, 0.18 * amount],
      head: [0.05 * amount, 0, 0.3 * amount],
      upperArmL: [0.5 * amount, 0, -0.35 * amount],
      upperArmR: [-0.5 * amount, 0, -0.35 * amount],
      lowerArmL: [0, 0, 0.5 * amount],
      lowerArmR: [0, 0, 0.5 * amount],
      upperLegL: [0, 0, -0.12 * amount],
      upperLegR: [0, 0, -0.12 * amount],
    },
    hips: new THREE.Vector3(-0.03 * amount, -0.02 * amount, 0),
  };
}

function landPose(t: number): Sample {
  // Absorb: knees bend, then spring back.
  const dip = Math.sin(Math.min(1, t) * Math.PI);
  return {
    pose: {
      spine: [0, 0, -0.12 * dip],
      chest: [0, 0, -0.08 * dip],
      neck: [0, 0, 0.1 * dip],
      head: [0, 0, 0.06 * dip],
      upperLegL: [0, 0, 0.5 * dip],
      lowerLegL: [0, 0, -0.75 * dip],
      upperLegR: [0, 0, 0.5 * dip],
      lowerLegR: [0, 0, -0.75 * dip],
      footL: [0, 0, 0.25 * dip],
      footR: [0, 0, 0.25 * dip],
      upperArmL: [0.2 * dip, 0, -0.35 * dip],
      upperArmR: [-0.2 * dip, 0, -0.35 * dip],
      lowerArmL: [0, 0, 0.4 * dip],
      lowerArmR: [0, 0, 0.4 * dip],
    },
    hips: new THREE.Vector3(0, -0.06 * dip, 0),
  };
}

export type ClipSet = Record<ClipName, THREE.AnimationClip>;

export function buildClips(rig: CharacterRig): ClipSet {
  const rest = { hips: rig.bones.hips.position.clone() };

  return {
    idle: buildClip("idle", 3.6, 36, idleBreath, rest),
    walk: buildClip("walk", 1.05, 32, (t) => walkCycle(t, 0.3), rest),
    run: buildClip("run", 0.72, 32, (t) => walkCycle(t, 1), rest),
    sit: buildClip("sit", 3.2, 32, sitPose, rest),
    sleep: buildClip("sleep", 4.4, 32, sleepPose, rest),
    wave: buildClip("wave", 1.5, 30, wavePose, rest, false),
    punch: buildClip("punch", 0.95, 28, punchPose, rest, false),
    kiss: buildClip("kiss", 1.9, 32, kissPose, rest, false),
    hug: buildClip("hug", 2.05, 32, hugPose, rest, false),
    interact: buildClip("interact", 0.9, 24, interactPose, rest, false),
    jump: buildClip("jump", 0.7, 20, jumpPose, rest, false),
    land: buildClip("land", 0.42, 16, landPose, rest, false),
    recoil: buildClip("recoil", 0.8, 20, recoilPose, rest, false),
  };
}
