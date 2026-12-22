"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X } from "lucide-react";
import Reveal from "@/components/Reveal";

export interface FilmItem {
  id: string;
  label: string;
  title: string;
  videoUrl: string;
  poster: string;
  posterAlt: string;
  featured?: boolean;
}

const DEFAULT_FILMS: FilmItem[] = [
  {
    id: "outdoor",
    label: "Outdoor Shoot",
    title: "Outdoor Shoot",
    videoUrl: "https://res.cloudinary.com/cieltdkh/video/upload/v1786451756/herov1.mp4",
    poster: "/images/optimized/hero-outdoor.webp",
    posterAlt: "Outdoor couple wedding film preview frame",
    featured: true,
  },
  {
    id: "mithra",
    label: "Wedding Film",
    title: "Mithra's Trailer",
    videoUrl: "https://res.cloudinary.com/cieltdkh/video/upload/v1786451808/herov2.mp4",
    poster: "/images/optimized/hero3.webp",
    posterAlt: "Mithra's Trailer wedding film preview frame",
  },
  {
    id: "poovarasu-harshini",
    label: "Traditional Wedding",
    title: "Poovarasu & Harshini",
    videoUrl: "https://res.cloudinary.com/cieltdkh/video/upload/v1786451845/herov3.mp4",
    poster: "/images/optimized/hero-ceremony.webp",
    posterAlt: "Poovarasu and Harshini wedding film preview frame",
  },
];

function getEmbedUrl(url: string): string | null {
  try {
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    return null;
  } catch {
    return null;
  }
}

export default function Films({ films: propFilms }: { films?: FilmItem[] }) {
  const films = propFilms && propFilms.length > 0 ? propFilms : DEFAULT_FILMS;
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveFilm(null);
    };
    if (activeFilm) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeFilm]);

  const embedUrl = activeFilm ? getEmbedUrl(activeFilm.videoUrl) : null;

  return (
    <section
      id="films"
      className="py-20 sm:py-24 lg:py-32 bg-white text-[#1a1a1a] overflow-hidden border-t border-[#e9e4df]"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14">
        <div className="text-center max-w-2xl mx-auto mb-14 lg:mb-16">
          <Reveal>
            <span className="eyebrow text-[#d0021b] block mb-3">
              Cinematography
            </span>
            <h2
              className="font-serif font-light text-[#1a1a1a] leading-[1.1]"
              style={{ fontSize: "var(--text-h2)" }}
            >
              Featured <span className="italic text-[#d0021b]">Films</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#6b6b6b] font-light leading-relaxed">
              Relive the magic of your special day through our carefully crafted cinematic wedding films. We blend emotion, music, and stunning visuals to tell your unique love story.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {films.map((film, idx) => (
            <Reveal
              key={film.id}
              delay={idx * 0.1}
              variant="clip-up"
              className={film.featured ? "lg:col-span-2" : ""}
            >
              <button
                type="button"
                onClick={() => setActiveFilm(film)}
                aria-label={`Play wedding film: ${film.title}`}
                className="group relative block w-full aspect-[16/9] overflow-hidden bg-white border border-[#e9e4df] hover:border-[#d0021b]/60 transition-colors duration-500 shadow-[0_12px_36px_rgba(26,26,26,0.06)] text-left cursor-pointer"
              >
                <Image
                  src={film.poster}
                  alt={film.posterAlt}
                  fill
                  loading="lazy"
                  sizes={film.featured ? "100vw" : "(max-width: 1024px) 100vw, 50vw"}
                  className="object-cover object-[50%_28%] transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/62 via-black/15 to-transparent" />

                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-white/85 bg-white/18 backdrop-blur-xs flex items-center justify-center pl-1 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:border-[#d0021b] group-hover:bg-[#d0021b] group-hover:shadow-[0_12px_30px_rgba(208,2,27,0.4)]">
                    <Play size={22} strokeWidth={1.35} className="text-white fill-white" />
                  </span>
                </span>

                <span className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col gap-1">
                  <span className="eyebrow text-[#fbeaec]">{film.label}</span>
                  <span
                    className={`font-serif font-light text-white ${
                      film.featured ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"
                    }`}
                  >
                    {film.title}
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Fullscreen Video Lightbox */}
      <AnimatePresence>
        {activeFilm && (
          <motion.div
            key="film-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setActiveFilm(null)}
            className="fixed inset-0 z-[120] bg-[#0b0000]/96 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`Playing ${activeFilm.title}`}
          >
            <div
              className="w-full max-w-5xl flex items-center justify-between mb-4 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <p className="eyebrow text-[#e8a98a]">{activeFilm.label}</p>
                <p className="font-serif text-xl sm:text-2xl mt-0.5">{activeFilm.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveFilm(null)}
                aria-label="Close video player"
                className="w-11 h-11 rounded-full border border-white/25 flex items-center justify-center text-white/80 hover:text-white hover:border-[#ff2a3d] transition-colors cursor-pointer"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl aspect-video bg-black border border-white/15 shadow-2xl overflow-hidden"
            >
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeFilm.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <video
                  src={activeFilm.videoUrl}
                  poster={activeFilm.poster}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
