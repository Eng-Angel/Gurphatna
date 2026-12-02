"use client";

import { useEffect } from "react";
import Flipbook from "@/components/book/Flipbook";
import type { HotspotId } from "@/data/hotspots";
import { COPY } from "@/data/copy";
import { useStore } from "@/lib/store";
import Gallery from "./features/Gallery";
import Mailbox from "./features/Mailbox";
import RecordPlayer from "./features/RecordPlayer";
import DoorStory from "./features/DoorStory";
import NightSky from "./features/NightSky";
import GamesHub from "./features/GamesHub";
import RetroTerminal from "./features/RetroTerminal";

type Props = { id: HotspotId; onClose: () => void; onNavigate?: (id: HotspotId) => void };

export default function FeatureContent({ id, onNavigate }: Props) {
  const unlock = useStore((s) => s.unlock);
  const discover = useStore((s) => s.discover);

  useEffect(() => {
    if (id === "book") {
      unlock("opened_book");
      discover("book:opened");
    }
    if (id === "computer") unlock("terminal");
  }, [discover, id, unlock]);

  if (id === "book") return <Flipbook />;
  if (id === "polaroids") return <Gallery />;
  if (id === "cinema") return <Gallery video />;
  if (id === "mailbox") return <Mailbox />;
  if (id === "record") return <RecordPlayer />;
  if (id === "door") return <DoorStory onNavigate={onNavigate} />;
  if (id === "window") return <NightSky />;
  if (id === "computer") return <RetroTerminal />;
  if (id === "shelf") return <GamesHub />;
  return <p className="text-center font-poem text-xl">{COPY.overlay.soon}</p>;
}
