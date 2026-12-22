import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import { IntroProvider } from "@/components/IntroContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://weddringphotography.com";

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "WEDDRING PHOTOGRAPHY | We capture your emotions, not images!",
    template: "%s | WEDDRING PHOTOGRAPHY",
  },
  description:
    "Luxury wedding photography and cinematography brand based in Madipakkam, Chennai, India. Premium wedding storytelling, candid photography, destination weddings, and pre-wedding shoots.",
  keywords: [
    "wedding photography Chennai",
    "luxury wedding photographer India",
    "candid wedding photography",
    "wedding cinematography Chennai",
    "destination wedding photographer",
    "Weddring Photography",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "WEDDRING PHOTOGRAPHY",
    title: "WEDDRING PHOTOGRAPHY | We capture your emotions, not images!",
    description:
      "Luxury wedding photography and cinematography studio based in Chennai, India.",
    images: [
      {
        url: "/images/optimized/hero2.webp",
        width: 1920,
        height: 1280,
        alt: "Weddring Photography — Traditional South Indian wedding celebration",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WEDDRING PHOTOGRAPHY | Luxury Wedding Storytelling",
    description:
      "We capture your emotions, not images! Based in Chennai, available worldwide.",
    images: ["/images/optimized/hero2.webp"],
  },
  alternates: {
    canonical: "/",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "Photographer"],
  name: "WEDDRING PHOTOGRAPHY",
  description:
    "Luxury wedding photography and cinematography brand based in Chennai, India. We capture your emotions, not images!",
  url: SITE_URL,
  telephone: "+917448845078",
  email: "weddringphotographz@gmail.com",
  image: `${SITE_URL}/images/optimized/hero2.webp`,
  logo: `${SITE_URL}/brand/logo-full-dark.png`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Madipakkam",
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
  areaServed: ["Chennai", "Tamil Nadu", "Goa", "Bangalore", "India", "Worldwide"],
  sameAs: [
    "https://www.instagram.com/weddring_photographz?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} ${playfair.variable}`}
    >
      <body
        className="font-sans bg-white text-[#1a1a1a] antialiased overflow-x-clip"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <IntroProvider>
          <Preloader />
          <SmoothScroll>
            <Navbar />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <FloatingContact />
          </SmoothScroll>
        </IntroProvider>
      </body>
    </html>
  );
}
