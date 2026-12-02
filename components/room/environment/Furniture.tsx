"use client";

import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useRoomMaterials } from "./materials";

type Vec3 = [number, number, number];

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* السجادة                                                             */
/* ------------------------------------------------------------------ */

export function Rug() {
  const m = useRoomMaterials();
  return (
    <group position={[0.55, 0, 0.5]}>
      <mesh position={[0, 0.012, 0]} receiveShadow material={m.rug}>
        <boxGeometry args={[2.95, 0.018, 2.12]} />
      </mesh>
      {[-1.1, 1.1].map((z) => (
        <group key={z}>
          <mesh position={[0, 0.008, z]} material={m.cream}>
            <boxGeometry args={[2.9, 0.006, 0.06]} />
          </mesh>
          {Array.from({ length: 18 }).map((_, index) => (
            <mesh
              key={index}
              position={[-1.42 + index * 0.167, 0.008, z + Math.sign(z) * 0.075]}
              material={m.cream}
            >
              <boxGeometry args={[0.022, 0.005, 0.09]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* السرير                                                              */
/* ------------------------------------------------------------------ */

export function Bed() {
  const m = useRoomMaterials();

  return (
    <group position={[1.95, 0, 1.7]}>
      {/* أرجل نحاس */}
      {([
        [-0.9, 0.62],
        [0.9, 0.62],
        [-0.9, -0.62],
        [0.9, -0.62],
        [0, 0.62],
        [0, -0.62],
      ] as [number, number][]).map(([x, z], index) => (
        <mesh key={index} position={[x, 0.1, z]} material={m.brass} castShadow>
          <cylinderGeometry args={[0.035, 0.028, 0.2, 10]} />
        </mesh>
      ))}

      {/* إطار المنصة */}
      <RoundedBox args={[1.99, 0.24, 1.44]} radius={0.03} smoothness={3} position={[0, 0.31, 0]} material={m.walnut} castShadow receiveShadow />

      {/* مرتبة */}
      <RoundedBox args={[1.92, 0.26, 1.39]} radius={0.08} smoothness={4} position={[0, 0.55, 0]} material={m.linen} castShadow receiveShadow />

      {/* لحاف */}
      <RoundedBox args={[1.95, 0.16, 1.02]} radius={0.07} smoothness={4} position={[0, 0.7, -0.34]} material={m.duvet} castShadow receiveShadow />
      <RoundedBox args={[1.94, 0.1, 0.16]} radius={0.05} smoothness={3} position={[0, 0.73, 0.16]} material={m.linen} castShadow />

      {/* بطانية مطوية عند الرجلين */}
      <RoundedBox args={[1.9, 0.09, 0.36]} radius={0.04} smoothness={3} position={[0, 0.75, -0.52]} material={m.throw} castShadow receiveShadow />

      {/* ظهر منجّد بقنوات رأسية */}
      <RoundedBox args={[2.04, 0.98, 0.14]} radius={0.05} smoothness={3} position={[0, 0.9, 0.78]} material={m.sage} castShadow receiveShadow />
      {[-0.62, 0, 0.62].map((x) => (
        <RoundedBox
          key={x}
          args={[0.56, 0.84, 0.09]}
          radius={0.045}
          smoothness={3}
          position={[x, 0.92, 0.71]}
          material={m.cream}
          castShadow
        />
      ))}
      <mesh position={[0, 1.42, 0.78]} material={m.brass}>
        <boxGeometry args={[2.06, 0.035, 0.16]} />
      </mesh>

      {/* مخدات */}
      <RoundedBox args={[0.8, 0.2, 0.52]} radius={0.09} smoothness={4} position={[-0.42, 0.77, 0.36]} rotation={[0.18, 0.06, 0]} material={m.cream} castShadow />
      <RoundedBox args={[0.8, 0.2, 0.52]} radius={0.09} smoothness={4} position={[0.42, 0.77, 0.36]} rotation={[0.18, -0.06, 0]} material={m.cream} castShadow />
      <RoundedBox args={[0.46, 0.34, 0.16]} radius={0.07} smoothness={4} position={[-0.2, 0.85, 0.14]} rotation={[0.28, 0.12, 0.06]} material={m.rose} castShadow />
      <RoundedBox args={[0.4, 0.3, 0.15]} radius={0.06} smoothness={4} position={[0.24, 0.83, 0.16]} rotation={[0.3, -0.1, -0.05]} material={m.terracotta} castShadow />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* المكتب والكرسي                                                      */
/* ------------------------------------------------------------------ */

export function Desk() {
  const m = useRoomMaterials();

  return (
    <group position={[-1.2, 0, -2.16]}>
      {/* سطح المكتب بحافة مدوّرة */}
      <RoundedBox args={[1.5, 0.07, 0.66]} radius={0.025} smoothness={3} position={[0, 0.775, 0]} material={m.walnut} castShadow receiveShadow />
      <mesh position={[-0.12, 0.812, 0]} material={m.teal} receiveShadow>
        <boxGeometry args={[0.58, 0.008, 0.4]} />
      </mesh>

      {/* دعامات وأدراج */}
      <mesh position={[-0.73, 0.37, 0]} material={m.walnut} castShadow>
        <boxGeometry args={[0.05, 0.74, 0.6]} />
      </mesh>
      <mesh position={[0.7, 0.37, 0]} material={m.walnut} castShadow>
        <boxGeometry args={[0.05, 0.74, 0.6]} />
      </mesh>
      <mesh position={[0, 0.5, 0.29]} material={m.walnut} castShadow>
        <boxGeometry args={[1.38, 0.46, 0.03]} />
      </mesh>
      <mesh position={[0.5, 0.44, 0]} material={m.walnut} castShadow>
        <boxGeometry args={[0.44, 0.52, 0.56]} />
      </mesh>
      {[0.62, 0.46, 0.3].map((y) => (
        <group key={y}>
          <mesh position={[0.5, y, 0.281]} material={m.walnutDark}>
            <boxGeometry args={[0.4, 0.13, 0.02]} />
          </mesh>
          <mesh position={[0.5, y, 0.296]} rotation={[0, 0, Math.PI / 2]} material={m.brass}>
            <cylinderGeometry args={[0.012, 0.012, 0.18, 8]} />
          </mesh>
        </group>
      ))}

      {/* شاشة */}
      <group position={[0.25, 0, -0.12]}>
        <mesh position={[0, 0.81, 0]} material={m.iron} castShadow>
          <boxGeometry args={[0.26, 0.02, 0.18]} />
        </mesh>
        <mesh position={[0, 0.9, -0.02]} material={m.iron} castShadow>
          <boxGeometry args={[0.05, 0.16, 0.05]} />
        </mesh>
        <RoundedBox args={[0.68, 0.44, 0.05]} radius={0.02} smoothness={3} position={[0, 1.16, -0.04]} material={m.walnutDark} castShadow />
        <mesh position={[0, 1.16, -0.012]} material={m.screen}>
          <planeGeometry args={[0.62, 0.37]} />
        </mesh>
      </group>

      {/* كيبورد وماوس */}
      <mesh position={[0.25, 0.818, 0.17]} material={m.iron}>
        <boxGeometry args={[0.42, 0.022, 0.14]} />
      </mesh>
      {[0, 1, 2].map((row) => (
        <mesh key={row} position={[0.25, 0.83, 0.13 + row * 0.038]} material={m.brassSoft}>
          <boxGeometry args={[0.36, 0.004, 0.012]} />
        </mesh>
      ))}
      <mesh position={[0.56, 0.82, 0.2]} material={m.rose}>
        <boxGeometry args={[0.4, 0.006, 0.2]} />
      </mesh>
      <mesh position={[0.58, 0.828, 0.2]} scale={[1, 0.7, 1.3]} material={m.iron}>
        <sphereGeometry args={[0.035, 12, 10]} />
      </mesh>

      {/* لمبة المكتب */}
      <group position={[0.62, 0.81, -0.18]}>
        <mesh material={m.brass} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 0.02, 16]} />
        </mesh>
        <mesh position={[0.02, 0.16, 0]} rotation={[0, 0, -0.22]} material={m.brass} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.3, 8]} />
        </mesh>
        <mesh position={[0.12, 0.3, 0]} rotation={[0, 0, -1.05]} material={m.brass} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.24, 8]} />
        </mesh>
        <mesh position={[0.22, 0.36, 0]} rotation={[0, 0, -0.9]} material={m.terracotta} castShadow>
          <coneGeometry args={[0.1, 0.12, 16, 1, true]} />
        </mesh>
        <mesh position={[0.22, 0.32, 0]} material={m.bulb}>
          <sphereGeometry args={[0.035, 10, 8]} />
        </mesh>
        <pointLight position={[0.22, 0.3, 0.06]} intensity={2.2} distance={1.8} decay={2} color="#ffd7a3" />
      </group>

      {/* كتب وأدوات */}
      {[
        { y: 0.83, color: m.teal, size: [0.26, 0.03, 0.34] as Vec3, x: -0.38, z: 0.14, rz: 0.04 },
        { y: 0.86, color: m.terracotta, size: [0.24, 0.03, 0.3] as Vec3, x: -0.36, z: 0.13, rz: -0.06 },
        { y: 0.89, color: m.cream, size: [0.2, 0.03, 0.26] as Vec3, x: -0.34, z: 0.12, rz: 0.02 },
      ].map((book, index) => (
        <mesh key={index} position={[book.x, book.y, book.z]} rotation={[0, book.rz, 0]} material={book.color} castShadow>
          <boxGeometry args={book.size} />
        </mesh>
      ))}
      <mesh position={[-0.63, 0.85, 0.22]} material={m.rose} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.09, 16]} />
      </mesh>
      <mesh position={[-0.63, 0.85, 0.22]} material={m.ink}>
        <cylinderGeometry args={[0.035, 0.035, 0.002, 16]} />
      </mesh>
      <mesh position={[-0.63, 0.86, 0.21]} rotation={[Math.PI / 2, 0, 0]} material={m.rose}>
        <torusGeometry args={[0.03, 0.008, 8, 14]} />
      </mesh>

      <mesh position={[-0.52, 0.83, -0.2]} material={m.cream} castShadow>
        <boxGeometry args={[0.24, 0.02, 0.32]} />
      </mesh>
      <mesh position={[-0.47, 0.845, -0.18]} rotation={[0, 0.4, Math.PI / 2]} material={m.brassSoft}>
        <cylinderGeometry args={[0.006, 0.006, 0.2, 6]} />
      </mesh>

      <group position={[0.06, 0.81, -0.22]}>
        <mesh material={m.clay} castShadow>
          <cylinderGeometry args={[0.07, 0.055, 0.12, 14]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} material={m.soil}>
          <cylinderGeometry args={[0.06, 0.06, 0.01, 14]} />
        </mesh>
        {[-0.03, 0, 0.03].map((x, index) => (
          <mesh
            key={index}
            position={[x, 0.14 + index * 0.012, 0]}
            rotation={[0.3, index, x * 4]}
            material={index % 2 ? m.leaf : m.leafDark}
          >
            <sphereGeometry args={[0.055, 8, 6]} />
          </mesh>
        ))}
      </group>

      {/* بكرة خيوط وأقلام */}
      <mesh position={[-0.2, 0.84, 0.25]} material={m.oak} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.07, 12]} />
      </mesh>
      <mesh position={[-0.2, 0.84, 0.25]} rotation={[0, 0, 0.2]} material={m.paper}>
        <cylinderGeometry args={[0.042, 0.042, 0.045, 12]} />
      </mesh>
    </group>
  );
}

export function Chair() {
  const m = useRoomMaterials();

  return (
    <group position={[-1.15, 0, -1.42]}>
      {/* قاعدة دوّارة */}
      <mesh position={[0, 0.09, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.18, 12]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((index) => {
        const angle = (index / 5) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.16, 0.05, Math.sin(angle) * 0.16]}
            rotation={[0, -angle, Math.PI / 2]}
            material={m.brass}
            castShadow
          >
            <cylinderGeometry args={[0.016, 0.02, 0.32, 8]} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.3, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.18, 10]} />
      </mesh>

      {/* المقعد */}
      <RoundedBox args={[0.56, 0.13, 0.52]} radius={0.06} smoothness={4} position={[0, 0.47, 0]} material={m.rose} castShadow receiveShadow />
      <RoundedBox args={[0.5, 0.55, 0.13]} radius={0.06} smoothness={4} position={[0, 0.83, 0.24]} rotation={[0.14, 0, 0]} material={m.rose} castShadow />
      <RoundedBox args={[0.42, 0.16, 0.09]} radius={0.04} smoothness={3} position={[0, 1.06, 0.29]} rotation={[0.14, 0, 0]} material={m.roseDeep} castShadow />
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, 0.34, 0.02]} rotation={[0, 0, x > 0 ? -0.1 : 0.1]} material={m.brassSoft} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.3, 8]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* مكتبة الحائط                                                        */
/* ------------------------------------------------------------------ */

function Books({
  y,
  zFrom,
  zTo,
  seed,
  maxHeight = 0.3,
}: {
  y: number;
  zFrom: number;
  zTo: number;
  seed: number;
  maxHeight?: number;
}) {
  const m = useRoomMaterials();
  const books = useMemo(() => {
    const rand = seeded(seed);
    const list: {
      z: number;
      thickness: number;
      height: number;
      lean: number;
      color: number;
      depth: number;
    }[] = [];
    let cursor = zFrom;
    while (cursor < zTo - 0.04) {
      const thickness = 0.032 + rand() * 0.045;
      if (cursor + thickness > zTo) break;
      const height = 0.17 + rand() * maxHeight;
      list.push({
        z: cursor + thickness / 2,
        thickness,
        height,
        lean: rand() > 0.86 ? (rand() - 0.5) * 0.14 : 0,
        color: Math.floor(rand() * m.books.length),
        depth: 0.17 + rand() * 0.06,
      });
      cursor += thickness + 0.006;
    }
    return list;
  }, [m.books.length, maxHeight, seed, zFrom, zTo]);

  return (
    <>
      {books.map((book, index) => (
        <mesh
          key={index}
          position={[-2.79, y + book.height / 2, book.z]}
          rotation={[book.lean, 0, 0]}
          material={m.books[book.color]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[book.depth, book.height, book.thickness]} />
        </mesh>
      ))}
    </>
  );
}

export function Bookshelf() {
  const m = useRoomMaterials();
  const shelfYs = [0.5, 0.94, 1.38, 1.82];

  return (
    <group position={[-2.8, 0, -0.6]}>
      {/* الهيكل */}
      <mesh position={[0, 1.14, -1.0]} material={m.walnut} castShadow receiveShadow>
        <boxGeometry args={[0.46, 2.28, 0.06]} />
      </mesh>
      <mesh position={[0, 1.14, 1.0]} material={m.walnut} castShadow receiveShadow>
        <boxGeometry args={[0.46, 2.28, 0.06]} />
      </mesh>
      <mesh position={[0, 2.26, 0]} material={m.walnut} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.06, 2.06]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} material={m.walnut} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.1, 2.06]} />
      </mesh>
      <mesh position={[-0.22, 1.14, 0]} material={m.walnutDark} castShadow receiveShadow>
        <boxGeometry args={[0.02, 2.22, 1.94]} />
      </mesh>
      {shelfYs.map((y) => (
        <mesh key={y} position={[0, y, 0]} material={m.walnut} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.035, 1.94]} />
        </mesh>
      ))}

      {/* كتب على الرفوف */}
      <Books y={0.52} zFrom={-0.96} zTo={-0.2} seed={3} maxHeight={0.26} />
      <Books y={0.52} zFrom={0.02} zTo={0.86} seed={9} maxHeight={0.32} />
      <Books y={0.96} zFrom={-0.95} zTo={-0.1} seed={17} maxHeight={0.3} />
      <Books y={0.96} zFrom={0.0} zTo={0.72} seed={23} maxHeight={0.24} />
      <Books y={1.4} zFrom={-0.95} zTo={-0.72} seed={31} maxHeight={0.28} />
      <Books y={1.4} zFrom={-0.32} zTo={0.5} seed={37} maxHeight={0.26} />
      <Books y={1.84} zFrom={-0.9} zTo={-0.36} seed={41} maxHeight={0.3} />
      <Books y={1.84} zFrom={0.32} zTo={0.88} seed={43} maxHeight={0.22} />

      {/* رصة كتب أفقية تحت النجمة */}
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          position={[-2.74, 1.4 + 0.026 + index * 0.028, -0.55]}
          rotation={[0, 0.04 * index, 0]}
          material={m.books[(index + 4) % m.books.length]}
          castShadow
        >
          <boxGeometry args={[0.2, 0.028, 0.26 - index * 0.02]} />
        </mesh>
      ))}

      {/* أغراض على الرفوف */}
      <mesh position={[-2.72, 0.6, 0.95]} material={m.clay} castShadow>
        <cylinderGeometry args={[0.075, 0.06, 0.16, 14]} />
      </mesh>
      <mesh position={[-2.72, 0.7, 0.95]} material={m.soil}>
        <cylinderGeometry args={[0.062, 0.062, 0.01, 14]} />
      </mesh>
      {[0, 1, 2, 3].map((index) => (
        <mesh
          key={index}
          position={[-2.72, 0.8 + index * 0.03, 0.95 + (index % 2 === 0 ? 0.03 : -0.03)]}
          rotation={[0.4, index * 1.4, 0.2]}
          material={index % 2 ? m.leaf : m.leafDark}
        >
          <sphereGeometry args={[0.07, 8, 6]} />
        </mesh>
      ))}

      {/* شمعة وجرة وإطار */}
      <mesh position={[-2.72, 1.0, 0.78]} material={m.cream} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.15, 14]} />
      </mesh>
      <mesh position={[-2.72, 1.09, 0.78]} material={m.bulb}>
        <sphereGeometry args={[0.02, 8, 6]} />
      </mesh>

      <mesh position={[-2.73, 1.06, 0.32]} rotation={[0, 0, 0]} material={m.terracotta} castShadow>
        <sphereGeometry args={[0.1, 16, 12]} />
      </mesh>
      <mesh position={[-2.73, 1.19, 0.32]} material={m.oak}>
        <cylinderGeometry args={[0.045, 0.06, 0.08, 12]} />
      </mesh>

      <mesh position={[-2.7, 1.5, 0.55]} rotation={[0, Math.PI / 2, 0]} material={m.brass} castShadow>
        <boxGeometry args={[0.24, 0.3, 0.02]} />
      </mesh>
      <mesh position={[-2.688, 1.5, 0.55]} rotation={[0, Math.PI / 2, 0]} material={m.photos[1]}>
        <planeGeometry args={[0.2, 0.26]} />
      </mesh>

      <mesh position={[-2.71, 0.7, -0.42]} material={m.oak} castShadow>
        <boxGeometry args={[0.22, 0.16, 0.3]} />
      </mesh>
      <mesh position={[-2.7, 0.79, -0.42]} material={m.brassSoft}>
        <boxGeometry args={[0.23, 0.02, 0.31]} />
      </mesh>

      {/* سلة وكتاب مسنود على الحائط */}
      <mesh position={[-2.6, 1.44, -0.55]} rotation={[0, 0, 0]} material={m.brass}>
        <boxGeometry args={[0.02, 0.14, 0.1]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* كونسول الأسطوانات                                                   */
/* ------------------------------------------------------------------ */

export function RecordConsole() {
  const m = useRoomMaterials();

  return (
    <group position={[-2.75, 0, 0.95]}>
      {/* جسم الكونسول */}
      <RoundedBox args={[0.44, 0.56, 0.72]} radius={0.02} smoothness={3} position={[0, 0.35, 0]} material={m.walnut} castShadow receiveShadow />
      <mesh position={[0.21, 0.35, -0.18]} material={m.linen}>
        <boxGeometry args={[0.02, 0.42, 0.28]} />
      </mesh>
      <mesh position={[0.21, 0.35, 0.18]} material={m.linen}>
        <boxGeometry args={[0.02, 0.42, 0.28]} />
      </mesh>
      {[-0.18, 0.18].map((z) => (
        <mesh key={z} position={[0.225, 0.35, z]} material={m.brass}>
          <sphereGeometry args={[0.018, 8, 6]} />
        </mesh>
      ))}
      {([
        [-0.16, -0.28],
        [0.16, -0.28],
        [-0.16, 0.28],
        [0.16, 0.28],
      ] as [number, number][]).map(([x, z], index) => (
        <mesh key={index} position={[x, 0.05, z]} material={m.brass} castShadow>
          <cylinderGeometry args={[0.014, 0.02, 0.1, 8]} />
        </mesh>
      ))}

      {/* تيرن تيبل */}
      <mesh position={[0, 0.66, 0]} material={m.walnutDark} castShadow>
        <boxGeometry args={[0.38, 0.05, 0.46]} />
      </mesh>
      <mesh position={[0, 0.7, -0.02]} material={m.iron} castShadow>
        <cylinderGeometry args={[0.145, 0.145, 0.035, 24]} />
      </mesh>
      <mesh position={[0, 0.722, -0.02]} material={m.ink} castShadow>
        <cylinderGeometry args={[0.132, 0.132, 0.008, 24]} />
      </mesh>
      <mesh position={[0, 0.727, -0.02]} material={m.terracotta}>
        <cylinderGeometry args={[0.048, 0.048, 0.002, 16]} />
      </mesh>
      <mesh position={[0.02, 0.745, -0.02]} rotation={[0, 0, -0.5]} material={m.brass}>
        <cylinderGeometry args={[0.008, 0.008, 0.18, 8]} />
      </mesh>
      <mesh position={[0.1, 0.755, -0.02]} material={m.brassSoft}>
        <sphereGeometry args={[0.022, 8, 6]} />
      </mesh>
      <mesh position={[0.16, 0.7, 0.14]} material={m.brass}>
        <cylinderGeometry args={[0.018, 0.018, 0.03, 10]} />
      </mesh>

      {/* صندوق أسطوانات على الأرض */}
      <group position={[0.05, 0.14, 0.55]}>
        <mesh material={m.oak} castShadow>
          <boxGeometry args={[0.36, 0.26, 0.3]} />
        </mesh>
        {[-0.1, -0.02, 0.06, 0.13].map((z, index) => (
          <mesh key={z} position={[0, 0.14, z]} rotation={[0, 0, 0.04 * (index % 2 ? 1 : -1)]} material={index % 2 ? m.ink : m.books[index + 2]}>
            <boxGeometry args={[0.3, 0.26, 0.02]} />
          </mesh>
        ))}
      </group>

      {/* لوحة على الحيط */}
      <mesh position={[-0.29, 1.52, 0]} rotation={[0, Math.PI / 2, 0]} material={m.walnutDark} castShadow>
        <boxGeometry args={[0.66, 0.82, 0.03]} />
      </mesh>
      <mesh position={[-0.27, 1.52, 0]} rotation={[0, Math.PI / 2, 0]} material={m.art[0]}>
        <planeGeometry args={[0.58, 0.74]} />
      </mesh>

      {/* رف صغير فوق الكونسول */}
      <mesh position={[-0.06, 1.1, 0.18]} material={m.walnut} castShadow>
        <boxGeometry args={[0.26, 0.03, 0.5]} />
      </mesh>
      <mesh position={[0.02, 1.18, 0.3]} material={m.cream} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.13, 12]} />
      </mesh>
      <mesh position={[0.02, 1.25, 0.3]} material={m.bulb}>
        <sphereGeometry args={[0.016, 8, 6]} />
      </mesh>
      <mesh position={[0.02, 1.17, 0.06]} material={m.books[2]} castShadow>
        <boxGeometry args={[0.18, 0.08, 0.14]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* ركن السينما                                                         */
/* ------------------------------------------------------------------ */

export function Cinema() {
  const m = useRoomMaterials();
  const popcorn = useMemo(() => {
    const rand = seeded(59);
    return Array.from({ length: 14 }).map(() => [
      -1.35 + (rand() - 0.5) * 0.16,
      0.16 + rand() * 0.05,
      2.05 + (rand() - 0.5) * 0.14,
    ] as Vec3);
  }, []);

  return (
    <group>
      {/* الشاشة والإطار */}
      <mesh position={[-1.84, 1.72, 2.53]} material={m.walnutDark} castShadow>
        <boxGeometry args={[1.86, 1.08, 0.05]} />
      </mesh>
      <mesh position={[-1.84, 1.72, 2.5]} material={m.screen}>
        <planeGeometry args={[1.7, 0.92]} />
      </mesh>
      <mesh position={[-1.84, 2.28, 2.52]} material={m.brass}>
        <boxGeometry args={[1.9, 0.03, 0.07]} />
      </mesh>

      {/* ستائر مخملية */}
      {[-2.78, -0.9].map((x) => (
        <group key={x} position={[x, 1.62, 2.5]}>
          <mesh material={m.teal} castShadow>
            <boxGeometry args={[0.3, 1.7, 0.09]} />
          </mesh>
          {[-0.09, 0, 0.09].map((offset) => (
            <mesh key={offset} position={[offset, 0, 0.055]} material={m.sageDeep}>
              <boxGeometry args={[0.045, 1.66, 0.04]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* بروجيكتور صغير */}
      <mesh position={[-0.58, 2.86, 2.32]} material={m.trim}>
        <cylinderGeometry args={[0.015, 0.015, 0.2, 8]} />
      </mesh>
      <group position={[-0.58, 2.72, 2.32]}>
        <mesh material={m.iron} castShadow>
          <boxGeometry args={[0.26, 0.12, 0.2]} />
        </mesh>
        <mesh position={[0, 0.01, -0.12]} rotation={[Math.PI / 2, 0, 0]} material={m.glass}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 14]} />
        </mesh>
        <mesh position={[0.1, 0.06, 0.02]} material={m.bulb}>
          <sphereGeometry args={[0.012, 6, 6]} />
        </mesh>
      </group>

      {/* beanbag + pouf */}
      <RoundedBox args={[0.78, 0.3, 0.62]} radius={0.13} smoothness={4} position={[-1.78, 0.17, 1.5]} rotation={[0.06, 0.16, 0]} material={m.rose} castShadow receiveShadow />
      <RoundedBox args={[0.72, 0.34, 0.26]} radius={0.12} smoothness={4} position={[-1.78, 0.34, 1.78]} rotation={[0.34, 0.16, 0]} material={m.rose} castShadow />
      <RoundedBox args={[0.46, 0.06, 0.55]} radius={0.03} smoothness={3} position={[-1.86, 0.36, 1.5]} rotation={[0.05, 0.1, 0]} material={m.throw} castShadow />

      <group position={[-2.4, 0, 1.85]}>
        <mesh position={[0, 0.13, 0]} material={m.cream} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.26, 18]} />
        </mesh>
        <mesh position={[0, 0.27, 0]} material={m.brass} castShadow>
          <torusGeometry args={[0.24, 0.014, 8, 20]} />
        </mesh>
      </group>

      {/* صينية فشار */}
      <mesh position={[-1.32, 0.04, 2.1]} material={m.walnut} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.035, 0.36]} />
      </mesh>
      <mesh position={[-1.35, 0.11, 2.05]} material={m.cream} castShadow>
        <cylinderGeometry args={[0.1, 0.075, 0.13, 16]} />
      </mesh>
      {popcorn.map((position, index) => (
        <mesh key={index} position={position} material={m.paper}>
          <sphereGeometry args={[0.022, 6, 5]} />
        </mesh>
      ))}
      <mesh position={[-1.14, 0.1, 2.16]} material={m.books[4]} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.09, 12]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* النبتة الكبيرة                                                      */
/* ------------------------------------------------------------------ */

const LEAF_SHAPE = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.16, 0.06, 0.19, 0.26, 0, 0.46);
  shape.bezierCurveTo(-0.19, 0.26, -0.16, 0.06, 0, 0);
  return shape;
})();

const LEAF_GEOMETRY = new THREE.ShapeGeometry(LEAF_SHAPE, 12);

export function Plant() {
  const m = useRoomMaterials();
  const leaves = useMemo(() => {
    const rand = seeded(83);
    return Array.from({ length: 13 }).map((_, index) => {
      const angle = (index / 13) * Math.PI * 2 + rand() * 0.5;
      const height = 0.62 + rand() * 0.72;
      const radius = 0.12 + rand() * 0.4;
      return {
        position: [Math.cos(angle) * radius, height, Math.sin(angle) * radius] as Vec3,
        rotation: [rand() * 0.8 - 0.2, -angle + Math.PI / 2, rand() * 0.9 - 0.45] as Vec3,
        scale: 0.75 + rand() * 0.55,
        dark: index % 3 === 0,
      };
    });
  }, []);

  return (
    <group position={[2.45, 0, -1.95]}>
      {/* سلة منسوجة */}
      <mesh position={[0, 0.07, 0]} material={m.linen} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.26, 0.14, 18]} />
      </mesh>
      {/* أصّيص */}
      <mesh position={[0, 0.27, 0]} material={m.terracotta} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.19, 0.32, 20]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={m.clay} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.08, 20]} />
      </mesh>
      <mesh position={[0, 0.455, 0]} material={m.soil}>
        <cylinderGeometry args={[0.235, 0.235, 0.01, 20]} />
      </mesh>

      {/* سيقان */}
      {leaves.slice(0, 8).map((leaf, index) => {
        const [x, y, z] = leaf.position;
        const length = Math.hypot(x, z);
        return (
          <mesh
            key={`stem-${index}`}
            position={[x * 0.45, 0.46 + (y - 0.46) * 0.5, z * 0.45]}
            rotation={[Math.atan2(length, y - 0.46) * 0.7 * Math.sign(z || 1) * 0.4, 0, -Math.atan2(x, y - 0.4)]}
            material={m.stem}
            castShadow
          >
            <cylinderGeometry args={[0.012, 0.018, y - 0.4, 6]} />
          </mesh>
        );
      })}

      {leaves.map((leaf, index) => (
        <mesh
          key={index}
          geometry={LEAF_GEOMETRY}
          position={leaf.position}
          rotation={leaf.rotation}
          scale={leaf.scale}
          material={leaf.dark ? m.leafDark : m.leaf}
          castShadow
        />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* صندوق البريد                                                        */
/* ------------------------------------------------------------------ */

export function Mailbox() {
  const m = useRoomMaterials();

  return (
    <group position={[2.98, 1.42, 0.4]}>
      <mesh material={m.rose} castShadow>
        <boxGeometry args={[0.2, 0.26, 0.36]} />
      </mesh>
      <mesh position={[-0.09, 0, 0]} material={m.brassSoft}>
        <boxGeometry args={[0.03, 0.2, 0.3]} />
      </mesh>
      <mesh position={[-0.11, 0.02, 0]} material={m.ink}>
        <boxGeometry args={[0.01, 0.02, 0.2]} />
      </mesh>
      <mesh position={[-0.08, 0.18, 0.1]} material={m.paper} rotation={[0.1, 0, 0.05]}>
        <boxGeometry args={[0.02, 0.13, 0.2]} />
      </mesh>
      <mesh position={[-0.02, 0.17, -0.19]} rotation={[0, 0, 0.2]} material={m.brass}>
        <boxGeometry args={[0.02, 0.16, 0.05]} />
      </mesh>
      <mesh position={[0.02, 0.28, -0.19]} material={m.brass}>
        <sphereGeometry args={[0.025, 8, 6]} />
      </mesh>

      {/* خطاف مفاتيح ورف صغير */}
      <mesh position={[-0.1, -0.42, 0.38]} material={m.walnut} castShadow>
        <boxGeometry args={[0.2, 0.04, 0.46]} />
      </mesh>
      {[-0.05, 0.12].map((z, index) => (
        <group key={z}>
          <mesh position={[-0.14, -0.2, z]} material={m.brass}>
            <cylinderGeometry args={[0.008, 0.008, 0.06, 6]} />
          </mesh>
          <mesh position={[-0.16, -0.25, z]} material={m.brass}>
            <torusGeometry args={[0.028, 0.006, 6, 12]} />
          </mesh>
          <mesh position={[-0.16, -0.33, z]} rotation={[0, 0, 0.1 * index]} material={m.brassSoft}>
            <boxGeometry args={[0.012, 0.09, 0.03]} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.06, -0.38, 0.32]} material={m.cream} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.09, 12]} />
      </mesh>
      <mesh position={[-0.06, -0.33, 0.32]} material={m.bulb}>
        <sphereGeometry args={[0.017, 8, 6]} />
      </mesh>
    </group>
  );
}
