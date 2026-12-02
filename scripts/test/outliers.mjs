import { launch, openRoom, sleep } from "./harness.mjs";

const browser = await launch({ width: 800, height: 600 });
try {
  const { page, logs } = await openRoom(browser, { path: "/character-lab?clip=idle&time=0&who=loza" });
  await sleep(6000);
  const report = await page.evaluate(() => {
    const rigs = window.__rigs;
    if (!rigs) return { error: "no rig" };
    const out = [];
    for (const { name, mesh, bones } of rigs) {
      const geo = mesh.geometry;
      const pos = geo.getAttribute("position");
      const si = geo.getAttribute("skinIndex");
      const sw = geo.getAttribute("skinWeight");
      const boneList = mesh.skeleton.bones.map((b) => b.name);

      // Rebuild the bone segments in the same local space as the geometry.
      mesh.updateWorldMatrix(true, true);
      const v = new (mesh.position.constructor)();
      const jointPos = {};
      for (const b of mesh.skeleton.bones) {
        b.getWorldPosition(v);
        mesh.worldToLocal(v);
        jointPos[b.name] = [v.x, v.y, v.z];
      }

      const worst = {};
      for (let i = 0; i < pos.count; i += 1) {
        const w = sw.getComponent(i, 0);
        if (w < 0.5) continue;
        const bone = boneList[si.getComponent(i, 0)];
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);
        // Distance to the bone's own joint (rough spatial sanity check).
        const j = jointPos[bone];
        if (!j) continue;
        const d = Math.hypot(px - j[0], py - j[1], pz - j[2]);
        if (!worst[bone] || d > worst[bone].d) {
          worst[bone] = { d: +d.toFixed(3), at: [px, py, pz].map((n) => +n.toFixed(2)) };
        }
      }
      out.push({ name, worst });
    }
    return out;
  });
  for (const char of report) {
    console.log(char.name);
    for (const [b, info] of Object.entries(char.worst)) {
      console.log(
        `  ${b.padEnd(12)} maxd=${info.d} at ${info.at.join(", ")}`,
      );
    }
  }
  console.log("errors", logs.errors.slice(0, 3));
} finally {
  await browser.close();
}
