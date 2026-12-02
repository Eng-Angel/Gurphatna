import { launch, openRoom, sleep } from "./harness.mjs";
const browser = await launch({ width: 800, height: 600 });
try {
  const { page, logs } = await openRoom(browser, { path: "/character-lab?clip=idle&time=0" });
  await sleep(6000);
  console.log(JSON.stringify(await page.evaluate(() => window.__rigQuads)));
  console.log("errors:", logs.errors.slice(0, 5));
  console.log("console:", logs.console.slice(0, 8));
} finally { await browser.close(); }
