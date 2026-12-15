import type { Metadata } from "next";
import { Bloom } from "@/components/Bloom";
import { Dining } from "@/components/Dining";
import { Hero } from "@/components/Hero";
import { HoursChart } from "@/components/HoursChart";
import { KutaMap } from "@/components/KutaMap";
import { Moments } from "@/components/Moments";
import { Photo } from "@/components/Photo";
import { Reviews } from "@/components/Reviews";
import { Rise } from "@/components/Rise";
import { FallingPetals, FamilyFlower } from "@/components/Scenes";
import { Rooms } from "@/components/Rooms";
import { Unveil } from "@/components/Unveil";
import { img } from "@/data/images";
import { kuta, links, nusaDua } from "@/data/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const cover = "size-full object-cover";

export default function Home() {
  return (
    <>
      <Hero />

      <section id="story" aria-labelledby="story-title" className="frame sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2">
        <Unveil className="aspect-[4/3] sm:col-span-2 lg:col-span-6 lg:row-span-2 lg:aspect-auto" colour="text-coffee">
          <Photo src={img.team} alt="Five members of the Amnaya team laughing in front of a carved Balinese door" sizes="(min-width: 1024px) max(50vw, 135vh), 110vw" position="42% 50%" className={cover} />
        </Unveil>
        <div className="tile flex flex-col justify-center bg-coffee text-ivory sm:col-span-2 lg:col-span-6">
          <FamilyFlower />
          <Rise id="story-title" className="relative h-xl max-w-[62%] lg:[@media(max-height:800px)]:text-[2.7rem]">Amnaya is Sanskrit for family</Rise>
          <p className="relative mt-4 max-w-[min(34ch,62%)] max-sm:max-w-none">It also means a place to call home. We look after every stay that way, with a genuine Balinese smile.</p>
        </div>
        <Unveil className="aspect-[4/5] sm:col-span-1 lg:col-span-2 lg:aspect-auto" petals={3}>
          <Photo src={img.momentFamily} alt="A family walking along the white wall beside the pool" sizes="(min-width: 1024px) max(17vw, 42vh), 100vw" position="50% 62%" className={cover} />
        </Unveil>
        <div className="tile bg-stone !py-3 sm:col-span-1 lg:col-span-4"><Reviews /></div>
      </section>

      <Rooms />
      <Dining />

      <section id="spa" aria-labelledby="spa-title" className="frame lg:grid-cols-[4fr_5fr_3fr]">
        <FallingPetals />
        <div className="tile flex flex-col items-center justify-center gap-6 bg-stone text-center lg:col-start-1 lg:row-start-1">
          <Photo src={img.bhava} alt="Bhava Spa" sizes="160px" className="h-[clamp(170px,30vh,250px)] w-auto" />
          <div>
            <Rise id="spa-title" className="h-lg">Rest, body and mind</Rise>
            <p className="mx-auto mt-3 max-w-[32ch]">Asian healing traditions, with fresh herbs and flowers prepared onsite. Open 10 AM to 10 PM.</p>
          </div>
          <div className="flex w-full max-w-md flex-wrap justify-center gap-[5px] *:flex-1 *:whitespace-nowrap">
            <a href="https://wa.me/62895410912768" target="_blank" rel="noopener noreferrer" className="btn btn-coffee">Book on WhatsApp</a>
            <a href={links.bhava} target="_blank" rel="noopener noreferrer" className="btn btn-line">Treatments</a>
          </div>
        </div>
        <Bloom className="col-start-1 row-start-2 aspect-square bg-gold lg:col-start-2 lg:row-start-1 lg:aspect-auto">
          <Photo src={img.spa} alt="A Bhava Spa therapist preparing a flower bath" sizes="(min-width: 1024px) max(42vw, 135vh), 150vw" position="66% 50%" className={cover} />
        </Bloom>
        <Unveil className="col-start-1 row-start-3 aspect-[3/2] lg:col-start-3 lg:row-start-1 lg:aspect-auto" colour="text-coffee" petals={3}>
          <Photo src={img.spaRitual} alt="Warm water poured from a coconut ladle beside clay jars" sizes="(min-width: 1024px) max(25vw, 135vh), 110vw" position="63% 50%" className={cover} />
        </Unveil>
      </section>

      <Moments />

      <section id="services" aria-labelledby="services-title" className="frame lg:grid-cols-[8fr_4fr] lg:grid-rows-[minmax(0,1fr)_auto]">
        <div className="tile flex flex-col bg-coffee text-ivory lg:row-span-2">
          <Rise id="services-title" className="h-lg mb-2">Open today</Rise>
          <HoursChart />
        </div>
        <Unveil className="aspect-[3/2] lg:aspect-auto" colour="text-stone" petals={4}>
          <Photo src={img.housekeeping} alt="A housekeeper folding a towel into an elephant on a guest bed" sizes="(min-width: 1024px) max(34vw, 130vh), 100vw" position="38% 50%" className={cover} />
        </Unveil>
        <dl className="tile grid grid-cols-3 gap-3 bg-gold !py-5">
          {[["0", "Front desk"], ["708", "Dining"], ["710", "Spa"]].map(([n, k]) => (
            <div key={k} className="flex flex-col-reverse"><dt className="leading-tight">{k}</dt><dd className="whitespace-nowrap font-display text-[clamp(1.3rem,1.9vw,1.9rem)] leading-tight">Dial {n}</dd></div>
          ))}
        </dl>
      </section>

      <section id="contact" aria-labelledby="contact-title" className="frame frame-last lg:grid-cols-[4fr_4fr_4fr]">
        <div className="tile flex flex-col justify-center gap-5 bg-stone">
          <div>
            <Rise id="contact-title" className="h-lg">Find us in Kuta</Rise>
            <p className="mt-3 max-w-[34ch]">{kuta.street}. Kuta Beach is a short walk and the airport is 4 km away.</p>
            <p className="mt-2">Check-in from 3 PM, check-out until 12 PM.</p>
          </div>
          <div className="flex flex-wrap gap-[5px] *:flex-1 *:whitespace-nowrap">
            <a href={kuta.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-coffee">WhatsApp us</a>
            <a href={kuta.directions} target="_blank" rel="noopener noreferrer" className="btn btn-line">Get directions</a>
          </div>
        </div>
        <Unveil className="aspect-[1125/1290] bg-coffee lg:aspect-auto" drift={false} petals={4}>
          <KutaMap />
        </Unveil>
        <div className="relative flex flex-col">
          <Unveil className="aspect-[3/2] lg:aspect-auto lg:min-h-0 lg:flex-1" colour="text-stone" petals={4}>
            <Photo src={img.ndLobby} alt="The brick-columned lobby of Amnaya Resort Nusa Dua" sizes="(min-width: 1024px) max(34vw, 85vh), 100vw" className={cover} />
          </Unveil>
          <a href={nusaDua.booking} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 bg-gold px-tile py-4 transition-colors hover:bg-gold-light">
            <span><span className="block font-display text-[1.45rem] leading-tight">Amnaya Nusa Dua</span><span>Our sister resort by the calm beaches</span></span>
            <span className="shrink-0 font-display text-lg underline underline-offset-4">Book</span>
          </a>
        </div>
      </section>
    </>
  );
}
