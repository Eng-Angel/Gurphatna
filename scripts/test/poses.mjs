import { launch, openRoom, sleep, SHOTS } from "./harness.mjs";
import path from "node:path";

const poses = [
  ["walk", 0.26, 1, "loza", "1.0,1.0,0", 1.9, "zoom-walk-upper"],
  ["walk", 0.26, 1, "loza", "0.2,0.35,0", 1.9, "zoom-walk-legs"],
  ["sit", 0.5, 1, "loza", "0.2,0.6,0", 2.0, "zoom-sit-hip"],
  ["sit", 0.5, 0, "loza", "0.2,0.6,0", 2.0, "zoom-sit-front"],
  ["idle", 0.0, 1, "loza", "1.0,1.0,0", 1.9, "zoom-idle-upper"],
];

const browser = await launch({ width: 900, height: 760 });
try {
  for (const [clip, time, side, who, focus, zoom, label] of poses) {
    const { page, logs } = await openRoom(browser, {
      path: `/character-lab?clip=${clip}&time=${time}&side=${side}&who=${who}&focus=${focus}&zoom=${zoom}`,
    });
    await sleep(5000);
    await page.screenshot({ path: path.join(SHOTS, `pose-${label}.jpg`), type: "jpeg", quality: 82 });
    console.log(label, logs.errors.slice(0, 2));
    await page.close();
  }
} finally {
  await browser.close();
}
