"use client";

import { useMemo, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DESKTOP_SIZE, screenCorners } from "@/lib/computer/desk";
import { quadTransform, type ScreenPoint } from "@/lib/computer/projection";

/**
 * بيلزق عنصر الديسكتوب (DOM) على شاشة المونيتور في العالم.
 *
 * كل فريم بنسقط أركان الشاشة بالكاميرا الحالية، وبنحوّل الرباعي
 * الناتج لـmatrix3d على الإطار. النتيجة إن الواجهة بتتحرك مع الكاميرا
 * (حتى وهي بتقعد) وبتفضل ملزوقة على الزجاج بالظبط — من غير screenshots
 * ولا render-to-texture.
 */
export function ScreenProjector({
  frameRef,
  active,
  compact,
}: {
  frameRef: RefObject<HTMLDivElement | null>;
  active: boolean;
  /** على الموبايل بنعرض الواجهة ملء الشاشة (مش على المونيتور الصغير). */
  compact: boolean;
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  const corners = useMemo(
    () => screenCorners().map((point) => new THREE.Vector3(point.x, point.y, point.z)),
    [],
  );
  const scratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const element = frameRef.current;
    if (!element) return;

    if (!active) {
      if (element.style.opacity !== "0") element.style.opacity = "0";
      return;
    }

    if (compact) {
      // الواجهة ملء الشاشة: مفيش إسقاط، وبنضمن إنها ظاهرة.
      if (element.style.transform !== "") element.style.transform = "";
      if (element.style.opacity !== "1") element.style.opacity = "1";
      return;
    }

    const projected: ScreenPoint[] = corners.map((corner) => {
      scratch.copy(corner).project(camera);
      return {
        x: (scratch.x * 0.5 + 0.5) * size.width,
        y: (-scratch.y * 0.5 + 0.5) * size.height,
      };
    });

    const [tl, tr, bl, br] = projected as [
      ScreenPoint,
      ScreenPoint,
      ScreenPoint,
      ScreenPoint,
    ];
    const transform = quadTransform([tl, tr, bl, br], DESKTOP_SIZE.width, DESKTOP_SIZE.height);

    if (!transform) {
      element.style.opacity = "0";
      return;
    }

    element.style.transform = transform;
    element.style.opacity = "1";

    if (process.env.NODE_ENV !== "production") {
      (window as unknown as Record<string, unknown>).__ghurfatnaScreen = {
        corners: projected,
        camera: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
      };
    }
  });

  return null;
}

