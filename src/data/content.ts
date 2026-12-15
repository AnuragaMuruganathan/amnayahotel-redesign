import { img, type Img } from "./images";
import { links } from "./site";

export type Picture = { src: Img; alt: string; position?: string };

export const heroPhotos: (Picture & { name: string })[] = [
  { name: "The pool", src: img.pool, alt: "The long turquoise pool at Amnaya Resort Kuta, ending at a tower covered in a six-petal mosaic", position: "46% 40%" },
  { name: "Poolside", src: img.poolside, alt: "Two sun loungers beside the pool in front of a carved Balinese door", position: "62% 50%" },
  { name: "Sukun Restaurant", src: img.sukunWide, alt: "Sukun Restaurant with woven lamps, palms and flower motifs on the wall", position: "50% 60%" },
];

export type Room = { name: string; sqm: number; beds: string; outside: string; photos: Picture[] };

export const rooms: Room[] = [
  { name: "Deluxe Room", sqm: 45, beds: "Double or twin", outside: "Balcony with daybed", photos: [
    { src: img.deluxeBeds, alt: "Deluxe Room with twin beds, lit cove ceiling and balcony doors", position: "40% 50%" },
    { src: img.deluxeKing, alt: "Deluxe Room with a king bed facing the glass-walled bathroom" },
    { src: img.deluxeDesk, alt: "Deluxe Room bed, desk and ocean mural wall" },
  ] },
  { name: "Pool Access", sqm: 45, beds: "Double or twin", outside: "Courtyard terrace", photos: [
    { src: img.accessRoom, alt: "Pool Access room opening to a courtyard terrace with painted timber shutters", position: "38% 50%" },
    { src: img.accessBed, alt: "Pool Access bedroom with glass doors to the terrace" },
    { src: img.accessBath, alt: "Pool Access bathroom with a free-standing tub and timber vanity" },
  ] },
  { name: "Amnaya Room", sqm: 45, beds: "Double or twin", outside: "Balcony with daybed", photos: [
    { src: img.roomBed, alt: "Amnaya Room with king bed, open bathroom and balcony", position: "45% 50%" },
    { src: img.roomDaybed, alt: "Daybed with cushions under a carved timber panel" },
    { src: img.roomDesk, alt: "Writing desk in front of a black and white ocean mural" },
  ] },
  { name: "Junior Suite", sqm: 60, beds: "Double or twin", outside: "Breezy balcony", photos: [
    { src: img.juniorBed, alt: "Junior Suite bed and lounge with full-height doors to the balcony", position: "40% 50%" },
    { src: img.juniorView, alt: "Junior Suite bed looking towards the bathtub and garden" },
    { src: img.juniorLiving, alt: "Junior Suite living area with round table and sofa" },
  ] },
  { name: "Amnaya Suite", sqm: 100, beds: "Double", outside: "Terrace to dine on", photos: [
    { src: img.balcony, alt: "Amnaya Suite terrace with crimson walls, daybed, mosaic table and rattan lamp", position: "62% 50%" },
    { src: img.suiteLiving, alt: "Amnaya Suite living room with L-shaped sofa and balcony doors" },
    { src: img.suiteBed, alt: "Amnaya Suite bedroom with garden view" },
    { src: img.suiteBath, alt: "Amnaya Suite bathroom with free-standing tub and twin basins" },
  ] },
];

export const menus: (Picture & { name: string; text: string; href: string })[] = [
  { name: "Megibung", text: "One table of Balinese dishes, shared", href: links.menuMegibung, src: img.megibung, alt: "A Megibung feast: satay, grilled fish, rice and sambals shared on banana leaf", position: "40% 50%" },
  { name: "Breakfast", text: "Nasi Jinggo on banana leaf, from 7 AM", href: links.menuBreakfast, src: img.jinggo, alt: "Nasi Jinggo on banana leaf with sambal and fresh juice", position: "55% 50%" },
  { name: "Lunch and dinner", text: "Grilled fish, steak and fried rice", href: links.menuLunch, src: img.lunch, alt: "Steak, grilled fish and fried rice on white plates", position: "50% 38%" },
  { name: "Drinks", text: "Cocktails at the pool", href: links.menuDrinks, src: img.drinks, alt: "Blue and orange cocktails on the edge of the pool", position: "50% 62%" },
];

export const moments: [Picture[], Picture[]] = [
  [
    { src: img.momentPool, alt: "Guests resting under a fringed Balinese umbrella at the pool" },
    { src: img.momentWeaving, alt: "A guest weaving palm leaves" },
    { src: img.afternoonTea, alt: "A guest being served Balinese treats at afternoon tea" },
    { src: img.momentBar, alt: "A bartender pouring a fresh cocktail" },
    { src: img.guestReading, alt: "A guest reading on a veranda daybed" },
  ],
  [
    { src: img.momentBrick, alt: "Evening in the brick-columned restaurant at Amnaya Nusa Dua" },
    { src: img.momentServing, alt: "A team member in a lace kebaya preparing sweets" },
    { src: img.momentBreakfast, alt: "Breakfast plate with toast, mushrooms and infused tea" },
    { src: img.momentSalad, alt: "Salad with a watermelon drink" },
    { src: img.guestTea, alt: "A guest with a cup of coffee on the balcony" },
  ],
];

/** Opening hours as 24h numbers, used for the day chart. */
export const hours = [
  { name: "Front desk", from: 0, to: 24, label: "24 hours" },
  { name: "Swimming pool", from: 7, to: 19, label: "7 AM to 7 PM" },
  { name: "Sukun Restaurant", from: 7, to: 23, label: "7 AM to 11 PM" },
  { name: "Gym", from: 7, to: 22, label: "7 AM to 10 PM" },
  { name: "Bhava Spa", from: 10, to: 22, label: "10 AM to 10 PM" },
  { name: "In-room dining", from: 11, to: 23, label: "11 AM to 11 PM" },
  { name: "Afternoon tea", from: 16, to: 17, label: "4 PM to 5 PM" },
];
