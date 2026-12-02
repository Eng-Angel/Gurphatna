import { launch, openRoom, sleep, SHOTS } from "./harness.mjs";
import path from "node:path";
const browser = await launch({ width: 900, height: 760 });
try {
  for (const [label, extra] of [
    ["bones-walk", "clip=walk&time=0.26&side=1&who=loza&bones=1&focus=0.1,0.85,0.25&zoom=1.4"],
    ["bones-idle", "clip=idle&time=0&side=1&who=loza&bones=1&focus=0,0.9,0&zoom=3.2"],
  ]) {
    const { page, logs } = await openRoom(browser, { path: `/character-lab?${extra}` });
    await sleep(5000);
    await page.screenshot({ path: path.join(SHOTS, `${label}.jpg`), type: "jpeg", quality: 82 });
    console.log(label, logs.errors.slice(0, 3));
    await page.close();
  }
} finally { await browser.close(); }
