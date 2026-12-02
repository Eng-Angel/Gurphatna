"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import StarField, { type StarFieldHandle } from "@/components/gate/StarField";
import { COPY } from "@/data/copy";
import { useStore } from "@/lib/store";
import { armAudio } from "@/lib/sound";

type Status = "idle" | "checking" | "wrong" | "locked" | "error" | "success";

const MESSAGES: Record<"wrong" | "locked" | "error", string> = {
  wrong: COPY.gate.wrong,
  locked: COPY.gate.locked,
  error: COPY.gate.error,
};

const ARABIC = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";

function latinDigits(value: string) {
  return value
    .replace(/[٠-٩]/g, (d) => String(ARABIC.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(PERSIAN.indexOf(d)))
    .replace(/\D/g, "")
    .slice(0, 8);
}

function prettyDate(digits: string) {
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
  return `${digits.slice(0, 2)} / ${digits.slice(2, 4)} / ${digits.slice(4)}`;
}

function PasswordGate() {
  const router = useRouter();
  const stars = useRef<StarFieldHandle>(null);
  const shake = useAnimationControls();
  const unlock = useStore((s) => s.unlock);

  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [showTip, setShowTip] = useState(false);

  const busy = status === "checking" || status === "success";
  const digits = useMemo(() => latinDigits(value), [value]);
  const message = status === "wrong" || status === "locked" || status === "error" ? MESSAGES[status] : null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy || digits.length < 6) return;
    // Unlock Web Audio during the actual submit gesture.
    armAudio();
    setStatus("checking");

    try {
      const res = await fetch("/api/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: digits }),
      });

      if (res.ok) {
        setStatus("success");
        unlock("opened_gate");
        unlock("first_login");
        await stars.current?.formHeart();
        window.setTimeout(() => router.replace("/?intro=1"), 900);
        return;
      }

      setStatus(res.status === 429 ? "locked" : res.status === 401 ? "wrong" : "error");
      if (res.status === 401) {
        setValue("");
        setShowTip(true);
        await shake.start({ x: [0, -12, 12, -8, 8, -3, 0], transition: { duration: 0.45 } });
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-night px-4 py-8">
      {/* خلفية الغرفة مموّهة */}
      <img
        src="/room/night.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-[7px]"
        draggable={false}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_0%,rgba(58,42,94,.55),transparent_60%),linear-gradient(180deg,rgba(20,16,38,.55),rgba(20,16,38,.94))]"
      />
      <StarField ref={stars} />

      <motion.div
        animate={{ opacity: status === "success" ? 0 : 1, y: status === "success" ? -16 : 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-sm"
      >
        <motion.div animate={shake} className="w-full">
          <div className="glass relative overflow-hidden rounded-[2rem] px-5 pb-6 pt-7 text-center shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)] ring-1 ring-paper/10 sm:px-7">
            <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-rose/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-gold/15 blur-3xl" />

            <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/15 ring-1 ring-gold/30">
              <svg width="26" height="30" viewBox="0 0 46 52" fill="none" aria-hidden="true">
                <path d="M12 23V16a11 11 0 0 1 22 0v7" stroke="#e8c07a" strokeWidth="4" strokeLinecap="round" />
                <rect x="5" y="23" width="36" height="25" rx="7" fill="#c4923a" />
                <circle cx="23" cy="34" r="3.2" fill="#141026" />
                <path d="M23 36v6" stroke="#141026" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </div>

            <p className="font-ui text-[10px] tracking-[0.4em] text-gold-light/70">GHURFATNA</p>
            <h1 className="mt-1 font-title text-4xl leading-[1.35] text-paper sm:text-5xl">{COPY.brand}</h1>
            <p className="mx-auto mt-2 max-w-[17rem] font-poem text-lg leading-8 text-paper/75">{COPY.gate.hint}</p>

            <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
              <div>
                <label htmlFor="gate-input" className="sr-only">
                  {COPY.gate.label}
                </label>
                <input
                  id="gate-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  maxLength={14}
                  dir="ltr"
                  value={prettyDate(digits)}
                  onChange={(e) => {
                    setValue(latinDigits(e.target.value));
                    if (status !== "checking") setStatus("idle");
                  }}
                  disabled={busy}
                  placeholder={COPY.gate.placeholder}
                  aria-describedby={message ? "gate-msg" : undefined}
                  aria-invalid={status === "wrong"}
                  className="w-full rounded-2xl border border-paper/15 bg-night/45 px-4 py-3.5 text-center font-ui text-2xl tracking-[0.18em] text-paper placeholder:font-body placeholder:text-sm placeholder:tracking-normal placeholder:text-paper/30 focus:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/20 disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={busy || digits.length < 6}
                className="relative overflow-hidden rounded-full bg-gradient-to-b from-[#e4b75f] to-[#b47d27] px-8 py-3 font-ui text-lg text-[#241a2e] shadow-[0_14px_36px_-14px_rgba(196,146,58,.9)] transition active:scale-[0.98] disabled:opacity-45"
              >
                {status === "checking" ? COPY.gate.checking : COPY.gate.open}
              </button>
            </form>

            <div className="mt-4 min-h-[4.5rem]">
              <AnimatePresence mode="wait">
                {message ? (
                  <motion.p
                    key={status}
                    id="gate-msg"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`mx-auto max-w-[18rem] rounded-2xl px-3 py-2 font-body text-xs leading-6 ${
                      status === "wrong" ? "bg-rose/10 text-rose-soft" : "bg-gold/10 text-gold-light"
                    }`}
                  >
                    {message}
                  </motion.p>
                ) : (
                  <motion.div
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="pt-1"
                  >
                    {!showTip ? (
                      <button
                        type="button"
                        onClick={() => setShowTip(true)}
                        className="rounded-full bg-paper/[0.06] px-4 py-2 font-ui text-[11px] leading-6 text-paper/45 ring-1 ring-paper/10 transition hover:bg-paper/10 hover:text-gold-light"
                      >
                        {COPY.gate.tip}
                      </button>
                    ) : (
                      <motion.p
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mx-auto max-w-[18rem] font-body text-[11px] leading-6 text-paper/50"
                      >
                        {COPY.gate.tipRevealed}
                      </motion.p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {showTip && status === "wrong" && (
                <p className="mt-1 font-body text-[10px] leading-5 text-paper/35">{COPY.gate.hintAfter}</p>
              )}
            </div>

            <div className="mt-3 border-t border-paper/10 pt-3">
              <p className="font-body text-[10px] leading-5 text-paper/35">{COPY.gate.footer}</p>
              <p className="mt-1.5 font-ui text-[10px] leading-5 text-paper/30">{COPY.gate.private}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* حالة النجاح */}
      <AnimatePresence>
        {status === "success" && (
          <motion.div
            className="pointer-events-none fixed inset-x-0 top-[58%] z-20 text-center"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.35, type: "spring", stiffness: 140, damping: 16 }}
          >
            <p className="font-title text-4xl text-gold-light drop-shadow-[0_0_24px_rgba(232,192,122,.5)] sm:text-5xl">
              {COPY.gate.success}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

function nextNoonMs() {
  const target = new Date();
  target.setHours(12, 0, 0, 0);
  if (target.getTime() < Date.now()) target.setDate(target.getDate() + 1);
  return target.getTime();
}

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function CountdownGate({ children }: { children: ReactNode }) {
  const targetMsRef = useRef(nextNoonMs());
  const [remaining, setRemaining] = useState(() => Math.max(0, targetMsRef.current - Date.now()));

  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, targetMsRef.current - Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (remaining <= 0) return <>{children}</>;

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-night px-5 py-8 text-center" dir="rtl">
      <img src="/room/night.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-[6px]" />
      <div className="absolute inset-0 bg-gradient-to-b from-night/85 via-night/70 to-night/95" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(196,146,58,.16),transparent_55%)]" aria-hidden />
      <motion.div
        className="relative z-10 w-full max-w-xl rounded-[2rem] border border-gold/25 bg-night-soft/70 p-8 shadow-[0_30px_90px_-40px_rgba(0,0,0,.9)] backdrop-blur-md"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-ui text-xs tracking-[0.3em] text-gold-light/70">GHURFATNA</p>
        <div
          role="timer"
          aria-live="polite"
          className="mx-auto mt-6 w-fit rounded-[1.5rem] border border-gold/25 bg-night/60 px-7 py-5 font-ui text-5xl font-bold tabular-nums tracking-[0.12em] text-paper shadow-inner sm:text-6xl"
        >
          {formatDuration(remaining)}
        </div>
        <p className="mx-auto mt-5 max-w-md font-poem text-lg leading-8 text-paper/90">{COPY.gate.countdown}</p>
      </motion.div>
    </main>
  );
}

export default function GatePage() {
  return (
    <CountdownGate>
      <PasswordGate />
    </CountdownGate>
  );
}
