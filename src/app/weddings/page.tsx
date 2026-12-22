import { Metadata } from "next";
import ClientCollectionGrid from "./ClientCollectionGrid";
import { getAllCollections } from "@/lib/collectionService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Weddings — Stories in Frames",
  description:
    "Explore our curated luxury client wedding collections. Editorial wedding storytelling, candid portraits, outdoor shoots, and timeless celebrations by Weddring Photography.",
  openGraph: {
    title: "All Weddings | WEDDRING PHOTOGRAPHY",
    description:
      "Curated wedding stories captured across Chennai, India & international destinations.",
    images: ["/images/optimized/hero2.webp"],
  },
};

export default async function WeddingsPage() {
  const initialCollections = await getAllCollections();

  return (
    <div className="min-h-screen bg-soft-gradient-glow text-[#1a1a1a]">
      <section className="pt-28 sm:pt-36 lg:pt-44 pb-10 sm:pb-12 lg:pb-16 px-5 sm:px-8 lg:px-10 max-w-[1240px] mx-auto text-center">
        <span className="eyebrow text-[#d0021b] block mb-3">
          Galleries
        </span>
        <h1
          className="font-serif font-light tracking-[-0.015em] text-[#1a1a1a] leading-[1.08] mb-5"
          style={{ fontSize: "clamp(2.5rem, 5.2vw, 4.25rem)" }}
        >
          Stories in <span className="italic text-[#d0021b]">Frames</span>
        </h1>
        <p className="font-sans text-sm sm:text-base text-[#6b6b6b] max-w-xl mx-auto font-light leading-[1.8]">
          A curated archive of intimate emotions, grandeur, and timeless wedding stories captured with an editorial lens.
        </p>
      </section>

      <section className="pb-24 lg:pb-32 px-5 sm:px-8 lg:px-10 max-w-[1240px] mx-auto">
        <ClientCollectionGrid initialCollections={initialCollections} />
      </section>
    </div>
  );
}
