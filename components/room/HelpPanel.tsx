"use client";

import { useState } from "react";
import { COPY } from "@/data/copy";
import type { RoomMode, SceneMode } from "@/lib/store";
import Overlay from "./Overlay";

type Props = {
  open: boolean;
  onClose: () => void;
  mode: RoomMode;
  scene: SceneMode;
  soundOn: boolean;
  onToggleMode: () => void;
  onToggleScene: () => void;
  onToggleSound: () => void;
  onReset: () => void;
};

function Switch({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-gold" : "bg-earth/25"}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "right-1" : "right-6"}`}
      />
    </button>
  );
}

export default function HelpPanel({
  open,
  onClose,
  mode,
  scene,
  soundOn,
  onToggleMode,
  onToggleScene,
  onToggleSound,
  onReset,
}: Props) {
  const [confirming, setConfirming] = useState(false);
  const h = COPY.panel.help;

  return (
    <Overlay open={open} onClose={onClose} title={COPY.panel.helpTitle} eyebrow={COPY.panel.helpSub} variant="paper">
      <div className="space-y-5">
        <section className="rounded-2xl bg-white/45 p-4 ring-1 ring-earth/10">
          <h3 className="font-title text-xl text-earth">{h.exploreTitle}</h3>
          <ul className="mt-2 space-y-1.5">
            {h.explore.map((t) => (
              <li key={t} className="flex items-start gap-2 font-ui text-[12px] leading-6 text-ink/75">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="font-title text-xl text-earth">{h.featuresTitle}</h3>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {h.features.map((t) => (
              <p key={t} className="rounded-xl bg-white/45 px-3 py-2 font-ui text-[11px] text-ink/75 ring-1 ring-earth/10">
                {t}
              </p>
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-title text-xl text-earth">{h.settingsTitle}</h3>
          <div className="mt-2 divide-y divide-earth/10 overflow-hidden rounded-2xl bg-white/45 ring-1 ring-earth/10">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-ui text-sm text-ink/85">{h.sound}</p>
                <p className="font-ui text-[10px] text-earth/50">{soundOn ? "شغال" : "مقفول"}</p>
              </div>
              <Switch on={soundOn} label={h.sound} onClick={onToggleSound} />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-ui text-sm text-ink/85">{h.dayNight}</p>
                <p className="font-ui text-[10px] text-earth/50">{mode === "night" ? COPY.mode.night : COPY.mode.day}</p>
              </div>
              <Switch on={mode === "day"} label={h.dayNight} onClick={onToggleMode} />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-ui text-sm text-ink/85">{h.threeD}</p>
                <p className="font-ui text-[10px] text-earth/50">{scene === "3d" ? "شغالة" : "الرسمة"}</p>
              </div>
              <Switch on={scene === "3d"} label={h.threeD} onClick={onToggleScene} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-dashed border-earth/20 p-4">
          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="w-full rounded-full bg-earth/[0.06] px-4 py-2.5 font-ui text-xs text-earth/70 transition hover:bg-earth/10"
            >
              {COPY.panel.reset}
            </button>
          ) : (
            <div className="space-y-2 text-center">
              <p className="font-ui text-[11px] text-earth/75">{COPY.panel.resetConfirm}</p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirming(false);
                    onClose();
                  }}
                  className="rounded-full bg-rose px-4 py-2 font-ui text-xs text-paper transition active:scale-95"
                >
                  {COPY.panel.resetYes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded-full bg-earth/10 px-4 py-2 font-ui text-xs text-earth transition active:scale-95"
                >
                  {COPY.panel.resetNo}
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="text-center font-poem text-sm text-earth/55">{h.credits}</p>
      </div>
    </Overlay>
  );
}
