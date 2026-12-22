import { Metadata } from "next";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import AlbumGalleryView from "./AlbumGalleryView";
import Link from "next/link";
import { Camera, Home, AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return { title: "Album Not Found | Wedding Photography" };
  }

  try {
    const db = await getDb();
    const album = await db.collection("albums").findOne({ _id: new ObjectId(id) });

    if (!album) {
      return { title: "Album Not Found | Wedding Photography" };
    }

    return {
      title: `${album.clientName} - ${album.eventName} | Wedding Portfolio`,
      description: album.description || `Wedding photography collection for ${album.clientName}`,
    };
  } catch {
    return { title: "Client Album | Wedding Photography" };
  }
}

export default async function AlbumPage({ params }: PageProps) {
  const { id } = await params;

  // 1. Validate ObjectId
  if (!id || !ObjectId.isValid(id)) {
    return <AlbumNotFoundPage message="Invalid Album ID format" />;
  }

  try {
    const db = await getDb();
    const albumObjId = new ObjectId(id);

    // 2. Find album in MongoDB
    const albumDoc = await db.collection("albums").findOne({ _id: albumObjId });

    if (!albumDoc) {
      return <AlbumNotFoundPage message="Album Not Found" />;
    }

    // 3. Find photos where photos.albumId === album._id sorted by sortOrder
    const photoDocs = await db
      .collection("photos")
      .find({ albumId: albumObjId })
      .sort({ sortOrder: 1, createdAt: 1 })
      .toArray();

    // Clean up document objects for Client Component
    const album = {
      _id: albumDoc._id.toString(),
      clientName: albumDoc.clientName,
      eventName: albumDoc.eventName,
      coverImage: albumDoc.coverImage,
      description: albumDoc.description || "",
      createdAt: albumDoc.createdAt ? albumDoc.createdAt.toString() : "",
    };

    const photos = photoDocs.map((p) => ({
      _id: p._id.toString(),
      albumId: p.albumId.toString(),
      imageUrl: p.imageUrl,
      sortOrder: p.sortOrder || 1,
      createdAt: p.createdAt ? p.createdAt.toString() : "",
    }));

    return <AlbumGalleryView album={album} photos={photos} />;
  } catch (error) {
    console.error("Failed to load album:", error);
    return <AlbumNotFoundPage message="Could not connect to MongoDB database" />;
  }
}

function AlbumNotFoundPage({ message }: { message: string }) {
  return (
    <div className="min-h-screen bg-soft-gradient text-gray-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37] mb-6 shadow-md">
        <AlertCircle className="w-10 h-10" />
      </div>

      <h1 className="font-playfair text-4xl md:text-5xl text-gray-900 font-bold mb-3">
        Album Not Found
      </h1>
      <p className="text-gray-600 text-base max-w-md mb-8">
        {message}. The requested client album does not exist or may have been moved.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="px-6 py-3 bg-[#d4af37] text-white font-medium text-sm tracking-wider uppercase rounded hover:bg-[#b89528] transition-colors flex items-center gap-2 shadow-sm"
        >
          <Home className="w-4 h-4" /> Return to Homepage
        </Link>
        <Link
          href="/admin/albums"
          className="px-6 py-3 border border-[#d4af37] text-[#d4af37] font-medium text-sm tracking-wider uppercase rounded hover:bg-[#d4af37] hover:text-white transition-colors flex items-center gap-2 shadow-sm"
        >
          <Camera className="w-4 h-4" /> Go to Admin Panel
        </Link>
      </div>
    </div>
  );
}
