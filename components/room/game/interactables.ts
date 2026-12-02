import type { HotspotId } from "@/data/hotspots";
import { COLLECTIBLES, type CollectibleId } from "@/data/collectibles";

export type InteractableId =
  | HotspotId
  | "chair"
  | "bed"
  | "panda"
  | "duck"
  | CollectibleId;

export type Interactable = {
  id: InteractableId;
  label: string;
  icon: string;
  /** نقطة الوقوف المفروضة قدام العنصر. */
  x: number;
  z: number;
  radius: number;
  kind: "feature" | "egg" | "seat" | "bed" | "companion" | "koka" | "collectible";
  hotspot?: HotspotId;
  collectible?: CollectibleId;
  /** مكان العنصر نفسه — عشان لوزة تلف نحوه لحظة التفاعل. */
  face?: { x: number; z: number };
};

/**
 * نقاط الوقوف قدام كل حاجة في الغرفة. اللعبة بتختار أقرب عنصر
 * للوزة + اللي هي واقفة في اتجاهه، عشان الأثاث اللي جنب بعضه
 * (المكتب/الكرسي/الكتاب) ما يتلخبطش.
 */
export const INTERACTABLES: Interactable[] = [
  { id: "door", label: "الباب", icon: "🚪", x: 2.25, z: -0.8, radius: 0.86, kind: "feature", hotspot: "door", face: { x: 2.9, z: -0.8 } },
  { id: "computer", label: "الكمبيوتر", icon: "💻", x: -0.95, z: -1.55, radius: 0.62, kind: "feature", hotspot: "computer", face: { x: -1.15, z: -2.1 } },
  { id: "chair", label: "كرسي الكمبيوتر", icon: "🪑", x: -1.15, z: -1.32, radius: 0.8, kind: "seat" },
  { id: "bed", label: "السرير", icon: "🛏️", x: 1.82, z: 0.55, radius: 0.7, kind: "bed" },
  { id: "book", label: "الكتاب", icon: "📖", x: -1.72, z: -1.45, radius: 0.5, kind: "feature", hotspot: "book", face: { x: -1.72, z: -2.1 } },
  { id: "mug", label: "كوباية القهوة", icon: "☕", x: -1.86, z: -1.58, radius: 0.42, kind: "egg", hotspot: "mug", face: { x: -1.86, z: -2.05 } },
  { id: "polaroids", label: "حيطة الذكريات", icon: "🖼️", x: -0.62, z: -1.4, radius: 0.62, kind: "feature", hotspot: "polaroids", face: { x: -0.62, z: -2.45 } },
  { id: "frame", label: "الإطار الصغير", icon: "🪞", x: -2.28, z: -1.72, radius: 0.62, kind: "egg", hotspot: "frame", face: { x: -2.9, z: -1.72 } },
  { id: "shelf", label: "رف الألعاب", icon: "🎮", x: -2.2, z: -0.62, radius: 0.72, kind: "feature", hotspot: "shelf", face: { x: -2.85, z: -0.62 } },
  { id: "record", label: "الأسطوانة", icon: "🎵", x: -2.18, z: 0.9, radius: 0.62, kind: "feature", hotspot: "record", face: { x: -2.7, z: 0.9 } },
  { id: "cinema", label: "السينما", icon: "🎬", x: -1.36, z: 0.98, radius: 0.78, kind: "feature", hotspot: "cinema", face: { x: -1.36, z: 1.9 } },
  { id: "window", label: "الشباك", icon: "🌙", x: 1.78, z: -1.82, radius: 0.62, kind: "feature", hotspot: "window", face: { x: 1.9, z: -2.45 } },
  { id: "mailbox", label: "صندوق البريد", icon: "💌", x: 2.3, z: 0.42, radius: 0.6, kind: "feature", hotspot: "mailbox", face: { x: 2.9, z: 0.42 } },
  { id: "plant", label: "النبتة", icon: "🌱", x: 2.16, z: -1.46, radius: 0.52, kind: "egg", hotspot: "plant", face: { x: 2.6, z: -1.85 } },
  { id: "panda", label: "الباندا", icon: "🐼", x: 0.62, z: -0.18, radius: 0.6, kind: "companion", face: { x: 0.62, z: -0.18 } },
  { id: "duck", label: "البطة", icon: "🦆", x: -0.3, z: -0.62, radius: 0.58, kind: "companion", face: { x: -0.3, z: -0.62 } },
  { id: "koka", label: "كوكا", icon: "🧸", x: 1.02, z: -1.42, radius: 0.8, kind: "koka", hotspot: "koka", face: { x: 1.01, z: -1.9 } },

  // نجوم الغرفة — مقتنيات بتتجمع مرة واحدة
  ...COLLECTIBLES.map((star) => ({
    id: star.id,
    label: star.label,
    icon: "⭐",
    x: star.standX,
    z: star.standZ,
    radius: star.radius,
    kind: "collectible" as const,
    collectible: star.id,
  })),
];

export const INTERACTABLE_BY_ID = new Map<InteractableId, Interactable>(
  INTERACTABLES.map((item) => [item.id, item])
);

/**
 * بيرجع العنصر الأقرب اللي اللوزة باصة نحوه. الميل للاتجاه بيمنع
 * إن الكمبيوتر والكرسي والكتاب يتنافسوا وهم جنب بعض.
 */
export function findNearestInteractable(
  x: number,
  z: number,
  rotationY: number,
  skip?: (item: Interactable) => boolean
): Interactable | null {
  const forwardX = Math.cos(rotationY);
  const forwardZ = -Math.sin(rotationY);

  let best: Interactable | null = null;
  let bestScore = Infinity;

  for (const item of INTERACTABLES) {
    if (skip?.(item)) continue;
    const dx = item.x - x;
    const dz = item.z - z;
    const distance = Math.hypot(dx, dz);
    if (distance > item.radius) continue;

    const inv = distance > 0.0001 ? 1 / distance : 0;
    const dot = forwardX * dx * inv + forwardZ * dz * inv;
    const score = distance / item.radius + (1 - dot) * 0.62;
    if (score < bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return best;
}

export function interactableAction(item: Interactable): string {
  switch (item.kind) {
    case "seat":
      return "اقعدي على الكمبيوتر";
    case "bed":
      return "نامهي على السرير";
    case "companion":
      return "شوفيها في إيدك";
    case "koka":
      return "احضني كوكا";
    case "collectible":
      return "اجمعي النجمة";
    default:
      return "افتحي";
  }
}
