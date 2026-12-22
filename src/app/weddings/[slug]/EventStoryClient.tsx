"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Edit3 } from "lucide-react";
import { CollectionItem } from "@/types/collection";
import EditCollectionModal from "@/components/EditCollectionModal";
import { getSafeImageUrl } from "@/lib/imageUtils";

interface EventStoryClientProps {
  collection: CollectionItem;
}

export default function EventStoryClient({ collection: initialCollection }: EventStoryClientProps) {
  const [collection, setCollection] = useState<CollectionItem>(initialCollection);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const heroImage = collection.coverImage || "/images/hero1.jpg";

  return (
    <div className="relative min-h-screen bg-black text-white selection:bg-white selection:text-black overflow-hidden">
      {/* Top Floating Navigation Links */}
      <div className="fixed top-24 lg:top-28 left-5 right-5 sm:left-8 sm:right-8 z-40 flex items-center justify-between pointer-events-none">
        <Link
          href="/weddings"
          className="pointer-events-auto inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#f7f3ec]/90 hover:text-white bg-black/35 hover:bg-black/65 backdrop-blur-xs px-4 py-2.5 min-h-[44px] transition-all group"
        >
          <ArrowLeft size={15} strokeWidth={1.4} className="transition-transform group-hover:-translate-x-1" />
          <span>Back to Weddings</span>
        </Link>

        {/* Edit Collection Button */}
        <button
          onClick={() => setIsEditModalOpen(true)}
          className="pointer-events-auto inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#e8d5b3] hover:text-white bg-black/40 hover:bg-black/75 backdrop-blur-xs px-4 py-2.5 min-h-[44px] border border-[#c6a979]/50 transition-all cursor-pointer"
        >
          <Edit3 size={14} strokeWidth={1.4} />
          <span>Edit Collection</span>
        </button>
      </div>

      {/* Hero Cover Thumbnail Screen (Client Cover & View Gallery Button) */}
      <section className="relative w-full h-screen bg-black flex items-center justify-center overflow-hidden">
        <Image
          src={getSafeImageUrl(heroImage)}
          alt={`${collection.coupleName} cover hero thumbnail`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-65"
        />
        {/* Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/60" />

        {/* Center Hero Overlay Content */}
        <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto flex flex-col items-center justify-center">
          <span className="text-[11px] sm:text-xs uppercase tracking-[0.35em] font-sans text-neutral-300 font-medium block mb-4">
            WEDDRING PHOTOGRAPHY
          </span>
          <span className="text-sm md:text-base font-sans text-neutral-200 font-light tracking-widest block mb-4">
            {collection.year || "2024"}
          </span>

          <h1 className="font-playfair text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal tracking-tight text-white mb-10 drop-shadow-md">
            {collection.coupleName}
          </h1>

          {/* Prominent Center "View Gallery" Button with Thin White Border */}
          <Link
            href={`/weddings/${collection.slug || collection.id}/gallery`}
            className="group relative inline-flex items-center justify-center px-10 py-3.5 sm:px-12 sm:py-4 border border-white/90 bg-transparent text-white font-playfair text-base sm:text-lg tracking-widest hover:bg-white hover:text-black transition-all duration-300 shadow-xl"
          >
            <span>View Gallery</span>
          </Link>
        </div>
      </section>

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
