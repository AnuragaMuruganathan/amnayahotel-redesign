"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useNear } from "@/lib/useNear";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** A heading whose lines rise out of their own baseline, once, when it comes into view. */
export function Rise({ as: Tag = "h2", children, className, id }: { as?: "h1" | "h2"; children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const near = useNear(ref);
  useGSAP(() => {
    if (!near) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const split = SplitText.create(ref.current, {
        type: "lines", mask: "lines", autoSplit: true, aria: "none",
        onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 0.9, stagger: 0.09, ease: "power3.out", scrollTrigger: { trigger: ref.current, start: "top 88%", once: true } }),
      });
      return () => split.revert();
    });
  }, { scope: ref, dependencies: [near] });
  return <Tag ref={ref} id={id} className={className}>{children}</Tag>;
}
