import { launch, openRoom, waitForScene, shot, sleep, probe, waitFrames } from "./harness.mjs";

const results = [];
function check(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

const browser = await launch({ width: 1000, height: 700 });
try {
  const { page, logs } = await openRoom(browser, { waitMs: 500 });
  await waitForScene(page);

  const start = await probe(page);
  check("debug probe installed", Boolean(start), start ? `mode=${start.mode}` : "missing");
  await shot(page, "game-start");

  /** Holds keys for N frames, then reads state while still held. */
  const hold = async (keys, frames = 26, sampleWhileHeld = false) => {
    const before = await probe(page);
    for (const k of keys) await page.keyboard.down(k);
    const during = await waitFrames(page, frames);
    if (!sampleWhileHeld) {
      for (const k of keys) await page.keyboard.up(k);
    }
    return {
      before,
      during,
      dx: during.loza.x - before.loza.x,
      dz: during.loza.z - before.loza.z,
      yaw: during.loza.yaw,
      speed: during.speed,
      mode: during.mode,
    };
  };

  /** Releases keys and lets velocity settle. */
  const release = async (keys, frames = 18) => {
    for (const k of keys) await page.keyboard.up(k);
    return waitFrames(page, frames);
  };

  // Camera yaw 0 => camera behind on +Z, forward is -Z, right is +X.
  const dirs = [
    { keys: ["w"], name: "W forward", axis: "dz", sign: -1 },
    { keys: ["s"], name: "S backward", axis: "dz", sign: 1 },
    { keys: ["a"], name: "A left", axis: "dx", sign: -1 },
    { keys: ["d"], name: "D right", axis: "dx", sign: 1 },
    { keys: ["w", "a"], name: "W+A forward-left", axis: "both", sx: -1, sz: -1 },
    { keys: ["w", "d"], name: "W+D forward-right", axis: "both", sx: 1, sz: -1 },
    { keys: ["s", "a"], name: "S+A back-left", axis: "both", sx: -1, sz: 1 },
    { keys: ["s", "d"], name: "S+D back-right", axis: "both", sx: 1, sz: 1 },
  ];

  const lengths = [];
  for (const d of dirs) {
    const r = await hold(d.keys, 24);
    if (d.axis === "both") {
      const ok = Math.sign(r.dx) === d.sx && Math.sign(r.dz) === d.sz && Math.hypot(r.dx, r.dz) > 0.1;
      check(`movement ${d.name}`, ok, `dx=${r.dx.toFixed(3)} dz=${r.dz.toFixed(3)}`);
      lengths.push({ name: d.name, len: Math.hypot(r.dx, r.dz) });
    } else {
      const v = d.axis === "dx" ? r.dx : r.dz;
      const other = d.axis === "dx" ? r.dz : r.dx;
      const ok = Math.sign(v) === d.sign && Math.abs(v) > 0.1 && Math.abs(other) < Math.abs(v) * 0.35;
      check(`movement ${d.name}`, ok, `${d.axis}=${v.toFixed(3)} other=${other.toFixed(3)}`);
      lengths.push({ name: d.name, len: Math.hypot(r.dx, r.dz) });
    }
    await release(d.keys);
    const stopped = await probe(page);
    if (stopped.speed > 0.05) check(`stops after ${d.name}`, false, `speed=${stopped.speed}`);
  }

  // Diagonals must not be faster than cardinals (normalized input).
  const cardinal = Math.max(...lengths.filter((l) => !l.name.includes("+")).map((l) => l.len));
  const diagonal = Math.max(...lengths.filter((l) => l.name.includes("+")).map((l) => l.len));
  check(
    "diagonal not faster than cardinal",
    diagonal <= cardinal * 1.2,
    `cardinal=${cardinal.toFixed(3)} diagonal=${diagonal.toFixed(3)}`,
  );

  // Acceleration must ramp, and release must decay to idle.
  const accel = await hold(["w"], 4, true);
  const cruise = await waitFrames(page, 20);
  await release(["w"], 22);
  const stopped = await probe(page);
  check(
    "acceleration ramps up",
    accel.speed > 0.05 && accel.speed < cruise.speed * 0.85,
    `early=${accel.speed} cruise=${cruise.speed}`,
  );
  check(
    "decelerates to idle",
    stopped.speed < 0.08 && stopped.mode === "idle",
    `speed=${stopped.speed} mode=${stopped.mode}`,
  );

  // Facing: model faces +X at yaw 0, so travelling right should settle near 0.
  const right = await hold(["d"], 26);
  await release(["d"], 10);
  const faceYaw = Math.atan2(Math.sin(right.yaw), Math.cos(right.yaw));
  check("faces travel direction (D)", Math.abs(faceYaw) < 0.55, `yaw=${right.yaw.toFixed(3)}`);

  // Character must not keep spinning once it has settled.
  const a = await probe(page);
  await waitFrames(page, 12);
  const b = await probe(page);
  check(
    "no continuous rotation when idle",
    Math.abs(b.loza.yaw - a.loza.yaw) < 0.02,
    `delta=${Math.abs(b.loza.yaw - a.loza.yaw).toFixed(4)}`,
  );

  // Camera orbit must not move the character.
  const beforeDrag = await probe(page);
  await page.mouse.move(500, 350);
  await page.mouse.down();
  await page.mouse.move(720, 350, { steps: 12 });
  await page.mouse.up();
  const afterDrag = await waitFrames(page, 6);
  check(
    "camera drag orbits",
    Math.abs(afterDrag.camera.yaw - beforeDrag.camera.yaw) > 0.3,
    `yaw ${beforeDrag.camera.yaw} -> ${afterDrag.camera.yaw}`,
  );
  check(
    "camera drag does not move character",
    Math.hypot(afterDrag.loza.x - beforeDrag.loza.x, afterDrag.loza.z - beforeDrag.loza.z) < 0.02,
    `moved=${Math.hypot(afterDrag.loza.x - beforeDrag.loza.x, afterDrag.loza.z - beforeDrag.loza.z).toFixed(3)}`,
  );

  // Movement must follow the new camera orientation.
  const afterOrbit = await hold(["w"], 22);
  await release(["w"], 10);
  check(
    "movement is camera-relative after orbit",
    Math.hypot(afterOrbit.dx, afterOrbit.dz) > 0.1,
    `dx=${afterOrbit.dx.toFixed(3)} dz=${afterOrbit.dz.toFixed(3)}`,
  );

  // Zoom.
  await page.mouse.move(500, 350);
  await page.mouse.wheel({ deltaY: 400 });
  const zoomed = await waitFrames(page, 4);
  check("wheel zoom changes boom", zoomed.camera.zoom > afterDrag.camera.zoom + 0.05, `zoom=${zoomed.camera.zoom}`);

  // View switching.
  const beforeSwitch = await probe(page);
  await page.keyboard.press("v");
  const fp = await waitFrames(page, 12);
  check("toggle to first person", fp.camera.view === "first", `view=${fp.camera.view}`);
  check(
    "view switch does not teleport character",
    Math.hypot(fp.loza.x - beforeSwitch.loza.x, fp.loza.z - beforeSwitch.loza.z) < 0.05,
    `moved=${Math.hypot(fp.loza.x - beforeSwitch.loza.x, fp.loza.z - beforeSwitch.loza.z).toFixed(3)}`,
  );
  await shot(page, "game-first-person");

  const fpMove = await hold(["w"], 22);
  await release(["w"], 10);
  check("movement in first person", Math.hypot(fpMove.dx, fpMove.dz) > 0.1, `d=${Math.hypot(fpMove.dx, fpMove.dz).toFixed(3)}`);

  await page.keyboard.press("v");
  const tp = await waitFrames(page, 14);
  check("toggle back to third person", tp.camera.view === "third", `view=${tp.camera.view}`);
  await shot(page, "game-third-person");

  // Jump and land.
  await page.keyboard.press(" ");
  const air = await waitFrames(page, 4);
  check("jump leaves the ground", air.airborne === true, `airborne=${air.airborne} y=${air.loza.y}`);
  const landed = await waitFrames(page, 30);
  check("jump lands", landed.airborne === false, `airborne=${landed.airborne} y=${landed.loza.y}`);

  await shot(page, "game-final");

  const frames = landed.frames;
  check("renders frames", frames > 50, `${frames} frames in this session`);

  check("no page errors", logs.errors.length === 0, logs.errors.slice(0, 3).join(" | "));
  const badConsole = logs.console.filter((l) => l.startsWith("[error]"));
  check("no console error logs", badConsole.length === 0, badConsole.slice(0, 3).join(" | "));
  check("no failed requests", logs.failed.length === 0, logs.failed.slice(0, 3).join(" | "));

  const failures = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  if (failures.length) {
    console.log("FAILURES:");
    for (const f of failures) console.log(" -", f.name, f.detail ?? "");
  }
} finally {
  await browser.close();
}
