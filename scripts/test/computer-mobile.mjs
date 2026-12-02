/**
 * اختبار الكمبيوتر على الموبايل (390×844 لمس):
 * نسخة الديسكتوب المدمجة — نوافذ بتملا الشاشة، أيقونات شبكة، شريط
 * مهام فيه لانشر، وخروج بيرجّع عصا التحكم.
 */
import { launch, openRoom, waitForScene, shot, sleep, probe, waitFrames } from "./harness.mjs";

const results = [];
function check(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

const browser = await launch({ width: 390, height: 844, mobile: true });
try {
  const { page, logs } = await openRoom(browser, {
    seed: { playerPose: { x: -1.5, z: -0.7, yaw: 0, view: "third" } },
  });
  await waitForScene(page);
  await sleep(1200);
  await waitFrames(page, 16);

  const joystickBefore = await page.evaluate(() =>
    Boolean(document.querySelector('[aria-label="جويستيك تحريك لوزة"]')),
  );
  check("العصا ظاهرة في اللعب العادي", joystickBefore);

  console.log("   before tap:", await probe(page));
  await page.tap('[aria-label="تفاعل (E)"]');
  await waitFrames(page, 4);
  console.log("   after tap:", await probe(page));
  let state = await probe(page);
  for (let i = 0; i < 40; i += 1) {
    state = await probe(page);
    if (state?.computer) break;
    await waitFrames(page, 5);
  }
  check("التفاعل على الموبايل بيفتح الكمبيوتر", Boolean(state?.computer), `computer=${state?.computer}`);
  check("لوزة قاعدة", state?.mode === "sit", `mode=${state?.mode}`);

  await sleep(1200);
  await waitFrames(page, 20);
  const frame = await page.evaluate(() => {
    const el = document.querySelector("[data-desktop-frame]");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  });
  check(
    "الديسكتوب المدمج بيملا الشاشة كلها",
    frame !== null && frame.w >= 385 && frame.h >= 800,
    frame ? `${frame.w}×${frame.h}` : "missing",
  );
  check(
    "المتصفح مصغّر مش نافذة مونيتور صغيرة",
    frame !== null && frame.x === 0,
    frame ? `x=${frame.x}` : "missing",
  );

  const joystickDuring = await page.evaluate(() =>
    Boolean(document.querySelector('[aria-label="جويستيك تحريك لوزة"]')),
  );
  check("العصا اتشالت والكمبيوتر مفتوح", !joystickDuring);
  await shot(page, "computer-mobile-desktop");

  // فتح تطبيق الصور على اللمس: دوسة تختار، دوسة تفتح.
  await page.tap('[data-app-icon="photos"]');
  await page.tap('[data-app-icon="photos"]');
  await waitFrames(page, 10);
  const snap = await page.evaluate(() => window.__ghurfatnaDesktop?.snapshot() ?? null);
  check("تطبيق الصور اتفتح باللمس", snap?.windows.some((w) => w.appId === "photos"));
  const winBox = await page.evaluate(() => {
    const el = document.querySelector('[data-app-id="photos"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  });
  check(
    "نافذة التطبيق متملية الشاشة (مش مربع صغير)",
    winBox !== null && winBox.w >= 385 && winBox.x === 0,
    winBox ? `${winBox.w}×${winBox.h} x=${winBox.x}` : "missing",
  );
  await shot(page, "computer-mobile-photos");

  // الخروج من الشريط
  await page.tap('[aria-label="خروج من الكمبيوتر"]');
  for (let i = 0; i < 30; i += 1) {
    state = await probe(page);
    if (!state?.computer) break;
    await waitFrames(page, 4);
  }
  check("زرار الخروج بيقفل الكمبيوتر", state?.computer === false);
  check("الكاميرا رجعت", state?.camera.desk === false);
  await sleep(700);
  await waitFrames(page, 20);
  const joystickAfter = await page.evaluate(() =>
    Boolean(document.querySelector('[aria-label="جويستيك تحريك لوزة"]')),
  );
  check("العصا رجعت للتحكم", joystickAfter);
  await shot(page, "computer-mobile-exit");

  check("no page errors", logs.errors.length === 0, logs.errors.slice(0, 3).join(" | "));
  const badConsole = logs.console.filter((line) => line.startsWith("[error]"));
  check("no console error logs", badConsole.length === 0, badConsole.slice(0, 3).join(" | "));

  const failures = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  if (failures.length) {
    console.log("FAILURES:");
    for (const failure of failures) console.log(" -", failure.name, failure.detail ?? "");
  }
} finally {
  await browser.close();
}
