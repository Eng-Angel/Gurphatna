"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { RoomMode } from "@/lib/store";

type Preset = {
  background: string;
  fog: { color: string; near: number; far: number };
  ambient: { color: string; intensity: number };
  hemisphere: { sky: string; ground: string; intensity: number };
  key: { color: string; intensity: number };
  sun: { color: string; intensity: number };
  fill: { color: string; intensity: number };
  exposure: number;
  environment: number;
};

/**
 * إضاءة ثلاثية الأبعاد مربوطة بنفس حالة النهار/الليل بتاعة الـ store.
 * مفيش مصدر حالة تاني — التبديل بيمشي على نفس الـ toggle بتاع الغرفة.
 */
const PRESETS: Record<RoomMode, Preset> = {
  day: {
    background: "#c3d9e8",
    fog: { color: "#d3e2ec", near: 9, far: 18 },
    ambient: { color: "#fff6e6", intensity: 0.82 },
    hemisphere: { sky: "#dff0ff", ground: "#9a8264", intensity: 0.8 },
    key: { color: "#fff0d2", intensity: 26 },
    sun: { color: "#fff3d4", intensity: 34 },
    fill: { color: "#cfe4ff", intensity: 10 },
    exposure: 1.08,
    environment: 0.75,
  },
  night: {
    background: "#100d1e",
    fog: { color: "#100d1e", near: 6, far: 11 },
    ambient: { color: "#d9b8ff", intensity: 0.62 },
    hemisphere: { sky: "#b6a5ff", ground: "#241225", intensity: 0.85 },
    key: { color: "#ffc16d", intensity: 28 },
    sun: { color: "#ffbd70", intensity: 26 },
    fill: { color: "#bf9cff", intensity: 11 },
    exposure: 1.16,
    environment: 0.28,
  },
};

function step(current: number, target: number, k: number) {
  return current + (target - current) * k;
}

export function SceneLighting({ mode }: { mode: RoomMode }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const preset = PRESETS[mode];

  const ambient = useRef<THREE.AmbientLight>(null);
  const hemisphere = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.PointLight>(null);
  const sun = useRef<THREE.SpotLight>(null);
  const fill = useRef<THREE.PointLight>(null);
  const initialized = useRef(false);

  const background = useMemo(() => new THREE.Color(PRESETS.night.background), []);
  const fogColor = useMemo(() => new THREE.Color(PRESETS.night.fog.color), []);

  const targets = useMemo(
    () => ({
      background: new THREE.Color(preset.background),
      fog: new THREE.Color(preset.fog.color),
      ambient: new THREE.Color(preset.ambient.color),
      sky: new THREE.Color(preset.hemisphere.sky),
      ground: new THREE.Color(preset.hemisphere.ground),
      key: new THREE.Color(preset.key.color),
      sun: new THREE.Color(preset.sun.color),
      fill: new THREE.Color(preset.fill.color),
    }),
    [preset],
  );

  // إضاءة بيئية خفيفة (IBL) مولّدة محليًا — مفيش ملفات HDR خارجية أو تحميل.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new RoomEnvironment();
    const target = pmrem.fromScene(envScene, 0.04);
    scene.environment = target.texture;
    envScene.dispose?.();

    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  // الخلفية والضباب ككائنات ثابتة، وإحنا اللي بنحرّك لونها كل frame.
  useEffect(() => {
    scene.background = background;
    const fog = new THREE.Fog(fogColor, preset.fog.near, preset.fog.far);
    scene.fog = fog;
    return () => {
      if (scene.fog === fog) scene.fog = null;
    };
  }, [background, fogColor, scene, preset.fog.near, preset.fog.far]);

  const apply = (dt: number, instant: boolean) => {
    const k = instant ? 1 : 1 - Math.exp(-4.2 * dt);

    if (ambient.current) {
      ambient.current.intensity = step(ambient.current.intensity, preset.ambient.intensity, k);
      ambient.current.color.lerp(targets.ambient, k);
    }
    if (hemisphere.current) {
      hemisphere.current.intensity = step(hemisphere.current.intensity, preset.hemisphere.intensity, k);
      hemisphere.current.color.lerp(targets.sky, k);
      hemisphere.current.groundColor.lerp(targets.ground, k);
    }
    if (key.current) {
      key.current.intensity = step(key.current.intensity, preset.key.intensity, k);
      key.current.color.lerp(targets.key, k);
    }
    if (sun.current) {
      sun.current.intensity = step(sun.current.intensity, preset.sun.intensity, k);
      sun.current.color.lerp(targets.sun, k);
    }
    if (fill.current) {
      fill.current.intensity = step(fill.current.intensity, preset.fill.intensity, k);
      fill.current.color.lerp(targets.fill, k);
    }

    background.lerp(targets.background, k);
    fogColor.lerp(targets.fog, k);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = step(scene.fog.near, preset.fog.near, k);
      scene.fog.far = step(scene.fog.far, preset.fog.far, k);
    }

    scene.environmentIntensity = step(scene.environmentIntensity, preset.environment, k);
    gl.toneMappingExposure = step(gl.toneMappingExposure, preset.exposure, k);
  };

  // الظل بيتحسب مرة واحدة لكل وضع — الغرفة ثابتة، مفيش داعي لإعادة حسابه كل frame.
  useEffect(() => {
    gl.shadowMap.needsUpdate = true;
  }, [gl, mode]);

  // الشباك في الموديل سمواه "sky" بإيميسيف نجوم الليل. في النهار بنبدّلها
  // بمادة سما خفيفة، وبالليل بنرجّع الأصل كما هو — الشكل الليلي ما اتغيرش.
  const daySkyMaterial = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 128);
      gradient.addColorStop(0, "#5b9cc9");
      gradient.addColorStop(0.55, "#8ec4e4");
      gradient.addColorStop(1, "#d9edf9");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 2, 128);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: texture });
  }, []);

  useEffect(() => {
    daySkyMaterial.map?.dispose();
    daySkyMaterial.dispose();
  }, [daySkyMaterial]);

  useEffect(() => {
    if (mode !== "day") return;
    const daySky = daySkyMaterial;
    const swapped: { mesh: THREE.Mesh; material: THREE.Material | THREE.Material[] }[] = [];

    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (!materials.some((m) => m && m.name === "sky")) return;
      swapped.push({ mesh, material: mesh.material });
      mesh.material = daySky;
    });

    return () => {
      for (const entry of swapped) entry.mesh.material = entry.material;
    };
  }, [mode, scene, daySkyMaterial]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (!initialized.current) {
      initialized.current = true;
      apply(dt, true);
      return;
    }
    apply(dt, false);
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={preset.ambient.intensity} color={preset.ambient.color} />
      <hemisphereLight
        ref={hemisphere}
        intensity={preset.hemisphere.intensity}
        color={preset.hemisphere.sky}
        groundColor={preset.hemisphere.ground}
      />
      <pointLight
        ref={key}
        position={[0, 4.8, 1]}
        intensity={preset.key.intensity}
        distance={11}
        decay={1.6}
        color={preset.key.color}
      />
      <spotLight
        ref={sun}
        position={[-3.5, 4.6, 2.8]}
        angle={0.8}
        penumbra={0.9}
        intensity={preset.sun.intensity}
        distance={12}
        decay={1.4}
        color={preset.sun.color}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <pointLight
        ref={fill}
        position={[2.3, 2.7, -3.3]}
        intensity={preset.fill.intensity}
        distance={5}
        color={preset.fill.color}
      />
    </>
  );
}
