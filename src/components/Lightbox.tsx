"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Picture } from "@/data/content";
import { Chevron } from "./Booking";
import { Photo } from "./Photo";

/** Full-screen photos. Returns a function that opens a set at a given photo, and the dialog to render. */
export function useLightbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<{ photos: Picture[]; i: number } | null>(null);
  const open = (photos: Picture[], i = 0) => { setView({ photos, i }); dialog.current?.showModal(); };
  const step = (n: number) => setView((v) => v && { ...v, i: (v.i + n + v.photos.length) % v.photos.length });
  const p = view?.photos[view.i];
  const element = (
    <dialog ref={dialog} aria-label="Photo viewer" onClose={() => setView(null)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      className="h-dvh w-screen bg-coffee-deep text-ivory">
      {p && (
        <div className="flex h-full flex-col">
          <div className="relative min-h-0 flex-1">
            <AnimatePresence initial={false}>
              <motion.div key={p.src.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-[5px] grid place-items-center">
                <Photo src={{ ...p.src, blur: undefined }} alt={p.alt} sizes="100vw" eager className="absolute inset-0 size-full object-contain" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-1">
            <p aria-live="polite" className="text-base leading-snug">{p.alt}</p>
            <div className="flex shrink-0">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="grid size-12 place-items-center hover:text-gold"><Chevron className="rotate-180" /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className="grid size-12 place-items-center hover:text-gold"><Chevron /></button>
              <button type="button" autoFocus onClick={() => dialog.current?.close()} className="min-h-12 px-3 font-display text-lg hover:text-gold">Close</button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
  return { open, element };
}
