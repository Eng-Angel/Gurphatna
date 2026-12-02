import { launch, openRoom, sleep } from "./harness.mjs";

const browser = await launch({ width: 800, height: 600 });
try {
  const { page } = await openRoom(browser, { path: "/character-lab?clip=idle&time=0&who=loza" });
  await sleep(5500);
  const out = await page.evaluate(() => {
    const rig = window.__rigs?.[0];
    if (!rig) return { error: "no rig" };
    const geo = rig.mesh.geometry;
    const pos = geo.getAttribute("position");
    const si = geo.getAttribute("skinIndex");
    const sw = geo.getAttribute("skinWeight");
    const names = rig.mesh.skeleton.bones.map((b) => b.name);

    const stats = {};
    for (let i = 0; i < pos.count; i += 1) {
      let top = -1;
      let topW = 0;
      for (let k = 0; k < 4; k += 1) {
        const w = sw.getComponent(i, k);
        if (w > topW) {
          topW = w;
          top = si.getComponent(i, k);
        }
      }
      if (top < 0) continue;
      const name = names[top];
      if (!name) continue;
      const s = (stats[name] ??= { count: 0, min: [9, 9, 9], max: [-9, -9, -9], maxW: 0 });
      s.count += 1;
      if (topW > s.maxW) s.maxW = topW;
      const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
      for (let a = 0; a < 3; a += 1) {
        if (p[a] < s.min[a]) s.min[a] = p[a];
        if (p[a] > s.max[a]) s.max[a] = p[a];
      }
    }
    for (const s of Object.values(stats)) {
      s.min = s.min.map((n) => +n.toFixed(2));
      s.max = s.max.map((n) => +n.toFixed(2));
      s.maxW = +s.maxW.toFixed(2);
    }
    return { total: pos.count, stats };
  });
  for (const [bone, s] of Object.entries(out.stats ?? {})) {
    console.log(
      `${bone.padEnd(11)} n=${String(s.count).padStart(7)}  x[${s.min[0]},${s.max[0]}] y[${s.min[1]},${s.max[1]}] z[${s.min[2]},${s.max[2]}]`,
    );
  }
  console.log("total verts", out.total);
} finally {
  await browser.close();
}
