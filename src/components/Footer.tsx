import Link from "next/link";
import { img } from "@/data/images";
import { kuta, links, nav } from "@/data/site";
import { Photo } from "./Photo";

const item = "inline-flex min-h-11 items-center transition-colors hover:text-gold-light lg:min-h-11";
const social = [["Instagram", links.instagram], ["Facebook", links.facebook], ["Careers", links.careers]] as const;

export function Footer() {
  return (
    <footer className="bg-coffee-deep px-tile py-6 text-ivory lg:h-(--footer-h) lg:py-0">
      <div className="flex h-full flex-col gap-5 lg:flex-row lg:items-center lg:gap-8 xl:gap-12">
        <Link href="/#home" aria-label="Amnaya Resort Kuta, back to the top" className="w-fit shrink-0"><Photo src={img.logoKuta} alt="Amnaya Kuta" sizes="110px" className="h-[104px] w-auto lg:h-[120px]" /></Link>
        <div className="flex-1">
          <div className="flex flex-col gap-x-6 lg:flex-row lg:justify-between">
            <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-7 lg:gap-x-5 xl:gap-x-7 font-display text-(length:--nav-size)">{nav.map((l) => <li key={l.href}><Link className={item} href={`/${l.href}`}>{l.label}</Link></li>)}</ul></nav>
            <ul className="flex flex-wrap gap-x-7 lg:gap-x-5 xl:gap-x-7 font-display text-(length:--nav-size)">{social.map(([k, h]) => <li key={k}><a className={item} href={h} target="_blank" rel="noopener noreferrer">{k}</a></li>)}</ul>
          </div>
          <div className="flex flex-col gap-x-6 text-gold-light lg:flex-row lg:justify-between">
            <ul className="flex flex-wrap gap-x-7">
              <li><a className={item} href={kuta.phoneHref}>{kuta.phone}</a></li>
              <li><a className={item} href={`mailto:${kuta.email}`}>{kuta.email}</a></li>
            </ul>
            <p className="self-center text-base max-lg:self-start">© 2026 PT Tibi Modern Sentosa, managed by <a className={`${item} underline underline-offset-4`} href={links.impi} target="_blank" rel="noopener noreferrer">impi Hotels</a></p>
          </div>
        </div>
      </div>
    </footer>
  );
}
