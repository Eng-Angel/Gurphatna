import { launch, openRoom, sleep } from "./harness.mjs";

const browser = await launch({ width: 800, height: 600 });
try {
  const { page } = await openRoom(browser, { path: "/character-lab?clip=idle&time=0&who=loza" });
  await sleep(5000);
  const report = await page.evaluate(() => {
    const rigs = window.__rigs;
    const rig = rigs?.[0];
    if (!rig) return { error: "no rig" };
    const mesh = rig.mesh;
    const sk = mesh.skeleton;
    const bones = sk.bones;

    const boneWorld = (b) => {
      const p = new (mesh.skeleton.bones[0].position.constructor)();
      b.getWorldPosition(p);
      return [p.x, p.y, p.z];
    };
    const invPos = (m) => {
      // Position implied by a boneInverse: -inverse * translation part
      const e = m.elements;
      // inverse of an affine matrix's translation
      const tx = e[12];
      const ty = e[13];
      const tz = e[14];
      // For an inverse matrix, the original translation is -R^T * t
      const rx = -(e[0] * tx + e[1] * ty + e[2] * tz);
      const ry = -(e[4] * tx + e[5] * ty + e[6] * tz);
      const rz = -(e[8] * tx + e[9] * ty + e[10] * tz);
      return [rx, ry, rz];
    };

    return {
      bindMode: mesh.bindMode,
      bindMatrix: Array.from(mesh.bindMatrix.elements).map((n) => +n.toFixed(3)),
      bones: bones.map((b, i) => ({
        name: b.name,
        world: boneWorld(b).map((n) => +n.toFixed(3)),
        invPos: invPos(sk.boneInverses[i]).map((n) => +n.toFixed(3)),
        local: [b.position.x, b.position.y, b.position.z].map((n) => +n.toFixed(3)),
      })),
      boneInverseCount: sk.boneInverses.length,
    };
  });
  console.log(JSON.stringify(report, null, 1));
} finally {
  await browser.close();
}
