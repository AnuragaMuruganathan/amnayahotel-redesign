import Link from "next/link";
import { LatticeScreen } from "@/components/LatticeScreen";

export default function NotFound() {
  return (
    <section className="frame frame-last">
      <div className="relative flex min-h-[460px] flex-col justify-end overflow-clip bg-gold p-tile lg:min-h-0">
        <LatticeScreen opensTo="down" width={1440} height={240} petal={96} className="absolute inset-x-0 top-0 h-[clamp(120px,38vh,300px)] w-full text-coffee" />
        <h1 className="h-lg">We can’t find that page</h1>
        <p className="mt-2">The link may be old or mistyped.</p>
        <div className="mt-5"><Link href="/" className="btn btn-coffee">Home page</Link></div>
      </div>
    </section>
  );
}
