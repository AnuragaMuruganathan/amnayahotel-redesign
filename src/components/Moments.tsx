"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";
import { useGSAP } from "@gsap/react";
import { moments, type Picture } from "@/data/content";
import { links } from "@/data/site";
import { useLightbox } from "./Lightbox";
import { Photo } from "./Photo";
import { Rise } from "./Rise";

gsap.registerPlugin(useGSAP, ScrollTrigger, Observer);

const all = moments.flat();

/** A point on the round wall, `s` pixels along it from the middle. Past the edge of the screen the wall runs on straight. */
const curve = (s: number, edge: number, k: number) => {
  const e = gsap.utils.clamp(-edge, edge, s);
  return [Math.sin(e * k) / k + s - e, (1 - Math.cos(e * k)) / k];
};

/** Two rows of photos drift in opposite directions and hurry along with the scroll. They rest under the pointer and follow a drag or swipe.
 * Each row is bent like the inside of a round wall, and bends further the faster the guest scrolls. */
export function Moments() {
  const root = useRef<HTMLElement>(null);
  const dragged = useRef(false);
  const { open, element } = useLightbox();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]").map((el, n) => ({
        el, x: 0, dir: n ? 1 : -1, pace: 1,
        cells: Array.from(el.children as HTMLCollectionOf<HTMLElement>, (li) => ({ li, left: li.offsetLeft, width: li.offsetWidth })),
      }));
      const measure = () => rows.forEach((r) => r.cells.forEach((c) => { c.left = c.li.offsetLeft; c.width = c.li.offsetWidth; }));
      const ro = new ResizeObserver(measure);
      rows.forEach((r) => ro.observe(r.el));
      // Both ends of a photo lie on the curve, so neighbours always meet with the same joint.
      const bend = (r: (typeof rows)[number], wide: number, k: number) => {
        for (const c of r.cells) {
          const from = c.left + r.x - wide / 2, to = from + c.width;
          const out = to < -wide * 0.58 || from > wide * 0.58;
          c.li.style.visibility = out ? "hidden" : "";
          if (out) { c.li.style.transform = `translate3d(${r.x}px,0,0)`; continue; }
          const [x0, z0] = curve(from, wide / 2, k), [x1, z1] = curve(to, wide / 2, k);
          const rest = c.left + c.width / 2 - wide / 2;
          c.li.style.transform = `translate3d(${(x0 + x1) / 2 - rest}px,0,${(z0 + z1) / 2}px) rotateY(${-Math.atan2(z1 - z0, x1 - x0)}rad) scaleX(${Math.hypot(x1 - x0, z1 - z0) / c.width})`;
        }
      };
      // A photo reached with the keyboard comes to the middle.
      const onFocus = (e: FocusEvent) => rows.forEach((r) => {
        const c = r.cells.find((x) => x.li.contains(e.target as Node));
        if (!c || !c.li.querySelector(":focus-visible")) return;
        r.x = (r.el.parentElement?.clientWidth ?? 0) / 2 - c.left - c.width / 2;
        r.el.parentElement?.scrollTo({ left: 0 });
      });
      root.current?.addEventListener("focusin", onFocus);
      let boost = 0, live = false;
      const st = ScrollTrigger.create({
        trigger: root.current, start: "top bottom", end: "bottom top",
        onToggle: (s) => { live = s.isActive; }, onUpdate: (s) => { boost = gsap.utils.clamp(0, 5, Math.abs(s.getVelocity()) / 350); },
      });
      const drags = rows.map((r) => Observer.create({
        target: r.el.parentElement, type: "touch,pointer", dragMinimum: 6, lockAxis: true,
        onDragStart: () => { dragged.current = true; r.pace = 0; },
        onDrag: (o) => { if (o.axis !== "y") { r.x += o.deltaX; r.pace = 0; } },
        onDragEnd: () => setTimeout(() => { dragged.current = false; }, 60),
      }));
      const tick = (_: number, dt: number) => {
        if (!live) return;
        boost *= 0.95;
        for (const r of rows) {
          const span = r.el.scrollWidth / 2;
          const rest = r.el.matches(":hover") || r.el.querySelector(":focus-visible") ? 0 : 1;
          r.pace += (rest - r.pace) * 0.08;
          r.x = gsap.utils.wrap(-span, 0, r.x + r.dir * (0.035 * dt) * (1 + boost) * r.pace);
          const wide = r.el.parentElement?.clientWidth ?? 1;
          bend(r, wide, (1.3 + boost * 0.09) / wide);
        }
      };
      gsap.ticker.add(tick);
      return () => { gsap.ticker.remove(tick); st.kill(); drags.forEach((d) => d.kill()); ro.disconnect(); root.current?.removeEventListener("focusin", onFocus); rows.forEach((r) => r.cells.forEach((c) => { c.li.style.transform = c.li.style.visibility = ""; })); };
    });
  }, { scope: root });

  const cell = (p: Picture, copy: boolean) => (
    <li key={p.src.id + copy} aria-hidden={copy || undefined} className="h-full shrink-0 pr-[5px]">
      <button type="button" tabIndex={copy ? -1 : 0} aria-label={`Enlarge: ${p.alt}`} onClick={() => !dragged.current && open(all, all.indexOf(p))} className="group block h-full overflow-hidden outline-offset-[-6px] focus-visible:text-ivory" style={{ aspectRatio: `${p.src.width} / ${p.src.height}` }}>
        <Photo src={p.src} alt="" sizes="(min-width: 1024px) 62vw, 100vw" draggable={false} className="size-full object-cover transition-transform duration-700 ease-open group-hover:scale-[1.04]" />
      </button>
    </li>
  );

  return (
    <section ref={root} id="moments" aria-labelledby="moments-title" className="frame lg:grid-rows-[auto_minmax(0,1fr)_minmax(0,1fr)]">
      <div className="tile flex flex-wrap items-center justify-between gap-x-10 gap-y-2 bg-gold !py-4">
        <Rise id="moments-title" className="h-lg">Amnaya Moments</Rise>
        <a href={links.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-coffee">@amnayaresorts</a>
      </div>
      {moments.map((row, n) => (
        <div key={n} className="h-[210px] touch-pan-y select-none overflow-x-auto overflow-y-hidden [scrollbar-width:none] motion-safe:overflow-x-hidden motion-safe:[perspective:max(70vw,500px)] lg:h-auto lg:min-h-0">
          <ul data-row className="flex h-full w-max [transform-style:preserve-3d]">{row.map((p) => cell(p, false))}{row.map((p) => cell(p, true))}</ul>
        </div>
      ))}
      {element}
    </section>
  );
}
