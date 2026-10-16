"use client";

import { useEffect, useState } from "react";
import Flipbook from "@/components/book/Flipbook";
import { CINEMA_MEMORIES, MEMORIES } from "@/data/memories";
import type { HotspotId } from "@/data/hotspots";
import { FRIENDS_SINCE, COUPLE_SINCE, formatSince } from "@/data/time";
import { useStore } from "@/lib/store";
import { playSfx } from "@/lib/sound";

type Props = { id: HotspotId; onClose: () => void };
type LetterDto = { id: string; title: string; unlockAt: string; body: string | null };

function Counters() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer); }, []);
  if (!now) return null;
  return <div className="rounded-2xl border-2 border-dashed border-gold/60 bg-white/40 p-4 font-ui text-base leading-8">
    <p>صحاب من {formatSince(FRIENDS_SINCE, now)}</p>
    <p>حبيبين من {formatSince(COUPLE_SINCE, now)}</p>
    <p className="mt-2 text-xs text-earth">والثواني لسه بتكتب حكايتنا… {now.toLocaleTimeString("ar-EG")}</p>
  </div>;
}

function Mailbox() {
  const unlock = useStore((s) => s.unlock);
  const [letters, setLetters] = useState<LetterDto[]>([]);
  const [opened, setOpened] = useState<LetterDto | null>(null);
  useEffect(() => { fetch("/api/letters").then((r) => r.json()).then(setLetters).catch(() => setLetters([])); }, []);
  return <div className="space-y-4 font-ui text-base"><Counters />
    {letters.map((letter) => {
      const locked = !letter.body;
      return <button key={letter.id} type="button" disabled={locked} onClick={() => { setOpened(letter); playSfx("mail-open"); unlock("first_letter"); }} className="block w-full rounded-2xl border border-earth/20 bg-white/60 p-4 text-right shadow-sm transition enabled:hover:-translate-y-0.5 disabled:opacity-55">
        <span className="ml-2">{locked ? "🔒" : "✉️"}</span>{letter.title}
        {locked && <small className="mr-2 text-earth">تتفتح {new Date(letter.unlockAt).toLocaleDateString("ar-EG")}</small>}
      </button>;
    })}
    {opened && <article className="whitespace-pre-line rounded-2xl bg-[#fffaf0] p-5 text-right font-poem leading-9 shadow-inner">{opened.body}</article>}
  </div>;
}

function Gallery({ video = false }: { video?: boolean }) {
  const unlock = useStore((s) => s.unlock);
  const items = video ? CINEMA_MEMORIES : MEMORIES;
  const [active, setActive] = useState(0);
  const item = items[active];
  if (!item) return <p>أضيفوا الصور أو الفيديوهات في <code>public/photos</code> لتظهر هنا.</p>;
  const mark = () => unlock(video ? "watched_videos" : "saw_all_photos");
  return <div className="space-y-4"><div className="overflow-hidden rounded-2xl bg-night">
    {video ? <video className="max-h-[50dvh] w-full" controls preload="metadata" poster={item.poster} onPlay={mark}><source src={item.src} /></video> : <img className="max-h-[50dvh] w-full object-contain" src={item.src} alt={item.caption} onLoad={mark} />}
  </div><p className="font-poem text-xl">{item.caption}</p><div className="flex justify-center gap-2">{items.map((x, i) => <button type="button" key={x.id} onClick={() => setActive(i)} className={`h-3 w-3 rounded-full ${i === active ? "bg-rose" : "bg-earth/30"}`} aria-label={`ذكرى ${i + 1}`} />)}</div></div>;
}

export default function FeatureContent({ id }: Props) {
  const unlock = useStore((s) => s.unlock);
  useEffect(() => {
    if (id === "book") unlock("opened_book");
    if (id === "computer") unlock("terminal");
  }, [id, unlock]);

  if (id === "book") return <Flipbook />;
  if (id === "polaroids") return <Gallery />;
  if (id === "cinema") return <Gallery video />;
  if (id === "mailbox") return <Mailbox />;
  if (id === "record") return <p>🎵 ضعي ملف أغنيتكم باسم <code>public/music/our-song.mp3</code> عشان تشتغل هنا.</p>;
  if (id === "door") return <p>🚪 الباب هيتفتح بعد ما تكتشفي أغلب أسرار الغرفة.</p>;
  if (id === "window") return <p>🌌 سما اللحظات جاية في التحديث الجاي — الشباك بيستنى أول ذكرى.</p>;
  if (id === "computer") return <p>💻 كمبيوتر الذكريات جاهز كواجهة، وتطبيقاته هتتضاف فوق نفس البيانات الموجودة.</p>;
  if (id === "shelf") return <p>🎲 رف الألعاب مستني أسئلتكم وصوركم عشان يفتح الكويز والذاكرة.</p>;
  return <p>قريبًا 🤍</p>;
}
