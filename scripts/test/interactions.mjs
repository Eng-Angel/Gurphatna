import { launch, openRoom, waitForScene, shot, probe, waitFrames, walkTo } from "./harness.mjs";

const results = [];
const check = (name, pass, detail) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const browser = await launch({ width: 1200, height: 780 });
try {
  const { page, logs } = await openRoom(browser, { waitMs: 400 });
  await waitForScene(page);

  // ---- Chair
  const atChair = await walkTo(page, -1.15, -1.35);
  console.log("chair pos:", atChair.loza.x, atChair.loza.z);
  await page.keyboard.press("c");
  const sat = await waitFrames(page, 20);
  check("sitting uses the chair anchor", sat.anchor === "chair", `anchor=${sat.anchor} mode=${sat.mode}`);
  await shot(page, "sit-chair");

  const stood = await walkTo(page, -1.15, -0.7, { tolerance: 0.3 });
  check("moving stands up from the chair", stood.anchor === null, `anchor=${stood.anchor} mode=${stood.mode}`);

  // ---- Cinema feature interaction
  const atCinema = await walkTo(page, -1.36, 0.98);
  console.log("cinema pos:", atCinema.loza.x, atCinema.loza.z);
  await page.keyboard.press("e");
  await waitFrames(page, 16);
  const overlayOpen = await page.evaluate(() =>
    Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')),
  );
  check("E opens a feature panel", overlayOpen, `dialog=${overlayOpen}`);
  await shot(page, "interaction-open");

  await page.keyboard.press("Escape");
  await waitFrames(page, 14);
  const closed = await page.evaluate(
    () => !document.querySelector('[role="dialog"][aria-modal="true"]'),
  );
  check("Escape closes the panel", closed, `closed=${closed}`);

  // ---- Bed
  const atBed = await walkTo(page, 1.82, 0.55);
  console.log("bed pos:", atBed.loza.x, atBed.loza.z);
  await page.keyboard.press("x");
  const slept = await waitFrames(page, 22);
  check("sleep uses the bed anchor", slept.anchor === "bed", `anchor=${slept.anchor} mode=${slept.mode}`);
  await shot(page, "sleep-bed");

  await page.keyboard.press("x");
  await waitFrames(page, 18);
  const woke = await probe(page);
  check("wakes out of sleep", woke.anchor === null, `anchor=${woke.anchor}`);

  // ---- Camera collision while orbiting
  for (const dy of [0, 1, 2, 3]) {
    await page.mouse.move(600, 400);
    await page.mouse.down();
    await page.mouse.move(820, 400 + dy * 40, { steps: 8 });
    await page.mouse.up();
    await waitFrames(page, 8);
  }
  const orbit = await probe(page);
  const camDistance = Math.hypot(
    orbit.camera.x - orbit.loza.x,
    orbit.camera.y - orbit.loza.y,
    orbit.camera.z - orbit.loza.z,
  );
  check(
    "camera keeps a safe distance while orbiting",
    camDistance > 1.0 && camDistance < 6,
    `distance=${camDistance.toFixed(2)}`,
  );
  check(
    "camera stays inside the room",
    Math.abs(orbit.camera.x) < 3.2 && Math.abs(orbit.camera.z) < 3.2,
    `cam=${orbit.camera.x},${orbit.camera.z}`,
  );
  await shot(page, "camera-orbit");

  check("no page errors", logs.errors.length === 0, logs.errors.slice(0, 3).join(" | "));
  const badConsole = logs.console.filter((l) => l.startsWith("[error]"));
  check("no console errors", badConsole.length === 0, badConsole.slice(0, 3).join(" | "));

  const failures = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  for (const f of failures) console.log(" -", f.name, f.detail ?? "");
} finally {
  await browser.close();
}
