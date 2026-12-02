import { launch, openRoom, sleep } from "./harness.mjs";
const browser = await launch({ width: 900, height: 700 });
try {
  const { page } = await openRoom(browser, { path: "/character-lab" });
  await sleep(6500);
  const sizes = await page.evaluate(() => ({ loza: window.__size_Loza, koka: window.__size_Koka }));
  console.log(JSON.stringify(sizes, null, 2));
} finally { await browser.close(); }
