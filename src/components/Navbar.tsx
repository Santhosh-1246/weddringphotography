"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Phone } from "lucide-react";
import { useIntro } from "@/components/IntroContext";

const LEFT_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/#about" },
];

const PORTFOLIO_DROPDOWN = [
  { name: "Galleries", href: "/weddings" },
  { name: "Selected Works", href: "/#selected-works" },
  { name: "Services", href: "/#services" },
];

const RIGHT_LINKS = [
  { name: "Wedding Films", href: "/#films" },
  { name: "Contact", href: "/#contact" },
];

const MOBILE_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/#about" },
  { name: "Galleries", href: "/weddings" },
  { name: "Wedding Films", href: "/#films" },
  { name: "Services", href: "/#services" },
  { name: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { introDone, navbarLogoReady } = useIntro();
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(false);

  const isAdminRoute = pathname.startsWith("/admin");
  const isGalleryDetailRoute = /^\/weddings\/[^/]+$/.test(pathname);
  const isHeroRoute = pathname === "/" || isGalleryDetailRoute;

  // Transparent white-text navbar ONLY at top of hero routes; crisp white frosted bar everywhere else!
  const useLightText = isHeroRoute && !isScrolled && !mobileMenuOpen;

  useEffect(() => {
    if (isAdminRoute) return;
    let lastScrollY = window.scrollY;
    let ticking = false;

    const update = () => {
      const current = window.scrollY;
      setIsScrolled(current > 48);

      if (isGalleryDetailRoute && current > window.innerHeight * 0.72) {
        setIsVisible(false);
        setPortfolioOpen(false);
        lastScrollY = current;
        ticking = false;
        return;
      }

      if (current <= 90) {
        setIsVisible(true);
      } else if (current > lastScrollY + 6) {
        setIsVisible(false);
        setPortfolioOpen(false);
      } else if (current < lastScrollY - 6) {
        setIsVisible(true);
      }

      lastScrollY = current;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, isAdminRoute, isGalleryDetailRoute]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setPortfolioOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  if (isAdminRoute) return null;

  const linksVisible = pathname !== "/" || introDone;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible || mobileMenuOpen ? "translate-y-0" : "-translate-y-full"
        } ${
          useLightText
            ? "bg-transparent border-b border-transparent"
            : mobileMenuOpen
            ? "bg-white border-b border-[#e9e4df]"
            : "bg-white/88 backdrop-blur-md border-b border-[#e9e4df]"
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14 h-20 lg:h-[88px] grid grid-cols-3 items-center">
          {/* Desktop Left Links */}
          <nav
            aria-label="Primary left"
            className="hidden lg:flex items-center gap-8 xl:gap-10 justify-self-start"
          >
            {LEFT_LINKS.map((link, idx) => (
              <motion.div
                key={link.name}
                initial={false}
                animate={linksVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={link.href}
                  className={`nav-wide-link link-underline transition-colors duration-400 ${
                    useLightText
                      ? "text-white/92 hover:text-white"
                      : "text-[#1a1a1a]/88 hover:text-[#d0021b]"
                  }`}
                >
                  {link.name}
                </Link>
              </motion.div>
            ))}

            {/* Portfolio + Dropdown */}
            <motion.div
              initial={false}
              animate={linksVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
              onMouseEnter={() => setPortfolioOpen(true)}
              onMouseLeave={() => setPortfolioOpen(false)}
            >
              <button
                type="button"
                onClick={() => setPortfolioOpen((prev) => !prev)}
                aria-expanded={portfolioOpen}
                className={`nav-wide-link inline-flex items-center gap-1.5 transition-colors duration-400 cursor-pointer ${
                  useLightText
                    ? "text-white/92 hover:text-white"
                    : "text-[#1a1a1a]/88 hover:text-[#d0021b]"
                }`}
              >
                <span>Portfolio</span>
                <span
                  aria-hidden="true"
                  className={`inline-block text-[#d0021b] transition-transform duration-300 ${
                    portfolioOpen ? "rotate-45" : ""
                  }`}
                >
                  +
                </span>
              </button>

              <AnimatePresence>
                {portfolioOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-full left-0 pt-4"
                  >
                    <div className="min-w-[208px] bg-white/98 backdrop-blur-md border border-[#e9e4df] py-3 shadow-[0_18px_48px_rgba(26,26,26,0.1)]">
                      {PORTFOLIO_DROPDOWN.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          className="block px-5 py-2.5 nav-wide-link text-[#1a1a1a]/85 hover:text-[#d0021b] hover:bg-[var(--bg-soft)] transition-colors"
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </nav>

          {/* Mobile spacer */}
          <div className="lg:hidden" aria-hidden="true" />

          {/* Centered Logo Target (FLIP preloader flies directly into this exact rect!) */}
          <Link
            href="/"
            aria-label="Weddring Photography — Home"
            className="justify-self-center flex items-center justify-center py-2"
          >
            <div
              id="navbar-logo-target"
              className={`relative w-[108px] sm:w-[118px] lg:w-[130px] aspect-[720/347] transition-opacity duration-200 ${
                navbarLogoReady || mobileMenuOpen ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* Dark wordmark logo (shown on white navbar & mobile menu) */}
              <Image
                src="/brand/logo-full-dark-sm.webp"
                alt="Weddring Photography"
                fill
                priority
                sizes="130px"
                className={`object-contain transition-opacity duration-400 ${
                  useLightText ? "opacity-0" : "opacity-100"
                }`}
              />
              {/* White wordmark logo (shown transparently over bright hero photo) */}
              <Image
                src="/brand/logo-full-sm.webp"
                alt=""
                fill
                priority
                sizes="130px"
                className={`object-contain transition-opacity duration-400 ${
                  useLightText ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>
          </Link>

          {/* Desktop Right Links */}
          <nav
            aria-label="Primary right"
            className="hidden lg:flex items-center gap-8 xl:gap-10 justify-self-end"
          >
            {RIGHT_LINKS.map((link, idx) => (
              <motion.div
                key={link.name}
                initial={false}
                animate={linksVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
                transition={{
                  duration: 0.5,
                  delay: 0.24 + idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={link.href}
                  className={`nav-wide-link link-underline transition-colors duration-400 ${
                    useLightText
                      ? "text-white/92 hover:text-white"
                      : "text-[#1a1a1a]/88 hover:text-[#d0021b]"
                  }`}
                >
                  {link.name}
                </Link>
              </motion.div>
            ))}
          </nav>

          {/* Mobile Animated Hamburger → Close */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className={`lg:hidden justify-self-end w-11 h-11 flex flex-col items-center justify-center gap-[6px] cursor-pointer transition-colors ${
              useLightText ? "text-white" : "text-[#1a1a1a]"
            }`}
          >
            <span
              className={`block w-6 h-[1.25px] bg-current transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileMenuOpen ? "translate-y-[3.6px] rotate-45 bg-[#d0021b]" : ""
              }`}
            />
            <span
              className={`block w-6 h-[1.25px] bg-current transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileMenuOpen ? "-translate-y-[3.6px] -rotate-45 bg-[#d0021b]" : ""
              }`}
            />
          </button>
        </div>
      </header>

      {/* Full-screen Clean White Mobile Overlay Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-white text-[#1a1a1a] lg:hidden flex flex-col justify-between px-8 pt-28 pb-10"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col items-center justify-center flex-1 gap-5"
            >
              {MOBILE_LINKS.map((link, idx) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.06 + idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-serif text-3xl sm:text-4xl font-light tracking-wide text-[#1a1a1a] hover:text-[#d0021b] transition-colors inline-block py-1.5"
                  >
                    {link.name}
                  </Link>
                </motion.div>
              ))}
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                className="w-12 h-px bg-[#d0021b] mt-3"
              />
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.38 }}
              className="border-t border-[#e9e4df] pt-6 flex flex-col items-center gap-2 text-center"
            >
              <a
                href="tel:+917448845078"
                className="inline-flex items-center gap-2 text-xs tracking-[0.26em] uppercase text-[#d0021b] min-h-[44px]"
              >
                <Phone size={14} strokeWidth={1.5} />
                <span>+91 744 884 5078</span>
              </a>
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#6b6b6b]">
                Madipakkam, Chennai, Tamil Nadu
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
