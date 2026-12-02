import * as THREE from "three";

/**
 * Runtime rigging for Loza and Koka.
 *
 * The source models are single Tripo-generated surface meshes with no skeleton
 * and no skin weights (verified: 0 skins / 0 animations in both GLBs). Moving
 * the node as one rigid object is what made the characters feel like statues.
 *
 * This module gives them a real skeleton and real per-vertex weights without
 * touching the geometry, the UVs or the baked textures — the appearance is
 * preserved exactly, the vertices merely gain the ability to deform.
 *
 * Weights are derived purely from a vertex's position relative to each bone
 * capsule, so they are continuous across the surface by construction. That
 * matters because the meshes carry 236k vertices with UV seams: any scheme
 * based on mesh connectivity would tear at the seams.
 */

export type BoneName =
  | "hips"
  | "spine"
  | "chest"
  | "neck"
  | "head"
  | "shoulderL"
  | "upperArmL"
  | "lowerArmL"
  | "handL"
  | "shoulderR"
  | "upperArmR"
  | "lowerArmR"
  | "handR"
  | "upperLegL"
  | "lowerLegL"
  | "footL"
  | "upperLegR"
  | "lowerLegR"
  | "footR";

export type BoneMap = Record<BoneName, THREE.Bone>;

export type CharacterRig = {
  /** The node the controller moves around the room. */
  root: THREE.Object3D;
  mesh: THREE.SkinnedMesh;
  bones: BoneMap;
  skeleton: THREE.Skeleton;
  /** Height of the character in the root's local units. */
  height: number;
  /** Local Y of the soles, so callers can place the model on the floor. */
  feetY: number;
  /** Local Y of the node origin's centre line. */
  centerY: number;
  /** How long weight computation took, for the load-time budget. */
  rigMs: number;
};

/** Points along the vertical axis, 0 = soles, 1 = top of head. */
type JointHeights = {
  hips: number;
  spine: number;
  chest: number;
  neck: number;
  head: number;
  shoulder: number;
  elbow: number;
  wrist: number;
  knee: number;
  ankle: number;
  toe: number;
};

const JOINT_HEIGHTS: JointHeights = {
  hips: 0.47,
  spine: 0.575,
  chest: 0.665,
  neck: 0.795,
  head: 0.845,
  shoulder: 0.755,
  // These two characters are chibi-proportioned with long arms: the hands hang
  // well below the hip line, so the elbow and wrist sit lower than on a
  // realistic adult rig.
  elbow: 0.535,
  wrist: 0.35,
  knee: 0.252,
  ankle: 0.052,
  toe: 0.022,
};

/** Lateral placement as a fraction of the model's half-width. */
const LATERAL = {
  shoulder: 0.4,
  elbow: 0.68,
  wrist: 0.86,
  hip: 0.3,
  knee: 0.285,
  ankle: 0.26,
};

/**
 * Capsule radius per bone, as a fraction of body height. These decide how much
 * a bone pulls on nearby surface: limbs stay crisp, torso blends widely.
 */
const BONE_RADIUS: Record<BoneName, number> = {
  hips: 0.115,
  spine: 0.105,
  chest: 0.115,
  neck: 0.045,
  head: 0.135,
  shoulderL: 0.055,
  upperArmL: 0.042,
  lowerArmL: 0.038,
  // Hands only claim their own core: a wider band pulls in wrist and sleeve
  // geometry and inflates the hand into a mitten.
  handL: 0.028,
  shoulderR: 0.055,
  upperArmR: 0.042,
  lowerArmR: 0.038,
  handR: 0.028,
  // Legs get a wider blend band: a sharper one creases the jeans into visible
  // shards as soon as the knee bends.
  upperLegL: 0.078,
  lowerLegL: 0.066,
  footL: 0.05,
  upperLegR: 0.078,
  lowerLegR: 0.066,
  footR: 0.05,
};

const LIMB_SIDE: Partial<Record<BoneName, 1 | -1>> = {
  shoulderL: 1,
  upperArmL: 1,
  lowerArmL: 1,
  handL: 1,
  shoulderR: -1,
  upperArmR: -1,
  lowerArmR: -1,
  handR: -1,
  upperLegL: 1,
  lowerLegL: 1,
  footL: 1,
  upperLegR: -1,
  lowerLegR: -1,
  footR: -1,
};

type Vec3 = THREE.Vector3;

type BoneSegment = {
  name: BoneName;
  /** Index into the skeleton's bone array, which skinIndex stores. */
  boneIndex: number;
  from: Vec3;
  to: Vec3;
  radius: number;
  side: 1 | -1 | 0;
  /** Body midline along the lateral (+Z) axis, used by the limb side gate. */
  centerZ: number;
};

/** Squared distance from a point to a segment, plus the closest parameter. */
function segmentDistanceSq(p: Vec3, a: Vec3, b: Vec3) {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const abz = b.z - a.z;
  const apx = p.x - a.x;
  const apy = p.y - a.y;
  const apz = p.z - a.z;
  const denom = abx * abx + aby * aby + abz * abz;
  let t = denom > 1e-9 ? (apx * abx + apy * aby + apz * abz) / denom : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = apx - abx * t;
  const dy = apy - aby * t;
  const dz = apz - abz * t;
  return dx * dx + dy * dy + dz * dz;
}

/** Joint positions in the root's local space. */
export function jointPositions(box: THREE.Box3): Record<BoneName, Vec3> {
  const min = box.min;
  const max = box.max;
  const height = max.y - min.y;
  const centerX = (min.x + max.x) / 2;
  const centerZ = (min.z + max.z) / 2;
  const halfWidth = Math.max(0.0001, (max.z - min.z) / 2);

  const y = (t: number) => min.y + height * t;
  const z = (f: number, side: 1 | -1) => centerZ + halfWidth * f * side;

  /**
   * The model faces +X. Joints sit slightly behind the geometric centre
   * because a standing figure carries its spine behind its chest.
   */
  const forward = centerX;

  return {
    hips: new THREE.Vector3(forward, y(JOINT_HEIGHTS.hips), centerZ),
    spine: new THREE.Vector3(forward, y(JOINT_HEIGHTS.spine), centerZ),
    chest: new THREE.Vector3(forward, y(JOINT_HEIGHTS.chest), centerZ),
    neck: new THREE.Vector3(forward, y(JOINT_HEIGHTS.neck), centerZ),
    head: new THREE.Vector3(forward, y(JOINT_HEIGHTS.head), centerZ),

    shoulderL: new THREE.Vector3(forward, y(JOINT_HEIGHTS.shoulder), z(LATERAL.shoulder, 1)),
    upperArmL: new THREE.Vector3(forward, y(JOINT_HEIGHTS.shoulder), z(LATERAL.shoulder, 1)),
    lowerArmL: new THREE.Vector3(forward, y(JOINT_HEIGHTS.elbow), z(LATERAL.elbow, 1)),
    handL: new THREE.Vector3(forward, y(JOINT_HEIGHTS.wrist), z(LATERAL.wrist, 1)),

    shoulderR: new THREE.Vector3(forward, y(JOINT_HEIGHTS.shoulder), z(LATERAL.shoulder, -1)),
    upperArmR: new THREE.Vector3(forward, y(JOINT_HEIGHTS.shoulder), z(LATERAL.shoulder, -1)),
    lowerArmR: new THREE.Vector3(forward, y(JOINT_HEIGHTS.elbow), z(LATERAL.elbow, -1)),
    handR: new THREE.Vector3(forward, y(JOINT_HEIGHTS.wrist), z(LATERAL.wrist, -1)),

    upperLegL: new THREE.Vector3(forward, y(JOINT_HEIGHTS.hips), z(LATERAL.hip, 1)),
    lowerLegL: new THREE.Vector3(forward, y(JOINT_HEIGHTS.knee), z(LATERAL.knee, 1)),
    footL: new THREE.Vector3(forward, y(JOINT_HEIGHTS.ankle), z(LATERAL.ankle, 1)),

    upperLegR: new THREE.Vector3(forward, y(JOINT_HEIGHTS.hips), z(LATERAL.hip, -1)),
    lowerLegR: new THREE.Vector3(forward, y(JOINT_HEIGHTS.knee), z(LATERAL.knee, -1)),
    footR: new THREE.Vector3(forward, y(JOINT_HEIGHTS.ankle), z(LATERAL.ankle, -1)),
  };
}

const PARENTS: Partial<Record<BoneName, BoneName>> = {
  spine: "hips",
  chest: "spine",
  neck: "chest",
  head: "neck",
  shoulderL: "chest",
  upperArmL: "shoulderL",
  lowerArmL: "upperArmL",
  handL: "lowerArmL",
  shoulderR: "chest",
  upperArmR: "shoulderR",
  lowerArmR: "upperArmR",
  handR: "lowerArmR",
  upperLegL: "hips",
  lowerLegL: "upperLegL",
  footL: "lowerLegL",
  upperLegR: "hips",
  lowerLegR: "upperLegR",
  footR: "lowerLegR",
};

const BONE_ORDER: BoneName[] = [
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

function buildSkeleton(joints: Record<BoneName, Vec3>, height: number) {
  const bones = {} as BoneMap;

  for (const name of BONE_ORDER) {
    const bone = new THREE.Bone();
    bone.name = name;
    bones[name] = bone;
  }

  // Bones are placed at their parent's joint position and then translated, so
  // the child's local position is the offset from the parent joint.
  for (const name of BONE_ORDER) {
    const parentName = PARENTS[name];
    const bone = bones[name];
    const abs = joints[name];
    if (parentName) {
      const parent = bones[parentName];
      const parentAbs = joints[parentName];
      parent.add(bone);
      bone.position.set(abs.x - parentAbs.x, abs.y - parentAbs.y, abs.z - parentAbs.z);
    } else {
      bone.position.copy(abs);
    }
  }

  void height;
  return bones;
}

/** Capsule segments used purely for weight falloff. */
function boneSegments(
  joints: Record<BoneName, Vec3>,
  height: number,
): BoneSegment[] {
  const centerZ = joints.hips.z;
  const seg = (
    name: BoneName,
    from: BoneName,
    to: BoneName,
    radiusScale = 1,
  ): BoneSegment => ({
    name,
    boneIndex: BONE_ORDER.indexOf(name),
    from: joints[from],
    to: joints[to],
    radius: height * BONE_RADIUS[name] * radiusScale,
    side: LIMB_SIDE[name] ?? 0,
    centerZ,
  });

  return [
    seg("hips", "hips", "spine"),
    seg("spine", "spine", "chest"),
    seg("chest", "chest", "neck"),
    seg("neck", "neck", "head"),
    // The head capsule runs to the top of the skull so the hair binds fully.
    {
      name: "head",
      boneIndex: BONE_ORDER.indexOf("head"),
      from: joints.neck,
      to: joints.head.clone().setY(joints.head.y + height * 0.14),
      radius: height * BONE_RADIUS.head,
      side: 0,
      centerZ,
    },
    seg("shoulderL", "chest", "upperArmL"),
    seg("upperArmL", "upperArmL", "lowerArmL"),
    seg("lowerArmL", "lowerArmL", "handL"),
    {
      name: "handL",
      boneIndex: BONE_ORDER.indexOf("handL"),
      from: joints.handL,
      to: joints.handL.clone().setY(joints.handL.y - height * 0.08),
      radius: height * BONE_RADIUS.handL,
      side: 1,
      centerZ,
    },
    seg("shoulderR", "chest", "upperArmR"),
    seg("upperArmR", "upperArmR", "lowerArmR"),
    seg("lowerArmR", "lowerArmR", "handR"),
    {
      name: "handR",
      boneIndex: BONE_ORDER.indexOf("handR"),
      from: joints.handR,
      to: joints.handR.clone().setY(joints.handR.y - height * 0.08),
      radius: height * BONE_RADIUS.handR,
      side: -1,
      centerZ,
    },
    seg("upperLegL", "upperLegL", "lowerLegL"),
    seg("lowerLegL", "lowerLegL", "footL"),
    {
      name: "footL",
      boneIndex: BONE_ORDER.indexOf("footL"),
      from: joints.footL,
      // Feet point forward (+X), so the capsule runs along X, not Y.
      to: joints.footL.clone().setX(joints.footL.x + height * 0.1),
      radius: height * BONE_RADIUS.footL,
      side: 1,
      centerZ,
    },
    seg("upperLegR", "upperLegR", "lowerLegR"),
    seg("lowerLegR", "lowerLegR", "footR"),
    {
      name: "footR",
      boneIndex: BONE_ORDER.indexOf("footR"),
      from: joints.footR,
      to: joints.footR.clone().setX(joints.footR.x + height * 0.1),
      radius: height * BONE_RADIUS.footR,
      side: -1,
      centerZ,
    },
  ];
}

const MAX_INFLUENCES = 4;

/**
 * Minimal binary min-heap over float keys, used by the bounded Dijkstra walks.
 * Allocated once per rig and reused for every bone.
 */
class MinHeap {
  private keys: Float32Array;
  private values: Int32Array;
  private size = 0;

  constructor(capacity: number) {
    this.keys = new Float32Array(capacity);
    this.values = new Int32Array(capacity);
  }

  clear() {
    this.size = 0;
  }

  push(key: number, value: number) {
    if (this.size >= this.keys.length) return;
    let i = this.size;
    this.size += 1;
    this.keys[i] = key;
    this.values[i] = value;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.keys[parent]! <= this.keys[i]!) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  pop(): number {
    if (this.size === 0) return -1;
    const top = this.values[0]!;
    this.size -= 1;
    if (this.size > 0) {
      this.keys[0] = this.keys[this.size]!;
      this.values[0] = this.values[this.size]!;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < this.size && this.keys[l]! < this.keys[smallest]!) smallest = l;
        if (r < this.size && this.keys[r]! < this.keys[smallest]!) smallest = r;
        if (smallest === i) break;
        this.swap(i, smallest);
        i = smallest;
      }
    }
    return top;
  }

  get length() {
    return this.size;
  }

  keyAt(i: number) {
    return this.keys[i]!;
  }

  private swap(a: number, b: number) {
    const k = this.keys[a]!;
    this.keys[a] = this.keys[b]!;
    this.keys[b] = k;
    const v = this.values[a]!;
    this.values[a] = this.values[b]!;
    this.values[b] = v;
  }
}

type SurfaceGraph = {
  /** Unique positions after welding coincident (UV-seam duplicated) vertices. */
  count: number;
  positions: Float32Array;
  /** CSR adjacency over surface edges. */
  offsets: Int32Array;
  edges: Int32Array;
  edgeLengths: Float32Array;
  /** Maps an original vertex index to its welded vertex. */
  weld: Int32Array;
};

/**
 * Builds a welded surface graph. UV seams duplicate vertices, so adjacency must
 * be rebuilt on positions rather than indices or the skin would tear there.
 */
function buildSurfaceGraph(position: THREE.BufferAttribute, index: THREE.BufferAttribute | null): SurfaceGraph {
  const count = position.count;
  const weld = new Int32Array(count);
  const unique = new Map<string, number>();
  const uniquePositions: number[] = [];

  for (let i = 0; i < count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    // 1e-4 is well below the mesh's feature size but merges seam duplicates.
    const key = `${Math.round(x * 10000)},${Math.round(y * 10000)},${Math.round(z * 10000)}`;
    let id = unique.get(key);
    if (id === undefined) {
      id = uniquePositions.length / 3;
      unique.set(key, id);
      uniquePositions.push(x, y, z);
    }
    weld[i] = id;
  }

  const welded = uniquePositions.length / 3;

  // Collect edges, then compact into CSR. Both directions are added.
  const src: number[] = [];
  const dst: number[] = [];
  const seen = new Set<number>();

  const triCount = index ? index.count / 3 : count / 3;
  const idx = (n: number) => (index ? index.getX(n) : n);

  const addEdge = (a: number, b: number) => {
    if (a === b) return;
    const lo = a < b ? a : b;
    const hi = a < b ? b : a;
    const key = lo * welded + hi;
    if (seen.has(key)) return;
    seen.add(key);
    src.push(a);
    dst.push(b);
    src.push(b);
    dst.push(a);
  };

  for (let t = 0; t < triCount; t += 1) {
    const a = weld[idx(t * 3)]!;
    const b = weld[idx(t * 3 + 1)]!;
    const c = weld[idx(t * 3 + 2)]!;
    addEdge(a, b);
    addEdge(b, c);
    addEdge(c, a);
  }

  const degrees = new Int32Array(welded);
  for (let e = 0; e < src.length; e += 1) degrees[src[e]!]! += 1;

  const offsets = new Int32Array(welded + 1);
  for (let v = 0; v < welded; v += 1) offsets[v + 1] = offsets[v]! + degrees[v]!;

  const edges = new Int32Array(src.length);
  const edgeLengths = new Float32Array(src.length);
  const cursor = new Int32Array(welded);
  for (let e = 0; e < src.length; e += 1) {
    const a = src[e]!;
    const b = dst[e]!;
    const slot = offsets[a]! + cursor[a]!;
    cursor[a]! += 1;
    edges[slot] = b;
    const dx = uniquePositions[a * 3]! - uniquePositions[b * 3]!;
    const dy = uniquePositions[a * 3 + 1]! - uniquePositions[b * 3 + 1]!;
    const dz = uniquePositions[a * 3 + 2]! - uniquePositions[b * 3 + 2]!;
    edgeLengths[slot] = Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  return {
    count: welded,
    positions: new Float32Array(uniquePositions),
    offsets,
    edges,
    edgeLengths,
    weld,
  };
}

/**
 * Computes skinIndex / skinWeight using geodesic (along-the-surface) distance.
 *
 * Euclidean distance cannot separate Loza's hand from her hip — in the bind
 * pose they are centimetres apart — so a plain distance falloff binds hip
 * vertices to the hand bone and tears a sheet of geometry across the waist as
 * soon as the arm swings. Walking the mesh surface instead means the hand only
 * ever claims geometry reachable along the arm.
 *
 * Each bone does a bounded Dijkstra from the vertices nearest its capsule, so
 * the cost stays proportional to the region the bone actually reaches.
 */
function computeWeights(
  geometry: THREE.BufferGeometry,
  segments: BoneSegment[],
  height: number,
): { ms: number } {
  const started = performance.now();
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const index = geometry.getIndex();
  const graph = buildSurfaceGraph(position, index);
  const welded = graph.count;

  const topWeights = new Float32Array(welded * MAX_INFLUENCES);
  const topBones = new Uint16Array(welded * MAX_INFLUENCES);

  const dist = new Float32Array(welded);
  const visited = new Uint8Array(welded);
  const nearest = new Float32Array(welded);
  const heap = new MinHeap(Math.max(1024, welded));

  const px = new Float32Array(welded);
  const py = new Float32Array(welded);
  const pz = new Float32Array(welded);
  for (let v = 0; v < welded; v += 1) {
    px[v] = graph.positions[v * 3]!;
    py[v] = graph.positions[v * 3 + 1]!;
    pz[v] = graph.positions[v * 3 + 2]!;
  }

  const maxReach = height * 0.42;

  for (let s = 0; s < segments.length; s += 1) {
    const segment = segments[s];
    if (!segment) continue;

    dist.fill(Infinity);
    visited.fill(0);
    heap.clear();

    const ax = segment.from.x;
    const ay = segment.from.y;
    const az = segment.from.z;
    const bx = segment.to.x;
    const by = segment.to.y;
    const bz = segment.to.z;
    const abx = bx - ax;
    const aby = by - ay;
    const abz = bz - az;
    const denom = abx * abx + aby * aby + abz * abz;

    // Seeds are the shell of surface vertices nearest this bone's axis. Using a
    // fixed Euclidean radius instead would let the hips seed the hand (they are
    // centimetres apart in the bind pose) and vice versa, which is exactly how
    // waist geometry ends up following the arm.
    let minDistance = Infinity;
    for (let v = 0; v < welded; v += 1) {
      const vx = px[v]!;
      const vy = py[v]!;
      const vz = pz[v]!;
      const apx = vx - ax;
      const apy = vy - ay;
      const apz = vz - az;
      let t = denom > 1e-9 ? (apx * abx + apy * aby + apz * abz) / denom : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = apx - abx * t;
      const dy = apy - aby * t;
      const dz = apz - abz * t;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      nearest[v] = d;
      if (d < minDistance) minDistance = d;
    }

    const seedBand = Math.max(height * 0.008, segment.radius * 0.35);
    const seedLimit = minDistance + seedBand;
    for (let v = 0; v < welded; v += 1) {
      if (nearest[v]! > seedLimit) continue;
      // Sources start at zero: influence must measure travel along the surface
      // away from the bone's own shell, not the depth of that shell inside the
      // body.
      dist[v] = 0;
      heap.push(0, v);
    }

    const reach = segment.radius * 7;
    const limit = reach > maxReach ? maxReach : reach;
    const invR = 1 / segment.radius;

    // Bounded Dijkstra over surface edges.
    while (heap.length > 0) {
      const key = heap.keyAt(0);
      const v = heap.pop();
      if (v < 0) break;
      if (visited[v]) continue;
      if (key > limit) break;
      visited[v] = 1;

      const g = key * invR;
      let influence = Math.exp(-g * g * 1.6);
      if (segment.side !== 0 && influence > 1e-4) {
        // Limbs never reach across the body's midline.
        const lateral = (pz[v]! - segment.centerZ) * segment.side;
        const gateBlend = height * 0.03;
        const gate = lateral / gateBlend + 0.5;
        influence *= gate <= 0 ? 0 : gate >= 1 ? 1 : gate;
      }

      if (influence > 1e-4) {
        insertInfluence(topWeights, topBones, v, segment.boneIndex, influence);
      }

      const start = graph.offsets[v]!;
      const end = graph.offsets[v + 1]!;
      for (let e = start; e < end; e += 1) {
        const nb = graph.edges[e]!;
        if (visited[nb]) continue;
        const nd = key + graph.edgeLengths[e]!;
        if (nd > limit || nd >= dist[nb]!) continue;
        dist[nb] = nd;
        heap.push(nd, nb);
      }
    }
  }

  const count = position.count;
  const indices = new Uint16Array(count * MAX_INFLUENCES);
  const weights = new Float32Array(count * MAX_INFLUENCES);
  const p = new THREE.Vector3();

  for (let i = 0; i < count; i += 1) {
    const v = graph.weld[i]!;
    let total = 0;
    for (let k = 0; k < MAX_INFLUENCES; k += 1) total += topWeights[v * MAX_INFLUENCES + k]!;

    if (total <= 1e-6) {
      // Unreached: fall back to the nearest bone so nothing collapses to the
      // armature origin.
      p.fromBufferAttribute(position, i);
      let best = 0;
      let bestD = Infinity;
      for (const segment of segments) {
        const d2 = segmentDistanceSq(p, segment.from, segment.to);
        if (d2 < bestD) {
          bestD = d2;
          best = segment.boneIndex;
        }
      }
      indices[i * MAX_INFLUENCES] = best;
      weights[i * MAX_INFLUENCES] = 1;
      continue;
    }

    for (let k = 0; k < MAX_INFLUENCES; k += 1) {
      const slot = v * MAX_INFLUENCES + k;
      indices[i * MAX_INFLUENCES + k] = topBones[slot]!;
      weights[i * MAX_INFLUENCES + k] = topWeights[slot]! / total;
    }
  }

  geometry.setAttribute("skinIndex", new THREE.BufferAttribute(indices, MAX_INFLUENCES));
  geometry.setAttribute("skinWeight", new THREE.BufferAttribute(weights, MAX_INFLUENCES));

  return { ms: Math.round(performance.now() - started) };
}

/** Keeps the four strongest influences for a welded vertex, sorted desc. */
function insertInfluence(
  topWeights: Float32Array,
  topBones: Uint16Array,
  vertex: number,
  bone: number,
  weight: number,
) {
  const base = vertex * MAX_INFLUENCES;
  let weakest = 0;
  let weakestWeight = topWeights[base]!;
  for (let k = 1; k < MAX_INFLUENCES; k += 1) {
    const w = topWeights[base + k]!;
    if (w < weakestWeight) {
      weakest = k;
      weakestWeight = w;
    }
  }
  if (weight <= weakestWeight) return;
  topWeights[base + weakest] = weight;
  topBones[base + weakest] = bone;
  // Bubble the new value up so slot 0 always holds the strongest bone.
  for (let k = weakest; k > 0; k -= 1) {
    if (topWeights[base + k - 1]! >= topWeights[base + k]!) break;
    const tw = topWeights[base + k - 1]!;
    topWeights[base + k - 1] = topWeights[base + k]!;
    topWeights[base + k] = tw;
    const tb = topBones[base + k - 1]!;
    topBones[base + k - 1] = topBones[base + k]!;
    topBones[base + k] = tb;
  }
}

/** Finds the single renderable mesh inside a character node. */
function findMesh(node: THREE.Object3D): THREE.Mesh | null {
  if ((node as THREE.Mesh).isMesh) return node as THREE.Mesh;
  for (const child of node.children) {
    const found = findMesh(child);
    if (found) return found;
  }
  return null;
}

export type RigOptions = {
  /** Extra per-character tweaks after building. */
  onReady?: (rig: CharacterRig) => void;
};

/**
 * Replaces the character's mesh with a SkinnedMesh driven by a generated
 * skeleton. The root node keeps its transform, so the movement controller and
 * every existing position/anchor continue to work unchanged.
 */
export function rigCharacter(root: THREE.Object3D): CharacterRig | null {
  const source = findMesh(root);
  if (!source) return null;

  root.updateWorldMatrix(true, true);

  const geometry = source.geometry.clone();
  // Bake the mesh's transform relative to the root so geometry, bones and the
  // controller all share one space.
  const relative = new THREE.Matrix4()
    .copy(root.matrixWorld)
    .invert()
    .multiply(source.matrixWorld);
  geometry.applyMatrix4(relative);
  geometry.computeBoundingBox();

  const box = geometry.boundingBox ?? new THREE.Box3();
  const height = Math.max(0.0001, box.max.y - box.min.y);
  const centerY = (box.min.y + box.max.y) / 2;
  const centerZ = (box.min.z + box.max.z) / 2;

  const joints = jointPositions(box);
  const bones = buildSkeleton(joints, height);
  const segments = boneSegments(joints, height);

  void centerZ;
  const timing = computeWeights(geometry, segments, height);

  const material = source.material;
  const skinned = new THREE.SkinnedMesh(geometry, material);
  skinned.name = `${root.name}-skinned`;
  skinned.castShadow = false;
  skinned.receiveShadow = false;
  skinned.frustumCulled = false;

  const container = new THREE.Group();
  container.name = `${root.name}-rig`;
  container.add(bones.hips);

  // Drop the original mesh (and its intermediate nodes) but keep `root` itself
  // so the controller keeps working on a stable object.
  const doomed: THREE.Object3D[] = [];
  root.traverse((object) => {
    if (object !== root && (object as THREE.Mesh).isMesh) doomed.push(object);
  });
  for (const object of doomed) object.parent?.remove(object);
  for (const child of [...root.children]) {
    if (child !== container) root.remove(child);
  }

  container.add(skinned);
  root.add(container);

  // The skeleton captures each bone's inverse world matrix as its bind pose, so
  // the whole hierarchy must be settled in world space first. Binding before
  // this point leaves stale inverses and tears the mesh apart as soon as the
  // character moves.
  root.updateWorldMatrix(true, true);

  const boneList = BONE_ORDER.map((name) => bones[name]);
  const skeleton = new THREE.Skeleton(boneList);
  skinned.bind(skeleton, skinned.matrixWorld.clone());

  return {
    root,
    mesh: skinned,
    bones,
    skeleton,
    height,
    feetY: box.min.y,
    centerY,
    rigMs: timing.ms,
  };
}

/**
 * Re-parents an object (blush, kiss mark, held props) onto a bone while keeping
 * its current world-ish placement inside the root's local space.
 */
export function attachToBone(
  object: THREE.Object3D,
  bone: THREE.Bone,
  offset?: THREE.Vector3,
) {
  if (offset) object.position.copy(offset);
  bone.add(object);
}
