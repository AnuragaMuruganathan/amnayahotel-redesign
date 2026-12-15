"use client";

import { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { hours } from "@/data/content";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Minutes since midnight in Bali (UTC+8, no daylight saving).
const subscribe = (cb: () => void) => { const id = setInterval(cb, 30_000); return () => clearInterval(id); };
const baliMinutes = () => Math.floor((Date.now() / 60_000 + 480) % 1440);

/** Today's opening hours on one 24-hour line, with the current time in Bali. */
export function HoursChart() {
  const now = useSyncExternalStore<number | null>(subscribe, baliMinutes, () => null);
  const root = useRef<HTMLDivElement>(null);
  const t = now === null ? null : now / 60;

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-bar]", { scaleX: 0, rotateX: 130, duration: 1.1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 85%", once: true } });
    });
  }, { scope: root });

  return (
    <div ref={root} className="flex min-h-0 flex-1 flex-col">
      <p className="mb-4 min-h-[1.6em]">
        {now !== null && <>It is now <span className="font-display">{`${String(Math.floor(now / 60)).padStart(2, "0")}:${String(now % 60).padStart(2, "0")}`}</span> in Bali.</>}
      </p>
      <ul className="flex min-h-0 flex-1 flex-col">
        {hours.map((h) => {
          const open = t !== null && t >= h.from && t < h.to;
          return (
            <li key={h.name} className="grid flex-1 items-center gap-x-6 gap-y-2 border-t border-ivory/25 py-[clamp(8px,1.5vh,15px)] sm:grid-cols-[11.25rem_1fr_14rem]">
              <span className="font-display text-xl">{h.name}</span>
              <span aria-hidden="true" className="relative block h-3 bg-ivory/12 [perspective:900px] [transform-style:preserve-3d]">
                {/* A solid beam: front, top and end faces, seen a little from above. */}
                <span data-bar className={`beam absolute inset-y-0 ${open ? "" : "beam-shut"}`} style={{ left: `${(h.from / 24) * 100}%`, width: `${((h.to - h.from) / 24) * 100}%` }}><i /><i /><i /><i /></span>
                {t !== null && <span className="absolute -inset-y-2 z-10 w-[2px] bg-ivory" style={{ left: `${(t / 24) * 100}%` }} />}
              </span>
              <span className="sm:text-right">{h.label}{t !== null && <span className={open ? "text-gold" : "text-ivory/75"}>{open ? ", open now" : ", closed now"}</span>}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
