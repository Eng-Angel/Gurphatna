"use client";

import { useMemo } from "react";
import * as THREE from "three";

/**
 * كل خامات الغرفة إجرائية: بنرسمها على canvas وقت التشغيل بدل ملفات
 * صور خارجية. كده التصميم الجديد مش بيعتمد على أي أصل جديد، والتحميل
 * بيفضل سريع، وتقدر تعدّل أي لون من مكان واحد.
 */

function canvasOf(width: number, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function textureOf(canvas: HTMLCanvasElement, repeat?: [number, number]) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  if (repeat) texture.repeat.set(repeat[0], repeat[1]);
  return texture;
}

/** مولّد أرقام شبه عشوائي ثابت — نفس الشكل في كل تشغيل. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* الأرضية: ألواح بلوط عريضة بعروق وفواصل                              */
/* ------------------------------------------------------------------ */

function floorCanvas() {
  const size = 1024;
  const canvas = canvasOf(size);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(11);
  const planks = 7;
  const rowHeight = size / planks;
  const tones = ["#a8794e", "#b08256", "#96683f", "#b98d5f", "#9f7047", "#ad7c52"];

  for (let row = 0; row < planks; row += 1) {
    const offset = rand() * size;
    for (let segment = -1; segment < 3; segment += 1) {
      const width = size * 0.52;
      const x = segment * width + offset - size * 0.5;
      ctx.fillStyle = tones[(row * 3 + segment + tones.length) % tones.length] ?? "#a8794e";
      ctx.fillRect(x, row * rowHeight, width, rowHeight);

      // عروق الخشب
      for (let line = 0; line < 90; line += 1) {
        const y = row * rowHeight + rand() * rowHeight;
        const sway = (rand() - 0.5) * 26;
        ctx.strokeStyle = `rgba(58, 33, 16, ${0.02 + rand() * 0.055})`;
        ctx.lineWidth = 0.7 + rand() * 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(
          x + width * 0.3,
          y + sway,
          x + width * 0.65,
          y - sway,
          x + width,
          y + sway * 0.4
        );
        ctx.stroke();
      }

      // عقدة خشب نادرة
      if (rand() > 0.72) {
        const kx = x + width * (0.25 + rand() * 0.5);
        const ky = row * rowHeight + rowHeight * (0.3 + rand() * 0.4);
        for (let ring = 1; ring <= 3; ring += 1) {
          ctx.strokeStyle = `rgba(52, 29, 13, ${0.1 + ring * 0.03})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(kx, ky, 7 * ring, 3.4 * ring, rand(), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // حواف اللوح
      ctx.fillStyle = "rgba(42, 24, 10, 0.42)";
      ctx.fillRect(x, row * rowHeight, 2, rowHeight);
      ctx.fillRect(x + width - 2, row * rowHeight, 2, rowHeight);
      ctx.fillStyle = "rgba(255, 244, 225, 0.06)";
      ctx.fillRect(x + 2, row * rowHeight, 1.5, rowHeight);
    }

    ctx.fillStyle = "rgba(42, 24, 10, 0.5)";
    ctx.fillRect(0, row * rowHeight, size, 2.2);
    ctx.fillStyle = "rgba(255, 244, 225, 0.07)";
    ctx.fillRect(0, row * rowHeight + 2.2, size, 1.8);
  }

  return canvas;
}

/* ------------------------------------------------------------------ */
/* خشب الأثاث                                                          */
/* ------------------------------------------------------------------ */

function woodCanvas(base: string, light: string, dark: string, seed: number) {
  const size = 512;
  const canvas = canvasOf(size);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  for (let line = 0; line < 260; line += 1) {
    const x = rand() * size;
    const swing = (rand() - 0.5) * 34;
    ctx.strokeStyle = rand() > 0.5 ? light : dark;
    ctx.globalAlpha = 0.05 + rand() * 0.16;
    ctx.lineWidth = 0.6 + rand() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + swing, size * 0.35, x - swing, size * 0.7, x + swing * 0.5, size);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return canvas;
}

/* ------------------------------------------------------------------ */
/* الجبس                                                               */
/* ------------------------------------------------------------------ */

function plasterCanvas() {
  const size = 512;
  const canvas = canvasOf(size);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(23);
  ctx.fillStyle = "#e7dcc8";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i += 1) {
    const lighter = rand() > 0.5;
    ctx.fillStyle = lighter ? "rgba(255, 250, 238, 0.16)" : "rgba(150, 128, 104, 0.1)";
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1 + rand() * 2);
  }
  for (let i = 0; i < 26; i += 1) {
    const radius = 18 + rand() * 60;
    const gradient = ctx.createRadialGradient(
      rand() * size,
      rand() * size,
      0,
      rand() * size,
      rand() * size,
      radius
    );
    gradient.addColorStop(0, "rgba(120, 100, 80, 0.05)");
    gradient.addColorStop(1, "rgba(120, 100, 80, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return canvas;
}

/* ------------------------------------------------------------------ */
/* Wainscoting: ألواح رأسية                                             */
/* ------------------------------------------------------------------ */

function slatCanvas() {
  const width = 1024;
  const height = 512;
  const canvas = canvasOf(width, height);
  const ctx = canvas.getContext("2d")!;
  const slats = 24;
  const slatWidth = width / slats;
  const rand = seeded(37);

  for (let i = 0; i < slats; i += 1) {
    const x = i * slatWidth;
    const gradient = ctx.createLinearGradient(x, 0, x + slatWidth, 0);
    gradient.addColorStop(0, "#7f8c74");
    gradient.addColorStop(0.18, "#93a087");
    gradient.addColorStop(0.55, "#8b9880");
    gradient.addColorStop(1, "#75816a");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, slatWidth, height);

    for (let line = 0; line < 12; line += 1) {
      ctx.strokeStyle = `rgba(58, 68, 50, ${0.03 + rand() * 0.06})`;
      ctx.lineWidth = 0.8 + rand() * 1.4;
      const gx = x + 3 + rand() * (slatWidth - 6);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 4, height * 0.3, gx - 4, height * 0.7, gx + 2, height);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(38, 46, 34, 0.55)";
    ctx.fillRect(x, 0, 2.4, height);
    ctx.fillStyle = "rgba(240, 245, 232, 0.14)";
    ctx.fillRect(x + 2.4, 0, 1.6, height);
  }
  return canvas;
}

/* ------------------------------------------------------------------ */
/* قماش الكتان                                                         */
/* ------------------------------------------------------------------ */

function linenCanvas() {
  const size = 256;
  const canvas = canvasOf(size);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(53);
  ctx.fillStyle = "#e6dac5";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 3) {
    ctx.fillStyle = i % 6 === 0 ? "rgba(255, 252, 244, 0.5)" : "rgba(176, 158, 133, 0.16)";
    ctx.fillRect(i, 0, 1, size);
    ctx.fillRect(0, i, size, 1);
  }
  for (let i = 0; i < 1400; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(140,120,96,0.09)";
    ctx.fillRect(rand() * size, rand() * size, 1.6, 1.6);
  }
  return canvas;
}

/* ------------------------------------------------------------------ */
/* السجادة: كليم بإطار ونقوش                                           */
/* ------------------------------------------------------------------ */

function rugCanvas() {
  const size = 1024;
  const canvas = canvasOf(size);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(71);

  ctx.fillStyle = "#e8ddc7";
  ctx.fillRect(0, 0, size, size);

  const border = 78;
  ctx.fillStyle = "#a9553f";
  ctx.fillRect(0, 0, size, border);
  ctx.fillRect(0, size - border, size, border);
  ctx.fillRect(0, 0, border, size);
  ctx.fillRect(size - border, 0, border, size);

  ctx.strokeStyle = "#f1e7d3";
  ctx.lineWidth = 8;
  ctx.strokeRect(border + 14, border + 14, size - border * 2 - 28, size - border * 2 - 28);
  ctx.lineWidth = 3;
  ctx.strokeRect(border + 30, border + 30, size - border * 2 - 60, size - border * 2 - 60);

  // معينات الإطار
  const diamond = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
    ctx.fill();
  };

  for (let x = border / 2 + 20; x < size; x += 96) {
    diamond(x, border / 2, 14, "#f1e7d3");
    diamond(x, size - border / 2, 14, "#f1e7d3");
  }
  for (let y = border / 2 + 20; y < size; y += 96) {
    diamond(border / 2, y, 14, "#f1e7d3");
    diamond(size - border / 2, y, 14, "#f1e7d3");
  }

  // حقل السجادة
  const field = {
    x: border + 44,
    y: border + 44,
    w: size - (border + 44) * 2,
    h: size - (border + 44) * 2,
  };
  const colors = ["#8c9a83", "#c98f92", "#3f5b56", "#b96a4c"];
  const step = 104;
  let index = 0;
  for (let y = field.y + step / 2; y < field.y + field.h; y += step) {
    for (let x = field.x + step / 2; x < field.x + field.w; x += step) {
      const color = colors[index % colors.length] ?? "#8c9a83";
      index += 1;
      diamond(x, y, 34, color);
      diamond(x, y, 17, "#efe4cf");
      diamond(x, y, 6, color);
      if (rand() > 0.55) {
        ctx.fillStyle = "rgba(60, 70, 60, 0.25)";
        ctx.fillRect(x - 3, y + 40, 6, 6);
      }
    }
  }

  // إجهاد بسيط على القماش
  for (let i = 0; i < 240; i += 1) {
    ctx.fillStyle = `rgba(90, 76, 58, ${0.02 + rand() * 0.03})`;
    ctx.fillRect(rand() * size, rand() * size, 26, 2);
  }
  return canvas;
}

/* ------------------------------------------------------------------ */
/* سماء الليل (زجاج الشباك)                                            */
/* ------------------------------------------------------------------ */

function skyCanvas() {
  const width = 512;
  const height = 1024;
  const canvas = canvasOf(width, height);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(97);

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#080b22");
  gradient.addColorStop(0.42, "#161a3f");
  gradient.addColorStop(0.72, "#2c2450");
  gradient.addColorStop(1, "#4a3057");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // سحب مجرّية خفيفة
  for (let i = 0; i < 16; i += 1) {
    const x = rand() * width;
    const y = rand() * height * 0.8;
    const r = 60 + rand() * 150;
    const nebula = ctx.createRadialGradient(x, y, 0, x, y, r);
    nebula.addColorStop(0, `rgba(${120 + rand() * 60}, ${110 + rand() * 50}, 200, 0.09)`);
    nebula.addColorStop(1, "rgba(20, 20, 60, 0)");
    ctx.fillStyle = nebula;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // نجوم
  for (let i = 0; i < 620; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    const radius = rand() > 0.93 ? 1.8 + rand() * 1.8 : 0.4 + rand() * 1.1;
    ctx.fillStyle = `rgba(255, 248, 225, ${0.35 + rand() * 0.65})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    if (radius > 2.4) {
      ctx.strokeStyle = "rgba(255, 246, 220, 0.35)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x - radius * 3, y);
      ctx.lineTo(x + radius * 3, y);
      ctx.moveTo(x, y - radius * 3);
      ctx.lineTo(x, y + radius * 3);
      ctx.stroke();
    }
  }

  // القمر وهالته
  const moonX = width * 0.68;
  const moonY = height * 0.2;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 120);
  halo.addColorStop(0, "rgba(255, 243, 205, 0.5)");
  halo.addColorStop(1, "rgba(255, 243, 205, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 120, moonY - 120, 240, 240);
  ctx.fillStyle = "#fdf3d2";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(200, 190, 165, 0.35)";
  ctx.beginPath();
  ctx.arc(moonX - 9, moonY - 6, 6, 0, Math.PI * 2);
  ctx.arc(moonX + 8, moonY + 9, 4, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/* ------------------------------------------------------------------ */
/* شاشة السينما                                                        */
/* ------------------------------------------------------------------ */

function screenCanvas() {
  const width = 512;
  const height = 288;
  const canvas = canvasOf(width, height);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(151);

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#2b2350");
  sky.addColorStop(0.45, "#8a5a76");
  sky.addColorStop(0.72, "#e0956f");
  sky.addColorStop(1, "#f6c48c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255, 246, 220, 0.95)";
  ctx.beginPath();
  ctx.arc(width * 0.62, height * 0.6, 34, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(width * 0.62, height * 0.6, 20, width * 0.62, height * 0.6, 120);
  glow.addColorStop(0, "rgba(255, 230, 180, 0.5)");
  glow.addColorStop(1, "rgba(255, 230, 180, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 90; i += 1) {
    ctx.fillStyle = `rgba(255, 250, 235, ${0.2 + rand() * 0.6})`;
    ctx.fillRect(rand() * width, rand() * height * 0.45, 1.5, 1.5);
  }

  const hill = (offset: number, color: string, base: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, base);
    for (let x = 0; x <= width; x += 16) {
      ctx.lineTo(x, base - Math.sin((x + offset) * 0.012) * 26 - Math.sin((x + offset) * 0.031) * 9);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  };
  hill(0, "#5c4a63", height * 0.72);
  hill(90, "#3b3149", height * 0.82);
  hill(40, "#241f33", height * 0.9);

  ctx.fillStyle = "rgba(255, 246, 230, 0.85)";
  ctx.font = "600 18px serif";
  ctx.fillText("OUR LITTLE CINEMA", 24, height - 22);

  return canvas;
}

/* ------------------------------------------------------------------ */
/* لوحة الفلين                                                         */
/* ------------------------------------------------------------------ */

function corkCanvas() {
  const size = 256;
  const canvas = canvasOf(size);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(191);
  ctx.fillStyle = "#b98a5c";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(214, 172, 118, 0.6)" : "rgba(120, 82, 47, 0.5)";
    const r = 0.6 + rand() * 2.2;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

/* ------------------------------------------------------------------ */
/* لوحات الحائط                                                        */
/* ------------------------------------------------------------------ */

type ArtKind = "arch" | "moon" | "field";

function artCanvas(kind: ArtKind) {
  const width = 384;
  const height = 480;
  const canvas = canvasOf(width, height);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(kind === "arch" ? 211 : kind === "moon" ? 223 : 239);

  ctx.fillStyle = "#efe4cf";
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 0.1;
  for (let i = 0; i < 500; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? "#fffdf6" : "#9c8a70";
    ctx.fillRect(rand() * width, rand() * height, 3, 3);
  }
  ctx.globalAlpha = 1;

  if (kind === "arch") {
    ctx.fillStyle = "#c98f92";
    ctx.beginPath();
    ctx.moveTo(width * 0.18, height * 0.82);
    ctx.lineTo(width * 0.18, height * 0.42);
    ctx.arc(width * 0.5, height * 0.42, width * 0.32, Math.PI, 0);
    ctx.lineTo(width * 0.82, height * 0.82);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#e0a85f";
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.44, width * 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8c9a83";
    for (let i = 0; i < 5; i += 1) {
      const x = width * (0.16 + i * 0.17);
      const h = height * (0.14 + rand() * 0.16);
      ctx.fillRect(x, height * 0.82 - h, width * 0.055, h);
    }
    ctx.fillStyle = "#3f5b56";
    ctx.fillRect(width * 0.12, height * 0.82, width * 0.76, 6);
  } else if (kind === "moon") {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#2c2a4f");
    gradient.addColorStop(1, "#5d5478");
    ctx.fillStyle = gradient;
    ctx.fillRect(width * 0.1, height * 0.1, width * 0.8, height * 0.72);

    ctx.fillStyle = "#f4e7c4";
    ctx.beginPath();
    ctx.arc(width * 0.52, height * 0.38, width * 0.16, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 70; i += 1) {
      ctx.fillStyle = `rgba(250, 244, 220, ${0.3 + rand() * 0.7})`;
      ctx.fillRect(
        width * 0.1 + rand() * width * 0.8,
        height * 0.1 + rand() * height * 0.72,
        2,
        2
      );
    }

    ctx.strokeStyle = "#c9a46a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(width * 0.16, height * 0.9);
    ctx.bezierCurveTo(width * 0.4, height * 0.8, width * 0.6, height * 0.96, width * 0.84, height * 0.86);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#8c9a83";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.72);
    ctx.lineTo(width * 0.34, height * 0.44);
    ctx.lineTo(width * 0.62, height * 0.7);
    ctx.lineTo(width, height * 0.5);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#b96a4c";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.86);
    ctx.lineTo(width * 0.42, height * 0.66);
    ctx.lineTo(width * 0.78, height * 0.88);
    ctx.lineTo(width, height * 0.78);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#e9cfa0";
    ctx.beginPath();
    ctx.arc(width * 0.7, height * 0.26, width * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

/* ------------------------------------------------------------------ */
/* صور البولارويد                                                     */
/* ------------------------------------------------------------------ */

function photoCanvas(index: number) {
  const size = 160;
  const canvas = canvasOf(size);
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(311 + index * 37);
  const palettes: [string, string, string][] = [
    ["#f7c98b", "#e88f6b", "#8a4f63"],
    ["#9ec6d4", "#5f8fa8", "#2f4a63"],
    ["#f3c3c8", "#cf8d99", "#7d4a5c"],
    ["#c8d9a8", "#8aa27a", "#4c6352"],
    ["#e8cfa8", "#c9a46a", "#6b4630"],
  ];
  const [top, mid, bottom] = palettes[index % palettes.length] ?? palettes[0]!;

  const gradient = ctx.createLinearGradient(0, 0, 0, size);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.6, mid);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.beginPath();
  ctx.arc(size * (0.2 + rand() * 0.6), size * 0.28, 10 + rand() * 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(40, 30, 25, 0.28)";
  ctx.beginPath();
  ctx.moveTo(0, size * 0.78);
  ctx.lineTo(size * 0.35, size * 0.55);
  ctx.lineTo(size * 0.62, size * 0.76);
  ctx.lineTo(size, size * 0.58);
  ctx.lineTo(size, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255, 250, 240, 0.16)";
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(0, rand() * size, size, 1);
  }
  return canvas;
}

/* ------------------------------------------------------------------ */

export type RoomTextures = ReturnType<typeof createRoomTextures>;

function createRoomTextures() {
  return {
    floor: textureOf(floorCanvas(), [2.2, 1.9]),
    walnut: textureOf(woodCanvas("#6b4630", "#8d6042", "#43291a", 5)),
    oak: textureOf(woodCanvas("#b5865a", "#d0a274", "#8a5f39", 13)),
    plaster: textureOf(plasterCanvas(), [2, 2]),
    slats: textureOf(slatCanvas()),
    linen: textureOf(linenCanvas(), [2, 2]),
    rug: textureOf(rugCanvas()),
    sky: textureOf(skyCanvas()),
    screen: textureOf(screenCanvas()),
    cork: textureOf(corkCanvas()),
    artArch: textureOf(artCanvas("arch")),
    artMoon: textureOf(artCanvas("moon")),
    artField: textureOf(artCanvas("field")),
    photos: [0, 1, 2, 3, 4].map((index) => textureOf(photoCanvas(index))),
  };
}

const cache: { value: RoomTextures | null } = { value: null };

function getRoomTextures() {
  if (!cache.value) cache.value = createRoomTextures();
  return cache.value;
}

/** نفس الـtextures تتشارك بين كل مكوّنات الغرفة (بتتبني مرة واحدة). */
export function useRoomTextures() {
  return useMemo(getRoomTextures, []);
}

