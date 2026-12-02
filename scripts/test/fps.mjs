import { launch, openRoom, waitForScene, probe, sleep } from "./harness.mjs";

const mode = process.argv[2] ?? "swiftshader";
const width = Number(process.argv[3] ?? 1000);
const browser = await launch({ width, height: Math.round(width * 0.7), gpu: mode });
try {
  const { page } = await openRoom(browser, { waitMs: 300 });
  await waitForScene(page);
  const a = await probe(page);
  await sleep(5000);
  const b = await probe(page);
  const fps = (b.frames - a.frames) / 5;
  const gl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    const g = c.getContext("webgl2");
    const dbg = g && g.getExtension("WEBGL_debug_renderer_info");
    return dbg ? { renderer: g.getParameter(dbg.UNMASKED_RENDERER_WEBGL) } : { renderer: "unknown" };
  });
  console.log(mode, width, "fps≈", fps.toFixed(1), "renderer:", gl.renderer);
} finally { await browser.close(); }
