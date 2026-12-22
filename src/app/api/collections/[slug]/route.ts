import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import {
  updateDiskCollection,
  deleteDiskCollection,
} from "@/lib/collectionsServer";
import { getCollectionBySlug } from "@/lib/collectionService";
import { requireAdminApi } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  console.log(`[API /api/collections/[slug]] GET requested for: "${slug}"`);

  const collection = await getCollectionBySlug(slug);

  if (collection) {
    return NextResponse.json({
      success: true,
      collection,
    });
  }

  return NextResponse.json(
    { success: false, error: "Collection not found" },
    { status: 404 }
  );
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  const { slug } = await params;
  try {
    const body = await req.json();

    const updateDoc = { ...body, updatedAt: new Date() };
    delete updateDoc._id;

    // Update disk store in-memory cache
    updateDiskCollection(slug, updateDoc);

    try {
      const db = await getDb();
      const decoded = decodeURIComponent(slug).trim();
      const normalized = decoded.toLowerCase();
      const isObjectId = ObjectId.isValid(decoded) && decoded.length === 24;

      const orFilter: any[] = [
        { slug: normalized },
        { id: normalized },
        { slug: decoded },
        { id: decoded },
      ];
      if (isObjectId) {
        orFilter.push({ _id: new ObjectId(decoded) });
      }

      // Try updating in collections
      const colRes = await db.collection("collections").updateOne(
        { $or: orFilter },
        { $set: updateDoc }
      );

      // Also try updating album in albums if matched
      if (colRes.matchedCount === 0) {
        const albumUpdate: any = {};
        if (updateDoc.coupleName) albumUpdate.clientName = updateDoc.coupleName;
        if (updateDoc.category) albumUpdate.eventName = updateDoc.category;
        if (updateDoc.coverImage) albumUpdate.coverImage = updateDoc.coverImage;
        if (updateDoc.description !== undefined) albumUpdate.description = updateDoc.description;

        await db.collection("albums").updateOne(
          { $or: orFilter },
          { $set: albumUpdate }
        );
      }
    } catch (err) {
      console.warn("MongoDB update error, saved to disk store:", err);
    }

    return NextResponse.json({ success: true, message: "Updated successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  const { slug } = await params;
  try {
    const deletedFromDisk = deleteDiskCollection(slug);

    try {
      const db = await getDb();
      const decoded = decodeURIComponent(slug).trim();
      const normalized = decoded.toLowerCase();
      const isObjectId = ObjectId.isValid(decoded) && decoded.length === 24;

      const orFilter: any[] = [
        { slug: normalized },
        { id: normalized },
        { slug: decoded },
        { id: decoded },
      ];
      if (isObjectId) {
        orFilter.push({ _id: new ObjectId(decoded) });
      }

      await db.collection("collections").deleteOne({ $or: orFilter });

      // Also check if it's an album in albums
      const album = await db.collection("albums").findOne({ $or: orFilter });
      if (album) {
        await db.collection("photos").deleteMany({
          albumId: { $in: [album._id, album._id.toString()] },
        });
        await db.collection("albums").deleteOne({ _id: album._id });
      }
    } catch (err) {
      console.warn("MongoDB delete error, deleted from disk store:", err);
    }

    return NextResponse.json({
      success: true,
      message: "Gallery deleted permanently",
      deletedFromDisk,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
