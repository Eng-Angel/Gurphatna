"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, useAnimationControls } from "framer-motion";
import StarField, { type StarFieldHandle } from "@/components/gate/StarField";
import { useStore } from "@/lib/store";

type Status = "idle" | "checking" | "wrong" | "locked" | "error" | "success";

const HINT = "اليوم اللي بدأت فيه الحكاية";

const MESSAGES: Record<Exclude<Status, "idle" | "checking" | "success">, string> = {
  wrong: "مش هو… فكّري تاني يا لوزة، أنا واثق إنك عارفاه 🤍",
  locked: "جرّبتي كتير! خدي نفس واستني شوية وارجعي تاني.",
  error: "حصلت مشكلة عندي أنا مش عندك. جرّبي كمان مرة.",
};

export default function GatePage() {
  const router = useRouter();
  const stars = useRef<StarFieldHandle>(null);
  const shake = useAnimationControls();
  const unlock = useStore((s) => s.unlock);
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const busy = status === "checking" || status === "success";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy || !value.trim()) return;
    setStatus("checking");

    try {
      const res = await fetch("/api/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: value }),
      });

      if (res.ok) {
        setStatus("success");
        unlock("opened_gate");
        unlock("first_login");
        await stars.current?.formHeart();
        router.replace("/");
        return;
      }

      setStatus(res.status === 429 ? "locked" : res.status === 401 ? "wrong" : "error");
      if (res.status === 401) {
        setValue("");
        await shake.start({ x: [0, -12, 12, -8, 8, -3, 0], transition: { duration: 0.45 } });
      }
    } catch {
      setStatus("error");
    }
  }

  const message = status === "wrong" || status === "locked" || status === "error" ? MESSAGES[status] : null;

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-b from-night via-night to-dusk px-6 pb-[env(safe-area-inset-bottom)]">
      <StarField ref={stars} />

      <motion.div
        animate={{ opacity: status === "success" ? 0 : 1, y: status === "success" ? -12 : 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 flex w-full max-w-sm flex-col items-center gap-7 text-center"
      >
        <motion.div animate={shake} className="flex w-full flex-col items-center gap-7">
          <svg width="46" height="52" viewBox="0 0 46 52" fill="none" aria-hidden="true">
            <path d="M12 23V16a11 11 0 0 1 22 0v7" stroke="#c4923a" strokeWidth="3" strokeLinecap="round" />
            <rect x="5" y="23" width="36" height="25" rx="7" fill="#c4923a" />
            <circle cx="23" cy="34" r="3.2" fill="#1a1530" />
            <path d="M23 36v6" stroke="#1a1530" strokeWidth="2.6" strokeLinecap="round" />
          </svg>

          <p className="font-poem text-2xl leading-relaxed text-paper">{HINT}</p>

          <form onSubmit={onSubmit} className="flex w-full flex-col items-center gap-5">
            <label htmlFor="gate-input" className="sr-only">
              التاريخ
            </label>
            <input
              id="gate-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={20}
              dir="ltr"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (status !== "checking") setStatus("idle");
              }}
              disabled={busy}
              placeholder="• • • • • • • •"
              aria-describedby={message ? "gate-msg" : undefined}
              aria-invalid={status === "wrong"}
              className="w-full border-0 border-b-2 border-gold/60 bg-transparent pb-2 text-center font-ui text-3xl tracking-[0.35em] text-paper placeholder:text-paper/25 focus:border-gold focus:outline-none"
            />

            <button
              type="submit"
              disabled={busy || !value.trim()}
              className="rounded-full bg-gold px-10 py-3 font-ui text-lg text-night transition active:scale-95 disabled:opacity-40"
            >
              {status === "checking" ? "ثانية…" : "افتحي"}
            </button>
          </form>

          <p
            id="gate-msg"
            role="status"
            aria-live="polite"
            className="min-h-[3.5rem] font-body text-sm leading-relaxed text-rose"
          >
            {message}
          </p>
        </motion.div>
      </motion.div>
    </main>
  );
}
