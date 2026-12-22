"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Share2, Sparkles, Check } from "lucide-react";
import { Album, Photo } from "@/types/album";
import GalleryMasonry, { GalleryMasonryItem } from "@/components/GalleryMasonry";
import Lightbox, {
  LightboxMetaItem,
  LightboxOriginRect,
} from "@/components/Lightbox";
import { getSafeImageUrl } from "@/lib/imageUtils";

interface AlbumGalleryViewProps {
  album: Album;
  photos: Photo[];
}

export default function AlbumGalleryView({ album, photos }: AlbumGalleryViewProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [originRect, setOriginRect] = useState<LightboxOriginRect | null>(null);
  const [copied, setCopied] = useState(false);

  const masonryItems: GalleryMasonryItem[] = useMemo(
    () =>
      photos.map((photo, idx) => ({
        src: photo.imageUrl,
        alt: `${album.clientName} - Photo ${idx + 1}`,
        caption: album.clientName,
        width: photo.width,
        height: photo.height,
        objectPosition: "50% 22%",
      })),
    [photos, album.clientName]
  );

  const lightboxImages = useMemo(
    () => photos.map((p) => getSafeImageUrl(p.imageUrl)),
    [photos]
  );

  const lightboxMeta: LightboxMetaItem[] = useMemo(
    () =>
      photos.map((p, idx) => ({
        src: getSafeImageUrl(p.imageUrl),
        alt: `${album.clientName} - Photo ${idx + 1}`,
        caption: album.clientName,
      })),
    [photos, album.clientName]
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

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a]">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-[#e9e4df] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/#portfolio"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#d0021b] hover:text-[#1a1a1a] font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Collections
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-gray-700 hover:text-[#d0021b] bg-[var(--bg-soft)] border border-[#e9e4df] px-3.5 py-1.5 transition-all font-medium cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Link Copied
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" /> Share Set
              </>
            )}
          </button>
        </div>
      </header>

      {/* Album Title & Cover Hero Banner */}
      <section className="relative py-16 md:py-24 px-6 border-b border-[#e9e4df] bg-soft-gradient overflow-hidden">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-2 text-[#d0021b] text-xs uppercase font-semibold tracking-[0.25em] mb-4 bg-white border border-[#e9e4df] px-4 py-1.5">
            <Sparkles className="w-3.5 h-3.5" /> {album.eventName || "Wedding Set"}
          </span>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#1a1a1a] font-light leading-tight mb-4">
            {album.clientName}
          </h1>

          {album.description && (
            <p className="text-[#6b6b6b] text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed mb-6">
              {album.description}
            </p>
          )}

          <div className="text-xs uppercase tracking-widest text-[#6b6b6b] font-medium flex items-center justify-center gap-4">
            <span>{photos.length} High Resolution Photographs</span>
            <span>&bull;</span>
            <span>Client Set</span>
          </div>
        </div>
      </section>

      {/* Main Shared Balanced Masonry Gallery */}
      <main className="py-10 sm:py-16 lg:py-20 bg-white">
        {photos.length === 0 ? (
          <div className="text-center py-24 bg-[var(--bg-soft)] border border-[#e9e4df] p-8 max-w-lg mx-auto">
            <p className="text-[#6b6b6b] text-sm mb-4">
              No photos have been uploaded to this client set yet.
            </p>
            <Link
              href="/admin"
              className="btn-primary"
            >
              Upload Photos via Admin Panel
            </Link>
          </div>
        ) : (
          <GalleryMasonry
            items={masonryItems}
            onItemClick={handleOpenLightbox}
          />
        )}
      </main>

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
