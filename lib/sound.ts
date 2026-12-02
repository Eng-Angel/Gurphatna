import { Howl, Howler } from "howler";
import { OUR_SONGS } from "@/data/music";

export type SfxName =
  | "page-flip" | "book-open" | "click-soft" | "mail-open" | "door-creak"
  | "twinkle" | "ding" | "boot-chime" | "type";

const AMBIENT_SRC = "/music/ambient-room.mp3";
const AMBIENT_VOLUME = 0.75;

const EHSASY_MAAK_SRC =
  OUR_SONGS.find((song) => song.id === "ehsasy-maak")?.src ??
  "/music/Albumaty.Com_ramy_sbri_ehsasy_maak.mp3";
const INTRO_VOLUME = 0.52;

type Entry = { howl: Howl; ok: boolean | null };

const cache = new Map<string, Entry>();
let armed = false;
let ambientWanted = false;
let ambient: Entry | null = null;

let introMusic: Howl | null = null;
let introWanted = false;
let introPrimed = false;
let introGestureBound = false;
let cancelIntroPrime: (() => void) | null = null;

function entry(src: string, opts: { loop?: boolean; volume?: number } = {}): Entry {
  const existing = cache.get(src);
  if (existing) return existing;
  const e = { ok: null } as Entry;
  e.howl = new Howl({
    src: [src],
    loop: opts.loop ?? false,
    volume: opts.volume ?? 0.6,
    preload: true,
    onload: () => { e.ok = true; },
    // ملف ناقص؟ نسكت وما نكسرش الموقع
    onloaderror: () => { e.ok = false; },
    onplayerror: () => { e.ok = false; },
  });
  cache.set(src, e);
  return e;
}

/** الصوت ما بيشتغل قبل أول لمسة (قيود الموبايل). */
export function armAudio() {
  if (!armed) {
    armed = true;
    if (ambientWanted) startAmbient();
  }

  // Browsers can suspend Web Audio after an automatic navigation; resume it
  // inside the real user gesture that entered the gate.
  const context = Howler.ctx;
  if (context?.state === "suspended") void context.resume();
}

export function playSfx(name: SfxName) {
  if (!armed) return;
  const e = entry(`/sfx/${name}.mp3`);
  if (e.ok === false) return;
  e.howl.play();
}

export function startAmbient() {
  ambientWanted = true;
  if (!armed) return;
  ambient = entry(AMBIENT_SRC, { loop: true, volume: AMBIENT_VOLUME });
  if (ambient.ok === false || ambient.howl.playing()) return;
  ambient.howl.play();
}

function ensureIntroMusic(): Howl {
  if (introMusic) return introMusic;

  const howl = new Howl({
    src: [EHSASY_MAAK_SRC],
    volume: INTRO_VOLUME,
    html5: true,
    preload: true,
    // Browsers can still reject playback (autoplay policy / suspended context).
    // In that case retry on the next real user interaction.
    onplayerror: () => {
      if (introMusic === howl && introWanted) bindIntroGesture();
    },
  });

  introMusic = howl;
  return howl;
}

function handleIntroGesture() {
  removeIntroGesture();
  if (!introWanted) return;
  const howl = ensureIntroMusic();
  howl.volume(INTRO_VOLUME);
  if (!howl.playing()) howl.play();
}

function bindIntroGesture() {
  if (introGestureBound || typeof window === "undefined") return;
  introGestureBound = true;
  // Capture phase so the retry runs before scene handlers can move on.
  window.addEventListener("pointerdown", handleIntroGesture, true);
  window.addEventListener("keydown", handleIntroGesture, true);
  window.addEventListener("touchstart", handleIntroGesture, true);
}

function removeIntroGesture() {
  if (!introGestureBound || typeof window === "undefined") return;
  introGestureBound = false;
  window.removeEventListener("pointerdown", handleIntroGesture, true);
  window.removeEventListener("keydown", handleIntroGesture, true);
  window.removeEventListener("touchstart", handleIntroGesture, true);
}

/**
 * يفتح قفل تشغيل أغنية المقدمة جوه أول لمسة حقيقية.
 * iOS/Safari بيمنع تشغيل HTML5 audio بعد كده لو العنصر نفسه مااتشغلش قبل كده،
 * فبنشغّله بصوت صفر لثانية ونوقفه — من غير أي صوت مسموع.
 */
export function primeIntroMusic() {
  if (typeof window === "undefined" || introPrimed) return;

  const howl = ensureIntroMusic();
  introPrimed = true;
  const previousVolume = howl.volume();
  howl.volume(0);

  let introSoundId = 0;
  let restored = false;
  const restore = () => {
    if (restored) return;
    restored = true;
    howl.off("play", restore, introSoundId);
    howl.pause(introSoundId);
    howl.seek(0, introSoundId);
    howl.volume(previousVolume);
    if (cancelIntroPrime === restore) cancelIntroPrime = null;
  };

  introSoundId = howl.play();
  cancelIntroPrime = restore;
  howl.once("play", restore, introSoundId);
}

/** إحساسي معاك تبدأ مع فتح الستارة، وتكون قبل موسيقى الغرفة. */
export function startIntroMusic() {
  introWanted = true;
  armAudio();
  pauseAmbient();

  const howl = ensureIntroMusic();
  cancelIntroPrime?.();
  howl.volume(INTRO_VOLUME);
  if (!howl.playing()) howl.play();

  // If autoplay is blocked, the next tap/keypress starts the song immediately.
  bindIntroGesture();
}

/** تنهي أغنية المقدمة وتعيد الغرفة للموسيقى المعتادة. */
export function stopIntroMusic() {
  introWanted = false;
  cancelIntroPrime?.();
  cancelIntroPrime = null;
  removeIntroGesture();

  if (introMusic) {
    introMusic.stop();
    introMusic.unload();
    introMusic = null;
  }
  introPrimed = false;
  resumeAmbient();
}

/** بنوقف الأمبيانس مؤقتًا وقت تشغيل أغنية الأسطوانة. */
export function pauseAmbient() {
  ambient?.howl.pause();
}

export function resumeAmbient() {
  if (!ambientWanted) return;
  ambient = entry(AMBIENT_SRC, { loop: true, volume: AMBIENT_VOLUME });
  if (ambient.ok === false) return;
  if (!ambient.howl.playing()) ambient.howl.play();
}

export function setMuted(muted: boolean) {
  Howler.mute(muted);
}
