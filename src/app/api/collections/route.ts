import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { INITIAL_COLLECTIONS } from "@/lib/collectionsData";
import { addDiskCollection } from "@/lib/collectionsServer";
import { getAllCollections, cleanSlug } from "@/lib/collectionService";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  try {
    console.log("[API /api/collections] GET requested");
    const collections = await getAllCollections();
    return NextResponse.json({ success: true, collections });
  } catch (error: any) {
    console.error("[API /api/collections] Error fetching collections:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch collections" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  try {
    const body = await req.json();

    // Check for seed action
    if (body.action === "seed") {
      try {
        const db = await getDb();
        const col = db.collection("collections");

        if (body.clear) {
          await col.deleteMany({});
        }

        const toInsert = INITIAL_COLLECTIONS.map((c, idx) => {
          const { _id, ...rest } = c;
          return {
            ...rest,
            order: idx + 1,
            createdAt: new Date(),
          };
        });

        await col.insertMany(toInsert as any);

        return NextResponse.json({
          success: true,
          message: "Database successfully seeded with initial wedding collections!",
        });
      } catch (err: any) {
        return NextResponse.json(
          { success: false, error: err.message || "MongoDB seeding failed" },
          { status: 500 }
        );
      }
    }

    // Standard creation
    const { coupleName, slug, year, category, coverImage, featuredImages, galleryImages } = body;
    if (!coupleName) {
      return NextResponse.json(
        { success: false, error: "coupleName is required" },
        { status: 400 }
      );
    }

    const generatedSlug = cleanSlug(slug || coupleName);
    const newDoc = {
      id: generatedSlug,
      slug: generatedSlug,
      coupleName,
      year: year || "2024",
      category: category || "Wedding",
      coverImage: coverImage || "/images/hero1.jpg",
      featuredImages: featuredImages || [],
      galleryImages: galleryImages || [],
      order: Date.now(),
      createdAt: new Date(),
    };

    console.log(`[API /api/collections] POST created new collection: "${coupleName}" with slug: "${generatedSlug}"`);

    // Save to disk store permanently
    addDiskCollection(newDoc);

    try {
      const db = await getDb();
      await db.collection("collections").insertOne(newDoc);
    } catch (err) {
      console.warn("MongoDB insert error, saved to disk store:", err);
    }

    return NextResponse.json({
      success: true,
      collection: newDoc,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create collection" },
      { status: 500 }
    );
  }
}
