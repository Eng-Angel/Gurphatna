/**
 * أبعاد الغرفة الجديدة. نفس مسقط الغرفة القديمة (ونفس حدود اللعب
 * والتصادم في game/world.ts) عشان الحركة والتفاعلات ما تتأثرش.
 */
export const ROOM = {
  minX: -3.06,
  maxX: 3.06,
  minZ: -2.56,
  maxZ: 2.56,
  height: 3.02,
  wallThickness: 0.18,
} as const;

export const WINDOW = {
  x0: 0.5,
  x1: 2.1,
  cx: 1.3,
  sill: 1.02,
  spring: 2.02,
  radius: 0.8,
} as const;

export const DOOR = {
  x: 3.04,
  z0: -1.32,
  z1: -0.28,
  cz: -0.8,
  height: 2.16,
} as const;

export const CEILING = ROOM.height;
