"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useIntro } from "@/components/IntroContext";

const SESSION_KEY = "weddring_preloader_rw_v1";

interface FlightTransform {
  x: number;
  y: number;
  scale: number;
}

export default function Preloader() {
  const pathname = usePathname();
  const { setIntroActive, finishIntro } = useIntro();
  const [phase, setPhase] = useState<"hidden" | "draw" | "fly" | "fade-reduced">("hidden");
  const [flight, setFlight] = useState<FlightTransform>({ x: 0, y: 0, scale: 1 });
  const centerLogoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run the dramatic logo-flight intro on the homepage, once per session
    if (pathname !== "/") {
      finishIntro();
      return;
    }

    const alreadySeen = sessionStorage.getItem(SESSION_KEY);
    if (alreadySeen) {
      finishIntro();
      return;
    }

    sessionStorage.setItem(SESSION_KEY, "1");
    setIntroActive(true);
    document.body.style.overflow = "hidden";

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setPhase("fade-reduced");
      const t = window.setTimeout(() => {
        setPhase("hidden");
        document.body.style.overflow = "";
        finishIntro();
      }, 420);
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = "";
      };
    }

    setPhase("draw");

    // Safety fallback: never block the page longer than 5s
    const safetyTimer = window.setTimeout(() => {
      setPhase("hidden");
      document.body.style.overflow = "";
      finishIntro();
    }, 5000);

    // At 1.55s measure exact final navbar logo rect & trigger FLIP flight (1.0s)
    const flyTimer = window.setTimeout(() => {
      const targetEl = document.getElementById("navbar-logo-target");
      const originEl = centerLogoRef.current;

      if (targetEl && originEl) {
        const targetRect = targetEl.getBoundingClientRect();
        const originRect = originEl.getBoundingClientRect();

        if (targetRect.width > 0 && originRect.width > 0) {
          const dx =
            targetRect.left + targetRect.width / 2 - (originRect.left + originRect.width / 2);
          const dy =
            targetRect.top + targetRect.height / 2 - (originRect.top + originRect.height / 2);
          const scale = targetRect.width / originRect.width;
          setFlight({ x: dx, y: dy, scale });
        }
      }

      setPhase("fly");
    }, 1550);

    // Complete handoff at 2.65s (swap seamlessly to real navbar logo + release scroll)
    const doneTimer = window.setTimeout(() => {
      setPhase("hidden");
      document.body.style.overflow = "";
      finishIntro();
    }, 2650);

    return () => {
      window.clearTimeout(safetyTimer);
      window.clearTimeout(flyTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = "";
    };
  }, [pathname, setIntroActive, finishIntro]);

  if (phase === "hidden") return null;

  if (phase === "fade-reduced") {
    return (
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-[200] bg-white flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        <Image
          src="/brand/logo-full-dark.webp"
          alt="Weddring Photography"
          width={720}
          height={347}
          priority
          className="w-48 h-auto object-contain"
        />
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[200] pointer-events-none"
        aria-hidden="true"
      >
        {/* White backdrop slides up via clip-path during flight to reveal hero behind it */}
        <motion.div
          initial={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          animate={
            phase === "fly"
              ? { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.96 }
              : { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
          }
          transition={{ duration: 1.0, ease: [0.76, 0, 0.24, 1] }}
          className="absolute inset-0 bg-white"
        />

        {/* Centered Logo Container (FLIP flight to exact navbar logo coordinates) */}
        <div className="relative h-full w-full flex items-center justify-center">
          <motion.div
            ref={centerLogoRef}
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={
              phase === "fly"
                ? { x: flight.x, y: flight.y, scale: flight.scale }
                : { x: 0, y: 0, scale: 1 }
            }
            transition={{ duration: 1.0, ease: [0.76, 0, 0.24, 1] }}
            style={{ transformOrigin: "center center" }}
            className="relative w-[220px] sm:w-[270px] aspect-[720/347]"
          >
            {/* Soft red glow pulse once during draw */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={
                phase === "draw"
                  ? { opacity: [0, 0.35, 0], scale: [0.75, 1.15, 1.25] }
                  : { opacity: 0 }
              }
              transition={{ duration: 1.2, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 -m-8 rounded-full blur-2xl pointer-events-none"
              style={{
                background: "radial-gradient(circle, rgba(208,2,27,0.28) 0%, transparent 68%)",
              }}
            />

            {/* Dark-wordmark colored logo (drawn via clip reveal during phase=draw, fades out during flight) */}
            <motion.div
              initial={{ clipPath: "inset(0% 100% 0% 0%)", opacity: 1 }}
              animate={
                phase === "fly"
                  ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 0 }
                  : { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
              }
              transition={
                phase === "fly"
                  ? { duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0.95, ease: [0.22, 1, 0.36, 1] }
              }
              className="absolute inset-0"
            >
              <Image
                src="/brand/logo-full-dark.webp"
                alt="Weddring Photography"
                fill
                priority
                sizes="270px"
                className="object-contain"
              />
            </motion.div>

            {/* White-wordmark logo (fades in during flight so landing matches transparent navbar over hero!) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === "fly" ? 1 : 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src="/brand/logo-full.webp"
                alt=""
                fill
                priority
                sizes="270px"
                className="object-contain"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Thin red progress track at bottom of preloader during draw phase */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "fly" ? 0 : 1 }}
          transition={{ duration: 0.3 }}
          className="absolute bottom-14 left-1/2 -translate-x-1/2 w-36 flex flex-col items-center gap-3"
        >
          <div className="w-full h-px bg-[#e9e4df] overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full origin-left bg-[#d0021b]"
            />
          </div>
          <motion.span
            initial={{ opacity: 0, letterSpacing: "0.5em" }}
            animate={{ opacity: 0.7, letterSpacing: "0.34em" }}
            transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="text-[9px] uppercase text-[#6b6b6b] whitespace-nowrap"
          >
            Chennai &bull; Worldwide
          </motion.span>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
