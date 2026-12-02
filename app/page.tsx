import { readFileSync } from "node:fs";
import { join } from "node:path";
import Room from "@/components/room/Room";

export const dynamic = "force-dynamic";

export default function HomePage() {
  // `love.txt` is the personal message source. Read it verbatim; do not trim,
  // normalize punctuation, or split away any paragraphs/line breaks.
  const loveMessage = readFileSync(join(process.cwd(), "love.txt"), "utf8");

  return <Room loveMessage={loveMessage} />;
}
