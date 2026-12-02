import { launch, openRoom, waitForScene, shot, probe, sleep, waitFrames } from "./harness.mjs";

const results = [];
const check = (name, pass, detail) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

// Phone-sized viewport with touch enabled.
const browser = await launch({ width: 390, height: 844, mobile: true });
try {
  const { page, logs } = await openRoom(browser, { waitMs: 500 });
  await waitForScene(page);
  await waitFrames(page, 6);
  await shot(page, "mobile-room");

  const hud = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const buttons = [...document.querySelectorAll("button")].filter((b) => {
      const r = b.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    return { canvas: Boolean(canvas), buttons: buttons.length };
  });
  check("3D canvas renders on mobile", hud.canvas, `buttons=${hud.buttons}`);

  // The joystick only exists on small screens.
  const joystick = await page.$('[aria-label="جويستيك تحريك لوزة"]');
  check("virtual joystick is present", Boolean(joystick));

  const before = await probe(page);

  // Drag the joystick upward => walk forward.
  const box = joystick ? await joystick.boundingBox() : null;
  if (box) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.touchscreen.touchStart(cx, cy);
    await page.touchscreen.touchMove(cx, cy - 40);
    await waitFrames(page, 22);
    const during = await probe(page);
    await page.touchscreen.touchEnd();
    await waitFrames(page, 26);
    const after = await probe(page);
    check(
      "joystick drag moves the character",
      Math.hypot(after.loza.x - before.loza.x, after.loza.z - before.loza.z) > 0.1,
      `moved=${Math.hypot(after.loza.x - before.loza.x, after.loza.z - before.loza.z).toFixed(2)} speed=${during.speed}`,
    );
    check(
      "joystick releases to a stop",
      after.speed < 0.1,
      `speed=${after.speed}`,
    );
  }

  // Dragging the empty area rotates the camera without moving the character.
  const camBefore = await probe(page);
  await page.touchscreen.touchStart(200, 200);
  await page.touchscreen.touchMove(300, 210);
  await page.touchscreen.touchEnd();
  const camAfter = await waitFrames(page, 8);
  check(
    "touch drag elsewhere orbits the camera",
    Math.abs(camAfter.camera.yaw - camBefore.camera.yaw) > 0.2,
    `yaw ${camBefore.camera.yaw} -> ${camAfter.camera.yaw}`,
  );
  check(
    "camera touch does not move the character",
    Math.hypot(camAfter.loza.x - camBefore.loza.x, camAfter.loza.z - camBefore.loza.z) < 0.02,
    "",
  );

  await shot(page, "mobile-after-touch");

  check("no page errors", logs.errors.length === 0, logs.errors.slice(0, 3).join(" | "));
  const badConsole = logs.console.filter((l) => l.startsWith("[error]"));
  check("no console errors", badConsole.length === 0, badConsole.slice(0, 3).join(" | "));

  const failures = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  for (const f of failures) console.log(" -", f.name, f.detail ?? "");
} finally {
  await browser.close();
}
