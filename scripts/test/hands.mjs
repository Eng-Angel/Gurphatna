import { launch, openRoom, sleep, SHOTS } from "./harness.mjs";
import path from "node:path";
const browser = await launch({ width: 900, height: 760 });
try {
  const { page, logs } = await openRoom(browser, {
    path: "/character-lab?clip=walk&time=0.26&side=0&who=loza&bones=1&focus=0.1,0.85,0&zoom=1.6",
  });
  await sleep(5500);
  await page.screenshot({ path: path.join(SHOTS, "hands-walk.jpg"), type: "jpeg", quality: 82 });
  console.log("errors", logs.errors.slice(0, 3));
} finally { await browser.close(); }
