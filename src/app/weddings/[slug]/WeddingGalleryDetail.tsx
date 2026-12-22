"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CollectionItem } from "@/types/collection";
import {
  formatCategoryLabel,
  getSafeImageUrl,
  getSizedImageUrl,
} from "@/lib/imageUtils";
import Lightbox, {
  LightboxMetaItem,
  LightboxOriginRect,
} from "@/components/Lightbox";
import GalleryMasonry, {
  GalleryMasonryItem,
} from "@/components/GalleryMasonry";
import Reveal from "@/components/Reveal";

interface WeddingGalleryDetailProps {
  collection: CollectionItem;
  nextCollection: CollectionItem | null;
}

export default function WeddingGalleryDetail({
  collection,
  nextCollection,
}: WeddingGalleryDetailProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [originRect, setOriginRect] = useState<LightboxOriginRect | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const images = useMemo(() => {
    const raw =
      collection.galleryImages && collection.galleryImages.length > 0
        ? collection.galleryImages
        : collection.featuredImages && collection.featuredImages.length > 0
          ? collection.featuredImages
          : [collection.coverImage];
    return raw.filter(Boolean);
  }, [collection]);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const pastHero = currentY > window.innerHeight * 0.78;
        if (!pastHero) setShowStickyBar(false);
        else if (currentY < lastY - 4) setShowStickyBar(true);
        else if (currentY > lastY + 8) setShowStickyBar(false);
        lastY = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const lightboxImages = useMemo(
    () => images.map((src) => getSafeImageUrl(src)),
    [images]
  );

  const masonryItems: GalleryMasonryItem[] = useMemo(
    () =>
      images.map((src, idx) => ({
        src,
        alt: `${collection.coupleName} — ${formatCategoryLabel(
          collection.category
        )} photograph ${idx + 1} by Weddring Photography`,
        caption: collection.coupleName,
        objectPosition: "50% 22%",
      })),
    [images, collection.coupleName, collection.category]
  );

  const lightboxMeta: LightboxMetaItem[] = useMemo(
    () =>
      images.map((src, idx) => ({
        src: getSafeImageUrl(src),
        alt: `${collection.coupleName} — ${formatCategoryLabel(
          collection.category
        )} photograph ${idx + 1} by Weddring Photography`,
        caption: collection.coupleName,
      })),
    [images, collection.coupleName, collection.category]
  );

  const handleOpenLightbox = (
    idx: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setOriginRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const categoryLabel = formatCategoryLabel(collection.category);
  const nameWords = collection.coupleName.split(/\s+/);
  const desktopFocus = collection.coverFocus || "50% 20%";
  const mobileFocus = collection.coverFocusMobile || "50% 18%";
  const waHref = `https://wa.me/917448845078?text=${encodeURIComponent(
    `Hello! I loved the ${collection.coupleName} gallery and would like to inquire about booking my date.`
  )}`;

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a] overflow-x-clip">
      {/* Sticky Minimal Gallery Top Bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-[60] h-16 px-4 sm:px-8 lg:px-12 bg-white/94 backdrop-blur-md border-b border-[#e9e4df] flex items-center justify-between transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${showStickyBar
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0 pointer-events-none"
          }`}
      >
        <Link
          href="/weddings"
          className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#1a1a1a] hover:text-[#d0021b] transition-colors min-h-[44px]"
        >
          <ArrowLeft size={15} strokeWidth={1.35} />
          <span className="hidden sm:inline">All Weddings</span>
        </Link>

        <span className="font-serif text-base sm:text-lg text-[#1a1a1a] truncate px-4">
          {collection.coupleName}
        </span>

        <span className="text-[10px] uppercase tracking-[0.24em] text-[#d0021b] tabular-nums shrink-0">
          {images.length} Photos
        </span>
      </div>

      {/* 1. FULL-SCREEN HERO (100svh) — Clean photo, light bottom gradient only */}
      <section className="gallery-detail-hero relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-[#1a1a1a]">
        <div
          className="hero-ken-burns absolute inset-0"
          style={
            {
              "--hero-focus-desktop": desktopFocus,
              "--hero-focus-mobile": mobileFocus,
            } as React.CSSProperties
          }
        >
          <Image
            src={getSizedImageUrl(collection.coverImage, 1600)}
            alt={`${collection.coupleName} — ${categoryLabel} cover photograph`}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[var(--hero-focus-mobile)] md:object-[var(--hero-focus-desktop)]"
          />
        </div>

        <div
          className="absolute inset-x-0 top-0 h-[18%] z-10 pointer-events-none"
          style={{
            background: "linear-gradient(180deg, rgba(0,0,0,0.24) 0%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[45%] z-10 pointer-events-none"
          style={{
            background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.48) 100%)",
          }}
        />

        <div className="gallery-detail-hero-content relative z-20 h-full flex flex-col items-center justify-end pb-14 sm:pb-16 lg:pb-20 px-6 text-center text-white">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="gallery-detail-hero-meta text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#fbeaec] mb-4 tabular-nums drop-shadow-[0_1px_10px_rgba(0,0,0,0.4)]"
          >
            {collection.year || "2026"} &bull; {categoryLabel}
          </motion.p>

          <h1
            className="gallery-detail-hero-title font-serif font-light tracking-[-0.01em] leading-[1.06] max-w-4xl flex flex-wrap justify-center gap-x-[0.26em] drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]"
            style={{ fontSize: "clamp(2.35rem, 6.2vw, 5.2rem)" }}
          >
            {nameWords.map((word, idx) => (
              <span key={`${word}-${idx}`} className="inline-block overflow-hidden">
                <motion.span
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.18 + idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-10 flex flex-col items-center gap-2.5"
          >
            <span className="text-[9px] uppercase tracking-[0.32em] text-white/80">
              Scroll
            </span>
            <span className="relative w-px h-10 bg-white/35 overflow-hidden">
              <motion.span
                animate={{ y: ["-100%", "100%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="block w-full h-1/2 bg-[#d0021b]"
              />
            </span>
          </motion.div>
        </div>
      </section>

      {/* 2. THIN INTRO STRIP */}
      <section className="border-b border-[#e9e4df] bg-[var(--bg-soft)]">
        <div className="gallery-detail-intro mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10 py-10 sm:py-12">
          <Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-[#d0021b] mb-1.5">
                  Couple
                </p>
                <p className="font-serif text-lg sm:text-xl text-[#1a1a1a]">
                  {collection.coupleName}
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-[#d0021b] mb-1.5">
                  Category
                </p>
                <p className="font-serif text-lg sm:text-xl text-[#1a1a1a]">
                  {categoryLabel}
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-[#d0021b] mb-1.5">
                  Year
                </p>
                <p className="font-serif text-lg sm:text-xl text-[#1a1a1a] tabular-nums">
                  {collection.year || "2026"}
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-[#d0021b] mb-1.5">
                  Location
                </p>
                <p className="font-serif text-lg sm:text-xl text-[#1a1a1a]">
                  {collection.location || "Chennai, India"}
                </p>
              </div>
            </div>
          </Reveal>

          {collection.description && (
            <Reveal delay={0.1}>
              <p className="mt-10 pt-8 border-t border-[#e9e4df] mx-auto max-w-[640px] text-center font-serif italic text-lg sm:text-xl text-[#6b6b6b] leading-[1.75]">
                &ldquo;{collection.description}&rdquo;
              </p>
            </Reveal>
          )}
        </div>
      </section>

      {/* 3. SHARED BALANCED MASONRY GALLERY (matches home Selected Works) */}
      <section className="py-10 sm:py-16 lg:py-20 bg-white">
        <GalleryMasonry
          items={masonryItems}
          onItemClick={handleOpenLightbox}
        />
      </section>

      {/* 4. NEXT STORY + CTAs */}
      <section className="gallery-detail-next border-t border-[#e9e4df] bg-soft-gradient-glow py-20 sm:py-24 lg:py-28 px-5 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[1100px]">
          {nextCollection && (
            <Reveal>
              <Link
                href={`/weddings/${encodeURIComponent(
                  nextCollection.slug || nextCollection.id
                )}`}
                className="group grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center mb-16 pb-16 border-b border-[#e9e4df]"
              >
                <div className="md:col-span-6 relative aspect-[4/5] sm:aspect-[4/3] overflow-hidden bg-white p-2 border border-[#e9e4df] group-hover:border-[#d0021b]/60 transition-colors duration-500">
                  <div className="relative w-full h-full overflow-hidden">
                    <Image
                      src={getSizedImageUrl(nextCollection.coverImage, 900)}
                      alt={`${nextCollection.coupleName} next wedding story`}
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 768px) 100vw, 520px"
                      style={{
                        objectPosition: nextCollection.coverFocus || "50% 20%",
                      }}
                      className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[1.04]"
                    />
                  </div>
                </div>

                <div className="md:col-span-6 space-y-4 text-center md:text-left">
                  <span className="eyebrow text-[#d0021b] block">
                    Next Story
                  </span>
                  <h2
                    className="font-serif font-light text-[#1a1a1a] leading-[1.1] group-hover:text-[#d0021b] transition-colors"
                    style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
                  >
                    {nextCollection.coupleName}
                  </h2>
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#6b6b6b] tabular-nums">
                    {nextCollection.year || "2026"} &bull;{" "}
                    {formatCategoryLabel(nextCollection.category)}
                  </p>
                  <span className="inline-flex items-center gap-2 pt-2 text-[11px] uppercase tracking-[0.26em] text-[#1a1a1a] link-underline">
                    <span>Explore Story</span>
                    <ArrowRight size={14} strokeWidth={1.3} />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <Link href="/weddings" className="btn-secondary w-full sm:w-auto">
              <ArrowLeft size={14} strokeWidth={1.35} />
              <span>Back to All Weddings</span>
            </Link>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full sm:w-auto"
            >
              <span>Book Your Date</span>
              <ArrowRight size={14} strokeWidth={1.35} />
            </a>
          </div>
        </div>
      </section>

      <Lightbox
        images={lightboxImages}
        meta={lightboxMeta}
        originRect={originRect}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
