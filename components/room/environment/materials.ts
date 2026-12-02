"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useRoomTextures, type RoomTextures } from "./textures";

/**
 * لوحة ألوان الغرفة + الخامات المشتركة. كل الأثاث بيستعمل نفس
 * الـinstances عشان نقلل الـshader compiles وdraw setup.
 */
export const PALETTE = {
  walnut: "#6b4630",
  walnutDark: "#4a2f1e",
  oak: "#b5865a",
  cream: "#efe6d4",
  paper: "#f7efdd",
  brass: "#c9a46a",
  brassDark: "#9c7a45",
  sage: "#8c9a83",
  sageDeep: "#65755f",
  terracotta: "#b96a4c",
  rose: "#c98f92",
  roseDeep: "#a86b70",
  teal: "#3f5b56",
  navy: "#2f3550",
  ink: "#2a2018",
  linen: "#e6dac5",
  glass: "#cfe2e4",
} as const;

export type RoomMaterials = ReturnType<typeof buildMaterials>;

function standard(
  color: string,
  roughness: number,
  metalness = 0,
  extra: THREE.MeshStandardMaterialParameters = {}
) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

function buildMaterials(textures: RoomTextures) {
  const frameArt = (map: THREE.Texture) =>
    standard("#ffffff", 0.72, 0, { map });

  return {
    floor: standard("#ffffff", 0.62, 0, { map: textures.floor }),
    floorBorder: standard("#4a2f1e", 0.6),
    wall: standard("#ffffff", 0.96, 0, { map: textures.plaster }),
    slat: standard("#ffffff", 0.82, 0, { map: textures.slats }),
    trim: standard(PALETTE.cream, 0.55),
    trimShadow: standard("#ddd2bd", 0.6),
    walnut: standard("#ffffff", 0.58, 0, { map: textures.walnut }),
    walnutDark: standard("#5a3a26", 0.62),
    oak: standard("#ffffff", 0.64, 0, { map: textures.oak }),
    brass: standard(PALETTE.brass, 0.28, 0.92),
    brassSoft: standard("#b99760", 0.42, 0.75),
    iron: standard("#453c34", 0.45, 0.65),
    linen: standard("#ffffff", 1, 0, { map: textures.linen }),
    duvet: standard("#c3cbb6", 1, 0, { map: textures.linen }),
    throw: standard(PALETTE.terracotta, 1, 0, { map: textures.linen }),
    rose: standard(PALETTE.rose, 1, 0, { map: textures.linen }),
    roseDeep: standard(PALETTE.roseDeep, 1, 0, { map: textures.linen }),
    sage: standard(PALETTE.sage, 1, 0, { map: textures.linen }),
    sageDeep: standard(PALETTE.sageDeep, 1, 0, { map: textures.linen }),
    ink: standard(PALETTE.ink, 0.72),
    teal: standard(PALETTE.teal, 1, 0, { map: textures.linen }),
    cream: standard(PALETTE.cream, 0.9),
    paper: standard(PALETTE.paper, 0.95),
    terracotta: standard(PALETTE.terracotta, 0.78),
    clay: standard("#d09a76", 0.8),
    soil: standard("#3a2a20", 1),
    leaf: standard("#5f7d58", 0.82, 0, { side: THREE.DoubleSide }),
    leafDark: standard("#48624a", 0.85, 0, { side: THREE.DoubleSide }),
    stem: standard("#5d6b46", 0.9),
    glass: standard(PALETTE.glass, 0.08, 0.1, {
      transparent: true,
      opacity: 0.28,
    }),
    mirror: standard("#cfd9dc", 0.06, 1),
    rug: standard("#ffffff", 0.96, 0, { map: textures.rug }),
    cork: standard("#ffffff", 0.95, 0, { map: textures.cork }),
    screen: new THREE.MeshStandardMaterial({
      map: textures.screen,
      emissiveMap: textures.screen,
      emissive: new THREE.Color("#ffb877"),
      emissiveIntensity: 0.55,
      roughness: 0.6,
    }),
    // زجاج الشباك — الاسم "sky" مطلوب: SceneLighting بيبدّله بسماء النهار.
    sky: Object.assign(new THREE.MeshBasicMaterial({ map: textures.sky }), {
      name: "sky",
    }),
    art: [textures.artArch, textures.artMoon, textures.artField].map(frameArt),
    photos: textures.photos.map(frameArt),
    glow: new THREE.MeshBasicMaterial({ color: "#ffd9a0" }),
    books: [
      "#8c9a83", "#b96a4c", "#3f5b56", "#c98f92", "#c9a46a",
      "#7b5a86", "#d9c6a5", "#5c6f8a", "#a86b70", "#6f7f5a",
      "#e0cbb0", "#4f4a63",
    ].map((color) => standard(color, 0.78)),
    bulb: new THREE.MeshStandardMaterial({
      color: "#fff2d0",
      emissive: new THREE.Color("#ffca82"),
      emissiveIntensity: 2.4,
      roughness: 0.4,
    }),
  };
}

const cache: { value: RoomMaterials | null } = { value: null };

export function useRoomMaterials() {
  const textures = useRoomTextures();
  return useMemo(() => {
    if (!cache.value) cache.value = buildMaterials(textures);
    return cache.value;
  }, [textures]);
}
