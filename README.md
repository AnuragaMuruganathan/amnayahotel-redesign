# Amnaya Resort Kuta website

Redesign of amnayahotel.com/kuta. Next.js (App Router), Tailwind CSS 4, GSAP, Framer Motion and Three.js.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

Set `NEXT_PUBLIC_SITE_URL` to the live address (for example `https://www.amnayahotel.com`) before building. It is used for canonical links, the sitemap and share images.

## Change content

| What | Where |
|---|---|
| Phone, email, addresses, menu links, booking link, promo code | `src/data/site.ts` |
| Rooms, menus, gallery, opening hours, hero photos | `src/data/content.ts` |
| Review scores | `src/components/Reviews.tsx` |
| Section text and order | `src/app/page.tsx` |
| Photos and logos | put the original in `_source/photos/`, list its widths in `scripts/images.mjs`, run `npm run images` |
| Colours, type sizes, spacing | top of `src/app/globals.css` |
| Redirects from the old addresses | `next.config.ts` |

## Images

`npm run images` resizes and compresses the originals into `public/img/` as WebP, in up to four widths, and writes `src/data/images.ts`. Browsers pick the width they need. Next.js image optimization is off (`images.unoptimized`), so Vercel's image quota is not used. `_source/`, `audit/`, `qa/` and `docs/` are never uploaded to Vercel.

## How it works

- **One page.** Every section is a `.frame`: one screen high on laptops, with 5px between all tiles. The space between sections is `--section-gap` in `globals.css`. The last section shares its screen with the footer.
- **The lattice.** `src/lib/lattice.ts` draws the resort's six-petal pattern as geometry. `LatticeScreen` is the carved screen at section edges, `LatticeSwitch` uses the same shape to change photos.
- **3D.** Each section has one 3D idea. The scenes are in `src/three/`, one file each, and are placed with `<Stage>`:
  - `screen.ts`: the carved screen as shutters (home, and the photo change in dining)
  - `flower.ts`: five petals that become one flower (story)
  - `floor.ts`: scale model of the room size (rooms)
  - `petals.ts`: falling petals (spa)
  - `map.ts`: relief map (contact)
  - The curved photo rows (`Moments.tsx`) and the opening-hour beams (`globals.css`) are plain CSS 3D.
- **When 3D loads.** Only when a section is near. On phones, not before the first touch or scroll. Scenes stop drawing when they are off screen. Without a graphics chip, or with data saving on, guests see a flat version instead.
- **Booking.** The calendar opens e1-booking.com in a new tab with the dates and promo code filled in. That link has no setting for guests, so guests and rooms are chosen there.
- **Motion** is switched off for visitors who ask their device for reduced motion.

The style choice, with all 120 catalogue styles scored, is in `docs/style-evaluation.md`.
The earlier 15-page version is in `_source/multi-page-site/`.
