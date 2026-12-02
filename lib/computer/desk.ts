/**
 * الهندسة المشتركة بين مونيتور المكتب (3D) والواجهة (DOM).
 *
 * الأرقام دي مبنية على سطح المكتب الحقيقي في موديل الغرفة
 * (`cozy_room_with_koka_and_loza.glb`): سطح المكتب عند y = 0.8، والكرسي
 * عند z = -1.4، فالكرسي يبقى على مسافة ~0.8 متر من الشاشة — مسافة
 * قعدة طبيعية قدام كمبيوتر.
 */

export type Point3 = { x: number; y: number; z: number };

/** مقاس الـviewport اللي بيتم عليه تصميم الديسكتوب (CSS px). */
export const DESKTOP_SIZE = { width: 1152, height: 720 } as const;

/** شريط المهام — بيتخصم من مساحة النوافذ. */
export const TASKBAR_HEIGHT = 58;

/** الشاشة الفعّالة (الجزء اللي بيعرض الصورة) في إحداثيات العالم. */
export const DESK_SCREEN = {
  center: { x: -1.15, y: 1.152, z: -2.185 } as Point3,
  width: 0.84,
  height: 0.525,
  /** زاوية دوران الشاشة حول المحور Y — المونيتور بيبص ناحية الكرسي. */
  rotationY: 0,
} as const;

/** حواف الشاشة في العالم بترتيب: فوق-شمال، فوق-يمين، تحت-شمال، تحت-يمين. */
export function screenCorners(): Point3[] {
  const { center, width, height } = DESK_SCREEN;
  const halfW = width / 2;
  const halfH = height / 2;
  return [
    { x: center.x - halfW, y: center.y + halfH, z: center.z },
    { x: center.x + halfW, y: center.y + halfH, z: center.z },
    { x: center.x - halfW, y: center.y - halfH, z: center.z },
    { x: center.x + halfW, y: center.y - halfH, z: center.z },
  ];
}

/**
 * كاميرا «قعدة الكمبيوتر».
 *
 * الكاميرا بتقف عند عين لوزة وهي قاعدة (قدام وشها بالظبط) فتبقى
 * perspective أول شخص على المكتب: الشاشة بتاخد أغلب الكادر، والكيبورد
 * والموس بيظهروا في الحافة السفلية. ده اللي بيخلّي الواجهة مقروءة
 * بدل ما تكون بقعة صغيرة في نص الغرفة.
 */
export const DESK_VIEW = {
  // العين في نفس مستوى نص الشاشة وفي نفس عمودها: الكادر بيبقى مستقيم
  // تمامًا (مفيش ميل ولا shear)، فالواجهة تبقى مقروءة ومريحة.
  eye: { x: -1.15, y: 1.152, z: -1.49 } as Point3,
  look: { x: -1.15, y: 1.152, z: -2.185 } as Point3,
  fov: 46,
  /** شاشة الموبايل الطويلة محتاجة زاوية أوسع شوية عشان الكيبورد يبان. */
  mobileFov: 54,
} as const;

/** قد إيه الشاشة بتاخد من الكادر — مستخدم في اختبارات الاتساق. */
export const DESK_VIEW_DISTANCE = Math.hypot(
  DESK_VIEW.eye.x - DESK_VIEW.look.x,
  DESK_VIEW.eye.y - DESK_VIEW.look.y,
  DESK_VIEW.eye.z - DESK_VIEW.look.z
);
