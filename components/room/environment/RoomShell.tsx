"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useRoomMaterials } from "./materials";
import { DOOR, ROOM, WINDOW } from "./layout";

type Vec3 = [number, number, number];

function Slab({
  size,
  position,
  material,
  rotation,
  castShadow = false,
  receiveShadow = true,
}: {
  size: Vec3;
  position: Vec3;
  material: THREE.Material;
  rotation?: Vec3;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      material={material}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={size} />
    </mesh>
  );
}

/** ستارة كتان مموّجة — بلين بسيط بيتحرك في z عشان تبان مطوية. */
function drapeGeometry(width: number, height: number, folds: number) {
  const geometry = new THREE.PlaneGeometry(width, height, folds * 6, 2);
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const u = (x + width / 2) / width;
    const taper = 0.8 + ((y + height / 2) / height) * 0.2;
    position.setZ(i, Math.sin(u * Math.PI * folds * 2) * 0.05 * taper);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function Window() {
  const m = useRoomMaterials();

  const glassGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(WINDOW.x0, WINDOW.sill);
    shape.lineTo(WINDOW.x1, WINDOW.sill);
    shape.lineTo(WINDOW.x1, WINDOW.spring);
    shape.absarc(WINDOW.cx, WINDOW.spring, WINDOW.radius, 0, Math.PI, false);
    shape.lineTo(WINDOW.x0, WINDOW.sill);
    return new THREE.ShapeGeometry(shape, 40);
  }, []);

  const panelGeometry = useMemo(() => {
    // اللوحة فوق الشباك بإطارها المقوّس (مفيش حاجة مقوّسة في الحيط نفسه).
    const shape = new THREE.Shape();
    shape.moveTo(WINDOW.x0, WINDOW.spring);
    shape.lineTo(WINDOW.x0, ROOM.height);
    shape.lineTo(WINDOW.x1, ROOM.height);
    shape.lineTo(WINDOW.x1, WINDOW.spring);
    shape.absarc(WINDOW.cx, WINDOW.spring, WINDOW.radius, 0, Math.PI, false);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 40);
  }, []);

  const leftDrape = useMemo(() => drapeGeometry(0.54, 2.52, 4), []);
  const rightDrape = useMemo(() => drapeGeometry(0.54, 2.52, 4), []);

  return (
    <group>
      {/* زجاج الشباك — المادة اسمها sky عشان تبديل سماء النهار */}
      <mesh geometry={glassGeometry} position={[0, 0, -2.62]} material={m.sky} />
      <mesh geometry={panelGeometry} position={[0, 0, -2.552]} material={m.wall} receiveShadow />

      {/* حلق الشباك */}
      <Slab size={[0.1, 1.12, 0.16]} position={[WINDOW.x0 - 0.05, 1.53, -2.5]} material={m.trim} castShadow />
      <Slab size={[0.1, 1.12, 0.16]} position={[WINDOW.x1 + 0.05, 1.53, -2.5]} material={m.trim} castShadow />
      <mesh position={[WINDOW.cx, WINDOW.spring, -2.5]} rotation={[0, 0, 0]} material={m.trim}>
        <torusGeometry args={[WINDOW.radius, 0.05, 10, 48, Math.PI]} />
      </mesh>
      <Slab
        size={[1.98, 0.09, 0.34]}
        position={[WINDOW.cx, WINDOW.sill - 0.045, -2.4]}
        material={m.trim}
        castShadow
      />

      {/* ملايين النافذة */}
      <Slab size={[0.035, 0.99, 0.03]} position={[WINDOW.cx, 1.52, -2.6]} material={m.trim} />
      <Slab size={[0.035, 0.99, 0.03]} position={[0.9, 1.52, -2.6]} material={m.trim} />
      <Slab size={[0.035, 0.99, 0.03]} position={[1.7, 1.52, -2.6]} material={m.trim} />
      <Slab size={[1.6, 0.035, 0.03]} position={[WINDOW.cx, 1.52, -2.6]} material={m.trim} />
      <Slab size={[0.035, 0.79, 0.03]} position={[WINDOW.cx, 2.42, -2.6]} material={m.trim} />

      {/* حجرة الشباك */}
      <Slab size={[1.86, 0.34, 0.36]} position={[WINDOW.cx, 0.17, -2.36]} material={m.oak} castShadow />
      <mesh position={[WINDOW.cx, 0.39, -2.36]} castShadow receiveShadow material={m.linen}>
        <boxGeometry args={[1.8, 0.1, 0.34]} />
      </mesh>
      {[-0.62, 0.02, 0.66].map((offset) => (
        <mesh
          key={offset}
          position={[WINDOW.cx + offset, 0.5, -2.45]}
          rotation={[-0.32, 0, offset * 0.2]}
          material={offset === 0 ? m.rose : m.cream}
          castShadow
        >
          <boxGeometry args={[0.42, 0.16, 0.26]} />
        </mesh>
      ))}

      {/* ستائر + قضيب نحاسي */}
      <Slab size={[2.9, 0.035, 0.035]} position={[WINDOW.cx, 2.9, -2.42]} material={m.brass} rotation={[0, 0, Math.PI / 2]} />
      <mesh position={[WINDOW.cx - 1.46, 2.9, -2.42]} material={m.brass}>
        <sphereGeometry args={[0.05, 12, 10]} />
      </mesh>
      <mesh position={[WINDOW.cx + 1.46, 2.9, -2.42]} material={m.brass}>
        <sphereGeometry args={[0.05, 12, 10]} />
      </mesh>
      <mesh geometry={leftDrape} position={[0.25, 1.6, -2.4]} material={m.linen} castShadow receiveShadow />
      <mesh geometry={rightDrape} position={[2.35, 1.6, -2.4]} material={m.linen} castShadow receiveShadow />
    </group>
  );
}

function Door() {
  const m = useRoomMaterials();
  const z0 = DOOR.z0;
  const z1 = DOOR.z1;
  const cz = DOOR.cz;

  return (
    <group>
      {/* إطار الباب */}
      <Slab size={[0.1, DOOR.height + 0.14, 0.11]} position={[3.01, (DOOR.height + 0.14) / 2, z0 - 0.05]} material={m.trim} castShadow />
      <Slab size={[0.1, DOOR.height + 0.14, 0.11]} position={[3.01, (DOOR.height + 0.14) / 2, z1 + 0.05]} material={m.trim} castShadow />
      <Slab size={[0.1, 0.12, z1 - z0 + 0.32]} position={[3.01, DOOR.height + 0.1, cz]} material={m.trim} castShadow />

      {/* ضلفة الباب */}
      <Slab size={[0.07, DOOR.height, z1 - z0]} position={[3.03, DOOR.height / 2, cz]} material={m.walnut} castShadow />
      {[
        { y: 1.5, w: 0.31, h: 0.94, z: cz - 0.22 },
        { y: 1.5, w: 0.31, h: 0.94, z: cz + 0.22 },
        { y: 0.55, w: 0.74, h: 0.64, z: cz },
      ].map((panel, index) => (
        <Slab
          key={index}
          size={[0.02, panel.h, panel.w]}
          position={[2.985, panel.y, panel.z]}
          material={m.walnutDark}
        />
      ))}

      {/* مقبض نحاسي */}
      <mesh position={[2.9, 1.04, cz + 0.4]} rotation={[0, 0, Math.PI / 2]} material={m.brass}>
        <cylinderGeometry args={[0.02, 0.02, 0.12, 10]} />
      </mesh>
      <mesh position={[2.95, 1.04, cz + 0.4]} rotation={[0, 0, Math.PI / 2]} material={m.brass}>
        <cylinderGeometry args={[0.055, 0.055, 0.02, 14]} />
      </mesh>
      <mesh position={[2.88, 1.04, cz + 0.4]} material={m.brass}>
        <sphereGeometry args={[0.05, 14, 10]} />
      </mesh>

      {/* نافذة فوق الباب */}
      <Slab size={[0.05, 0.36, 0.98]} position={[3.02, 2.42, cz]} material={m.glow} />
      <Slab size={[0.06, 0.04, 1.06]} position={[3.01, 2.24, cz]} material={m.trim} />
      <Slab size={[0.06, 0.4, 0.04]} position={[3.01, 2.42, cz]} material={m.trim} />
      <Slab size={[0.06, 0.04, 1.06]} position={[3.01, 2.6, cz]} material={m.trim} />

      {/* سجادة صغيرة قدام الباب */}
      <Slab size={[0.86, 0.02, 0.58]} position={[2.6, 0.012, cz]} material={m.rose} receiveShadow />
    </group>
  );
}

function Ceiling() {
  const m = useRoomMaterials();
  return (
    <group>
      <Slab
        size={[ROOM.maxX - ROOM.minX + 0.36, 0.14, ROOM.maxZ - ROOM.minZ + 0.36]}
        position={[0, ROOM.height + 0.07, 0]}
        material={m.wall}
      />
      {[-2.0, -0.7, 0.7, 2.0].map((z) => (
        <Slab
          key={z}
          size={[ROOM.maxX - ROOM.minX, 0.16, 0.18]}
          position={[0, ROOM.height - 0.08, z]}
          material={m.walnut}
          castShadow
        />
      ))}
      <Slab
        size={[0.18, 0.14, ROOM.maxZ - ROOM.minZ]}
        position={[-0.55, ROOM.height - 0.15, 0]}
        material={m.walnut}
        castShadow
      />
    </group>
  );
}

function Walls() {
  const m = useRoomMaterials();
  const width = ROOM.maxX - ROOM.minX;
  const depth = ROOM.maxZ - ROOM.minZ;
  const doorLeftEdge = DOOR.z1 + 0.06;
  const doorRightEdge = DOOR.z0 - 0.06;

  return (
    <group>
      {/* الحيط الخلفي حوالين الشباك */}
      <Slab size={[WINDOW.x0 - ROOM.minX, ROOM.height, 0.16]} position={[(WINDOW.x0 + ROOM.minX) / 2, ROOM.height / 2, -2.64]} material={m.wall} />
      <Slab size={[ROOM.maxX - WINDOW.x1, ROOM.height, 0.16]} position={[(WINDOW.x1 + ROOM.maxX) / 2, ROOM.height / 2, -2.64]} material={m.wall} />
      <Slab size={[WINDOW.x1 - WINDOW.x0, WINDOW.sill, 0.16]} position={[WINDOW.cx, WINDOW.sill / 2, -2.64]} material={m.wall} />
      <Slab size={[width + 0.36, ROOM.height, 0.16]} position={[0, ROOM.height / 2, 2.64]} material={m.wall} />
      <Slab size={[0.16, ROOM.height, depth + 0.36]} position={[-3.14, ROOM.height / 2, 0]} material={m.wall} />
      <Slab size={[0.16, ROOM.height, depth + 0.36]} position={[3.14, ROOM.height / 2, 0]} material={m.wall} />

      {/* Wainscoting رأسي */}
      <Slab size={[width, 0.92, 0.035]} position={[0, 0.46, -2.545]} material={m.slat} />
      <Slab size={[width, 0.92, 0.035]} position={[0, 0.46, 2.545]} material={m.slat} />
      <Slab size={[0.035, 0.92, depth]} position={[-3.045, 0.46, 0]} material={m.slat} />
      <Slab size={[0.035, 0.92, doorRightEdge - ROOM.minZ]} position={[3.045, 0.46, (doorRightEdge + ROOM.minZ) / 2]} material={m.slat} />
      <Slab size={[0.035, 0.92, ROOM.maxZ - doorLeftEdge]} position={[3.045, 0.46, (ROOM.maxZ + doorLeftEdge) / 2]} material={m.slat} />

      {/* Chair rail */}
      {[
        { size: [width, 0.055, 0.06] as Vec3, pos: [0, 0.955, -2.54] as Vec3 },
        { size: [width, 0.055, 0.06] as Vec3, pos: [0, 0.955, 2.54] as Vec3 },
        { size: [0.06, 0.055, depth] as Vec3, pos: [-3.04, 0.955, 0] as Vec3 },
        { size: [0.06, 0.055, doorRightEdge - ROOM.minZ] as Vec3, pos: [3.04, 0.955, (doorRightEdge + ROOM.minZ) / 2] as Vec3 },
        { size: [0.06, 0.055, ROOM.maxZ - doorLeftEdge] as Vec3, pos: [3.04, 0.955, (ROOM.maxZ + doorLeftEdge) / 2] as Vec3 },
      ].map((item, index) => (
        <Slab key={`rail-${index}`} size={item.size} position={item.pos} material={m.trim} castShadow />
      ))}

      {/* Baseboard */}
      {[
        { size: [width, 0.13, 0.05] as Vec3, pos: [0, 0.065, -2.535] as Vec3 },
        { size: [width, 0.13, 0.05] as Vec3, pos: [0, 0.065, 2.535] as Vec3 },
        { size: [0.05, 0.13, depth] as Vec3, pos: [-3.035, 0.065, 0] as Vec3 },
        { size: [0.05, 0.13, doorRightEdge - ROOM.minZ] as Vec3, pos: [3.035, 0.065, (doorRightEdge + ROOM.minZ) / 2] as Vec3 },
        { size: [0.05, 0.13, ROOM.maxZ - doorLeftEdge] as Vec3, pos: [3.035, 0.065, (ROOM.maxZ + doorLeftEdge) / 2] as Vec3 },
      ].map((item, index) => (
        <Slab key={`base-${index}`} size={item.size} position={item.pos} material={m.trim} />
      ))}

      {/* Crown molding */}
      {[
        { size: [width, 0.1, 0.07] as Vec3, pos: [0, ROOM.height - 0.08, -2.535] as Vec3 },
        { size: [width, 0.1, 0.07] as Vec3, pos: [0, ROOM.height - 0.08, 2.535] as Vec3 },
        { size: [0.07, 0.1, depth] as Vec3, pos: [-3.035, ROOM.height - 0.08, 0] as Vec3 },
        { size: [0.07, 0.1, depth] as Vec3, pos: [3.035, ROOM.height - 0.08, 0] as Vec3 },
      ].map((item, index) => (
        <Slab key={`crown-${index}`} size={item.size} position={item.pos} material={m.trim} />
      ))}
    </group>
  );
}

export function RoomShell() {
  const m = useRoomMaterials();
  const width = ROOM.maxX - ROOM.minX;
  const depth = ROOM.maxZ - ROOM.minZ;

  return (
    <group>
      {/* الأرضية */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={m.floor} receiveShadow>
        <planeGeometry args={[width, depth]} />
      </mesh>
      {/* إطار باركيه داكن حول المحيط */}
      <Slab size={[width, 0.012, 0.14]} position={[0, 0.008, -depth / 2 + 0.07]} material={m.floorBorder} />
      <Slab size={[width, 0.012, 0.14]} position={[0, 0.008, depth / 2 - 0.07]} material={m.floorBorder} />
      <Slab size={[0.14, 0.012, depth]} position={[-width / 2 + 0.07, 0.008, 0]} material={m.floorBorder} />
      <Slab size={[0.14, 0.012, depth]} position={[width / 2 - 0.07, 0.008, 0]} material={m.floorBorder} />

      <Walls />
      <Window />
      <Door />
      <Ceiling />
    </group>
  );
}
