import { launch, openRoom, waitForScene, shot, waitFrames } from "./harness.mjs";
const browser = await launch({ width: 1100, height: 800 });
try {
  const { page } = await openRoom(browser, { waitMs: 400 });
  await waitForScene(page);
  // Zoom in and orbit to face Koka.
  await page.mouse.move(550, 400);
  await page.mouse.wheel({ deltaY: -320 });
  await waitFrames(page, 4);
  await shot(page, "close-zoom");
  // Walk toward Koka's corner.
  await page.keyboard.down("d");
  await waitFrames(page, 26);
  await page.keyboard.up("d");
  await waitFrames(page, 12);
  await shot(page, "close-koka");
} finally { await browser.close(); }
