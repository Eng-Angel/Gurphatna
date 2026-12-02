/**
 * Shared headless-browser harness for exercising the real game.
 *
 * The gate is cookie based, so the harness reads SESSION_TOKEN straight out of
 * .env.local and plants the cookie instead of typing the password. Progress
 * that would normally be earned (intro, 3D scene) is seeded into the persisted
 * zustand store so every run starts from the same explorable state.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const CHROME =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";

export const BASE = process.env.BASE_URL || "http://localhost:3000";
export const SHOTS = path.join(ROOT, "scripts/test/shots");

function readEnv(key) {
  const raw = fs.readFileSync(path.join(ROOT, ".env.local"), "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && m[1] === key) return m[2].trim().replace(/^["']|["']$/g, "");
  }
  return null;
}

export function mkdirShots() {
  fs.mkdirSync(SHOTS, { recursive: true });
}

/** Seeds persist state. scene:"3d" skips the 2D room, introSeen skips the intro. */
export function seedState(overrides = {}) {
  return {
    state: {
      soundOn: true,
      achievements: [],
      introSeen: true,
      mode: "night",
      scene: "3d",
      threeHintSeen: true,
      discoveries: [],
      collectibles: [],
      playerPose: null,
      ...overrides,
    },
    version: 3,
  };
}

export async function launch({ width = 1440, height = 900, mobile = false, gpu = "hw" } = {}) {
  mkdirShots();
  const glArgs =
    gpu === "hw"
      ? ["--use-angle=d3d11", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"]
      : ["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"];
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: [
      "--no-sandbox",
      ...glArgs,
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--hide-scrollbars",
      "--mute-audio",
      "--autoplay-policy=no-user-gesture-required",
    ],
    defaultViewport: {
      width,
      height,
      deviceScaleFactor: 1,
      isMobile: mobile,
      hasTouch: mobile,
    },
  });
  return browser;
}

/**
 * Opens the room with a collector attached.
 * Returns { page, logs } where logs.console/errors/failed fill in over time.
 */
export async function openRoom(browser, { seed = {}, path: route = "/", waitMs = 0 } = {}) {
  const token = readEnv("SESSION_TOKEN");
  if (!token) throw new Error("SESSION_TOKEN missing from .env.local");

  const url = new URL(BASE);
  const page = await browser.newPage();

  await page.setCookie({
    name: "loza_session",
    value: token,
    domain: url.hostname,
    path: "/",
    httpOnly: true,
  });

  const state = seedState(seed);
  await page.evaluateOnNewDocument((payload) => {
    window.localStorage.setItem("ghurfatna-store", JSON.stringify(payload));
  }, state);

  const logs = { console: [], errors: [], failed: [] };
  page.on("console", (msg) => {
    const type = msg.type();
    if (type === "error" || type === "warning") {
      logs.console.push(`[${type}] ${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => logs.errors.push(String(err && err.message ? err.message : err)));
  page.on("requestfailed", (req) => {
    const failure = req.failure();
    logs.failed.push(`${req.url()} :: ${failure ? failure.errorText : "unknown"}`);
  });

  await page.goto(url.origin + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  if (waitMs) await sleep(waitMs);
  return { page, logs };
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Waits for the WebGL canvas and lets a few animation frames settle. */
export async function waitForScene(page, { timeout = 90000 } = {}) {
  await page.waitForSelector("canvas", { timeout });
  // Give the GLB time to parse, textures to decode and the camera to settle.
  await sleep(4500);
}

/** Saves a full-quality PNG plus a small JPEG preview that is quick to review. */
export async function shot(page, name) {
  mkdirShots();
  const png = path.join(SHOTS, `${name}.png`);
  const jpg = path.join(SHOTS, `${name}.jpg`);
  await page.screenshot({ path: png });
  await page.screenshot({ path: jpg, type: "jpeg", quality: 72 });
  return jpg;
}

/**
 * Presses movement keys for a duration while sampling Loza's transform, then
 * releases. Reads the live scene through a debug hook installed by the game.
 */
export async function walk(page, { keys, frames = 30 }) {
  for (const key of keys) await page.keyboard.down(key);
  await waitFrames(page, frames);
  for (const key of keys) await page.keyboard.up(key);
}

/**
 * Steers Loza to a point by re-reading her position each tick. Relies on the
 * camera being left untouched (yaw 0 => W is -Z, D is +X).
 */
export async function walkTo(page, targetX, targetZ, { tolerance = 0.22, maxTicks = 26 } = {}) {
  for (let tick = 0; tick < maxTicks; tick += 1) {
    const state = await probe(page);
    const dx = targetX - state.loza.x;
    const dz = targetZ - state.loza.z;
    if (Math.hypot(dx, dz) <= tolerance) break;

    const keys = [];
    if (dx > 0.07) keys.push("d");
    else if (dx < -0.07) keys.push("a");
    if (dz > 0.07) keys.push("s");
    else if (dz < -0.07) keys.push("w");
    if (!keys.length) break;

    for (const k of keys) await page.keyboard.down(k);
    await waitFrames(page, 4);
    for (const k of keys) await page.keyboard.up(k);
  }
  // Let velocity bleed off before the caller acts.
  await waitFrames(page, 10);
  return probe(page);
}

/** Reads the debug snapshot the game exposes on window.__ghurfatnaDebug. */
export async function probe(page) {
  return page.evaluate(() => {
    const dbg = window.__ghurfatnaDebug;
    if (!dbg) return null;
    return typeof dbg.snapshot === "function" ? dbg.snapshot() : dbg;
  });
}

/**
 * Waits until the render loop has advanced by `count` frames.
 *
 * Software GL in the harness runs at a handful of frames per second, so
 * wall-clock sleeps advance almost no simulated time. Everything the tests
 * assert on must be measured in frames.
 */
export async function waitFrames(page, count, timeoutMs = 30000) {
  const start = await probe(page);
  if (!start) throw new Error("debug probe missing");
  const target = start.frames + count;
  const deadline = Date.now() + timeoutMs;
  let last = start;
  while (Date.now() < deadline) {
    await sleep(40);
    last = await probe(page);
    if (last.frames >= target) return last;
  }
  throw new Error(`timed out waiting for ${count} frames (at ${last.frames - start.frames})`);
}
