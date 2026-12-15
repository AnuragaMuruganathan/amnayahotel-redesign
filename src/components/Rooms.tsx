"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { rooms } from "@/data/content";
import { BookButton } from "./Booking";
import { useLightbox } from "./Lightbox";
import { Petals } from "./Petals";
import { Photo } from "./Photo";
import { Rise } from "./Rise";
import { Stage } from "./Stage";
import type { FloorApi } from "@/three/floor";

/** One small tile for every square metre, laid out from the corner. */
function FloorPlan({ sqm }: { sqm: number }) {
  return (
    <div aria-hidden="true" className="flex h-full items-center [@media(min-width:1024px)_and_(max-height:719px)]:hidden">
      <div className="grid aspect-square w-[clamp(96px,44vh-218px,290px)] shrink-0 grid-cols-10 gap-[2px]">
        {Array.from({ length: 100 }, (_, n) => {
          const on = n < sqm;
          return <span key={n} className={`transition-[transform,background-color] duration-500 ease-open ${on ? "bg-coffee" : "scale-[0.3] bg-coffee/45"}`} style={{ transitionDelay: `${(n % 10) * 14 + Math.floor(n / 10) * 22}ms` }} />;
        })}
      </div>
    </div>
  );
}

/** Five room photos stand side by side like shutters. The chosen one slides open. */
export function Rooms() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const { open, element } = useLightbox();
  const room = rooms[active];
  const floor = useRef<FloorApi>(null);
  const [model, setModel] = useState(false);
  useEffect(() => { floor.current?.set(room.sqm); }, [room.sqm]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + rooms.length) % rooms.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="rooms" aria-labelledby="rooms-title" className="frame lg:grid-cols-[minmax(320px,3fr)_9fr]">
      <div className="tile flex flex-col justify-between gap-4 bg-gold lg:[@media(max-height:800px)]:gap-2">
        <Rise id="rooms-title" className="h-lg lg:[@media(max-height:800px)]:whitespace-nowrap lg:[@media(max-height:800px)]:text-[2.1rem]">Find your room</Rise>
        <div className="flex min-h-0 flex-1 flex-col pb-2">
          <Stage<FloorApi> load={() => import("@/three/floor").then((m) => m.default(room.sqm))} onReady={(api) => { floor.current = api; setModel(true); }}
            className={`relative -mx-[calc(var(--spacing-tile)*0.6)] min-h-0 flex-1 max-lg:h-[200px] max-lg:flex-none ${model ? "" : "px-[calc(var(--spacing-tile)*0.6)]"}`}>
            {!model && <FloorPlan sqm={room.sqm} />}
          </Stage>
          <p className="whitespace-nowrap leading-tight">One tile is one square metre</p>
        </div>
        <div id="room-panel" role="tabpanel" aria-labelledby={`room-${active}`} className="order-last lg:order-none">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={room.name} initial={{ opacity: 0, y: reduce ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }}>
              <h3 className="h-md">{room.name}</h3>
              <dl className="mt-4 lg:[@media(max-height:800px)]:mt-2 border-b border-coffee/40">
                {[["Size", `${room.sqm} m²`], ["Beds", room.beds], ["Outside", room.outside]].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[5.25rem_1fr] border-t border-coffee/40 py-2 lg:[@media(max-height:800px)]:py-1"><dt className="font-display">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </motion.div>
          </AnimatePresence>
          <div className="mt-5 lg:[@media(max-height:800px)]:mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
            <BookButton className="btn btn-coffee">Check availability</BookButton>
            <button type="button" className="link" onClick={() => open(room.photos)}><Petals /><span>See photos</span></button>
          </div>
        </div>
      </div>
      <div role="tablist" aria-label="Room types" aria-orientation="horizontal" onKeyDown={onKeyDown} className="flex h-[600px] flex-col gap-[5px] lg:h-full lg:min-h-0 lg:flex-row">
        {rooms.map((r, i) => {
          const on = i === active;
          return (
            <button key={r.name} ref={(el) => { tabs.current[i] = el; }} id={`room-${i}`} role="tab" type="button" aria-selected={on} aria-controls="room-panel" tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
              style={{ flexGrow: on ? 6 : 1 }} className="group relative min-h-0 min-w-0 basis-0 overflow-hidden outline-offset-[-6px] transition-[flex-grow] duration-700 ease-open focus-visible:text-ivory motion-reduce:transition-none">
              <Photo src={r.photos[0].src} alt={r.photos[0].alt} position={r.photos[0].position} sizes="(min-width: 1024px) max(48vw, 135vh), max(100vw, 600px)"
                className={`absolute left-1/2 top-1/2 h-[400px] w-full max-w-none -translate-x-1/2 -translate-y-1/2 object-cover transition-[filter] duration-500 lg:h-full lg:w-[48vw] ${on ? "" : "brightness-75 group-hover:brightness-95"}`} />
              <span className={`absolute bottom-0 left-0 whitespace-nowrap px-4 py-2 font-display text-xl transition-colors duration-500 lg:px-2 lg:py-4 lg:text-[1.35rem] lg:[writing-mode:vertical-rl] lg:rotate-180 ${on ? "bg-gold text-coffee" : "bg-coffee text-ivory"}`}>{r.name}</span>
            </button>
          );
        })}
      </div>
      {element}
    </section>
  );
}
