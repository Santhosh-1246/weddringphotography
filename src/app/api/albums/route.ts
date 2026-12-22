import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { cleanSlug } from "@/lib/collectionService";
import { requireAdminApi } from "@/lib/auth";
import { gallerySaveSchema } from "@/lib/adminSchemas";

// Sample seed data as requested by user prompt
const SEED_ALBUMS = [
  {
    clientName: "Anush & Aswini",
    eventName: "Royal Palace Wedding",
    coverImage: "/images/hero3.jpg",
    description: "A grand wedding ceremony celebrating love, culture, and togetherness.",
    photos: [
      { imageUrl: "/images/hero3.jpg", sortOrder: 1 },
      { imageUrl: "/images/hero2.jpg", sortOrder: 2 },
      { imageUrl: "/images/hero1.jpg", sortOrder: 3 },
      { imageUrl: "/images/3.jpg", sortOrder: 4 },
    ],
  },
  {
    clientName: "Lokesh & Prathika",
    eventName: "Beachside Romance",
    coverImage: "/images/hero1.jpg",
    description: "Serene pre-wedding sunset shoot captured along coastal waves.",
    photos: [
      { imageUrl: "/images/hero1.jpg", sortOrder: 1 },
      { imageUrl: "/images/hero3.jpg", sortOrder: 2 },
      { imageUrl: "/images/hero2.jpg", sortOrder: 3 },
    ],
  },
  {
    clientName: "Nitin & Roshni",
    eventName: "Candid Celebrations",
    coverImage: "/images/hero2.jpg",
    description: "Intimate and joyous laughter captured during wedding rituals.",
    photos: [
      { imageUrl: "/images/hero2.jpg", sortOrder: 1 },
      { imageUrl: "/images/hero3.jpg", sortOrder: 2 },
      { imageUrl: "/images/hero1.jpg", sortOrder: 3 },
    ],
  },
  {
    clientName: "Kartheesh & Manogna",
    eventName: "Destination Wedding",
    coverImage: "/images/hero3.jpg",
    description: "Cinematic destination wedding filled with vibrancy and grandeur.",
    photos: [
      { imageUrl: "/images/hero3.jpg", sortOrder: 1 },
      { imageUrl: "/images/hero1.jpg", sortOrder: 2 },
      { imageUrl: "/images/hero2.jpg", sortOrder: 3 },
    ],
  },
];

// GET: Fetch all albums
export async function GET() {
  try {
    const db = await getDb();
    const albums = await db.collection("albums").find({}).sort({ createdAt: -1 }).toArray();

    // Map _id to string for client consumption and ensure slug is present
    const formattedAlbums = albums.map((album) => ({
      ...album,
      _id: album._id.toString(),
      slug: album.slug || cleanSlug(album.clientName),
    }));

    return NextResponse.json({ success: true, albums: formattedAlbums });
  } catch (error: any) {
    console.error("Error fetching albums from MongoDB:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Database connection error" },
      { status: 500 }
    );
  }
}

// POST: Create a new album or seed default albums (ADMIN ONLY)
export async function POST(req: Request) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  try {
    const db = await getDb();
    const body = await req.json();

    // Check if this is a seed request
    if (body.action === "seed") {
      const albumsCol = db.collection("albums");
      const photosCol = db.collection("photos");

      // Optional: Clear existing if requested
      if (body.clear) {
        await albumsCol.deleteMany({});
        await photosCol.deleteMany({});
      }

      const createdAlbums = [];

      for (const seed of SEED_ALBUMS) {
        const albumResult = await albumsCol.insertOne({
          clientName: seed.clientName,
          eventName: seed.eventName,
          coverImage: seed.coverImage,
          description: seed.description,
          createdAt: new Date(),
        });

        const albumId = albumResult.insertedId;

        const photoDocs = seed.photos.map((p) => ({
          albumId: albumId, // ObjectId reference
          imageUrl: p.imageUrl,
          sortOrder: p.sortOrder,
          createdAt: new Date(),
        }));

        if (photoDocs.length > 0) {
          await photosCol.insertMany(photoDocs);
        }

        createdAlbums.push({
          _id: albumId.toString(),
          clientName: seed.clientName,
          eventName: seed.eventName,
          coverImage: seed.coverImage,
        });
      }

      return NextResponse.json({
        success: true,
        message: "Successfully seeded MongoDB Atlas with demo client albums!",
        albums: createdAlbums,
      });
    }

    // Standard creation flow
    const parsed = gallerySaveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "clientName and eventName are required" },
        { status: 400 }
      );
    }

    const { clientName, eventName, description, location, year, coverFocus, coverFocusMobile, status } = parsed.data;
    const coverImage = body.coverImage;
    const photos = body.photos;

    let finalCoverUrl = coverImage || "/images/optimized/hero1.webp";
    if (coverImage && coverImage.startsWith("data:")) {
      finalCoverUrl = await uploadToCloudinary(coverImage, "photography/covers");
    }

    const generatedSlug = cleanSlug(parsed.data.slug || clientName);

    // 1. Create album document
    const albumDoc = {
      clientName,
      eventName,
      slug: generatedSlug,
      location: location || "Chennai, India",
      year: year || String(new Date().getFullYear()),
      coverImage: finalCoverUrl,
      coverFocus: coverFocus || "50% 20%",
      coverFocusMobile: coverFocusMobile || "50% 18%",
      status: status || "published",
      description: description || "",
      createdAt: new Date(),
    };

    const albumResult = await db.collection("albums").insertOne(albumDoc);
    const albumId = albumResult.insertedId; // MongoDB ObjectId

    // 2. Process & insert photos if provided
    if (Array.isArray(photos) && photos.length > 0) {
      const photosToInsert = [];

      for (let i = 0; i < photos.length; i++) {
        let photoUrl = photos[i];
        if (typeof photoUrl === "string" && photoUrl.startsWith("data:")) {
          photoUrl = await uploadToCloudinary(photoUrl, `photography/albums/${albumId}`);
        }

        photosToInsert.push({
          albumId: albumId, // Reference to albums._id
          imageUrl: photoUrl,
          sortOrder: i + 1,
          createdAt: new Date(),
        });
      }

      if (photosToInsert.length > 0) {
        await db.collection("photos").insertMany(photosToInsert);
      }
    }

    return NextResponse.json({
      success: true,
      albumId: albumId.toString(),
      message: "Album created successfully in MongoDB",
    });
  } catch (error: any) {
    console.error("Error creating album in MongoDB:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create album" },
      { status: 500 }
    );
  }
}
