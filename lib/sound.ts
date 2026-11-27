import { Howl, Howler } from "howler";

export type SfxName =
  | "page-flip" | "book-open" | "click-soft" | "mail-open" | "door-creak"
  | "twinkle" | "ding" | "boot-chime" | "type";

const AMBIENT_SRC = "/music/ambient-room.mp3";
const AMBIENT_VOLUME = 0.75;

type Entry = { howl: Howl; ok: boolean | null };

const cache = new Map<string, Entry>();
let armed = false;
let ambientWanted = false;
let ambient: Entry | null = null;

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
  if (armed) return;
  armed = true;
  if (ambientWanted) startAmbient();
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
