import { launch, openRoom, waitForScene, shot, waitFrames, walkTo } from "./harness.mjs";
const browser = await launch({ width: 1200, height: 780 });
try {
  const { page, logs } = await openRoom(browser, { waitMs: 400 });
  await waitForScene(page);
  await walkTo(page, 1.82, 0.55);
  await page.keyboard.press("x");
  await waitFrames(page, 26);
  await shot(page, "sleep-bed2");
  // Orbit around to see her from the side of the bed.
  await page.mouse.move(600, 400);
  await page.mouse.down();
  await page.mouse.move(880, 430, { steps: 10 });
  await page.mouse.up();
  await waitFrames(page, 16);
  await shot(page, "sleep-bed3");
  console.log("errors", logs.errors.slice(0, 3));
} finally { await browser.close(); }
