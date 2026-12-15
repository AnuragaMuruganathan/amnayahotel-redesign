"use client";

import { Stage } from "./Stage";

const flower = () => import("@/three/flower").then((m) => m.default);
const petals = () => import("@/three/petals").then((m) => m.default);

/** Five petals that gather into one frangipani, beside "Sanskrit for family". */
export const FamilyFlower = () => <Stage load={flower} className="pointer-events-none absolute inset-0" />;

/** Petals for the flower bath. They fall in front of the photos and stay clear of the text. Not shown with reduced motion. */
export const FallingPetals = () => <Stage load={petals} className="pointer-events-none relative z-10 col-start-1 row-span-2 row-start-2 overflow-hidden motion-reduce:hidden lg:col-span-2 lg:col-start-2 lg:row-span-1 lg:row-start-1" />;
