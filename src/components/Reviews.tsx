"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { img } from "@/data/images";
import { Photo } from "./Photo";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const reviews = [
  { logo: img.tripadvisor, name: "Tripadvisor", score: "#1", text: "of 293 in Kuta", h: "h-11" },
  { logo: img.booking, name: "Booking.com", score: "9.3", text: "8,038 reviews", h: "h-[18px]" },
  { logo: img.agoda, name: "Agoda", score: "9.3", text: "21,476 reviews", h: "h-10" },
];

export function Reviews() {
  const root = useRef<HTMLUListElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      root.current?.querySelectorAll<HTMLElement>("[data-score]").forEach((el) => {
        const end = Number(el.dataset.score);
        if (!end) return;
        const s = { v: 0 };
        gsap.to(s, { v: end, duration: 1.4, ease: "power2.out", onUpdate: () => { el.textContent = s.v.toFixed(1); }, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });
    });
  }, { scope: root });
  return (
    <ul ref={root} className="flex h-full flex-col">
      {reviews.map((r) => (
        <li key={r.name} className="grid flex-1 grid-cols-[5.6rem_auto_1fr] items-center gap-x-3 xl:grid-cols-[7rem_auto_1fr] xl:gap-x-5 border-coffee/25 py-3 not-first:border-t">
          <Photo src={r.logo} alt={r.name} sizes="132px" className={`${r.h} w-auto max-w-full justify-self-start object-contain object-left brightness-[0.62]`} />
          <span className="min-w-[1.6em] font-display text-[2.2rem] leading-none tabular-nums" data-score={Number(r.score) || undefined}>{r.score}</span>
          <span className="leading-snug">{r.text}</span>
        </li>
      ))}
    </ul>
  );
}
