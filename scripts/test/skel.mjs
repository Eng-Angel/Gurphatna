import { launch, openRoom, sleep, SHOTS } from "./harness.mjs";
import path from "node:path";
const browser = await launch({ width: 900, height: 760 });
try {
  const runs = [
    ["idle", 0, 1, "0,0.9,0", 3.4, "skel-idle-side"],
    ["walk", 0.26, 1, "0.1,0.9,0", 2.0, "skel-walk-side"],
    ["walk", 0.26, 1, "0.1,0.85,0.25", 1.3, "skel-walk-hand"],
  ];
  for (const [clip, time, side, focus, zoom, label] of runs) {
    const { page, logs } = await openRoom(browser, {
      path: `/character-lab?clip=${clip}&time=${time}&side=${side}&who=loza&skel=1&focus=${focus}&zoom=${zoom}`,
    });
    await sleep(5000);
    const f = path.join(SHOTS, `${label}.jpg`);
    await page.screenshot({ path: f, type: "jpeg", quality: 82 });
    console.log(label, logs.errors.slice(0, 3));
    await page.close();
  }
} finally { await browser.close(); }
