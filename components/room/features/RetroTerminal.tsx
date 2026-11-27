"use client";

import { useEffect, useRef, useState } from "react";
import { COPY } from "@/data/copy";
import { getRandomClippyLine } from "@/data/clippy";
import { TERMINAL_COMMANDS, TERMINAL_SECRETS } from "@/data/terminal";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

type Line = { id: number; kind: "in" | "out" | "sys"; text: string };

export default function RetroTerminal() {
  const unlock = useStore((s) => s.unlock);
  const [lines, setLines] = useState<Line[]>(() =>
    COPY.features.terminal.welcome.map((text, i) => ({ id: i, kind: "sys", text })),
  );
  const [input, setInput] = useState("");
  const [clippyLine] = useState(() => getRandomClippyLine().text);
  const nextId = useRef(100);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    unlock("terminal");
    const t = window.setTimeout(() => inputRef.current?.focus(), 250);
    return () => window.clearTimeout(t);
  }, [unlock]);

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const push = (kind: Line["kind"], text: string) => {
    setLines((prev) => [...prev, { id: nextId.current++, kind, text }]);
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    setInput("");
    playSfx("click-soft");

    if (cmd.toLowerCase() === "clear") {
      setLines([]);
      return;
    }

    push("in", cmd);

    if (cmd.toLowerCase() === "help") {
      push(
        "out",
        TERMINAL_COMMANDS.map((c) => `• ${c.cmd} — ${c.description}`).join("\n"),
      );
      return;
    }

    const secret = TERMINAL_SECRETS.find((s) => cmd.toLowerCase().includes(s.pattern));
    if (secret) {
      push("out", secret.response);
      if (secret.pattern === "konami") unlock("konami");
      return;
    }

    const found = TERMINAL_COMMANDS.find((c) => c.cmd.toLowerCase() === cmd.toLowerCase());
    if (found) {
      const response = typeof found.response === "function" ? found.response(cmd) : found.response;
      if (response) push("out", response);
      if (found.cmd === "whoami") unlock("hozombol");
      return;
    }

    push("out", COPY.features.terminal.unknown(cmd));
  };

  const askClippy = () => {
    push("out", `🤖 ${clippyLine}`);
    unlock("hozombol");
  };

  const quick = ["help", "whoami", "love --status", "date --us", "ls", "sudo kiss"];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-paper/10 bg-[#0b0a14] shadow-2xl">
        {/* شريط النافذة */}
        <div className="flex items-center gap-2 border-b border-paper/10 bg-[#1b1730] px-3 py-2">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffd479]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#7bd88f]" />
          </span>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate font-ui text-xs text-paper/85">{COPY.features.terminal.title}</p>
            <p className="truncate font-ui text-[9px] text-paper/40">{COPY.features.terminal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setLines([])}
            className="rounded-md bg-paper/10 px-2 py-1 font-ui text-[10px] text-paper/60 transition hover:bg-paper/20 hover:text-paper"
          >
            مسح
          </button>
        </div>

        {/* الشاشة */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-0 z-10 opacity-[0.07] [background-image:repeating-linear-gradient(0deg,#fff_0px,#fff_1px,transparent_1px,transparent_3px)]" aria-hidden />
          <div
            ref={outputRef}
            aria-live="polite"
            className="scroll-soft h-64 overflow-y-auto bg-[#07120c] p-3 font-mono text-[12px] leading-6 text-[#9fe8b5] sm:h-72 sm:text-[13px]"
          >
            {lines.map((line) => (
              <div key={line.id} dir="auto" className={line.kind === "in" ? "text-[#ffd479]" : line.kind === "sys" ? "text-[#7fb3ff]" : "text-[#9fe8b5]"}>
                {line.kind === "in" ? <span className="text-[#ffd479]/60">$ </span> : null}
                <span className="whitespace-pre-wrap">{line.text}</span>
              </div>
            ))}
            <span className="inline-block h-4 w-2 animate-pulse bg-[#9fe8b5] align-middle" aria-hidden />
          </div>
        </div>

        {/* الإدخال */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
          }}
          className="flex items-center gap-2 border-t border-paper/10 bg-[#0f0d1b] px-3 py-2.5"
        >
          <span className="font-mono text-sm text-[#7bd88f]" aria-hidden>$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={COPY.features.terminal.input}
            dir="ltr"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={COPY.features.terminal.input}
            className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[#ffd479] outline-none placeholder:text-paper/25"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#7bd88f]/15 px-3 py-1.5 font-ui text-[11px] text-[#9fe8b5] ring-1 ring-[#7bd88f]/30 transition hover:bg-[#7bd88f]/25 active:scale-95"
          >
            {COPY.features.terminal.send}
          </button>
        </form>
      </div>

      {/* أوامر سريعة */}
      <div>
        <p className="mb-1.5 font-ui text-[10px] text-paper/40">{COPY.features.terminal.commands}</p>
        <div className="flex flex-wrap gap-1.5">
          {quick.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => run(cmd)}
              dir="ltr"
              className="rounded-lg bg-paper/[0.06] px-2 py-1 font-mono text-[10px] text-paper/65 ring-1 ring-paper/10 transition hover:bg-paper/10 hover:text-paper active:scale-95"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* حوزومبول */}
      <div className="flex items-start gap-3 rounded-2xl bg-lavender/10 p-3 ring-1 ring-lavender/20">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lavender/15 text-xl" aria-hidden>🤖</span>
        <div className="min-w-0 flex-1">
          <p className="font-ui text-[11px] text-lavender/80">{COPY.features.terminal.clippy}</p>
          <p className="mt-0.5 font-poem text-sm leading-6 text-paper/80">{clippyLine}</p>
          <button
            type="button"
            onClick={askClippy}
            className="mt-1.5 rounded-full bg-lavender/15 px-3 py-1 font-ui text-[10px] text-lavender transition hover:bg-lavender/25 active:scale-95"
          >
            كلميني يا حوزومبول
          </button>
        </div>
      </div>
    </div>
  );
}
