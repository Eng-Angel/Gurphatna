/**
 * اختبار قسم «أغانينا» (الأسطوانة): الأغنيتين الجداد في public/music،
 * التشغيل والوقف، اللي بعدها/قبلها، واختيار أغنية من القائمة.
 */
import { launch, openRoom, sleep } from "./harness.mjs";

const results = [];
const check = (name, pass, detail) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const SONGS = [
  { id: "yally-maak", title: "ياللي معاك", artist: "عمرو جابر", src: "/music/Albumaty.Com_amrw_gabr_yally_maak_.mp3" },
  { id: "ehsasy-maak", title: "إحساسي معاك", artist: "رامي صبري", src: "/music/Albumaty.Com_ramy_sbri_ehsasy_maak.mp3" },
];

async function audio(page) {
  return page.evaluate(() => {
    const el = document.querySelector('[role="dialog"] audio');
    if (!el) return null;
    return {
      src: el.getAttribute("src"),
      paused: el.paused,
      duration: el.duration,
      currentTime: el.currentTime,
    };
  });
}

async function clickOn(page, selector) {
  const box = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }, selector);
  if (!box) throw new Error(`missing selector: ${selector}`);
  await page.mouse.click(box.x, box.y);
  await sleep(260);
}

const browser = await launch({ width: 1280, height: 800 });
try {
  const { page, logs } = await openRoom(browser, { seed: { scene: "2d" }, waitMs: 400 });
  await page.waitForSelector('button[aria-label="الكتاب"]', { timeout: 60000 });
  await sleep(400);

  await page.click('button[aria-label="الأسطوانة"]');
  await sleep(600);

  const list = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[role="dialog"] [data-song]')).map((el) => ({
      id: el.getAttribute("data-song"),
      text: (el.textContent ?? "").trim(),
    })),
  );
  check("القسم فيه أغنيتين", list.length === 2, list.map((s) => s.id).join(", "));
  check(
    "الأسماء والفنانين صح",
    list[0]?.text.includes(SONGS[0].title) && list[0]?.text.includes(SONGS[0].artist) &&
      list[1]?.text.includes(SONGS[1].title) && list[1]?.text.includes(SONGS[1].artist),
    list.map((s) => s.text.replace(/\s+/g, " ")).join(" | "),
  );

  const layout = await page.evaluate(() => {
    const body = document.querySelector('[role="dialog"] .scroll-soft');
    const rows = Array.from(document.querySelectorAll('[role="dialog"] [data-song]'));
    if (!body || rows.length < 2) return null;
    const b = body.getBoundingClientRect();
    const last = rows[rows.length - 1].getBoundingClientRect();
    return {
      needsScroll: body.scrollHeight > body.clientHeight + 2,
      lastVisible: last.bottom <= b.bottom + 1,
      h: Math.round(b.height),
      content: body.scrollHeight,
    };
  });
  check(
    "الأغنيتين باينين من غير سكرول",
    layout !== null && !layout.needsScroll && layout.lastVisible,
    layout ? `content=${layout.content} view=${layout.h}` : "missing",
  );

  let now = await page.evaluate(() =>
    document.querySelector('[role="dialog"] [data-now-playing]')?.textContent ?? "",
  );
  check(
    "الافتراضي أول أغنية",
    now.includes(SONGS[0].title) && now.includes(SONGS[0].artist),
    now,
  );

  let a = await audio(page);
  check("المشغّل على ملف الأغنية الأولى", a?.src === SONGS[0].src, a?.src ?? "none");

  await page.waitForFunction(
    () => {
      const el = document.querySelector('[role="dialog"] audio');
      return el && Number.isFinite(el.duration) && el.duration > 1;
    },
    { timeout: 20000 },
  );
  a = await audio(page);
  check("المدة اتحمّلت", a.duration > 30, `${a.duration.toFixed(0)}s`);

  await clickOn(page, '[role="dialog"] [aria-label="شغّلي"]');
  await page.waitForFunction(
    () => {
      const el = document.querySelector('[role="dialog"] audio');
      return el && !el.paused;
    },
    { timeout: 15000 },
  );
  await sleep(700);
  a = await audio(page);
  check("التشغيل شغال فعلًا", !a.paused && a.currentTime > 0, `t=${a.currentTime.toFixed(1)}s`);

  // زرار الإيقاف
  await clickOn(page, '[role="dialog"] [aria-label="وقّفي"]');
  a = await audio(page);
  check("الوقف شغال", a.paused === true);

  // اللي بعدها — بتفضل شغالة
  await clickOn(page, '[role="dialog"] [aria-label="الأغنية اللي بعدها"]');
  await sleep(500);
  a = await audio(page);
  now = await page.evaluate(() =>
    document.querySelector('[role="dialog"] [data-now-playing]')?.textContent ?? "",
  );
  check("اللي بعدها بتفتح الأغنية التانية", a.src === SONGS[1].src, a.src);
  check("بيانات الأغنية التانية صح", now.includes(SONGS[1].title) && now.includes(SONGS[1].artist), now);

  // تشغيل + انتقال تلقائي للأغنية التالية
  await clickOn(page, '[role="dialog"] [aria-label="شغّلي"]');
  await sleep(600);
  a = await audio(page);
  check("الأغنية التانية بتشتغل", !a.paused, `t=${a.currentTime.toFixed(1)}s`);

  // اللي قبلها
  await clickOn(page, '[role="dialog"] [aria-label="الأغنية اللي قبلها"]');
  await sleep(500);
  a = await audio(page);
  check("اللي قبلها بترجع للأولى", a.src === SONGS[0].src, a.src);
  check("وبتفضل شغالة بعد التبديل", !a.paused);

  // اختيار من القائمة
  await clickOn(page, '[role="dialog"] [data-song="ehsasy-maak"]');
  await sleep(500);
  a = await audio(page);
  check("الدوس على أغنية في القائمة بيشغّلها", a.src === SONGS[1].src && !a.paused, a.src);

  await page.screenshot({ path: "scripts/test/shots/music-player.png" });
  await page.screenshot({ path: "scripts/test/shots/music-player.jpg", type: "jpeg", quality: 78 });

  check("no page errors", logs.errors.length === 0, logs.errors.slice(0, 2).join(" | "));
  const bad = logs.console.filter((line) => line.startsWith("[error]"));
  check("no console errors", bad.length === 0, bad.slice(0, 2).join(" | "));

  const failures = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  if (failures.length) {
    console.log("FAILURES:");
    for (const f of failures) console.log(" -", f.name, f.detail ?? "");
  }
} finally {
  await browser.close();
}
