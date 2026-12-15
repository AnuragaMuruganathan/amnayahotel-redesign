"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { can3D, whenWelcome } from "@/lib/can3d";
import { useNear } from "@/lib/useNear";
import type { Build } from "@/three/stage";

type Props<A> = {
  /** Brings in the scene. Three.js is only downloaded when the first scene comes near the screen. */
  load: () => Promise<Build<A>>;
  onReady?: (api: A) => void;
  /** Also runs when the device cannot show 3D, so the flat version can play. */
  onFlat?: () => void;
  className?: string; children?: ReactNode;
};

/** Holds one 3D scene. Its children are the flat version, or labels that lie on top. */
export function Stage<A>({ load, onReady, onFlat, className, children }: Props<A>) {
  const host = useRef<HTMLDivElement>(null);
  const near = useNear(host);
  const start = useEffectEvent(async (el: HTMLElement, alive: () => boolean) => {
    const build = await load();
    if (!alive()) return null;
    const handle = build(el, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    onReady?.(handle.api);
    return handle;
  });
  const flat = useEffectEvent(() => onFlat?.());

  useEffect(() => {
    const el = host.current;
    if (!near || !el) return;
    if (!can3D()) { flat(); return; }
    let alive = true, dispose: (() => void) | undefined;
    const run = () => { start(el, () => alive).then((h) => { dispose = h?.dispose; if (!alive) dispose?.(); }).catch(() => flat()); };
    const stop = whenWelcome(run);
    return () => { alive = false; stop(); dispose?.(); };
  }, [near]);

  return <div ref={host} className={className}>{children}</div>;
}
