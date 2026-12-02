// Feature-preservation smoke test: every personalised hotspot must still open
// its overlay after the move to a rigged 3D character + rebuilt controller.
import { launch, openRoom, sleep } from "./harness.mjs";

const FEATURES = [
  "الكتاب",
  "حيطة الذكريات",
  "السينما",
  "صندوق البريد",
  "الأسطوانة",
  "الشباك",
  "الكمبيوتر القديم",
  "رف الألعاب",
  "الباب",
];

const results = [];
const check = (name, pass, detail) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const browser = await launch({ width: 1280, height: 800 });
try {
  const { page, logs } = await openRoom(browser, { seed: { scene: "2d" }, waitMs: 400 });
  // The dock only exists once the intro has finished, so that is the readiness
  // signal for the 2D scene (there is no WebGL canvas to wait on).
  await page.waitForSelector('button[aria-label="الكتاب"]', { timeout: 60000 });
  await sleep(400);

  for (const label of FEATURES) {
    const button = await page.$(`button[aria-label="${label}"]`);
    if (!button) {
      check(`${label} hotspot exists`, false);
      continue;
    }
    await button.click();
    await sleep(500);
    const opened = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
      if (!dialog) return null;
      const text = (dialog.textContent ?? "").trim();
      return { chars: text.length, rtl: getComputedStyle(dialog).direction };
    });
    check(
      `${label} opens its overlay`,
      Boolean(opened && opened.chars > 0),
      opened ? `${opened.chars} chars, dir=${opened.rtl}` : "no dialog",
    );
    await page.keyboard.press("Escape");
    await sleep(320);
    const closed = await page.evaluate(
      () => !document.querySelector('[role="dialog"][aria-modal="true"]'),
    );
    check(`${label} closes on Escape`, closed);
  }

  check("no page errors", logs.errors.length === 0, logs.errors.slice(0, 2).join(" | "));
  const badConsole = logs.console.filter((l) => l.startsWith("[error]"));
  check("no console errors", badConsole.length === 0, badConsole.slice(0, 2).join(" | "));

  const failures = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
} finally {
  await browser.close();
}
