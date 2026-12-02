import { launch, openRoom, sleep } from "./harness.mjs";

const browser = await launch({ width: 800, height: 600 });
try {
  const { page } = await openRoom(browser, { path: "/character-lab?clip=idle&time=0" });
  await sleep(5000);
  const report = await page.evaluate(() => {
    const rigs = window.__rigs;
    if (!rigs) return { error: "no rigs" };
    const out = [];
    for (const { name, mesh, bones } of rigs) {
      const geo = mesh.geometry;
      const pos = geo.getAttribute("position");
      const si = geo.getAttribute("skinIndex");
      const sw = geo.getAttribute("skinWeight");
      const boneNames = mesh.skeleton.bones.map((b) => b.name);

      let bad = 0;
      let minSum = 9;
      let maxSum = 0;
      const perBone = new Array(boneNames.length).fill(0);

      for (let i = 0; i < pos.count; i += 1) {
        let sum = 0;
        let top = -1;
        let topW = 0;
        for (let k = 0; k < 4; k += 1) {
          const w = sw.getComponent(i, k);
          sum += w;
          if (w > topW) {
            topW = w;
            top = si.getComponent(i, k);
          }
        }
        if (sum < 0.98) bad += 1;
        if (sum < minSum) minSum = sum;
        if (sum > maxSum) maxSum = sum;
        if (top >= 0) perBone[top] += 1;
      }

      out.push({
        name,
        verts: pos.count,
        badSums: bad,
        minSum: +minSum.toFixed(4),
        maxSum: +maxSum.toFixed(4),
        boneNames,
        dominantPerBone: perBone,
      });
    }
    return out;
  });
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
