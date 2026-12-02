import { launch, openRoom, sleep, SHOTS } from "./harness.mjs";
import path from "node:path";
const browser = await launch({ width: 800, height: 820, gpu: "hw" });
try {
  for (const [clip, time, label] of [["idle", 0, "koka-idle-t0"], ["idle", 1.4, "koka-idle-t14"], ["wave", 0.5, "koka-wave"]]) {
    const { page } = await openRoom(browser, {
      path: `/character-lab?clip=${clip}&time=${time}&side=0&who=koka&focus=0,0.85,0&zoom=2.6`,
    });
    await sleep(4500);
    await page.screenshot({ path: path.join(SHOTS, `${label}.jpg`), type: "jpeg", quality: 85 });
    await page.close();
    console.log("ok", label);
  }
} finally { await browser.close(); }
