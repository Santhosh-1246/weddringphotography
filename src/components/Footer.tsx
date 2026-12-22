"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail } from "lucide-react";
import InstagramIcon from "@/components/InstagramIcon";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Portfolio", href: "/weddings" },
  { label: "Wedding Films", href: "/#films" },
  { label: "Contact", href: "/#contact" },
];

const SERVICE_LINKS = [
  "Wedding Photography",
  "Cinematography",
  "Candid Moments",
  "Pre-Wedding",
  "Destination Weddings",
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-white text-[#1a1a1a] pt-20 pb-10 border-t-2 border-[#d0021b]">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10 pb-16">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-block" aria-label="Weddring Photography Home">
              <Image
                src="/brand/logo-full-dark.webp"
                alt="Weddring Photography Logo"
                width={720}
                height={347}
                className="w-40 sm:w-44 h-auto object-contain"
              />
            </Link>
            <p className="text-[#6b6b6b] text-sm leading-relaxed max-w-xs font-light">
              We capture your emotions, not just images. Premium wedding storytelling based in Chennai, available worldwide.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/weddring_photographz?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Weddring Photography on Instagram"
                className="w-11 h-11 rounded-full border border-[#e9e4df] flex items-center justify-center text-[#1a1a1a] hover:text-white hover:bg-[#d0021b] hover:border-[#d0021b] transition-all"
              >
                <InstagramIcon size={17} strokeWidth={1.5} />
              </a>
              <span className="text-[11px] tracking-[0.22em] uppercase text-[#6b6b6b]">
                @weddring_photographz
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="eyebrow text-[#d0021b] mb-6">Explore</h4>
            <ul className="space-y-3">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="link-underline text-sm text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors font-light"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h4 className="eyebrow text-[#d0021b] mb-6">Services</h4>
            <ul className="space-y-3">
              {SERVICE_LINKS.map((item) => (
                <li key={item}>
                  <Link
                    href="/#services"
                    className="link-underline text-sm text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors font-light"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="eyebrow text-[#d0021b] mb-6">Studio</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={16} strokeWidth={1.5} className="text-[#d0021b] mt-1 shrink-0" />
                <span className="text-sm text-[#6b6b6b] font-light leading-relaxed">
                  Madipakkam, Chennai, Tamil Nadu, India
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} strokeWidth={1.5} className="text-[#d0021b] shrink-0" />
                <a
                  href="tel:+917448845078"
                  className="text-sm text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors font-light"
                >
                  +91 744 884 5078
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} strokeWidth={1.5} className="text-[#d0021b] shrink-0" />
                <a
                  href="mailto:weddringphotographz@gmail.com"
                  className="text-sm text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors font-light break-all"
                >
                  weddringphotographz@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#e9e4df] flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
          <p className="text-xs text-[#6b6b6b] font-light tracking-wide">
            © {new Date().getFullYear()} Weddring Photography. All rights reserved.
          </p>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#6b6b6b]/80">
            Chennai &bull; Worldwide
          </p>
        </div>
      </div>
    </footer>
  );
}
