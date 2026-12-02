"use client";

import { useEffect, useRef, useState } from "react";
import { COPY } from "@/data/copy";
import { getRandomClippyLine } from "@/data/clippy";
import { TERMINAL_COMMANDS, TERMINAL_SECRETS } from "@/data/terminal";
import type { AppProps } from "@/lib/computer/appTypes";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

type Line = { id: number; kind: "in" | "out" | "sys"; text: string };

/**
 * نفس تيرمنال «حوزومبول OS» القديم، بس جوه نافذة على الديسكتوب.
 * كل الأوامر والأسرار والإنجازات زي ما هي — اتغيّر الغلاف بس.
 */
export default function TerminalApp(_props: AppProps) {
  const unlock = useStore((state) => state.unlock);
  const [lines, setLines] = useState<Line[]>(() =>
    COPY.features.terminal.welcome.map((text, index) => ({ id: index, kind: "sys", text })),
  );
  const [input, setInput] = useState("");
  const [clippyLine] = useState(() => getRandomClippyLine().text);
  const nextId = useRef(100);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    unlock("terminal");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 260);
    return () => window.clearTimeout(timer);
  }, [unlock]);

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const push = (kind: Line["kind"], text: string) => {
    setLines((prev) => [...prev, { id: (nextId.current += 1), kind, text }]);
  };

  const run = (raw: string) => {
    const command = raw.trim();
    if (!command) return;
    setInput("");
    playSfx("click-soft");

    if (command.toLowerCase() === "clear") {
      setLines([]);
      return;
    }

    push("in", command);

    if (command.toLowerCase() === "help") {
      push("out", TERMINAL_COMMANDS.map((entry) => `• ${entry.cmd} — ${entry.description}`).join("\n"));
      return;
    }

    const secret = TERMINAL_SECRETS.find((entry) => command.toLowerCase().includes(entry.pattern));
    if (secret) {
      push("out", secret.response);
      if (secret.pattern === "konami") unlock("konami");
      return;
    }

    const found = TERMINAL_COMMANDS.find((entry) => entry.cmd.toLowerCase() === command.toLowerCase());
    if (found) {
      const response = typeof found.response === "function" ? found.response(command) : found.response;
      if (response) push("out", response);
      if (found.cmd === "whoami") unlock("hozombol");
      return;
    }

    push("out", COPY.features.terminal.unknown(command));
  };

  const quick = ["help", "whoami", "love --status", "date --us", "ls", "sudo kiss"];

  return (
    <div className="flex h-full flex-col bg-[#0b0a14] text-paper" dir="rtl">
      <div className="relative min-h-0 flex-1">
        <div
          className="pointer-events-none absolute inset-0 z-10 opacity-[0.06] [background-image:repeating-linear-gradient(0deg,#fff_0px,#fff_1px,transparent_1px,transparent_3px)]"
          aria-hidden
        />
        <div
          ref={outputRef}
          aria-live="polite"
          className="scroll-soft h-full overflow-y-auto bg-[#07120c] p-3 font-mono text-[12px] leading-6 text-[#9fe8b5]"
        >
          {lines.map((line) => (
            <div
              key={line.id}
              dir="auto"
              className={line.kind === "in" ? "text-[#ffd479]" : line.kind === "sys" ? "text-[#7fb3ff]" : "text-[#9fe8b5]"}
            >
              {line.kind === "in" ? <span className="text-[#ffd479]/60">$ </span> : null}
              <span className="whitespace-pre-wrap">{line.text}</span>
            </div>
          ))}
          <span className="inline-block h-4 w-2 animate-pulse bg-[#9fe8b5] align-middle" aria-hidden />
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(input);
        }}
        className="flex shrink-0 items-center gap-2 border-t border-paper/10 bg-[#0f0d1b] px-3 py-2"
      >
        <span className="font-mono text-sm text-[#7bd88f]" aria-hidden>
          $
        </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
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
          className="rounded-lg bg-[#7bd88f]/15 px-3 py-1 font-ui text-[11px] text-[#9fe8b5] ring-1 ring-[#7bd88f]/30 transition hover:bg-[#7bd88f]/25 active:scale-95"
        >
          {COPY.features.terminal.send}
        </button>
      </form>

      <div className="shrink-0 border-t border-paper/10 bg-[#15112a] px-3 py-1.5">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {quick.map((command) => (
            <button
              key={command}
              type="button"
              onClick={() => run(command)}
              dir="ltr"
              className="shrink-0 rounded-md bg-paper/[0.06] px-2 py-0.5 font-mono text-[10px] text-paper/65 ring-1 ring-paper/10 transition hover:bg-paper/10 hover:text-paper active:scale-95"
            >
              {command}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              push("out", `🤖 ${clippyLine}`);
              unlock("hozombol");
            }}
            className="shrink-0 rounded-md bg-lavender/15 px-2 py-0.5 font-ui text-[10px] text-lavender ring-1 ring-lavender/25 transition hover:bg-lavender/25 active:scale-95"
          >
            حوزومبول
          </button>
        </div>
      </div>
    </div>
  );
}
