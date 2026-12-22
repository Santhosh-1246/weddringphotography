"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { getSizedImageUrl } from "@/lib/imageUtils";

export interface GalleryMasonryItem {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  objectPosition?: string;
}

interface GalleryMasonryProps {
  items: GalleryMasonryItem[];
  onItemClick?: (index: number, e: React.MouseEvent<HTMLButtonElement>) => void;
  eagerCount?: number;
}

interface RatioMeta {
  width: number;
  height: number;
  heightFactor: number;
  isLandscape: boolean;
}

interface IndexedEntry {
  item: GalleryMasonryItem;
  globalIndex: number;
  meta: RatioMeta;
}

function distributeByHeight(entries: IndexedEntry[], columnCount: number): IndexedEntry[][] {
  const columns: IndexedEntry[][] = Array.from({ length: columnCount }, () => []);
  const heights = new Array<number>(columnCount).fill(0);

  entries.forEach((entry) => {
    let shortestIdx = 0;
    for (let i = 1; i < columnCount; i++) {
      if (heights[i] < heights[shortestIdx] - 0.001) {
        shortestIdx = i;
      }
    }
    columns[shortestIdx].push(entry);
    heights[shortestIdx] += entry.meta.heightFactor;
  });

  return columns;
}

export default function GalleryMasonry({
  items,
  onItemClick,
  eagerCount = 2,
}: GalleryMasonryProps) {
  const [measured, setMeasured] = useState<Record<number, RatioMeta>>({});

  // Measure real aspect ratios for any photos without stored width/height
  useEffect(() => {
    let cancelled = false;
    items.forEach((item, idx) => {
      if (item.width && item.height && item.width > 0 && item.height > 0) return;
      const img = new window.Image();
      img.src = getSizedImageUrl(item.src, 900);
      img.onload = () => {
        if (cancelled || !img.naturalWidth || !img.naturalHeight) return;
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        setMeasured((prev) => {
          if (prev[idx]?.width === w && prev[idx]?.height === h) return prev;
          return {
            ...prev,
            [idx]: {
              width: w,
              height: h,
              heightFactor: h / w,
              isLandscape: w / h > 1.12,
            },
          };
        });
      };
    });
    return () => {
      cancelled = true;
    };
  }, [items]);

  const entries: IndexedEntry[] = useMemo(
    () =>
      items.map((item, globalIndex) => {
        const stored =
          item.width && item.height && item.width > 0 && item.height > 0
            ? {
                width: item.width,
                height: item.height,
                heightFactor: item.height / item.width,
                isLandscape: item.width / item.height > 1.12,
              }
            : null;
        const meta = stored ||
          measured[globalIndex] || {
            width: 900,
            height: 1125,
            heightFactor: 1125 / 900,
            isLandscape: false,
          };
        return { item, globalIndex, meta };
      }),
    [items, measured]
  );

  // Desktop (>=1024px): 3-col shortest-column balanced masonry
  const desktopColumns = useMemo(() => distributeByHeight(entries, 3), [entries]);

  // Tablet (768-1023px): 2-col shortest-column balanced masonry
  const tabletColumns = useMemo(() => distributeByHeight(entries, 2), [entries]);

  // Mobile (<=767px): landscapes span both columns, consecutive portraits balance into 2 cols
  const mobileSegments = useMemo(() => {
    const segments: Array<
      | { type: "landscape"; entry: IndexedEntry }
      | { type: "portraits"; columns: IndexedEntry[][] }
    > = [];
    let portraitBuffer: IndexedEntry[] = [];

    const flushPortraits = () => {
      if (portraitBuffer.length === 0) return;
      segments.push({
        type: "portraits",
        columns: distributeByHeight(portraitBuffer, 2),
      });
      portraitBuffer = [];
    };

    entries.forEach((entry) => {
      if (entry.meta.isLandscape) {
        flushPortraits();
        segments.push({ type: "landscape", entry });
      } else {
        portraitBuffer.push(entry);
      }
    });
    flushPortraits();

    return segments;
  }, [entries]);

  const renderCard = (entry: IndexedEntry, animIndex: number, sizes: string) => {
    const { item, globalIndex, meta } = entry;
    const isEager = globalIndex < eagerCount;
    return (
      <motion.button
        key={`${globalIndex}-${item.src}`}
        type="button"
        initial={{ opacity: 0, y: 30, clipPath: "inset(8% 0% 0% 0%)" }}
        whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{
          duration: 1,
          delay: (animIndex % 3) * 0.09,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={(e) => onItemClick?.(globalIndex, e)}
        aria-label={`View photograph ${globalIndex + 1}${item.caption ? `: ${item.caption}` : ""}`}
        className="gallery-masonry-card group relative block w-full overflow-hidden bg-white border border-[#e9e4df] hover:border-[#d0021b]/60 transition-all duration-500 shadow-[0_8px_28px_rgba(26,26,26,0.05)] cursor-pointer text-left"
        style={{ aspectRatio: `${meta.width} / ${meta.height}` }}
      >
        <Image
          src={getSizedImageUrl(item.src, 1600)}
          alt={item.alt}
          width={meta.width}
          height={meta.height}
          loading={isEager ? "eager" : "lazy"}
          decoding="async"
          sizes={sizes}
          style={{
            objectPosition: item.objectPosition || "50% 22%",
            imageOrientation: "from-image",
          }}
          className="w-full h-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-[1.04]"
        />

        {/* Desktop soft hover overlay + caption & VIEW label (matches Selected Works) */}
        <div className="hidden md:flex absolute inset-0 bg-gradient-to-t from-black/58 via-black/8 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex-col justify-end p-5 pointer-events-none">
          <div className="flex items-center justify-between text-white">
            <span className="text-[10px] uppercase tracking-[0.26em] font-medium truncate pr-3">
              {item.caption || ""}
            </span>
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#fbeaec] shrink-0">
              View
            </span>
          </div>
        </div>
      </motion.button>
    );
  };

  return (
    <div className="gallery-masonry-container mx-auto w-full">
      {/* Desktop (>= 1024px): 3-column balanced masonry */}
      <div className="gallery-masonry-desktop">
        {desktopColumns.map((col, colIdx) => (
          <div key={`gm-d-col-${colIdx}`} className="gallery-masonry-col-desktop">
            {col.map((entry, itemIdx) =>
              renderCard(entry, colIdx + itemIdx * 3, "(max-width: 1280px) 33vw, 370px")
            )}
          </div>
        ))}
      </div>

      {/* Tablet (768px - 1023px): 2-column balanced masonry */}
      <div className="gallery-masonry-tablet">
        {tabletColumns.map((col, colIdx) => (
          <div key={`gm-t-col-${colIdx}`} className="gallery-masonry-col-tablet">
            {col.map((entry, itemIdx) =>
              renderCard(entry, colIdx + itemIdx * 2, "46vw")
            )}
          </div>
        ))}
      </div>

      {/* Mobile (<= 767px): 2-col portraits (10px gap) + full-width landscapes */}
      <div className="gallery-masonry-mobile">
        {mobileSegments.map((seg, segIdx) => {
          if (seg.type === "landscape") {
            return (
              <div key={`gm-m-land-${seg.entry.globalIndex}`} className="w-full">
                {renderCard(seg.entry, segIdx, "100vw")}
              </div>
            );
          }
          return (
            <div key={`gm-m-port-${segIdx}`} className="gallery-masonry-mobile-pair">
              {seg.columns.map((col, colIdx) => (
                <div key={`gm-m-col-${segIdx}-${colIdx}`} className="gallery-masonry-col-mobile">
                  {col.map((entry, itemIdx) =>
                    renderCard(entry, colIdx + itemIdx * 2, "48vw")
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
