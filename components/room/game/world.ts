/**
 * حدود الغرفة والأثاث المشترك بين الحركة والكاميرا والتفاعل.
 * الأرقام محسوبة على أبعاد الموديل الحقيقي (cozy_room_with_koka_and_loza.glb)
 * ومرتبة هنا في مكان واحد بدل ما تتكرر في أكتر من مكوّن.
 */

export type Solid = {
  label: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
};

export const PLAYER_RADIUS = 0.24;

export const ROOM_BOUNDS = {
  minX: -2.62,
  maxX: 2.62,
  minZ: -2.28,
  maxZ: 2.28,
} as const;

export const FURNITURE: Solid[] = [
  { label: "bed", minX: 0.94, maxX: 2.96, minZ: 0.97, maxZ: 2.43, minY: 0, maxY: 0.68 },
  { label: "desk", minX: -1.95, maxX: -0.45, minZ: -2.49, maxZ: -1.81, minY: 0, maxY: 0.8 },
  { label: "chair", minX: -1.4, maxX: -0.9, minZ: -1.65, maxZ: -1.15, minY: 0, maxY: 0.98 },
  { label: "shelf", minX: -3.0, maxX: -2.58, minZ: -1.63, maxZ: 0.43, minY: 0, maxY: 2.15 },
  { label: "cinema", minX: -2.73, maxX: -0.95, minZ: 1.15, maxZ: 2.5, minY: 0, maxY: 1.15 },
  { label: "phonograph", minX: -2.95, maxX: -2.45, minZ: 0.65, maxZ: 1.15, minY: 0, maxY: 1.05 },
  { label: "plant", minX: 2.04, maxX: 2.96, minZ: -2.65, maxZ: -1.29, minY: 0, maxY: 1.5 },
  { label: "door", minX: 2.65, maxX: 3.0, minZ: -1.32, maxZ: -0.28, minY: 0, maxY: 2.2 },
];

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * بدل ما نرفض الحركة (اللي كانت بتحبس لوزة جوه الأثاث)، بنزق
 * النقطة لأقرب حرف بره الصندوق. النتيجة إنها بتزحلق على الأثاث،
 * ولو اتحبست جوّه أي حاجة بتخرج لوحدها أول ما تتحرك.
 */
export function resolveCollision(x: number, z: number) {
  let px = clamp(x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
  let pz = clamp(z, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);

  for (let pass = 0; pass < 2; pass += 1) {
    for (const box of FURNITURE) {
      const minX = box.minX - PLAYER_RADIUS;
      const maxX = box.maxX + PLAYER_RADIUS;
      const minZ = box.minZ - PLAYER_RADIUS;
      const maxZ = box.maxZ + PLAYER_RADIUS;
      if (px <= minX || px >= maxX || pz <= minZ || pz >= maxZ) continue;

      const dxMin = px - minX;
      const dxMax = maxX - px;
      const dzMin = pz - minZ;
      const dzMax = maxZ - pz;
      const smallest = Math.min(dxMin, dxMax, dzMin, dzMax);

      if (smallest === dxMin) px = minX;
      else if (smallest === dxMax) px = maxX;
      else if (smallest === dzMin) pz = minZ;
      else pz = maxZ;
    }
  }

  return { x: px, z: pz };
}

/** هل الموضع ده آمن لوقوف لوزة؟ (مستخدم في استرجاع آخر موضع محفوظ) */
export function isWalkable(x: number, z: number) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (x < ROOM_BOUNDS.minX || x > ROOM_BOUNDS.maxX) return false;
  if (z < ROOM_BOUNDS.minZ || z > ROOM_BOUNDS.maxZ) return false;
  const resolved = resolveCollision(x, z);
  return Math.hypot(resolved.x - x, resolved.z - z) < 0.001;
}

function insideBox(box: Solid, x: number, y: number, z: number, pad: number) {
  return (
    x > box.minX - pad &&
    x < box.maxX + pad &&
    z > box.minZ - pad &&
    z < box.maxZ + pad &&
    y > box.minY - pad &&
    y < box.maxY + pad
  );
}

export type Point3 = { x: number; y: number; z: number };

/**
 * عوائق أسطوانية للكاميرا بس (كوكا). مش جزء من التصادم عشان لوزة
 * تقدر تقرب منه وتتفاعل معاه — الكاميرا لوحدها هي اللي تفاديه.
 */
export const CAMERA_CYLINDERS: {
  x: number;
  z: number;
  radius: number;
  minY: number;
  maxY: number;
}[] = [{ x: 1.0125, z: -1.895, radius: 0.46, minY: 0, maxY: 1.8 }];

/** أقل مسافة بين الكاميرا ولوزة — أقل من كده الكاميرا بتبقى جواها. */
export const MIN_CAMERA_DISTANCE = 1.2;

/**
 * بيرجع أول نقطة تصطدم فيها الكاميرا مع الأثاث كمعدّل بين النقطتين
 * (0 = قريب من الشخصية، 1 = المسافة الكاملة). بنمشي خطوات صغيرة
 * بدل Raycaster لأن الأثاث صناديق بسيطة والكلفة شبه صفر.
 */
export function cameraClearance(from: Point3, to: Point3, pad = 0.14) {
  const steps = 18;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    const z = from.z + (to.z - from.z) * t;
    for (const box of FURNITURE) {
      if (insideBox(box, x, y, z, pad)) {
        return Math.max(0.22, (i - 1) / steps);
      }
    }
    for (const cyl of CAMERA_CYLINDERS) {
      if (
        y > cyl.minY - pad &&
        y < cyl.maxY + pad &&
        Math.hypot(x - cyl.x, z - cyl.z) < cyl.radius + pad
      ) {
        return Math.max(0.22, (i - 1) / steps);
      }
    }
  }
  return 1;
}

/**
 * مكان الكاميرا النهائي في المنظور الثالث.
 * لو خط النظر مقطوع، بنجرّب نعلّي الكاميرا فوق العائق الأول (النبتة،
 * المكتب، كوكا…)، ولو لسه مقطوع بنقرّبها من لوزة مع الحفاظ على مسافة
 * آمنة — عشان ما ندخلش جوا الشعر/الشنطة.
 */
export function fitCamera(from: Point3, desired: Point3, minDistance = MIN_CAMERA_DISTANCE): Point3 {
  const clearance = cameraClearance(from, desired);
  if (clearance >= 0.999) return desired;

  const dx = desired.x - from.x;
  const dy = desired.y - from.y;
  const dz = desired.z - from.z;
  const distance = Math.hypot(dx, dy, dz) || 0.0001;

  for (const lift of [0.35, 0.7, 1.05, 1.4, 1.75]) {
    const raised = { x: desired.x, y: Math.min(desired.y + lift, 3.25), z: desired.z };
    if (cameraClearance(from, raised) >= 0.999) return raised;
  }

  // آخر حل: نقصّر المسافة، بس ما ننزلش أبدًا تحت حد آمن — وإلا الكاميرا
  // بتقف جوه جسم لوزة أو على وش كوكا بالظبط.
  const hit = clearance * distance;
  const limit = Math.min(distance, Math.max(hit * 0.92, minDistance));
  const ratio = limit / distance;
  return { x: from.x + dx * ratio, y: from.y + dy * ratio, z: from.z + dz * ratio };
}
