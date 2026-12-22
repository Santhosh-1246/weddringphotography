"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useIntro } from "@/components/IntroContext";

interface HeroSlide {
  src: string;
  alt: string;
  objectPosition: string;
  focusMobile?: string;
  caption: string;
}

const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    src: "/images/optimized/hero2.webp",
    alt: "Traditional South Indian wedding ceremony — couple exchanging garlands and joyful kiss",
    objectPosition: "38% 22%",
    focusMobile: "39% 24%",
    caption: "Sacred Ceremonies",
  },
  {
    src: "/images/optimized/hero1.webp",
    alt: "Bride portrait in red and gold embroidered lehenga seated on a dusty-rose velvet sofa",
    objectPosition: "36% 24%",
    focusMobile: "36% 32%",
    caption: "Bridal Portraits",
  },
  {
    src: "/images/optimized/hero-ceremony.webp",
    alt: "Poovarasu and Harshini during their traditional wedding ritual",
    objectPosition: "42% 22%",
    focusMobile: "43% 24%",
    caption: "Timeless Rituals",
  },
  {
    src: "/images/optimized/hero3.webp",
    alt: "Dramatic monochrome bridal portrait framed in natural window light",
    objectPosition: "50% 24%",
    focusMobile: "49% 36%",
    caption: "Fine-Art Editorial",
  },
];

const SLIDE_DURATION_MS = 6500;

export default function Hero({ slides: propSlides }: { slides?: HeroSlide[] }) {
  const { introDone } = useIntro();
  const slides = propSlides && propSlides.length > 0 ? propSlides : DEFAULT_HERO_SLIDES;
  const [index, setIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const goTo = useCallback(
    (nextIdx: number) => {
      setIndex((nextIdx + slides.length) % slides.length);
      setCycleKey((k) => k + 1);
    },
    [slides.length]
  );

  const handleNext = useCallback(() => goTo(index + 1), [goTo, index]);
  const handlePrev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Autoplay begins ONLY after the preloader & entrance choreography finish
  useEffect(() => {
    if (!introDone) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
      setCycleKey((k) => k + 1);
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [introDone, cycleKey, slides.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (window.scrollY > window.innerHeight * 0.7) return;
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 48) handleNext();
    if (distance < -48) handlePrev();
  };

  const current = slides[index] || slides[0];

  return (
    <section
      id="hero"
      aria-label="Featured wedding photography showcase"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className="hero-section relative h-[100svh] min-h-[580px] max-h-[1080px] w-full overflow-hidden bg-[#1a1a1a] select-none"
    >
      {/* Pure Photo Slider — NO ribbons, NO heavy maroon overlay */}
      <motion.div
        initial={{ scale: 1.15 }}
        animate={introDone ? { scale: 1 } : { scale: 1.15 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-0"
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <div className={introDone ? "hero-ken-burns absolute inset-0" : "absolute inset-0"}>
              <Image
                src={current.src}
                alt={current.alt}
                fill
                priority={index === 0}
                fetchPriority={index === 0 ? "high" : "auto"}
                sizes="100vw"
                quality={86}
                style={
                  {
                    "--hero-focus-desktop": current.objectPosition,
                    "--hero-focus-mobile": current.focusMobile || "50% 30%",
                  } as React.CSSProperties
                }
                className="hero-slide-img object-cover"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Whisper-light top gradient strictly for navbar legibility */}
        <div
          className="absolute inset-x-0 top-0 h-[18%] z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 100%)",
          }}
        />

        {/* Clean light bottom gradient (bottom 45% only) so photos glow bright & natural */}
        <div
          className="hero-gradient-bottom absolute inset-x-0 bottom-0 h-[45%] z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 100%)",
          }}
        />
      </motion.div>

      {/* Thin Line Slider Arrows */}
      <motion.button
        type="button"
        onClick={handlePrev}
        aria-label="Previous slide"
        initial={false}
        animate={introDone ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.75 }}
        className="hero-arrow hero-arrow-prev absolute left-3 sm:left-8 lg:left-12 top-1/2 -translate-y-1/2 z-30 w-11 h-11 flex items-center justify-center text-white/85 hover:text-white transition-all duration-300 hover:-translate-x-0.5 cursor-pointer"
      >
        <ArrowLeft size={22} strokeWidth={1.2} />
      </motion.button>

      <motion.button
        type="button"
        onClick={handleNext}
        aria-label="Next slide"
        initial={false}
        animate={introDone ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.75 }}
        className="hero-arrow hero-arrow-next absolute right-3 sm:right-8 lg:right-12 top-1/2 -translate-y-1/2 z-30 w-11 h-11 flex items-center justify-center text-white/85 hover:text-white transition-all duration-300 hover:translate-x-0.5 cursor-pointer"
      >
        <ArrowRight size={22} strokeWidth={1.2} />
      </motion.button>

      {/* Bottom-Centered Headline & CTAs */}
      <div className="hero-content relative z-20 h-full w-full flex flex-col items-center justify-end pb-14 sm:pb-16 lg:pb-20 px-6 text-center">
        <div className="max-w-3xl mx-auto w-full">
          <h1
            className="hero-headline font-serif font-light text-white leading-[1.08] tracking-[-0.01em] drop-shadow-[0_2px_18px_rgba(0,0,0,0.4)]"
            style={{ fontSize: "clamp(2.25rem, 5.2vw, 4.45rem)" }}
          
          
          >
          <motion.p
            initial={false}
            animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.75, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
            className="hero-subtitle mt-4 text-[10px] sm:text-[11px] uppercase tracking-[0.38em] text-white/92 font-sans font-medium drop-shadow-[0_1px_10px_rgba(0,0,0,0.4)]"
          >
            IT'S ABOUT EMOTIONS, NOT IMAGES
          </motion.p>
            <span className="block overflow-hidden">
              <motion.span
                initial={false}
                animate={introDone ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                The Weddring{" "}
                <span className="italic font-normal text-[#d0021b] drop-shadow-[0_1px_12px_rgba(255,255,255,0.22)]">
                  Stories
                </span>
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={false}
                animate={introDone ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
                transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                
              </motion.span>
            </span>
          </h1>


          <motion.div
            initial={false}
            animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.75, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="hero-ctas mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/weddings" className="btn-outline-light w-full sm:w-auto">
              <span>View Portfolio</span>
            </Link>
            <Link href="/#contact" className="btn-primary w-full sm:w-auto">
              <span>Book Your Date</span>
            </Link>
          </motion.div>
        </div>

        {/* Slide Progress Bar & Counter */}
        <motion.div
          initial={false}
          animate={introDone ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.78 }}
          className="hero-progress mt-8 flex items-center gap-4 text-[10px] tracking-[0.28em] uppercase text-white/85 tabular-nums"
        >
          <span>{String(index + 1).padStart(2, "0")}</span>
          <div className="w-20 sm:w-28 h-px bg-white/35 overflow-hidden">
            {introDone && (
              <div
                key={cycleKey}
                className="hero-progress-bar h-full w-full bg-[#d0021b]"
              />
            )}
          </div>
          <span>{String(slides.length).padStart(2, "0")}</span>
        </motion.div>
      </div>

      <div className="sr-only">{current.caption}</div>
    </section>
  );
}
