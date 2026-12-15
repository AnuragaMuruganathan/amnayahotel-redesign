"use client";

import { useEffect, useRef, useState } from "react";
import { heroPhotos } from "@/data/content";
import { useAutoplay } from "@/lib/useAutoplay";
import { HeroBooking } from "./Booking";
import { LatticeScreen } from "./LatticeScreen";
import { LatticeSwitch } from "./LatticeSwitch";
import { warm } from "./Photo";
import { Petals } from "./Petals";
import { Rise } from "./Rise";

const sizes = "(min-width: 1024px) max(64vw, 130vh), 115vw";

export function Hero() {
  const box = useRef<HTMLElement>(null);
  // The flat screen holds the place until the 3D shutters arrive, or opens by itself where 3D is not available.
  const [screen, setScreen] = useState<"wait" | "solid" | "flat">("wait");
  const [i, setI] = useAutoplay(box, heroPhotos.length, 6000);
  // The other photos load once the page has settled.
  useEffect(() => {
    const id = setTimeout(() => heroPhotos.slice(1).forEach((p) => warm(p.src, sizes)), 3000);
    return () => clearTimeout(id);
  }, []);
  return (
    <section ref={box} id="home" aria-label="Welcome" className="frame">
      <div className="relative overflow-clip bg-coffee text-ivory lg:h-full">
        <div className="relative h-[46svh] lg:absolute lg:inset-y-0 lg:left-[36%] lg:right-0 lg:h-auto">
          <LatticeSwitch photo={heroPhotos[i]} preload standing onScreen={setScreen} sizes={sizes} className="!absolute inset-0" />
          <LatticeScreen play={screen === "flat" ? "load" : "hold"} opensTo="right" width={440} height={860} petal={80} className={`absolute inset-y-0 -left-px hidden h-full w-auto text-coffee transition-opacity duration-300 lg:block ${screen === "solid" ? "opacity-0" : ""}`} />
          <LatticeScreen play="still" opensTo="up" width={390} height={120} petal={39} className="absolute inset-x-0 -bottom-px w-full text-coffee lg:hidden" />
          <div role="group" aria-label="Choose a photo" className="absolute right-1 top-1 flex text-ivory lg:bottom-1 lg:top-auto">
            {heroPhotos.map((p, n) => (
              <button key={p.name} type="button" aria-label={p.name} aria-pressed={n === i} onClick={() => setI(n)} className="grid size-11 place-items-center drop-shadow-[0_1px_3px_rgb(33_22_18/0.7)]">
                <Petals className={`size-6 transition-transform duration-700 ease-open ${n === i ? "rotate-[60deg]" : "scale-[0.55]"}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="relative px-tile pb-7 pt-1 lg:flex lg:h-full lg:w-[36%] lg:flex-col lg:justify-center lg:gap-[clamp(14px,3vh,28px)] lg:py-5 lg:pr-0">
          <div>
            <Rise as="h1" className="h-xl">A place to call home in Kuta</Rise>
            <p className="mb-5 mt-3 max-w-[36ch] lg:mb-0">116 modern-ethnic rooms, 10 to 15 minutes from the airport.</p>
          </div>
          <HeroBooking />
        </div>
      </div>
    </section>
  );
}
