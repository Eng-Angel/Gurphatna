import { launch, openRoom, sleep, SHOTS } from "./harness.mjs";
import path from "node:path";
const browser = await launch({ width: 900, height: 780 });
try {
  for (const [label, extra] of [
    ["sleepbones", "clip=sleep&time=0.6&who=loza&bones=1&roll=1&side=0&focus=0,0.7,0&zoom=2.2"],
    ["sleeptex", "clip=sleep&time=0.6&who=loza&roll=1&side=0&focus=0,0.7,0&zoom=2.2"],
  ]) {
    const { page } = await openRoom(browser, { path: `/character-lab?${extra}` });
    await sleep(4800);
    await page.screenshot({ path: path.join(SHOTS, `${label}.jpg`), type: "jpeg", quality: 85 });
    await page.close();
    console.log("ok", label);
  }
} finally { await browser.close(); }
