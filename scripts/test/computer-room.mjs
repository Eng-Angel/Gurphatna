import { launch, openRoom, waitForScene, probe, waitFrames, shot, sleep } from "./harness.mjs";

const browser = await launch({ width: 1280, height: 800 });
const { page } = await openRoom(browser, {
  seed: { playerPose: { x: -1.15, z: -0.85, yaw: 0, view: "third" } },
});
await waitForScene(page);
await sleep(600);
await waitFrames(page, 20);
await shot(page, "monitor-room");

await page.keyboard.press("c");
await waitFrames(page, 40);
await sleep(600);
await waitFrames(page, 20);
console.log(await probe(page));
await shot(page, "monitor-desk");
await browser.close();
