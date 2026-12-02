"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DESK_SCREEN } from "@/lib/computer/desk";

const CW = 640;
const CH = 400;

/** بيحوّل رقم لصيغة عربية-هندية بسيطة (زي ١٤:٠٥). */
function arabicDigits(input: string) {
  return input.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)] ?? digit);
}

function drawScreen(canvas: HTMLCanvasElement, awake: boolean, time: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const gradient = ctx.createLinearGradient(0, 0, CW, CH);
  gradient.addColorStop(0, awake ? "#241a3a" : "#1a1428");
  gradient.addColorStop(0.55, awake ? "#2d1e46" : "#20172f");
  gradient.addColorStop(1, awake ? "#3d2450" : "#241a33");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CW, CH);

  // قمر دافي زي خلفية الديسكتوب
  const moon = ctx.createRadialGradient(CW * 0.74, CH * 0.3, 6, CW * 0.74, CH * 0.3, 90);
  moon.addColorStop(0, awake ? "rgba(255,248,230,.95)" : "rgba(200,190,180,.35)");
  moon.addColorStop(0.55, awake ? "rgba(238,214,170,.55)" : "rgba(150,140,140,.18)");
  moon.addColorStop(1, "rgba(232,192,122,0)");
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(CW * 0.74, CH * 0.3, 90, 0, Math.PI * 2);
  ctx.fill();

  // نجوم ثابتة
  ctx.fillStyle = awake ? "rgba(246,236,214,.75)" : "rgba(246,236,214,.18)";
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 137.5) % 100) / 100;
    const y = ((i * 71.3) % 60) / 100;
    const size = i % 7 === 0 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.arc(x * CW, y * CH * 0.85, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // كثبان
  ctx.fillStyle = awake ? "rgba(24,16,38,.85)" : "rgba(18,13,30,.9)";
  ctx.beginPath();
  ctx.moveTo(0, CH);
  ctx.lineTo(0, CH * 0.78);
  ctx.quadraticCurveTo(CW * 0.28, CH * 0.66, CW * 0.52, CH * 0.8);
  ctx.quadraticCurveTo(CW * 0.78, CH * 0.92, CW, CH * 0.76);
  ctx.lineTo(CW, CH);
  ctx.closePath();
  ctx.fill();

  // شريط حالة فوق
  ctx.fillStyle = awake ? "rgba(22,15,38,.85)" : "rgba(16,11,28,.85)";
  ctx.fillRect(0, 0, CW, 30);
  ctx.fillStyle = awake ? "rgba(232,192,122,.9)" : "rgba(232,192,122,.45)";
  ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("GHORFTNA OS", 14, 20);

  const now = new Date();
  const clock = arabicDigits(
    `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
  );
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(246,236,214,.8)";
  ctx.fillText(clock, CW - 14, 20);

  // شعار في النص
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(246,236,214,.92)";
  ctx.font = "700 46px 'Aref Ruqaa', 'Amiri', serif";
  ctx.fillText("غرفتنا", CW / 2, CH * 0.56);

  ctx.font = "500 15px 'Lemonada', 'Amiri', sans-serif";
  ctx.fillStyle = "rgba(246,236,214,.6)";
  ctx.fillText("حوزومبول OS", CW / 2, CH * 0.56 + 34);

  ctx.font = "500 14px 'Lemonada', 'Amiri', sans-serif";
  ctx.fillStyle = awake ? "rgba(159,214,194,.95)" : "rgba(246,236,214,.35)";
  const hint = awake ? "الشاشة شغّالة — اقعدي على الكرسي" : "اقعدي على الكرسي واضغطي E";
  ctx.fillText(hint, CW / 2, CH - 26);

  // مؤشر ينبض
  const blink = 0.45 + 0.45 * Math.sin(time * 2.4);
  ctx.fillStyle = `rgba(159,214,194,${blink.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(CW / 2, CH - 44, 3.2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * المونيتور الحقيقي على المكتب: شاشة بتعرض صورة حيّة (ساعة + حالة)،
 * جسم، قاعدة، وضوء دافي من الشاشة على المكتب.
 *
 * الواجهة التفاعلية نفسها (DOM) بتتسقط فوق الشاشة دي بالظبط لما لوزة
 * تقعد — الشاشة هنا هي «الزجاج»، والواجهة هي اللي بتقعد عليه.
 */
export function ComputerDesk({ awake }: { awake: boolean }) {
  const canvas = useMemo(() => {
    if (typeof document === "undefined") return null;
    const element = document.createElement("canvas");
    element.width = CW;
    element.height = CH;
    return element;
  }, []);

  const texture = useMemo(() => {
    if (!canvas) return null;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [canvas]);

  const lastDraw = useRef(-1);

  useEffect(() => {
    if (canvas) drawScreen(canvas, awake, 0);
    if (texture) texture.needsUpdate = true;
  }, [awake, canvas, texture]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame(({ clock }) => {
    if (!canvas || !texture) return;
    const time = clock.elapsedTime;
    // إعادة الرسم مرتين في الثانية كفاية لساعة ومؤشر نابض.
    if (time - lastDraw.current < 0.5) return;
    lastDraw.current = time;
    drawScreen(canvas, awake, time);
    texture.needsUpdate = true;
  });

  const { center, width, height } = DESK_SCREEN;
  const bezelWidth = width + 0.055;
  /** سطح المكتب (من صندوق التصادم في world.ts). */
  const DESK_TOP = 0.8;
  const bezelHeight = height + 0.055;
  const screenZ = center.z + 0.002;
  const bodyZ = center.z - 0.02;

  return (
    <group>
      {/* جسم المونيتور */}
      <mesh position={[center.x, center.y, bodyZ]} castShadow={false} receiveShadow={false}>
        <boxGeometry args={[bezelWidth, bezelHeight, 0.04]} />
        <meshStandardMaterial color="#251f35" roughness={0.5} metalness={0.35} />
      </mesh>

      {/* الشاشة */}
      <mesh position={[center.x, center.y, screenZ]}>
        <planeGeometry args={[width, height]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#2a2040" toneMapped={false} />
        )}
      </mesh>

      {/* حافة سفلية رقيقة بتلمع (نفس لغة الغرفة) */}
      <mesh position={[center.x, center.y - height / 2 - 0.018, screenZ + 0.001]}>
        <boxGeometry args={[0.16, 0.008, 0.002]} />
        <meshBasicMaterial color={awake ? "#f3dca6" : "#5a4c66"} toneMapped={false} />
      </mesh>

      {/* عنق القاعدة */}
      <mesh position={[center.x, 0.862, center.z - 0.028]}>
        <boxGeometry args={[0.07, 0.11, 0.055]} />
        <meshStandardMaterial color="#1d1830" roughness={0.55} metalness={0.3} />
      </mesh>

      {/* قاعدة المونيتور — على سطح المكتب بارتفاع 0.8 */}
      <mesh position={[center.x, 0.806, center.z - 0.03]}>
        <boxGeometry args={[0.33, 0.014, 0.2]} />
        <meshStandardMaterial color="#1d1830" roughness={0.45} metalness={0.35} />
      </mesh>

      {/* لمبة الباور */}
      <mesh position={[center.x + bezelWidth / 2 - 0.04, center.y - bezelHeight / 2 + 0.012, screenZ + 0.001]}>
        <circleGeometry args={[0.0035, 12]} />
        <meshBasicMaterial color={awake ? "#9fd6c2" : "#6b5f7a"} toneMapped={false} />
      </mesh>

      {/* كيبورد وماوس: الطقم الوحيد على المكتب بعد ما شيلنا الكمبيوتر
          المدمج في السكان (كان فيه مونيتور وكيبورد وماوس تانيين). */}
      <group position={[center.x, DESK_TOP + 0.008, -1.965]}>
        <mesh castShadow={false} receiveShadow={false}>
          <boxGeometry args={[0.46, 0.016, 0.15]} />
          <meshStandardMaterial color="#211d2c" roughness={0.62} metalness={0.18} />
        </mesh>
        {[0, 1, 2, 3].map((row) => (
          <mesh key={row} position={[0, 0.011, -0.048 + row * 0.033]}>
            <boxGeometry args={[0.39, 0.004, 0.019]} />
            <meshStandardMaterial color="#efe6d6" roughness={0.85} />
          </mesh>
        ))}
      </group>

      <group position={[center.x + 0.33, DESK_TOP + 0.006, -1.95]}>
        <mesh castShadow={false} receiveShadow={false}>
          <boxGeometry args={[0.42, 0.004, 0.3]} />
          <meshStandardMaterial color="#e8b7b0" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.019, 0]} castShadow={false} receiveShadow={false}>
          <boxGeometry args={[0.062, 0.03, 0.095]} />
          <meshStandardMaterial color="#2a2438" roughness={0.55} metalness={0.2} />
        </mesh>
      </group>

      {/* ضوء الشاشة الدافي على المكتب — خفيف، مش كشاف */}
      <pointLight
        position={[center.x, center.y - 0.1, center.z + 0.42]}
        color="#ffe6bd"
        intensity={awake ? 0.26 : 0.14}
        distance={1.6}
        decay={2}
      />
    </group>
  );
}
