/**
 * اختبار كمبيوتر الغرفة داخل اللعبة الحقيقية:
 * القعدة، انتقال الكاميرا، الديسكتوب، كل تطبيق، السحب/التغيير/التكبير،
 * RTL، الخروج، ورجوع التحكم.
 */
import { launch, openRoom, waitForScene, shot, sleep, probe, waitFrames } from "./harness.mjs";

const results = [];
function check(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

const desktop = (page) => page.evaluate(() => window.__ghurfatnaDesktop?.snapshot() ?? null);
const frameRect = (page) =>
  page.evaluate(() => {
    const el = document.querySelector("[data-desktop-frame]");
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      w: Math.round(rect.width),
      h: Math.round(rect.height),
      opacity: el.style.opacity,
      transform: el.style.transform.startsWith("matrix3d"),
    };
  });

/** بيدوس على الأيقونة مرتين (تحديد ثم فتح). */
async function openApp(page, id) {
  await page.click(`[data-app-icon="${id}"]`);
  await page.click(`[data-app-icon="${id}"]`);
  await waitFrames(page, 6);
}

/** سحب من نقطة لنقطة ببكسل الشاشة. */
async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.mouse.up();
  await waitFrames(page, 3);
}


/** دوسة ماوس حقيقية على مركز العنصر (بيتحسب بعد التحويل). */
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

const browser = await launch({ width: 1280, height: 800 });
try {
  const { page, logs } = await openRoom(browser, {
    seed: { playerPose: { x: -1.15, z: -0.85, yaw: Math.PI, view: "third" } },
  });
  await waitForScene(page);
  await sleep(600);
  await waitFrames(page, 12);

  // ---------- 1. الوصول للكمبيوتر والقعدة ----------
  const beforeSit = await probe(page);
  check("عند المكتب قبل التفاعل", beforeSit?.mode !== "sit", `mode=${beforeSit?.mode}`);

  await page.keyboard.press("e");
  let state = await probe(page);
  check("التفاعل بيقعدها على كرسي المكتب", state?.mode === "sit", `mode=${state?.mode}`);
  check("الكرسي هو الـanchor", state?.anchor === "chair", `anchor=${state?.anchor}`);

  for (let i = 0; i < 40; i += 1) {
    state = await probe(page);
    if (state?.computer) break;
    await waitFrames(page, 5);
  }
  check("الديسكتوب اتفتح بعد القعدة", Boolean(state?.computer), `computer=${state?.computer}`);
  check("الكاميرا في وضع المكتب", state?.camera.desk === true, `desk=${state?.camera.desk}`);

  await sleep(1200);
  await waitFrames(page, 30);
  state = await probe(page);
  check("عدسة الكمبيوتر أضيق", Math.abs(state.camera.fov - 46) < 1.5, `fov=${state.camera.fov}`);
  check("لوزة قاعدة على الكرسي فعليًا", Math.abs(state.loza.x + 1.15) < 0.05 && Math.abs(state.loza.z + 1.4) < 0.06, `x=${state.loza.x} z=${state.loza.z}`);
  check("الكاميرا عند الشاشة", Math.abs(state.camera.z + 1.49) < 0.12 && state.camera.y > 1.05, `y=${state.camera.y} z=${state.camera.z}`);

  const frame = await frameRect(page);
  check("الواجهة ملزوقة على الشاشة (matrix3d)", frame?.transform === true, frame?.transform ? "matrix3d" : "none");
  check("الواجهة ظاهرة", frame?.opacity === "1", `opacity=${frame?.opacity}`);
  check(
    "الشاشة كبيرة ومقروءة",
    frame !== null && frame.w > 900 && frame.h > 600,
    frame ? `${frame.w}×${frame.h}` : "missing",
  );
  check(
    "الواجهة جوه الكادر",
    frame !== null && frame.x >= 0 && frame.y >= 0 && frame.x + frame.w <= 1280 && frame.y + frame.h <= 800,
    frame ? `x=${frame.x} y=${frame.y}` : "missing",
  );

  // ---------- 2. العزل: اللعب ما بيشتغلش والديسكتوب مفتوح ----------
  const stillBefore = await probe(page);
  await page.keyboard.down("d");
  await waitFrames(page, 18);
  await page.keyboard.up("d");
  const stillAfter = await probe(page);
  check(
    "الحركة متقفلين والكمبيوتر مفتوح",
    Math.abs(stillAfter.loza.x - stillBefore.loza.x) < 0.005 &&
      Math.abs(stillAfter.loza.z - stillBefore.loza.z) < 0.005,
    `dx=${(stillAfter.loza.x - stillBefore.loza.x).toFixed(3)}`,
  );

  const yawBefore = (await probe(page)).camera.yaw;
  await drag(page, { x: 170, y: 200 }, { x: 470, y: 240 });
  const yawAfter = (await probe(page)).camera.yaw;
  check("السحب على الديسكتوب ما بيلفّش الكاميرا", Math.abs(yawAfter - yawBefore) < 0.001, `${yawBefore} → ${yawAfter}`);

  await shot(page, "computer-desktop");

  // ---------- 3. تطبيق الصور ----------
  await openApp(page, "photos");
  let snap = await desktop(page);
  check("تطبيق الصور اتفتح", snap?.windows.some((w) => w.appId === "photos"), JSON.stringify(snap?.windows.map((w) => w.appId)));
  const photosWin = snap.windows.find((w) => w.appId === "photos");
  const imageOk = await page.evaluate(() => {
    const img = document.querySelector('[data-app-id="photos"] img');
    return img ? { complete: img.complete, w: img.naturalWidth, h: img.naturalHeight } : null;
  });
  check("صورة من المجموعة الأصلية اتعرضت", Boolean(imageOk && imageOk.w > 0), imageOk ? `${imageOk.w}×${imageOk.h}` : "none");
  const dirPhotos = await page.evaluate(() => {
    const el = document.querySelector('[data-app-id="photos"] [dir="rtl"]');
    return el ? getComputedStyle(el).direction : null;
  });
  check("اتجاه RTL جوه الصور", dirPhotos === "rtl", `direction=${dirPhotos}`);

  // سحب النافذة
  const titleBox = await page.evaluate(() => {
    const win = document.querySelector('[data-app-id="photos"]');
    const bar = win?.firstElementChild;
    const r = bar?.getBoundingClientRect();
    return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
  });
  await drag(page, titleBox, { x: titleBox.x - 120, y: titleBox.y - 50 });
  snap = await desktop(page);
  const moved = snap.windows.find((w) => w.appId === "photos");
  check(
    "سحب النافذة بيحرّكها",
    moved !== undefined && (moved.x !== photosWin.x || moved.y !== photosWin.y),
    `${photosWin.x},${photosWin.y} → ${moved?.x},${moved?.y}`,
  );

  // تغيير الحجم من المقبض
  const handle = await page.evaluate(() => {
    const el = document.querySelector('[data-app-id="photos"] [aria-label^="تغيير حجم"]');
    const r = el?.getBoundingClientRect();
    return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
  });
  await drag(page, handle, { x: handle.x - 90, y: handle.y + 50 });
  snap = await desktop(page);
  const resized = snap.windows.find((w) => w.appId === "photos");
  check(
    "تغيير الحجم شغال",
    resized !== undefined && resized.w > moved.w && resized.h > moved.h,
    `${moved.w}×${moved.h} → ${resized?.w}×${resized?.h}`,
  );

  // تكبير / استرجاع
  await clickOn(page, '[data-app-id="photos"] [aria-label="تكبير الصور"]');
  await waitFrames(page, 4);
  snap = await desktop(page);
  const maxed = snap.windows.find((w) => w.appId === "photos");
  check("التكبير بياخد مساحة الديسكتوب", maxed?.maximized === true && maxed.w > 1100, `${maxed?.w}×${maxed?.h}`);
  await shot(page, "computer-photos-max");
  await clickOn(page, '[data-app-id="photos"] [aria-label="تكبير الصور"]');
  await waitFrames(page, 4);
  snap = await desktop(page);
  check("الاسترجاع بيرجّع الحجم", snap.windows.find((w) => w.appId === "photos")?.maximized === false);

  // ---------- 4. التطبيقات التانية ----------
  await openApp(page, "videos");
  await waitFrames(page, 12);
  const video = await page.evaluate(async () => {
    const el = document.querySelector('[data-app-id="videos"] video');
    if (!el) return null;
    try {
      await el.play();
    } catch {
      /* سياسة التشغيل بتسمح هنا، بس بنسجّل الفشل */
    }
    await new Promise((r) => setTimeout(r, 700));
    return { exists: true, paused: el.paused, ready: el.readyState, t: el.currentTime, dur: el.duration };
  });
  check("الفيديو موجود", video?.exists === true);
  check("الفيديو بيتشغّل", video?.paused === false && video?.t > 0, `paused=${video?.paused} t=${video?.t}`);
  check("الفيديو عنده مدة", Number.isFinite(video?.dur) && (video?.dur ?? 0) > 0, `dur=${video?.dur}`);
  const hasControls = await page.evaluate(() => Boolean(document.querySelector('[data-app-id="videos"] video')?.controls));
  check("أدوات التحكم في الفيديو", hasControls);
  await shot(page, "computer-videos");

  await openApp(page, "book");
  await waitFrames(page, 12);
  const bookBefore = await page.evaluate(() => document.querySelector('[data-app-id="book"] img')?.getAttribute("src"));
  await clickOn(page, '[data-app-id="book"] [aria-label="الصفحة اللي بعدها"]');
  await waitFrames(page, 22);
  const bookAfter = await page.evaluate(() => document.querySelector('[data-app-id="book"] img')?.getAttribute("src"));
  check("الكتاب بيتقلّب", Boolean(bookBefore) && bookBefore !== bookAfter, `${bookBefore} → ${bookAfter}`);
  const bookRtl = await page.evaluate(() => {
    const el = document.querySelector('[data-app-id="book"] [dir="rtl"]');
    return el ? getComputedStyle(el).direction : null;
  });
  check("الكتاب RTL", bookRtl === "rtl", `direction=${bookRtl}`);
  await shot(page, "computer-book");

  await openApp(page, "koka");
  await waitFrames(page, 14);
  const envelopeExists = await page.evaluate(() => Boolean(document.querySelector('[data-app-id="koka"] [aria-label^="افتحي"]')));
  check("رسالة كوكا بتظهر كظرف مقفول", envelopeExists);
  await clickOn(page, '[data-app-id="koka"] [aria-label^="افتحي"]');
  await waitFrames(page, 24);
  const koka = await page.evaluate(() => {
    const win = document.querySelector('[data-app-id="koka"]');
    return win ? { text: win.textContent ?? "" } : null;
  });
  check("الرسالة بتفتح بتصميمها", (koka?.text ?? "").includes("اقفلي الرسالة"), `${(koka?.text ?? "").slice(0, 40)}`);
  check("رسالة كوكا بتقول إنها لسه بتتكتب (مفيش نص مختلق)", (koka?.text ?? "").includes("لسه بتتكتب"));
  await shot(page, "computer-koka");

  await openApp(page, "terminal");
  await waitFrames(page, 12);
  await clickOn(page, '[data-app-id="terminal"] input');
  await page.type('[data-app-id="terminal"] input', "help");
  await page.keyboard.press("Enter");
  await waitFrames(page, 10);
  const terminalText = await page.evaluate(() => document.querySelector('[data-app-id="terminal"]')?.textContent ?? "");
  check(
    "التيرمنال بيستجيب للأوامر",
    terminalText.includes("whoami") && terminalText.includes("قايمة الأوامر"),
  );

  snap = await desktop(page);
  check("أكتر من تطبيق مفتوح في نفس الوقت", snap.windows.length >= 4, `${snap.windows.length} نوافذ`);

  // ---------- 5. الإدارة: التركيز، التصغير، القفل ----------
  const focusTarget = snap.windows.find((w) => w.appId === "photos");
  await clickOn(page, '[aria-label="الصور (مفتوح)"]');
  await waitFrames(page, 4);
  snap = await desktop(page);
  check("التركيز بيتنقل بين النوافذ", snap.focused === focusTarget?.id, `focused=${snap.focused}`);

  await clickOn(page, '[data-app-id="photos"] [aria-label="تصغير الصور"]');
  await waitFrames(page, 4);
  snap = await desktop(page);
  check("التصغير بيخفي النافذة", snap.windows.find((w) => w.appId === "photos")?.minimized === true);

  // استرجاع من شريط المهام
  await clickOn(page, '[aria-label="الصور (مفتوح)"]');
  await waitFrames(page, 3);
  snap = await desktop(page);
  check("شريط المهام بيرجّع النافذة", snap.windows.find((w) => w.appId === "photos")?.minimized === false);

  // ---------- 6. الخروج ----------
  let guard = 0;
  while (guard < 10) {
    const current = await desktop(page);
    if (!current || current.windows.length === 0) break;
    await page.keyboard.press("Escape");
    await waitFrames(page, 3);
    guard += 1;
  }
  snap = await desktop(page);
  check("Escape بيقفل النوافذ", snap?.windows.length === 0, `${snap?.windows.length} نوافذ`);

  state = await probe(page);
  check("الديسكتوب لسه مفتوح بعد قفل النوافذ", state?.computer === true);

  await page.keyboard.press("Escape");
  for (let i = 0; i < 20; i += 1) {
    state = await probe(page);
    if (!state?.computer) break;
    await waitFrames(page, 4);
  }
  check("Escape التاني بيخرج من الكمبيوتر", state?.computer === false);
  check("الكاميرا رجعت للوضع العادي", state?.camera.desk === false, `desk=${state?.camera.desk}`);
  check("واجهة الغرفة رجعت", (await page.evaluate(() => document.body.dataset.computer ?? "")) === "");
  await sleep(600);
  await waitFrames(page, 20);
  await shot(page, "computer-exit");
  check("الواجهة اتشالت من الشاشة", (await frameRect(page)) === null);

  // ---------- 7. رجوع الحركة ----------
  const moveBefore = await probe(page);
  await page.keyboard.down("w");
  await waitFrames(page, 24);
  const moveDuring = await probe(page);
  await page.keyboard.up("w");
  const travel = Math.hypot(moveDuring.loza.x - moveBefore.loza.x, moveDuring.loza.z - moveBefore.loza.z);
  check("الحركة رجعت بعد الخروج", travel > 0.15, `moved=${travel.toFixed(3)}`);
  check("لوزة قامت من الكرسي لما اتحركت", moveDuring.anchor === null, `anchor=${moveDuring.anchor}`);

  await waitFrames(page, 20);
  await shot(page, "computer-final");

  check("no page errors", logs.errors.length === 0, logs.errors.slice(0, 3).join(" | "));
  const badConsole = logs.console.filter((line) => line.startsWith("[error]"));
  check("no console error logs", badConsole.length === 0, badConsole.slice(0, 3).join(" | "));
  // إلغاء تحميل الفيديو لحظة قفل النافذة مش خطأ حقيقي (ERR_ABORTED).
  const realFailures = logs.failed.filter((line) => !line.includes("ERR_ABORTED"));
  check("no failed requests", realFailures.length === 0, realFailures.slice(0, 3).join(" | "));

  const failures = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  if (failures.length) {
    console.log("FAILURES:");
    for (const failure of failures) console.log(" -", failure.name, failure.detail ?? "");
  }
} finally {
  await browser.close();
}
