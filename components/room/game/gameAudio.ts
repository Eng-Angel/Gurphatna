import { useStore } from "@/lib/store";

type GameSound = "punch" | "kiss" | "jump" | "heart" | "whoosh" | "land";

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

function envelope(ctx: AudioContext, at: number, duration: number, peak: number) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  gain.connect(ctx.destination);
  return gain;
}

function tone(
  ctx: AudioContext,
  at: number,
  from: number,
  to: number,
  duration: number,
  peak: number,
  type: OscillatorType = "sine",
) {
  const osc = ctx.createOscillator();
  const gain = envelope(ctx, at, duration, peak);
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + duration);
  osc.connect(gain);
  osc.start(at);
  osc.stop(at + duration + 0.02);
}

function noise(ctx: AudioContext, at: number, duration: number, peak: number) {
  const frames = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1800, at);
  filter.frequency.exponentialRampToValueAtTime(260, at + duration);
  const gain = envelope(ctx, at, duration, peak);
  source.connect(filter);
  filter.connect(gain);
  source.start(at);
}

/** أصوات صغيرة مولّدة في المتصفح — مفيش ملفات زيادة. */
export function playGameSfx(kind: GameSound) {
  if (!useStore.getState().soundOn) return;
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime + 0.01;

  if (kind === "punch") {
    noise(ctx, now, 0.16, 0.32);
    tone(ctx, now, 150, 48, 0.2, 0.28, "triangle");
    tone(ctx, now + 0.01, 420, 90, 0.09, 0.12, "square");
    return;
  }

  if (kind === "kiss") {
    tone(ctx, now, 620, 940, 0.16, 0.12, "sine");
    tone(ctx, now + 0.12, 880, 1320, 0.22, 0.08, "sine");
    noise(ctx, now + 0.02, 0.08, 0.045);
    return;
  }

  if (kind === "jump") {
    tone(ctx, now, 260, 660, 0.18, 0.09, "triangle");
    return;
  }

  if (kind === "land") {
    tone(ctx, now, 110, 55, 0.14, 0.16, "sine");
    return;
  }

  if (kind === "whoosh") {
    noise(ctx, now, 0.12, 0.09);
    return;
  }

  tone(ctx, now, 1046, 1046, 0.22, 0.06, "sine");
  tone(ctx, now + 0.07, 1568, 1568, 0.3, 0.045, "sine");
}
