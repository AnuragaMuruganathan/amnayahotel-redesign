export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.amnayahotel.com";

export const kuta = {
  name: "Amnaya Resort Kuta",
  street: "Jalan Kartika Plaza Gang Puspa Ayu No. 99",
  area: "Kuta, Bali 80361, Indonesia",
  phone: "+62 361 755 380",
  phoneHref: "tel:+62361755380",
  fax: "+62 361 755 328",
  whatsapp: "+62 895 4296 66000",
  whatsappHref: "https://wa.me/62895429666000",
  email: "guestexperience.kuta@amnayahotel.com",
  directions: "https://www.google.com/maps/search/?api=1&query=Amnaya+Resort+Kuta",
  bookingId: "amnaya-resort-kuta",
} as const;

export const nusaDua = {
  name: "Amnaya Resort Nusa Dua",
  street: "Jalan Pratama No. 87",
  area: "Tanjung Benoa, Nusa Dua, Bali 80363, Indonesia",
  phone: "+62 361 477 3380",
  phoneHref: "tel:+623614773380",
  whatsapp: "+62 812 3976 6345",
  whatsappHref: "https://wa.me/6281239766345",
  email: "guestexperience.nusadua@amnayahotel.com",
  directions: "https://www.google.com/maps/search/?api=1&query=Amnaya+Resort+Nusa+Dua",
  booking: "https://www.e1-booking.com/booking/booking-page.php?id=1247",
} as const;

export const links = {
  instagram: "https://www.instagram.com/amnayaresorts",
  facebook: "https://www.facebook.com/amnayahotelsandresorts",
  careers: "https://impihotels.com/careers",
  impi: "https://impihotels.com/",
  sukunReserve: "https://cho.pe/sukunkuta.web",
  sukunNusaDuaReserve: "https://cho.pe/sukunrestaurant.web",
  sukunWhatsapp: "https://wa.me/62887433378460",
  menuMegibung: "https://canva.link/pirr7i558tiiz8w",
  menuBreakfast: "https://canva.link/l7ey9wnea8gblxx",
  menuLunch: "https://canva.link/98hjt5147nlslbl",
  menuDrinks: "https://www.canva.com/design/DAHAh0y7peY/MYuOstffvVEfyTi6HFR3Wg/view",
  menuRoomService: "https://www.canva.com/design/DAG1ogDn9rE/6x2R0O2mX3szZmuQWIy1vg/view",
  saleable: "https://www.canva.com/design/DAFXQDU56CQ/Mw-UxzDBRWNOVPJend9HDQ/view",
  activities: "https://www.canva.com/design/DAGGY6xGHdw/CcRYRKmt6sa1XGhPWiVOkg/watch",
  bhava: "https://www.bhavaspa.com/",
} as const;

export const nav = [
  { href: "#story", label: "Story" },
  { href: "#rooms", label: "Rooms" },
  { href: "#dining", label: "Dining" },
  { href: "#spa", label: "Spa" },
  { href: "#moments", label: "Moments" },
  { href: "#services", label: "Services" },
  { href: "#contact", label: "Contact" },
] as const;

export const promoCode = "SPECIALOFFER";

/** The booking engine reads dates and a promo code. Guests and rooms are chosen on its next page. */
export function bookingUrl(checkIn: string, checkOut: string, promo: string) {
  const q = new URLSearchParams({ checkin: checkIn, checkout: checkOut, id: kuta.bookingId, promo });
  return `https://www.e1-booking.com/widget?${q}`;
}
