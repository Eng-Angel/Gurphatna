import { launch, openRoom, waitForScene, probe, sleep } from "./harness.mjs";

const sizes = [
  { name: "desktop 1280x800", width: 1280, height: 800, mobile: false },
  { name: "mobile 390x844", width: 390, height: 844, mobile: true },
];

for (const size of sizes) {
  const browser = await launch({ width: size.width, height: size.height, mobile: size.mobile });
  try {
    const { page } = await openRoom(browser, { waitMs: 400 });
    await waitForScene(page);
    // Let the first frames settle (shader compile, texture upload).
    await sleep(2500);
    const a = await probe(page);
    const start = Date.now();
    await sleep(6000);
    const b = await probe(page);
    const seconds = (Date.now() - start) / 1000;
    const fps = (b.frames - a.frames) / seconds;
    console.log(
      `${size.name.padEnd(18)} fps≈${fps.toFixed(1).padStart(5)}  tris=${b.render.triangles}  calls=${b.render.drawCalls}  textures=${b.render.textures}  geometries=${b.render.geometries}`,
    );
  } finally {
    await browser.close();
  }
}
