"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { CollectionItem } from "@/types/collection";
import { formatCategoryLabel, getSizedImageUrl } from "@/lib/imageUtils";

interface ClientCollectionGridProps {
  initialCollections: CollectionItem[];
}

export default function ClientCollectionGrid({
  initialCollections,
}: ClientCollectionGridProps) {
  const [collections, setCollections] = useState<CollectionItem[]>(initialCollections);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [orientations, setOrientations] = useState<Record<string, "portrait" | "landscape">>({});

  useEffect(() => {
    async function fetchCollections() {
      try {
        const res = await fetch("/api/collections");
        const data = await res.json();
        if (data.success && Array.isArray(data.collections) && data.collections.length > 0) {
          setCollections(data.collections);
        }
      } catch (err) {
        console.warn("Keeping server-loaded collections:", err);
      }
    }
    fetchCollections();
  }, []);

  useEffect(() => {
    collections.forEach((item) => {
      const key = item.slug || item.id;
      if (orientations[key]) return;
      const img = new window.Image();
      img.src = getSizedImageUrl(item.coverImage, 900);
      img.onload = () => {
        const type = img.naturalWidth / img.naturalHeight > 1.25 ? "landscape" : "portrait";
        setOrientations((prev) => ({ ...prev, [key]: type }));
      };
    });
  }, [collections, orientations]);

  const categories = useMemo(() => {
    const unique = new Map<string, string>();
    collections.forEach((item) => {
      const label = formatCategoryLabel(item.category);
      unique.set(label.toLowerCase(), label);
    });
    return ["All", ...Array.from(unique.values())];
  }, [collections]);

  const filteredCollections = useMemo(() => {
    if (activeCategory === "All") return collections;
    return collections.filter(
      (item) => formatCategoryLabel(item.category).toLowerCase() === activeCategory.toLowerCase()
    );
  }, [collections, activeCategory]);

  return (
    <div className="w-full">
      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter wedding collections by category"
        className="flex items-center md:justify-center gap-6 sm:gap-8 overflow-x-auto snap-x snap-mandatory pb-2 mb-12 lg:mb-16 border-b border-[#e9e4df] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat)}
              className={`relative shrink-0 snap-start py-3 text-[11px] uppercase tracking-[0.26em] whitespace-nowrap transition-colors min-h-[44px] cursor-pointer ${
                isActive ? "text-[#1a1a1a] font-medium" : "text-[#6b6b6b] hover:text-[#d0021b]"
              }`}
            >
              {cat}
              {isActive && (
                <motion.span
                  layoutId="weddings-filter-underline"
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 right-0 -bottom-[1px] h-[1.5px] bg-[#d0021b]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Editorial Staggered 2-Column Desktop Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-14 gap-y-14 lg:gap-y-20 items-start">
        <AnimatePresence mode="popLayout">
          {filteredCollections.map((item, index) => {
            const key = item.slug || item.id;
            const isLandscape = orientations[key] === "landscape";
            const focusDesktop = item.coverFocus || "50% 20%";
            const staggerClass = index % 2 === 1 ? "md:mt-14 lg:mt-16" : "";

            return (
              <motion.article
                key={key}
                layout
                initial={{ opacity: 0, y: 30, clipPath: "inset(6% 0% 0% 0%)" }}
                whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ opacity: 0, y: 12 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 1,
                  delay: (index % 2) * 0.09,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={staggerClass}
              >
                <Link
                  href={`/weddings/${encodeURIComponent(key)}`}
                  className="group block bg-white p-3 sm:p-4 border border-[#e9e4df] hover:border-[#d0021b]/60 shadow-[0_10px_34px_rgba(26,26,26,0.05)] transition-all duration-500"
                >
                  <div
                    className={`relative w-full overflow-hidden bg-[var(--bg-soft)] ${
                      isLandscape ? "aspect-[3/2]" : "aspect-[4/5]"
                    }`}
                  >
                    <Image
                      src={getSizedImageUrl(item.coverImage, 900)}
                      alt={`${item.coupleName} — ${formatCategoryLabel(item.category)} photography by Weddring Photography`}
                      fill
                      priority={index < 2}
                      decoding="async"
                      sizes="(max-width: 767px) 100vw, (max-width: 1280px) 48vw, 570px"
                      style={{ objectPosition: focusDesktop }}
                      className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[1.04]"
                    />

                    <div className="hidden md:flex absolute inset-0 bg-gradient-to-t from-black/52 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 items-end justify-between p-6 pointer-events-none">
                      <span className="text-[10px] uppercase tracking-[0.28em] text-white">
                        View Story
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.24em] text-[#fbeaec]">
                        &rarr;
                      </span>
                    </div>
                  </div>

                  <div className="pt-5 pb-2 px-1">
                    <span className="text-[10px] uppercase tracking-[0.28em] text-[#d0021b] font-medium block mb-1.5 tabular-nums">
                      {item.year || "2026"}
                    </span>

                    <h2
                      className="font-serif font-light text-[#1a1a1a] tracking-[0.01em] leading-[1.15] group-hover:text-[#d0021b] transition-colors duration-400"
                      style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.25rem)" }}
                    >
                      {item.coupleName}
                    </h2>

                    <p className="mt-1.5 text-[10px] uppercase tracking-[0.24em] text-[#6b6b6b] font-sans">
                      {formatCategoryLabel(item.category)}
                    </p>

                    <div className="relative mt-4 h-px w-full bg-[#e9e4df] overflow-hidden">
                      <span className="block h-full w-full bg-[#d0021b] origin-left scale-x-0 md:group-hover:scale-x-100 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                    </div>
                  </div>
                </Link>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
