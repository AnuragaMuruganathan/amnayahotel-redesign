import type { Metadata, Viewport } from "next";
import { EB_Garamond, Philosopher } from "next/font/google";
import { BookingProvider } from "@/components/Booking";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { kuta, links, siteUrl } from "@/data/site";
import "./globals.css";

// Philosopher is Amnaya's own heading face. EB Garamond is the open version of its Garamond text face.
const philosopher = Philosopher({ weight: ["400"], subsets: ["latin"], variable: "--font-philosopher", display: "swap" });
const garamond = EB_Garamond({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-garamond", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Amnaya Resort Kuta, Bali: a place to call home", template: "%s | Amnaya Resort Kuta" },
  description: "A modern-ethnic resort of 116 rooms in Kuta, Bali, 10 to 15 minutes from the airport. Sukun Restaurant, Bhava Spa and our best rate when you book directly.",
  openGraph: { type: "website", siteName: "Amnaya Resort Kuta", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#412e27", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org", "@type": "Resort", name: kuta.name, url: siteUrl, telephone: kuta.phone, email: kuta.email, numberOfRooms: 116,
  checkinTime: "15:00", checkoutTime: "12:00", sameAs: [links.instagram, links.facebook],
  address: { "@type": "PostalAddress", streetAddress: kuta.street, addressLocality: "Kuta", addressRegion: "Bali", postalCode: "80361", addressCountry: "ID" },
  geo: { "@type": "GeoCoordinates", latitude: -8.7297508, longitude: 115.1698292 },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${philosopher.variable} ${garamond.variable}`}>
      <body>
        <a href="#content" className="btn btn-gold fixed left-4 top-4 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <BookingProvider>
          <Header />
          <main id="content">{children}</main>
          <Footer />
        </BookingProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
