"use client";

import { AnimatePresence, motion } from "framer-motion";

export type ToastData = { id: number; text: string; sub?: string };

export default function Toast({ toast }: { toast: ToastData | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(6.5rem,calc(env(safe-area-inset-bottom)+5.75rem))] z-30 flex justify-center px-4" dir="rtl">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="max-w-sm rounded-2xl bg-paper px-5 py-3 text-center text-night shadow-xl"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
          >
            {toast.sub && <p className="font-ui text-xs text-gold">{toast.sub}</p>}
            <p className="font-poem text-lg leading-relaxed">{toast.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
