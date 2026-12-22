"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { CollectionItem } from "@/types/collection";
import { INITIAL_COLLECTIONS } from "@/lib/collectionsData";
import { formatCategoryLabel, getSizedImageUrl } from "@/lib/imageUtils";
import Reveal from "@/components/Reveal";
import MagneticButton from "@/components/MagneticButton";
import Lightbox, { LightboxMetaItem, LightboxOriginRect } from "@/components/Lightbox";

type FilterCategory = "All" | "Wedding" | "Candid" | "Reception" | "Outdoor";

export interface MasonryPhoto {
  thumbSrc: string;
  fullSrc: string;
  alt: string;
  caption: string;
  category: Exclude<FilterCategory, "All">;
  width: number;
  height: number;
  aspectRatio: string;
  heightFactor: number;
  objectPosition: string;
}

const DEFAULT_MASONRY_PHOTOS: MasonryPhoto[] = [
  {
    thumbSrc: "/images/optimized/thumbs/hero2.webp",
    fullSrc: "/images/optimized/hero2.webp",
    alt: "Traditional South Indian wedding ceremony kiss — Weddring Photography, Chennai",
    caption: "Sacred Vows",
    category: "Wedding",
    width: 1920,
    height: 1280,
    aspectRatio: "3 / 2",
    heightFactor: 2 / 3,
    objectPosition: "42% 22%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-ph1.webp",
    fullSrc: "/images/optimized/ig-ph1.webp",
    alt: "Poovarasu and Harshini wedding frame — Weddring Photography, Chennai",
    caption: "Poovarasu & Harshini",
    category: "Wedding",
    width: 900,
    height: 1125,
    aspectRatio: "4 / 5",
    heightFactor: 5 / 4,
    objectPosition: "50% 22%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-rb-portrait.webp",
    fullSrc: "/images/optimized/ig-rb-portrait.webp",
    alt: "Rajkumar and Bargavi bridal reception portrait — Weddring Photography",
    caption: "Rajkumar & Bargavi",
    category: "Reception",
    width: 1000,
    height: 1500,
    aspectRatio: "3 / 4",
    heightFactor: 4 / 3,
    objectPosition: "50% 20%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/portrait-2.webp",
    fullSrc: "/images/optimized/portrait-2.webp",
    alt: "Bridal portrait in maroon silk saree and gold jewelry — Weddring Photography",
    caption: "Bridal Grace",
    category: "Wedding",
    width: 1000,
    height: 1500,
    aspectRatio: "3 / 4",
    heightFactor: 4 / 3,
    objectPosition: "50% 22%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/hero-outdoor.webp",
    fullSrc: "/images/optimized/hero-outdoor.webp",
    alt: "Manigandan and Lokeshwari outdoor beach shoot — Weddring Photography, Chennai",
    caption: "Coastal Escape",
    category: "Outdoor",
    width: 1920,
    height: 1280,
    aspectRatio: "3 / 2",
    heightFactor: 2 / 3,
    objectPosition: "52% 28%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-ml1.webp",
    fullSrc: "/images/optimized/ig-ml1.webp",
    alt: "Manigandan and Lokeshwari romantic outdoor portrait — Weddring Photography",
    caption: "Manigandan & Lokeshwari",
    category: "Outdoor",
    width: 900,
    height: 1124,
    aspectRatio: "4 / 5",
    heightFactor: 5 / 4,
    objectPosition: "50% 22%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-ps1.webp",
    fullSrc: "/images/optimized/ig-ps1.webp",
    alt: "Pravin and Sneha candid wedding celebration — Weddring Photography, Chennai",
    caption: "Pravin & Sneha",
    category: "Candid",
    width: 900,
    height: 1125,
    aspectRatio: "4 / 5",
    heightFactor: 5 / 4,
    objectPosition: "50% 22%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/portrait-3.webp",
    fullSrc: "/images/optimized/portrait-3.webp",
    alt: "Joyful couple showing engagement rings — Weddring Photography, Chennai",
    caption: "The Promise",
    category: "Candid",
    width: 1000,
    height: 1500,
    aspectRatio: "3 / 4",
    heightFactor: 4 / 3,
    objectPosition: "50% 20%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-rb-landscape.webp",
    fullSrc: "/images/optimized/ig-rb-landscape.webp",
    alt: "Bride seated elegantly on floral reception stage — Weddring Photography",
    caption: "Evening Reception",
    category: "Reception",
    width: 1400,
    height: 933,
    aspectRatio: "3 / 2",
    heightFactor: 2 / 3,
    objectPosition: "36% 24%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-ml4.webp",
    fullSrc: "/images/optimized/ig-ml4.webp",
    alt: "Manigandan and Lokeshwari sunlit pre-wedding portrait — Weddring Photography",
    caption: "Golden Hour",
    category: "Outdoor",
    width: 900,
    height: 1123,
    aspectRatio: "4 / 5",
    heightFactor: 5 / 4,
    objectPosition: "50% 22%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-ps2.webp",
    fullSrc: "/images/optimized/ig-ps2.webp",
    alt: "Traditional South Indian ceremony candid portrait — Weddring Photography",
    caption: "Unscripted Joy",
    category: "Candid",
    width: 900,
    height: 1125,
    aspectRatio: "4 / 5",
    heightFactor: 5 / 4,
    objectPosition: "50% 22%",
  },
  {
    thumbSrc: "/images/optimized/thumbs/ig-ph4.webp",
    fullSrc: "/images/optimized/ig-ph4.webp",
    alt: "Vibrant wedding celebration portrait — Weddring Photography, Chennai",
    caption: "Timeless Ritual",
    category: "Wedding",
    width: 900,
    height: 1125,
    aspectRatio: "4 / 5",
    heightFactor: 5 / 4,
    objectPosition: "50% 22%",
  },
];

const FILTERS: FilterCategory[] = ["All", "Wedding", "Candid", "Reception", "Outdoor"];

function distributeIntoColumns(
  photos: MasonryPhoto[],
  columnCount: number
): { photo: MasonryPhoto; globalIndex: number }[][] {
  const columns: { photo: MasonryPhoto; globalIndex: number }[][] = Array.from(
    { length: columnCount },
    () => []
  );
  const heights = new Array<number>(columnCount).fill(0);

  photos.forEach((photo, globalIndex) => {
    let shortestIdx = 0;
    for (let i = 1; i < columnCount; i++) {
      if (heights[i] < heights[shortestIdx] - 0.001) shortestIdx = i;
    }
    columns[shortestIdx].push({ photo, globalIndex });
    heights[shortestIdx] += photo.heightFactor;
  });

  return columns;
}

export function ClientStoriesSection() {
  const [collections, setCollections] = useState<CollectionItem[]>(INITIAL_COLLECTIONS);

  useEffect(() => {
    async function fetchCollections() {
      try {
        const res = await fetch("/api/collections");
        const data = await res.json();
        if (data.success && Array.isArray(data.collections) && data.collections.length > 0) {
          setCollections(data.collections);
        }
      } catch (err) {
        console.warn("Using default wedding collections dataset:", err);
      }
    }
    fetchCollections();
  }, []);

  const featuredCollections = collections.slice(0, 6);

  return (
    <section
      id="portfolio"
      className="py-20 sm:py-24 lg:py-32 bg-white text-[#1a1a1a] overflow-hidden border-t border-[#e9e4df]"
    >
      {/* Featured Couple Stories */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 lg:mb-16">
          <Reveal>
            <span className="eyebrow text-[#d0021b] block mb-3">
              Featured Stories
            </span>
            <h2
              className="font-serif font-light text-[#1a1a1a] leading-[1.1] tracking-[-0.015em]"
              style={{ fontSize: "var(--text-h2)" }}
            >
              Client <span className="italic text-[#d0021b]">Stories</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6b6b6b] max-w-xl font-light leading-relaxed">
              Explore our curated archive of intimate emotions, grandeur, and timeless wedding stories.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <MagneticButton>
              <Link href="/weddings" className="btn-secondary">
                <span>View Gallery</span>
                <ArrowRight size={14} strokeWidth={1.4} />
              </Link>
            </MagneticButton>
          </Reveal>
        </div>

        {/* White Luxury Couple Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
          {featuredCollections.map((item, idx) => (
            <Reveal key={item.id || item.slug || idx} delay={(idx % 3) * 0.08} variant="clip-up">
              <Link
                href={`/weddings/${encodeURIComponent(item.slug || item.id)}`}
                className="group block focus:outline-none"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[var(--bg-soft)] border border-[#e9e4df] group-hover:border-[#d0021b]/55 transition-colors duration-500">
                  <Image
                    src={getSizedImageUrl(item.coverImage, 900)}
                    alt={`${item.coupleName} — ${formatCategoryLabel(item.category)} by Weddring Photography`}
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    style={{ objectPosition: item.coverFocus || "50% 20%" }}
                    className="object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />
                  <span
                    aria-hidden="true"
                    className="hidden md:flex absolute bottom-4 right-4 w-10 h-10 rounded-full border border-white/75 text-white items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-[#d0021b] group-hover:border-[#d0021b] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    <ArrowUpRight size={16} strokeWidth={1.4} />
                  </span>
                </div>

                <div className="pt-4 pb-1">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-[#d0021b] mb-1 tabular-nums">
                    {item.year || "2026"} &bull; {formatCategoryLabel(item.category)}
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl text-[#1a1a1a] group-hover:text-[#d0021b] transition-colors truncate pb-3">
                    {item.coupleName}
                  </h3>
                  <div className="relative h-px w-full bg-[#e9e4df] overflow-hidden">
                    <span className="block h-full w-full bg-[#d0021b] origin-left scale-x-0 md:group-hover:scale-x-100 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SelectedWorksSection({
  selectedPhotos,
}: {
  selectedPhotos?: MasonryPhoto[];
}) {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("All");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [originRect, setOriginRect] = useState<LightboxOriginRect | null>(null);

  const masonryList =
    selectedPhotos && selectedPhotos.length > 0 ? selectedPhotos : DEFAULT_MASONRY_PHOTOS;

  const filteredPhotos = useMemo(() => {
    if (activeFilter === "All") return masonryList;
    return masonryList.filter((p) => p.category === activeFilter);
  }, [activeFilter, masonryList]);

  const desktopColumns = useMemo(
    () => distributeIntoColumns(filteredPhotos, 3),
    [filteredPhotos]
  );
  const mobileColumns = useMemo(
    () => distributeIntoColumns(filteredPhotos, 2),
    [filteredPhotos]
  );

  const lightboxImages = useMemo(
    () => filteredPhotos.map((p) => p.fullSrc),
    [filteredPhotos]
  );

  const lightboxMeta: LightboxMetaItem[] = useMemo(
    () => filteredPhotos.map((p) => ({ src: p.fullSrc, alt: p.alt, caption: p.caption })),
    [filteredPhotos]
  );

  const openLightbox = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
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

  const renderPhotoCard = (
    photo: MasonryPhoto,
    globalIndex: number,
    animIndex: number,
    sizes: string
  ) => (
    <motion.button
      key={`${activeFilter}-${photo.thumbSrc}`}
      type="button"
      initial={{ opacity: 0, y: 30, clipPath: "inset(8% 0% 0% 0%)" }}
      whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 1,
        delay: (animIndex % 3) * 0.09,
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={(e) => openLightbox(globalIndex, e)}
      aria-label={`View photograph: ${photo.alt}`}
      className="group relative block w-full overflow-hidden bg-[var(--bg-soft)] border border-[#e9e4df] hover:border-[#d0021b]/60 transition-all duration-500 shadow-[0_8px_28px_rgba(26,26,26,0.05)] cursor-pointer text-left"
      style={{ aspectRatio: photo.aspectRatio }}
    >
      <Image
        src={photo.thumbSrc}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
        sizes={sizes}
        style={{ objectPosition: photo.objectPosition }}
        className="w-full h-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[1.04]"
      />

      <div className="hidden md:flex absolute inset-0 bg-gradient-to-t from-black/58 via-black/8 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex-col justify-end p-5 pointer-events-none">
        <div className="flex items-center justify-between text-white">
          <span className="text-[10px] uppercase tracking-[0.26em] font-medium">
            {photo.caption}
          </span>
          <span className="text-[10px] uppercase tracking-[0.26em] text-[#fbeaec]">
            View
          </span>
        </div>
      </div>
    </motion.button>
  );

  return (
    <section
      id="selected-works"
      className="py-20 sm:py-24 lg:py-32 bg-white text-[#1a1a1a] overflow-hidden border-t border-[#e9e4df]"
    >
      {/* Selected Works Balanced Masonry */}
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <Reveal>
            <h3
              className="font-serif font-light text-[#1a1a1a] leading-[1.12] tracking-[-0.01em]"
              style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)" }}
            >
              Selected <span className="italic text-[#d0021b]">Works</span>
            </h3>
            <p className="mt-3 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#6b6b6b] font-sans">
              A curated collection of our favourite frames
            </p>
          </Reveal>
        </div>

        {/* Category Filters */}
        <div
          role="tablist"
          aria-label="Filter gallery by category"
          className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-7 gap-y-1 mb-10 sm:mb-12"
        >
          {FILTERS.map((cat) => {
            const isActive = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(cat)}
                className={`relative py-2 px-1 text-[11px] uppercase tracking-[0.26em] transition-colors cursor-pointer min-h-[44px] ${
                  isActive
                    ? "text-[#1a1a1a] font-medium"
                    : "text-[#6b6b6b] hover:text-[#d0021b]"
                }`}
              >
                {cat}
                {isActive && (
                  <motion.span
                    layoutId="portfolio-filter-underline"
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 right-0 bottom-2 h-[1.5px] bg-[#d0021b]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop 3-col Balanced */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-7 xl:gap-8 items-start">
          {desktopColumns.map((col, colIdx) => (
            <div key={`d-col-${colIdx}`} className="flex flex-col gap-7 xl:gap-8">
              {col.map(({ photo, globalIndex }, itemIdx) =>
                renderPhotoCard(
                  photo,
                  globalIndex,
                  colIdx + itemIdx * 3,
                  "(max-width: 1280px) 33vw, 370px"
                )
              )}
            </div>
          ))}
        </div>

        {/* Mobile/Tablet 2-col Balanced */}
        <div className="grid grid-cols-2 lg:hidden gap-3 sm:gap-5 items-start">
          {mobileColumns.map((col, colIdx) => (
            <div key={`m-col-${colIdx}`} className="flex flex-col gap-3 sm:gap-5">
              {col.map(({ photo, globalIndex }, itemIdx) =>
                renderPhotoCard(
                  photo,
                  globalIndex,
                  colIdx + itemIdx * 2,
                  "(max-width: 640px) 48vw, 46vw"
                )
              )}
            </div>
          ))}
        </div>

        <div className="mt-14 sm:mt-16 text-center">
          <Reveal>
            <MagneticButton>
              <Link href="/weddings" className="btn-secondary">
                <span>View Full Portfolio</span>
                <ArrowRight size={14} strokeWidth={1.35} />
              </Link>
            </MagneticButton>
          </Reveal>
        </div>
      </div>

      <Lightbox
        images={lightboxImages}
        meta={lightboxMeta}
        originRect={originRect}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={setLightboxIndex}
      />
    </section>
  );
}

export default function Portfolio({
  selectedPhotos,
}: {
  selectedPhotos?: MasonryPhoto[];
}) {
  return (
    <>
      <ClientStoriesSection />
      <SelectedWorksSection selectedPhotos={selectedPhotos} />
    </>
  );
}
