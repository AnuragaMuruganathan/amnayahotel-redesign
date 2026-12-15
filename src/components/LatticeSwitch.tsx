"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { latticePath, sweep } from "@/lib/lattice";
import type { Picture } from "@/data/content";
import type { ScreenApi } from "@/three/screen";
import { Photo } from "./Photo";
import { Stage } from "./Stage";

type Props = {
  photo: Picture; sizes: string; className?: string; preload?: boolean;
  /** Keeps a half-open screen standing on the left side of the photo. */
  standing?: boolean;
  onScreen?: (mode: "solid" | "flat") => void;
};

const shutters = () => import("@/three/screen").then((m) => m.build(false));
const standingScreen = () => import("@/three/screen").then((m) => m.build(window.matchMedia("(min-width: 1024px)").matches));

/** Shows one photo. To change it, a wall of 3D shutters closes over the old photo and opens on the new one. */
export function LatticeSwitch({ photo, sizes, className, preload, standing, onScreen }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const screen = useRef<ScreenApi>(null);
  const [shown, setShown] = useState(photo);
  const [loaded, setLoaded] = useState<string | null>(null);
  const changing = shown.src.id !== photo.src.id;
  const ready = loaded === photo.src.id;

  useEffect(() => {
    if (!changing || !ready) return;
    const el = top.current;
    const host = box.current;
    if (!el || !host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setShown(photo));
      return () => cancelAnimationFrame(id);
    }
    if (screen.current) {
      // The old photo ends exactly where the shutters are closed.
      const stop = screen.current.sweep((f) => {
        el.style.clipPath = `polygon(${(f / 0.75) * 100}% 0, 300% 0, 300% 100%, ${((f - 0.25) / 0.75) * 100}% 100%)`;
      }, () => setShown(photo));
      return () => { stop(); el.style.clipPath = ""; };
    }
    const { width, height } = host.getBoundingClientRect();
    const petal = Math.max(70, width / 9);
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1, duration: 0.95, ease: "power1.inOut",
      onUpdate: () => {
        el.style.clipPath = `path("${latticePath(width, height, petal, sweep(width, height, state.p)) || "M0 0Z"}")`;
      },
      onComplete: () => setShown(photo),
    });
    return () => {
      tween.kill();
      el.style.clipPath = "";
    };
  }, [changing, ready, photo]);

  // Layers are keyed by photo, so the new photo stays mounted when the old one is removed.
  const layers = changing ? [photo, shown] : [photo];
  return (
    <div ref={box} className={`relative overflow-hidden ${className ?? ""}`}>
      {layers.map((layer, i) => {
        const outgoing = changing && i === 1;
        return (
          <div key={layer.src.id} ref={outgoing ? top : undefined} aria-hidden={outgoing || undefined} className="absolute inset-0">
            <Photo src={layer.src} alt={outgoing ? "" : layer.alt} sizes={sizes} position={layer.position} preload={preload && !changing} eager={changing}
              onLoad={() => setLoaded(layer.src.id)} className="size-full object-cover" />
          </div>
        );
      })}
      <Stage<ScreenApi> load={standing ? standingScreen : shutters} className="pointer-events-none absolute inset-0"
        onReady={(api) => { screen.current = api; onScreen?.("solid"); }} onFlat={() => onScreen?.("flat")} />
    </div>
  );
}
