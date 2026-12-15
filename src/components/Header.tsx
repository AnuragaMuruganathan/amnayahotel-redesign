"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { img } from "@/data/images";
import { kuta, nav } from "@/data/site";
import { BookButton } from "./Booking";
import { LatticeScreen } from "./LatticeScreen";
import { Photo } from "./Photo";

export function Header() {
  const [menu, setMenu] = useState(false);
  const [current, setCurrent] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  // The menu underline follows the section in the middle of the screen.
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setCurrent(`#${e.target.id}`); }), { rootMargin: "-50% 0px -49% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menu) return;
    const button = toggle.current;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); button?.focus(); } };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setMenu(false);
    const behind = document.querySelectorAll<HTMLElement>("#content, footer");
    document.documentElement.style.overflow = "hidden";
    behind.forEach((el) => { el.inert = true; });
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      behind.forEach((el) => { el.inert = false; });
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [menu]);

  // On phones the menu closes first, then the page moves to the section.
  const go = (e: React.MouseEvent, href: string) => {
    const target = document.querySelector(href);
    setMenu(false);
    if (!target) return;
    e.preventDefault();
    history.pushState(null, "", href);
    setTimeout(() => target.scrollIntoView(), 60);
  };

  return (
    <header className="sticky top-0 z-50 h-(--header-h) bg-coffee text-ivory">
      <div className="flex h-full items-center justify-between gap-6 px-tile">
        <Link href="/#home" aria-label="Amnaya Resort Kuta, home" className="shrink-0" onClick={() => setMenu(false)}>
          <Photo src={img.logoKuta} alt="Amnaya Kuta" sizes="60px" eager className="h-[56px] w-auto lg:h-[64px]" />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-6 font-display text-(length:--nav-size) xl:gap-9">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={`/${n.href}`} aria-current={current === n.href ? "location" : undefined} className="relative flex min-h-11 items-center transition-colors hover:text-gold-light">
                  {n.label}
                  {current === n.href && <motion.span layoutId="here" aria-hidden="true" transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 0.8, 0.24, 1] }} className="absolute inset-x-0 bottom-1 h-[2px] bg-gold" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <BookButton className="btn btn-gold min-h-12 px-5 lg:px-7">Book</BookButton>
          <button ref={toggle} type="button" className="-mr-2 grid size-12 place-items-center lg:hidden" aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu(!menu)}>
            <span aria-hidden="true" className="relative block h-3.5 w-7">
              <span className={`absolute inset-x-0 top-0 h-[2px] bg-current transition-transform duration-300 ${menu ? "translate-y-1.5 rotate-45" : ""}`} />
              <span className={`absolute inset-x-0 bottom-0 h-[2px] bg-current transition-transform duration-300 ${menu ? "-translate-y-1.5 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.div id="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-var(--header-h))] overflow-y-auto bg-gold text-coffee lg:hidden">
            <LatticeScreen opensTo="down" width={390} height={120} petal={39} className="w-full text-coffee" />
            <nav aria-label="Mobile" className="px-tile pb-8 pt-1">
              <ul className="font-display text-[1.9rem] leading-tight">
                {nav.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.3 }}>
                    <a href={`/${n.href}`} onClick={(e) => go(e, n.href)} className="flex min-h-13 items-center">{n.label}</a>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-[5px]">
                <a className="btn btn-coffee" href={kuta.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                <a className="btn btn-line" href={kuta.phoneHref}>{kuta.phone}</a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
