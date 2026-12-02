import { launch, openRoom, sleep, SHOTS } from "./harness.mjs";
import path from "node:path";

const browser = await launch({ width: 1100, height: 820 });
try {
  const { page, logs } = await openRoom(browser, { path: "/character-lab" });
  await sleep(6000);
  const file = path.join(SHOTS, "chars-front.jpg");
  await page.screenshot({ path: file, type: "jpeg", quality: 82 });
  console.log("saved", file);
  console.log("errors:", logs.errors.slice(0, 5));
  console.log("console:", logs.console.slice(0, 8));
} finally {
  await browser.close();
}
