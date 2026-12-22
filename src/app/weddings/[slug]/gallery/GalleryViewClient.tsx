"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Edit3 } from "lucide-react";
import { motion } from "framer-motion";
import Lightbox from "@/components/Lightbox";
import { CollectionItem } from "@/types/collection";
import EditCollectionModal from "@/components/EditCollectionModal";
import { getSafeImageUrl } from "@/lib/imageUtils";

interface GalleryViewClientProps {
  collection: CollectionItem;
}

type ImageOrientation = "landscape" | "portrait" | "square";

export default function GalleryViewClient({ collection: initialCollection }: GalleryViewClientProps) {
  const [collection, setCollection] = useState<CollectionItem>(initialCollection);
  const [lightboxIndex, setLightboxIndex] = useState<number>(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

  // Track natural image orientations by index
  const [orientations, setOrientations] = useState<Record<number, ImageOrientation>>({});

  const images =
    collection.galleryImages && collection.galleryImages.length > 0
      ? collection.galleryImages
      : collection.featuredImages || [collection.coverImage];

  // Pre-detect orientation from natural dimensions or URL hints
  useEffect(() => {
    images.forEach((src, index) => {
      const img = new window.Image();
      img.src = getSafeImageUrl(src);
      img.onload = () => {
        let type: ImageOrientation = "portrait";
        if (img.naturalWidth > img.naturalHeight * 1.1) {
          type = "landscape";
        } else if (Math.abs(img.naturalWidth - img.naturalHeight) < 50) {
          type = "square";
        }
        setOrientations((prev) => ({ ...prev, [index]: type }));
      };
    });
  }, [images]);

  const handleOpenLightbox = (index: number) => {
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  };

  // Group images into sequential layout rows while preserving EXACT 100% order sequence
  const renderEditorialGalleryRows = () => {
    const rows = [];
    let i = 0;

    while (i < images.length) {
      const currentSrc = images[i];
      const currentIndex = i;
      const currentOrient = orientations[currentIndex] || "portrait";

      if (currentOrient === "landscape") {
        // LANDSCAPE PHOTO = FULL WIDTH (100%)
        rows.push(
          <div key={`row-full-${currentIndex}`} className="w-full my-3 sm:my-4 md:my-5">
            <GalleryImageCard
              src={currentSrc}
              index={currentIndex}
              coupleName={collection.coupleName}
              isFullWidth={true}
              onClick={() => handleOpenLightbox(currentIndex)}
            />
          </div>
        );
        i += 1;
      } else {
        // PORTRAIT / SQUARE PHOTO
        const nextIndex = i + 1;
        const nextSrc = images[nextIndex];
        const nextOrient = nextIndex < images.length ? orientations[nextIndex] || "portrait" : null;

        // If next photo is also Portrait or Square, pair them side-by-side!
        if (nextSrc && (nextOrient === "portrait" || nextOrient === "square")) {
          rows.push(
            <div
              key={`row-[#${currentIndex}-${nextIndex}]`}
              className="grid grid-cols-2 gap-2 sm:gap-4 md:gap-5 w-full my-3 sm:my-4 md:my-5"
            >
              <GalleryImageCard
                src={currentSrc}
                index={currentIndex}
                coupleName={collection.coupleName}
                isFullWidth={false}
                onClick={() => handleOpenLightbox(currentIndex)}
              />
              <GalleryImageCard
                src={nextSrc}
                index={nextIndex}
                coupleName={collection.coupleName}
                isFullWidth={false}
                onClick={() => handleOpenLightbox(nextIndex)}
              />
            </div>
          );
          i += 2;
        } else {
          // Single Portrait/Square photo at 50% content width on desktop
          rows.push(
            <div key={`row-half-${currentIndex}`} className="flex justify-center w-full my-3 sm:my-4 md:my-5">
              <div className="w-full md:w-1/2">
                <GalleryImageCard
                  src={currentSrc}
                  index={currentIndex}
                  coupleName={collection.coupleName}
                  isFullWidth={false}
                  onClick={() => handleOpenLightbox(currentIndex)}
                />
              </div>
            </div>
          );
          i += 1;
        }
      }
    }

    return rows;
  };

  return (
    <div className="min-h-screen bg-soft-gradient text-[#222222] selection:bg-[#222222] selection:text-[#ffffff]">
      {/* Top Header Navigation & Edit Button */}
      <div className="pt-24 md:pt-28 px-6 md:px-12 max-w-[1500px] mx-auto flex items-center justify-between">
        <Link
          href={`/weddings/${collection.slug || collection.id}`}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#777777] hover:text-[#111111] transition-colors py-2 group font-sans"
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
          <span>Back</span>
        </Link>

        {/* Edit Collection Button */}
        <button
          onClick={() => setIsEditModalOpen(true)}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#d4af37] hover:text-gray-900 bg-white hover:bg-gray-100 border border-[#d4af37]/60 px-4 py-2 rounded-xs transition-all shadow-xs cursor-pointer"
        >
          <Edit3 size={14} />
          <span>Edit Gallery</span>
        </button>
      </div>

      {/* Minimal Editorial Gallery Header */}
      <header className="pt-4 pb-12 md:pb-16 px-6 md:px-12 max-w-4xl mx-auto text-center">
        <h1 className="font-playfair text-4xl sm:text-5xl md:text-6xl font-normal text-[#111111] tracking-tight mb-3">
          Gallery
        </h1>
        <p className="font-sans text-xs sm:text-sm uppercase tracking-[0.25em] text-[#777777] font-medium">
          {collection.coupleName}
        </p>
      </header>

      {/* Complete Smart Editorial Gallery (Landscape=100%, 2 Portraits=50% side-by-side) */}
      <main className="pb-28 px-4 sm:px-6 md:px-12 max-w-[1500px] mx-auto flex flex-col items-center">
        {renderEditorialGalleryRows()}
      </main>

      {/* Fullscreen Lightbox */}
      <Lightbox
        images={images}
        currentIndex={lightboxIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        onNavigate={(newIndex) => setLightboxIndex(newIndex)}
      />

      {/* Edit Collection Modal */}
      <EditCollectionModal
        collection={collection}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={(updated) => setCollection(updated)}
      />
    </div>
  );
}

interface GalleryImageCardProps {
  src: string;
  index: number;
  coupleName: string;
  isFullWidth: boolean;
  onClick: () => void;
}

function GalleryImageCard({
  src,
  index,
  coupleName,
  isFullWidth,
  onClick,
}: GalleryImageCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.05 }}
      className="group cursor-pointer overflow-hidden rounded-xs bg-[var(--bg-soft)] relative w-full"
      onClick={onClick}
    >
      <div className="relative w-full overflow-hidden">
        <Image
          src={getSafeImageUrl(src)}
          alt={`${coupleName} photograph ${index + 1}`}
          width={isFullWidth ? 1920 : 1200}
          height={isFullWidth ? 1080 : 1600}
          sizes={isFullWidth ? "(max-width: 1500px) 100vw, 1500px" : "(max-width: 768px) 100vw, 50vw"}
          loading="lazy"
          className="w-full h-auto object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
        />
      </div>
    </motion.div>
  );
}
