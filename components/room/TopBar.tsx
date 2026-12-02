"use client";

import { COPY } from "@/data/copy";
import AchievementCounter from "@/components/ui/AchievementCounter";
import type { RoomMode } from "@/lib/store";

type Props = {
  mode: RoomMode;
  soundOn: boolean;
  found: number;
  total: number;
  onToggleMode: () => void;
  onToggleSound: () => void;
  onHelp: () => void;
  onAchievements: () => void;
  onJournal: () => void;
};

function RoundButton({
  label,
  onClick,
  children,
  active = false,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`glass grid h-10 w-10 place-items-center rounded-full text-paper shadow-lg transition hover:border-gold/40 hover:bg-night/80 active:scale-90 ${
        active ? "border-gold/50 text-gold-light" : ""
      }`}
    >
      {children}
    </button>
  );
}

export default function TopBar({
  mode,
  soundOn,
  found,
  total,
  onToggleMode,
  onToggleSound,
  onHelp,
  onAchievements,
  onJournal,
}: Props) {
  return (
    <div data-room-chrome="" className="pointer-events-none fixed inset-x-0 top-0 z-30 px-3 safe-top">
      <div className="pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <RoundButton
            label={soundOn ? COPY.sound.muteLabel : COPY.sound.unmuteLabel}
            onClick={onToggleSound}
            active={!soundOn}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
              {soundOn ? (
                <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
              ) : (
                <path d="M17 9l5 6M22 9l-5 6" />
              )}
            </svg>
          </RoundButton>

          <RoundButton
            label={mode === "night" ? COPY.mode.switchToDay : COPY.mode.switchToNight}
            onClick={onToggleMode}
          >
            {mode === "night" ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            )}
          </RoundButton>

          <RoundButton label={COPY.panel.helpTitle} onClick={onHelp}>
            <span className="font-ui text-lg leading-none">؟</span>
          </RoundButton>
        </div>

        <div className="pointer-events-none hidden flex-col items-center xs:flex">
          <span className="font-title text-xl leading-none text-paper/95 drop-shadow-[0_2px_8px_rgba(0,0,0,.5)]">
            {COPY.brand}
          </span>
          <span className="mt-0.5 font-ui text-[9px] tracking-[0.35em] text-gold-light/70">GHURFATNA</span>
        </div>

        <div className="flex items-center gap-2">
          <RoundButton label={COPY.journal.open} onClick={onJournal}>
            <span className="font-ui text-base leading-none" aria-hidden>
              📔
            </span>
          </RoundButton>
          <AchievementCounter found={found} total={total} onClick={onAchievements} />
        </div>
      </div>
    </div>
  );
}
