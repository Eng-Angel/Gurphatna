/**
 * اختبار مونيتور المكتب الواحد + تطبيق الكتاب:
 * صفحة كاملة بنسبة أبعادها، تكبير/تصغير، ملاءمة، حجم فعلي، تكبير النافذة،
 * تغيير الحجم من الحواف والأركان، وتقليب الصفحات.
 */
import { launch, openRoom, waitForScene, shot, sleep, probe, waitFrames } from "./harness.mjs";

const results = [];
function check(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

/** نسبة الصفحة (طول/عرض) — صفحات A4 مقاس 1323×1871. */
const BOOK_RATIO = 1871 / 1323;
const VIEW_W = Number(process.env.VIEW_W ?? 1280);
const VIEW_H = Number(process.env.VIEW_H ?? 800);
const TAG = process.env.SHOT_TAG ?? "";

async function clickOn(page, selector) {
  const box = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }, selector);
  if (!box) throw new Error(`missing selector: ${selector}`);
  await page.mouse.click(box.x, box.y);
  await waitFrames(page, 2);
}

async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.mouse.up();
  await waitFrames(page, 4);
}

async function handleBox(page, dir) {
  return page.evaluate((d) => {
    const el = document.querySelector(`[data-app-id="book"] [data-resize-dir="${d}"]`);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }, dir);
}

/** بترجّع مقاسات الصفحة ومنطقة العرض (بكسل الشاشة بعد التحويل). */
async function geometry(page) {
  return page.evaluate(() => {
    const win = document.querySelector('[data-app-id="book"]');
    if (!win) return null;
    const img = win.querySelector("img");
    const view = win.querySelector("[data-book-viewport]");
    if (!img || !view) return null;
    const i = img.getBoundingClientRect();
    const v = view.getBoundingClientRect();
    const root = document.querySelector("[data-desktop-root]");
    const frame = root?.getBoundingClientRect();
    return {
      img: { x: i.x, y: i.y, w: i.width, h: i.height, natural: [img.naturalWidth, img.naturalHeight] },
      view: { x: v.x, y: v.y, w: v.width, h: v.height },
      scale: frame ? frame.width / 1152 : 1,
      scrollW: view.scrollWidth,
      clientW: view.clientWidth,
      scrollH: view.scrollHeight,
      clientH: view.clientHeight,
      imgH: i.height,
      label: win.querySelector("[data-book-zoom]")?.textContent ?? "",
      src: img.getAttribute("src"),
    };
  });
}

const inside = (g, tolerance = 2) =>
  g !== null &&
  g.img.x >= g.view.x - tolerance &&
  g.img.y >= g.view.y - tolerance &&
  g.img.x + g.img.w <= g.view.x + g.view.w + tolerance &&
  g.img.y + g.img.h <= g.view.y + g.view.h + tolerance;

const ratioOf = (g) => (g && g.img.w > 0 ? g.img.h / g.img.w : 0);

const browser = await launch({ width: VIEW_W, height: VIEW_H });
try {
  const { page, logs } = await openRoom(browser, {
    seed: { playerPose: { x: -1.15, z: -0.85, yaw: Math.PI, view: "third" } },
  });
  await waitForScene(page);
  await sleep(600);
  await waitFrames(page, 10);

  // ---------- مونيتور واحد بس على المكتب ----------
  await page.keyboard.press("e");
  for (let i = 0; i < 40; i += 1) {
    if ((await probe(page))?.computer) break;
    await waitFrames(page, 5);
  }
  await sleep(900);
  await waitFrames(page, 24);

  const deskShot = await shot(page, `book-desk${TAG}`);
  check("الكمبيوتر اتفتح من المكتب", Boolean((await probe(page))?.computer), deskShot);

  // ---------- فتح الكتاب ----------
  await page.click('[data-app-icon="book"]');
  await page.click('[data-app-icon="book"]');
  await waitFrames(page, 12);

  let g = await geometry(page);
  check("الكتاب فتح", g !== null);
  check(
    "الصفحة كاملة باينة ومش مقصوصة",
    inside(g),
    g ? `page=${g.img.w.toFixed(0)}×${g.img.h.toFixed(0)} view=${g.view.w.toFixed(0)}×${g.view.h.toFixed(0)}` : "missing",
  );
  check(
    "نسبة أبعاد الصفحة محفوظة",
    Math.abs(ratioOf(g) - BOOK_RATIO) < 0.02,
    `ratio=${ratioOf(g).toFixed(3)}`,
  );
  check(
    "الصفحة متوسّطة في المساحة",
    g !== null &&
      Math.abs(g.img.x - g.view.x - (g.view.x + g.view.w - g.img.x - g.img.w)) < 6 &&
      Math.abs(g.img.y - g.view.y - (g.view.y + g.view.h - g.img.y - g.img.h)) < 6,
    g ? `left=${(g.img.x - g.view.x).toFixed(0)} right=${(g.view.x + g.view.w - g.img.x - g.img.w).toFixed(0)}` : "missing",
  );
  const fitWidth = g.img.w;
  await shot(page, `book-window${TAG}`);

  // ---------- الحالة الافتراضية = ملاءمة (الصفحة بتلمس الحشوة على محور واحد) ----------
  const gap = Math.min(g.view.w - g.img.w, g.view.h - g.img.h);
  check(
    "الملاءمة الافتراضية بتاخد أكبر مساحة ممكنة",
    Math.abs(gap - 24 * g.scale) < 5,
    `gap=${gap.toFixed(0)} token=${(24 * g.scale).toFixed(0)} ${g.label}`,
  );

  // ---------- تكبير ----------
  await clickOn(page, '[data-app-id="book"] [aria-label="تكبير الصفحة"]');
  await waitFrames(page, 6);
  let z = await geometry(page);
  check("التكبير بيكبّر الصفحة", z.img.w > fitWidth * 1.15, `${fitWidth.toFixed(0)} → ${z.img.w.toFixed(0)}`);
  check("التكبير مش بيغيّر نسبة الأبعاد", Math.abs(ratioOf(z) - BOOK_RATIO) < 0.02, `ratio=${ratioOf(z).toFixed(3)}`);
  check(
    "الصفحة المكبّرة بتتحرك بالاسكرول مش بتتقص",
    (z.scrollW > z.clientW + 2 || z.scrollH > z.clientH + 2) && z.scrollH >= z.imgH - 2 && z.scrollW >= z.img.w - 2,
    `scroll=${z.scrollW}×${z.scrollH} client=${z.clientW}×${z.clientH}`,
  );
  await shot(page, `book-zoomed${TAG}`);

  // تصغير مرتين
  await clickOn(page, '[data-app-id="book"] [aria-label="تصغير الصفحة"]');
  await waitFrames(page, 4);
  const z2 = await geometry(page);
  check("التصغير بيصغّر الصفحة", z2.img.w < z.img.w, `${z.img.w.toFixed(0)} → ${z2.img.w.toFixed(0)}`);

  // ---------- ملاءمة ----------
  await clickOn(page, '[data-app-id="book"] [aria-label="ملاءمة الصفحة للنافذة"]');
  await waitFrames(page, 6);
  g = await geometry(page);
  check("زرار الملاءمة بيرجّع الصفحة كاملة", inside(g) && Math.abs(g.img.w - fitWidth) < 12, `${g.img.w.toFixed(0)}`);
  check(
    "مفيش سكرول في وضع الملاءمة",
    g.scrollW <= g.clientW + 2 && g.scrollH <= g.clientH + 2,
    `scroll=${g.scrollW}×${g.scrollH} client=${g.clientW}×${g.clientH}`,
  );

  // ---------- الحجم الفعلي ----------
  await clickOn(page, '[data-app-id="book"] [aria-label="الحجم الفعلي"]');
  await waitFrames(page, 6);
  const actual = await geometry(page);
  check(
    "الحجم الفعلي = بكسل الصورة الأصلي",
    Math.abs(actual.img.w / actual.scale - 1323) < 8,
    `${(actual.img.w / actual.scale).toFixed(0)}px`,
  );
  await clickOn(page, '[data-app-id="book"] [aria-label="ملاءمة الصفحة للنافذة"]');
  await waitFrames(page, 4);

  // ---------- تقليب الصفحات ----------
  const before = await geometry(page);
  await clickOn(page, '[data-app-id="book"] [aria-label="الصفحة اللي بعدها"]');
  await waitFrames(page, 24);
  const after = await geometry(page);
  check("الصفحة اللي بعدها", before.src !== after.src, `${before.src} → ${after.src}`);
  check("الصفحة الجديدة كاملة كمان", inside(after), `page=${after.img.w.toFixed(0)}×${after.img.h.toFixed(0)}`);
  await clickOn(page, '[data-app-id="book"] [aria-label="الصفحة اللي قبلها"]');
  await waitFrames(page, 24);
  check("الصفحة اللي قبلها", (await geometry(page)).src === before.src);

  // ---------- تغيير الحجم من الحافة والأركان ----------
  const handles = await page.evaluate(
    () => document.querySelectorAll('[data-app-id="book"] [data-resize-dir]').length,
  );
  check("فيه ٨ مقابض (٤ حواف + ٤ أركان)", handles === 8, `${handles}`);

  const winBefore = (await page.evaluate(() => window.__ghurfatnaDesktop?.snapshot())).windows.find(
    (w) => w.appId === "book",
  );
  const right = await handleBox(page, "e");
  await drag(page, right, { x: right.x - 120, y: right.y });
  const winNarrow = (await page.evaluate(() => window.__ghurfatnaDesktop?.snapshot())).windows.find(
    (w) => w.appId === "book",
  );
  check(
    "السحب من الحافة بغيّر العرض",
    winNarrow.w < winBefore.w - 60,
    `${winBefore.w} → ${winNarrow.w}`,
  );
  g = await geometry(page);
  check("الصفحة بتعيد الملاءمة بعد التصغير", inside(g), `page=${g.img.w.toFixed(0)}×${g.img.h.toFixed(0)}`);

  const corner = await handleBox(page, "nw");
  await drag(page, corner, { x: corner.x + 60, y: corner.y + 40 });
  const winCorner = (await page.evaluate(() => window.__ghurfatnaDesktop?.snapshot())).windows.find(
    (w) => w.appId === "book",
  );
  check(
    "السحب من الركن بيغيّر العرض والارتفاع",
    winCorner.w < winNarrow.w - 20 && winCorner.h < winNarrow.h - 10,
    `${winNarrow.w}×${winNarrow.h} → ${winCorner.w}×${winCorner.h}`,
  );
  g = await geometry(page);
  check("الصفحة كاملة في النافذة الصغيرة", inside(g), `page=${g.img.w.toFixed(0)}×${g.img.h.toFixed(0)}`);
  await shot(page, `book-small${TAG}`);

  // ---------- التكبير لأقصى الشاشة والرجوع ----------
  await clickOn(page, '[data-app-id="book"] [aria-label^="تكبير الكتاب"]');
  await waitFrames(page, 12);
  const maxed = (await page.evaluate(() => window.__ghurfatnaDesktop?.snapshot())).windows.find(
    (w) => w.appId === "book",
  );
  const gMax = await geometry(page);
  check("زرار التكبير بياخد الشاشة", maxed.maximized === true, `${maxed.w}×${maxed.h}`);
  check("الصفحة كاملة وهي مكبّرة", inside(gMax) && gMax.img.w > g.img.w, `page=${gMax.img.w.toFixed(0)}×${gMax.img.h.toFixed(0)}`);
  check("نسبة الأبعاد محفوظة وهي مكبّرة", Math.abs(ratioOf(gMax) - BOOK_RATIO) < 0.02, `ratio=${ratioOf(gMax).toFixed(3)}`);
  await shot(page, `book-maximized${TAG}`);

  await clickOn(page, '[data-app-id="book"] [aria-label^="تكبير الكتاب"]');
  await waitFrames(page, 10);
  const restored = (await page.evaluate(() => window.__ghurfatnaDesktop?.snapshot())).windows.find(
    (w) => w.appId === "book",
  );
  check("الرجوع من التكبير بيرجّع الحجم", restored.maximized === false, `${restored.w}×${restored.h}`);
  check("الصفحة كاملة بعد الرجوع", inside(await geometry(page)));

  // ---------- RTL ----------
  const dir = await page.evaluate(() => {
    const el = document.querySelector('[data-app-id="book"] [dir="rtl"]');
    return el ? getComputedStyle(el).direction : null;
  });
  check("الاتجاه RTL", dir === "rtl", `direction=${dir}`);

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
