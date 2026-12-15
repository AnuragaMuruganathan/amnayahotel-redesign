"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { img } from "@/data/images";
import { map } from "@/data/map";
import { Photo } from "./Photo";
import { Stage } from "./Stage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const shift = { left: "translateY(-50%)", center: "translate(-50%,-50%)" };
const name = "absolute whitespace-nowrap bg-coffee/80 px-1 text-base leading-tight text-ivory";
const relief = () => import("@/three/map").then((m) => m.default);

/** Amnaya's own street map. A relief model in 3D, or line art that draws itself where 3D is not available. */
export function KutaMap() {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"wait" | "solid" | "flat">("wait");
  useGSAP(() => {
    if (mode !== "flat") return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 65%", once: true } })
        .from("[data-route]", { strokeDashoffset: 1, duration: 2.2, ease: "power1.inOut" })
        .from("[data-pin]", { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: "back.out(1.8)" }, "-=0.35");
    });
  }, { scope: root, dependencies: [mode] });
  return (
    <div ref={root} role="img" aria-label="Map: Amnaya Kuta on Gang Puspa Ayu, off Jalan Kartika Plaza, between Kuta Beach and the airport road" className="size-full">
      <Stage load={relief} onReady={() => setMode("solid")} onFlat={() => setMode("flat")} className="relative grid size-full place-items-center overflow-hidden [container-type:size]">
        {mode === "solid" ? (
          <>
            {map.labels.map((l) => <span key={l.text} data-label data-x={l.x} data-y={l.y} aria-hidden="true" className={name} style={{ transform: shift[l.side] }}>{l.text}</span>)}
            <span data-label data-x={935} data-y={785} data-up={0} aria-hidden="true" className="absolute grid w-[clamp(58px,16cqw,110px)] -translate-x-1/2 place-items-center bg-ivory p-[2%] opacity-0"><Photo src={img.logoDark} alt="" sizes="120px" className="h-auto w-full" /></span>
          </>
        ) : (
          <div className="relative aspect-[1125/1290] w-[min(100cqw,87.2cqh)]">
            <svg viewBox={`0 0 ${map.width} ${map.height}`} className="absolute inset-0 size-full" fill="none" stroke="var(--color-gold)" strokeLinejoin="round" aria-hidden="true">
              <path strokeWidth="9" d={map.coast} />
              <path strokeWidth="22" d={map.roads} />
              <path strokeWidth="16" d={map.lanes} />
              <path data-route pathLength="1" strokeDasharray="1" strokeWidth="9" stroke="var(--color-ivory)" strokeLinecap="round" d={map.route} />
            </svg>
            {map.labels.map((l) => <span key={l.text} aria-hidden="true" className={name} style={{ left: `${(l.x / map.width) * 100}%`, top: `${(l.y / map.height) * 100}%`, transform: shift[l.side] }}>{l.text}</span>)}
            <span data-pin aria-hidden="true" className="absolute left-[69%] top-[54%] grid w-[25%] origin-top-left place-items-center bg-ivory p-[3%]"><Photo src={img.logoDark} alt="" sizes="120px" className="h-auto w-full" /></span>
          </div>
        )}
      </Stage>
    </div>
  );
}
