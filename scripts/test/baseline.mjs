import { launch, openRoom, waitForScene, shot, sleep } from "./harness.mjs";

const browser = await launch();
try {
  const { page, logs } = await openRoom(browser, { waitMs: 500 });
  await waitForScene(page);
  console.log("screenshot:", await shot(page, "baseline-3d"));
  console.log("errors:", logs.errors.length, logs.errors.slice(0, 6));
  console.log("console:", logs.console.length, logs.console.slice(0, 10));
  console.log("failedRequests:", logs.failed.length, logs.failed.slice(0, 6));
  const info = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    return c ? { w: c.width, h: c.height, cw: c.clientWidth, ch: c.clientHeight } : null;
  });
  console.log("canvas:", info);
  await sleep(200);
} finally {
  await browser.close();
}
