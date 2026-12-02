"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KOKA_MESSAGE, isKokaMessageReady } from "@/data/kokaMessage";
import type { AppProps } from "@/lib/computer/appTypes";
import { playSfx } from "@/lib/sound";

/**
 * «رسالة من كوكا» — التطبيق معمول كامل، والمحتوى لسه في
 * `data/kokaMessage.ts`. لو الحالة `placeholder` بيظهر ظرف مقفول
 * بشياكة من غير أي كلام مختلق على لسان كوكا. أول ما النص يوصل،
 * بس غيّر الملف وتغيّر التجربة لوحدها.
 */
export default function KokaMessageApp({ compact }: AppProps) {
  const ready = isKokaMessageReady(KOKA_MESSAGE);
  const [opened, setOpened] = useState(false);
  const letter = KOKA_MESSAGE;

  const open = () => {
    if (opened) return;
    playSfx(ready ? "mail-open" : "click-soft");
    setOpened(true);
  };

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden bg-[#241a2b] text-paper"
      dir="rtl"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(120% 90% at 80% 0%, rgba(196,146,58,.28), transparent 60%), radial-gradient(100% 80% at 10% 100%, rgba(207,88,120,.24), transparent 65%)",
        }}
        aria-hidden
      />

      <div className="relative flex min-h-0 flex-1 items-center justify-center p-4">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.button
              key="envelope"
              type="button"
              onClick={open}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              // الخروج سريع عن قصد: الورقة ما تستناش سبرينج طويل.
              exit={{ opacity: 0, y: -12, scale: 0.97, transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 170, damping: 20 }}
              className="group relative block w-full max-w-[420px] cursor-pointer"
              aria-label={`افتحي ${letter.envelopeTitle}`}
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-gradient-to-b from-[#f6e8cc] to-[#e7d2ad] shadow-[0_18px_44px_rgba(0,0,0,.45)] ring-1 ring-black/10">
                <span className="absolute inset-x-0 top-0 h-1/2 origin-top bg-gradient-to-b from-[#efdcbd] to-[#e2cba4] [clip-path:polygon(0_0,100%_0,50%_100%)] transition-transform duration-500 group-hover:scale-y-[1.04]" />
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#e6d0aa] to-[#efdcbd] [clip-path:polygon(0_100%,100%_100%,50%_0)]" />
                <span className="absolute top-1/2 left-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-[#b23a55] to-[#8c2c42] text-base text-[#f6e8cc] shadow-[0_4px_12px_rgba(0,0,0,.35)] ring-2 ring-[#f6e8cc]/40">
                  ♥
                </span>
                <span className="absolute right-3 bottom-2.5 font-poem text-sm text-earth/80">
                  {letter.envelopeTitle}
                </span>
              </div>
              <p className="mt-3 text-center font-ui text-[11px] text-paper/55">{letter.envelopeHint}</p>
            </motion.button>
          ) : (
            <motion.div
              key="letter"
              initial={{ opacity: 0, y: 22, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 140, damping: 22 }}
              className="flex h-full w-full max-w-[560px] flex-col"
            >
              <div className="paper-texture relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] text-ink shadow-[0_20px_50px_rgba(0,0,0,.45)] ring-1 ring-black/10">
                <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-6 py-6">
                  <p className="text-center font-ui text-[10px] tracking-[.2em] text-earth/60">
                    {letter.eyebrow}
                  </p>
                  {letter.title && (
                    <h3 className="mt-1 text-center font-title text-2xl text-earth">{letter.title}</h3>
                  )}

                  {ready ? (
                    <div className="mt-4 space-y-3">
                      {letter.opening && (
                        <p className="font-poem text-lg leading-9 text-ink">{letter.opening}</p>
                      )}
                      {letter.paragraphs.map((paragraph, index) => (
                        <p
                          key={index}
                          dir={paragraph.en && !paragraph.ar ? "ltr" : "rtl"}
                          className="font-poem text-[15px] leading-9 text-ink/90"
                        >
                          {paragraph.ar}
                          {paragraph.en && (
                            <span className="mt-1 block font-ui text-[10px] leading-5 text-ink/45" dir="ltr">
                              {paragraph.en}
                            </span>
                          )}
                        </p>
                      ))}
                      {letter.closing && (
                        <p className="font-poem text-[15px] leading-9 text-ink/90">{letter.closing}</p>
                      )}
                      <p className="pt-2 text-left font-title text-lg text-earth">{letter.signature}</p>
                      {letter.ps && (
                        <p className="border-t border-earth/15 pt-2 font-ui text-[11px] leading-6 text-ink/60">
                          {letter.ps}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-earth/25 bg-white/35 px-5 py-7 text-center">
                      <motion.span
                        initial={{ rotate: -8, scale: 0.9 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.15 }}
                        className="grid h-12 w-12 place-items-center rounded-full bg-earth/10 text-xl text-earth"
                        aria-hidden
                      >
                        ✍️
                      </motion.span>
                      <p className="font-ui text-sm text-earth">لسه بتتكتب</p>
                      <p className="font-poem text-[13px] leading-7 text-ink/60 max-w-[300px]">
                        الظرف مقفول لحد ما الكلام يخلص، وبعدها هيتفتح لوحده.
                      </p>
                      <span className="rounded-full bg-earth/10 px-3 py-1 font-ui text-[10px] text-earth/80">
                        من كوكا
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center justify-between border-t border-earth/15 bg-white/35 px-4 py-2">
                  <span className="font-ui text-[10px] text-earth/60">{letter.signature}</span>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("page-flip");
                      setOpened(false);
                    }}
                    className="rounded-full bg-earth/10 px-3 py-1 font-ui text-[10px] text-earth transition hover:bg-earth/20 active:scale-95"
                  >
                    اقفلي الرسالة
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {compact && (
        <p className="relative px-4 pb-2 text-center font-ui text-[10px] text-paper/40">
          رسالة كوكا
        </p>
      )}
    </div>
  );
}
