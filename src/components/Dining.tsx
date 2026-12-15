"use client";

import { useEffect, useRef } from "react";
import { menus } from "@/data/content";
import { img } from "@/data/images";
import { links } from "@/data/site";
import { useAutoplay } from "@/lib/useAutoplay";
import { useNear } from "@/lib/useNear";
import { LatticeSwitch } from "./LatticeSwitch";
import { Petals } from "./Petals";
import { Photo, warm } from "./Photo";
import { Rise } from "./Rise";

const sizes = "(min-width: 1024px) max(58vw, 130vh), 130vw";

export function Dining() {
  const box = useRef<HTMLElement>(null);
  const [i, setI] = useAutoplay(box, menus.length, 5500);
  const near = useNear(box);
  useEffect(() => { if (near) menus.slice(1).forEach((m) => warm(m.src, sizes)); }, [near]);
  return (
    <section ref={box} id="dining" aria-labelledby="dining-title" className="frame lg:grid-cols-[7fr_5fr]">
      <LatticeSwitch photo={menus[i]} sizes={sizes} className="aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-0" />
      <div className="tile flex flex-col justify-between gap-5 bg-coffee text-ivory">
        <div>
          <Photo src={img.sukun} alt="Sukun Indonesian Cuisine" sizes="140px" className="mb-3 h-[104px] w-auto" />
          <Rise id="dining-title" className="h-lg">Share the table</Rise>
        </div>
        <ul className="flex flex-col border-b border-ivory/25 lg:max-h-[30rem] lg:flex-1">
          {menus.map((m, n) => {
            const on = n === i;
            return (
              <li key={m.name} className="flex flex-1 border-t border-ivory/25">
                <button type="button" aria-pressed={on} onClick={() => setI(n)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setI(n); }} className="flex min-h-[62px] w-full items-center gap-4 py-2 text-left">
                  <Petals className={`size-6 text-gold transition-transform duration-700 ease-open ${on ? "rotate-[60deg]" : "scale-50"}`} />
                  <span><span className={`block font-display text-[1.35rem] leading-tight transition-colors ${on ? "text-gold" : ""}`}>{m.name}</span><span className="block leading-tight text-ivory/85">{m.text}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <a href={links.sukunReserve} target="_blank" rel="noopener noreferrer" className="btn btn-gold">Reserve a table</a>
          <a href={menus[i].href} target="_blank" rel="noopener noreferrer" className="link text-gold"><span>{menus[i].name} menu</span></a>
        </div>
      </div>
    </section>
  );
}
