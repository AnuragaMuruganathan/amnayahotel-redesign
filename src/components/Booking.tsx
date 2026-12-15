"use client";

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { addDays, addMonths, formatEngine, formatLong, isSameDay, monthGrid, nightsBetween, startOfToday } from "@/lib/dates";
import { bookingUrl, kuta, promoCode } from "@/data/site";
import { Petals } from "./Petals";

type BookingState = {
  checkIn: Date | null; checkOut: Date | null; promo: string;
  setPromo: (v: string) => void; pick: (d: Date) => void; open: () => void; submit: () => void;
};
const Ctx = createContext<BookingState | null>(null);

export function useBooking() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBooking must be used inside BookingProvider");
  return ctx;
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [checkIn, setIn] = useState<Date | null>(null);
  const [checkOut, setOut] = useState<Date | null>(null);
  const [promo, setPromo] = useState("");
  const [isOpen, setOpen] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  const open = useCallback(() => {
    setOpen(true);
    setError("");
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const pick = useCallback((d: Date) => {
    setError("");
    if (checkIn && !checkOut && d > checkIn) setOut(d);
    else { setIn(d); setOut(null); }
  }, [checkIn, checkOut]);

  const submit = useCallback(() => {
    if (!checkIn || !checkOut) {
      open();
      setError(checkIn ? "Choose your check-out date." : "Choose your check-in and check-out dates.");
      return;
    }
    window.open(bookingUrl(formatEngine(checkIn), formatEngine(checkOut), promo.trim()), "_blank", "noopener");
  }, [checkIn, checkOut, promo, open]);

  const value = useMemo(() => ({ checkIn, checkOut, promo, setPromo, pick, open, submit }), [checkIn, checkOut, promo, pick, open, submit]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <dialog
        ref={dialog} aria-labelledby="booking-title" onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="h-dvh w-full overflow-y-auto bg-coffee text-ivory sm:h-fit sm:max-h-[94dvh] sm:w-[min(820px,94vw)]"
      >
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 0.8, 0.24, 1] }}>
            <BookingPanel error={error} onClose={() => dialog.current?.close()} />
          </motion.div>
        )}
      </dialog>
    </Ctx.Provider>
  );
}

function BookingPanel({ error, onClose }: { error: string; onClose: () => void }) {
  const { checkIn, checkOut, submit } = useBooking();
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  return (
    <div className="p-5 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="booking-title" className="h-md">Book your stay in Kuta</h2>
          <p aria-live="polite" className="mt-1 text-gold-light">
            {checkIn ? `${formatLong(checkIn)} to ${checkOut ? `${formatLong(checkOut)}, ${nights} ${nights === 1 ? "night" : "nights"}` : "…"}` : "Choose your check-in day, then your check-out day."}
          </p>
        </div>
        <button type="button" onClick={onClose} className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center" aria-label="Close booking">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
      </div>
      <Calendar />
      {error && <p role="alert" className="mt-4 bg-gold px-4 py-2 text-coffee">{error}</p>}
      <div className="mt-5 grid gap-[5px] sm:grid-cols-[1fr_auto] sm:items-end">
        <PromoField />
        <button type="button" onClick={submit} className="btn btn-gold min-h-[3.625rem]">Check availability</button>
      </div>
      <p className="mt-4 text-base leading-snug text-gold-light">
        You choose your room and number of guests on the next page, which opens in a new tab. Prefer to talk?{" "}
        <a className="underline underline-offset-4" href={kuta.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp us</a>.
      </p>
    </div>
  );
}

export function PromoField() {
  const { promo, setPromo } = useBooking();
  const id = useId();
  const applied = promo === promoCode;
  return (
    <div className="relative">
      <label htmlFor={id} className="pointer-events-none absolute left-[0.95rem] top-2 text-base leading-none text-gold-light">Promo code</label>
      <input
        id={id} name="promo" value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} autoComplete="off" spellCheck={false}
        className="field bg-transparent pb-1 pr-40 pt-6 text-[1.1rem] outline-offset-2"
      />
      <button
        type="button" onClick={() => setPromo(applied ? "" : promoCode)}
        className="absolute right-2 top-1/2 min-h-11 -translate-y-1/2 px-2 font-display text-base text-gold-light hover:text-ivory"
      >
        {applied ? "Remove code" : `Use ${promoCode}`}
      </button>
    </div>
  );
}

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function Calendar() {
  const { checkIn, checkOut, pick } = useBooking();
  const [today] = useState(startOfToday);
  const [month, setMonth] = useState(() => { const d = checkIn ?? today; return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [focus, setFocus] = useState(() => checkIn ?? today);
  const [hover, setHover] = useState<Date | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const canGoBack = month > first;
  const end = checkOut ?? (checkIn && hover && hover > checkIn ? hover : null);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>('[data-focus="true"]')?.focus();
  }, [focus, month]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(e.key in step)) return;
    e.preventDefault();
    const next = addDays(focus, step[e.key]);
    if (next < today) return;
    moved.current = true;
    setFocus(next);
    const m = new Date(next.getFullYear(), next.getMonth(), 1);
    const twoMonths = window.matchMedia("(min-width: 640px)").matches;
    if (m < month) setMonth(m);
    else if (m > addMonths(month, twoMonths ? 1 : 0)) setMonth(twoMonths ? addMonths(m, -1) : m);
  };

  return (
    <div ref={grid} onKeyDown={onKeyDown} onMouseLeave={() => setHover(null)} className="relative mt-5 grid gap-8 sm:grid-cols-2">
      <button type="button" disabled={!canGoBack} onClick={() => setMonth(addMonths(month, -1))} aria-label="Previous month"
        className="absolute left-0 top-0 z-10 grid size-11 place-items-center disabled:opacity-30"><Chevron className="rotate-180" /></button>
      <button type="button" onClick={() => setMonth(addMonths(month, 1))} aria-label="Next month"
        className="absolute right-0 top-0 z-10 grid size-11 place-items-center"><Chevron /></button>
      {[month, addMonths(month, 1)].map((m, i) => (
        <div key={i} className={i === 1 ? "hidden sm:block" : undefined}>
          <h3 className="grid h-11 place-items-center text-xl" aria-live="polite">{m.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3>
          <div className="grid grid-cols-7 text-center">
            {WEEK.map((w) => <span key={w} aria-hidden="true" className="py-1 text-base text-gold-light">{w}</span>)}
            {monthGrid(m).map((d, n) => {
              if (!d) return <span key={n} />;
              const past = d < today;
              const edge = isSameDay(d, checkIn) || isSameDay(d, checkOut);
              const within = checkIn && end && d > checkIn && d < end;
              return (
                <button
                  key={n} type="button" disabled={past} tabIndex={isSameDay(d, focus) ? 0 : -1} data-focus={isSameDay(d, focus)}
                  aria-pressed={edge} aria-label={formatLong(d)}
                  onClick={() => { setFocus(d); pick(d); }} onMouseEnter={() => setHover(d)}
                  className={`h-11 text-lg tabular-nums transition-colors duration-150 disabled:cursor-default disabled:opacity-35 ${edge ? "bg-gold text-coffee" : within ? "bg-gold/25" : "enabled:hover:bg-gold/40"}`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Chevron({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={`size-6 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M9 4.5l7.5 7.5L9 19.5" /></svg>;
}

export function HeroBooking() {
  const { checkIn, checkOut, open, submit } = useBooking();
  const cell = (label: string, d: Date | null) => (
    <button type="button" onClick={open} className="field">
      <span className="block text-base leading-none text-gold-light">{label}</span>
      <span className="mt-1 block text-[1.1rem]">{d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Choose a date"}</span>
    </button>
  );
  return (
    <div className="grid gap-[5px]">
      <div className="grid grid-cols-2 gap-[5px]">{cell("Check-in", checkIn)}{cell("Check-out", checkOut)}</div>
      <PromoField />
      <button type="button" onClick={submit} className="btn btn-gold w-full">Check availability <Petals className="size-5" /></button>
      <p className="text-base text-gold-light">Book directly and get our best rate guaranteed.</p>
    </div>
  );
}

export function BookButton({ className = "btn btn-gold", children = "Book your stay" }: { className?: string; children?: ReactNode }) {
  const { open } = useBooking();
  return <button type="button" onClick={open} className={className}>{children}</button>;
}
