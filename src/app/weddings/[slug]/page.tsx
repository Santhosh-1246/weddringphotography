import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import WeddingGalleryDetail from "./WeddingGalleryDetail";
import {
  getAllCollections,
  getCollectionBySlug,
} from "@/lib/collectionService";
import { formatCategoryLabel, getSizedImageUrl } from "@/lib/imageUtils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    return {
      title: "Collection Not Found",
    };
  }

  const category = formatCategoryLabel(collection.category);
  const ogCover = getSizedImageUrl(collection.coverImage, 1200);

  return {
    title: `${collection.coupleName} — ${category}`,
    description:
      collection.description ||
      `View the complete ${category.toLowerCase()} photography story of ${collection.coupleName} by Weddring Photography.`,
    openGraph: {
      title: `${collection.coupleName} | WEDDRING PHOTOGRAPHY`,
      description:
        collection.description ||
        `Curated ${category.toLowerCase()} gallery of ${collection.coupleName}.`,
      images: [
        {
          url: ogCover,
          alt: `${collection.coupleName} — ${category}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${collection.coupleName} | WEDDRING PHOTOGRAPHY`,
      images: [ogCover],
    },
  };
}

export default async function EventPage({ params }: PageProps) {
  const { slug } = await params;
  console.log(`[EventPage] Loading single-page gallery for slug: "${slug}"`);
  const [collection, allCollections] = await Promise.all([
    getCollectionBySlug(slug),
    getAllCollections(),
  ]);

  if (!collection) {
    console.warn(`[EventPage] Collection not found for slug: "${slug}"`);
    return (
      <div className="min-h-screen bg-soft-gradient text-[#1a1a1a] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-serif text-4xl mb-4">Collection Not Found</h1>
        <p className="text-[#6b6b6b] mb-8 max-w-md">
          The requested wedding story could not be located.
        </p>
        <Link href="/weddings" className="btn-secondary">
          <ArrowLeft size={15} strokeWidth={1.35} />
          <span>Back to Weddings</span>
        </Link>
      </div>
    );
  }

  // Pick the next story circularly so visitors can keep exploring seamlessly
  const currentIdx = allCollections.findIndex(
    (c) =>
      (c.slug || c.id).toLowerCase() ===
      (collection.slug || collection.id).toLowerCase()
  );
  const nextCollection =
    allCollections.length > 1
      ? allCollections[(currentIdx + 1) % allCollections.length]
      : null;

  return (
    <WeddingGalleryDetail
      collection={collection}
      nextCollection={nextCollection}
    />
  );
}
