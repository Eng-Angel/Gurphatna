import { launch, openRoom, waitForScene, shot, waitFrames, probe } from "./harness.mjs";
const browser = await launch({ width: 1280, height: 800 });
try {
  const { page, logs } = await openRoom(browser, { waitMs: 400 });
  await waitForScene(page);
  await waitFrames(page, 6);
  await shot(page, "look-spawn");
  // Walk toward the desk to see her from another angle.
  await page.keyboard.down("a");
  await waitFrames(page, 22);
  await page.keyboard.up("a");
  await waitFrames(page, 10);
  await shot(page, "look-left");
  console.log(JSON.stringify(await probe(page)));
  console.log("errors", logs.errors.slice(0, 3), logs.console.slice(0, 3));
} finally { await browser.close(); }
