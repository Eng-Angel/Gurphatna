/**
 * نجوم الغرفة — مقتنيات صغيرة مخفية بين الأثاث.
 * لكل نجمة ID ثابت ومكان وقوف محدد جنبها.
 */
export type CollectibleId =
  | "star-shelf"
  | "star-bed"
  | "star-window"
  | "star-floor"
  | "star-plant";

export type Collectible = {
  id: CollectibleId;
  label: string;
  hint: string;
  /** مكان النجمة في المشهد. */
  x: number;
  y: number;
  z: number;
  /** مكان وقوف لوزة عشان تجمعها. */
  standX: number;
  standZ: number;
  radius: number;
};

export const COLLECTIBLES: Collectible[] = [
  {
    id: "star-shelf",
    label: "نجمة على الرف",
    hint: "فوق رف الكتب، لمعانها بيبان من بعيد.",
    x: -2.44,
    y: 1.52,
    z: -0.55,
    standX: -2.2,
    standZ: -0.62,
    radius: 0.95,
  },
  {
    id: "star-bed",
    label: "نجمة على السرير",
    hint: "مستخبية بين المخدات.",
    x: 1.8,
    y: 0.76,
    z: 1.12,
    standX: 1.75,
    standZ: 0.78,
    radius: 0.8,
  },
  {
    id: "star-window",
    label: "نجمة عند الشباك",
    hint: "قريبة من ضوء الشباك.",
    x: 1.9,
    y: 1.3,
    z: -2.12,
    standX: 1.78,
    standZ: -1.8,
    radius: 0.85,
  },
  {
    id: "star-floor",
    label: "نجمة على الأرض",
    hint: "حدفتها حاجة… بصّي حوالين الكرسي.",
    x: -0.62,
    y: 0.14,
    z: -1.02,
    standX: -0.62,
    standZ: -0.9,
    radius: 0.7,
  },
  {
    id: "star-plant",
    label: "نجمة في النبتة",
    hint: "النبتة بتخبي حاجة بين ورقها.",
    x: 2.33,
    y: 0.92,
    z: -1.86,
    standX: 2.16,
    standZ: -1.46,
    radius: 0.8,
  },
];

export const COLLECTIBLE_BY_ID = new Map<CollectibleId, Collectible>(
  COLLECTIBLES.map((item) => [item.id, item])
);

export const COLLECTIBLE_IDS = COLLECTIBLES.map((item) => item.id);
