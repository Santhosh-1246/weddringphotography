import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { deleteFromCloudinary, uploadToCloudinary } from "@/lib/cloudinary";
import { requireAdminApi } from "@/lib/auth";
import { cleanSlug } from "@/lib/collectionService";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/albums/[id]
export async function GET(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Validate MongoDB ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid Album ID format" }, { status: 400 });
    }

    const db = await getDb();
    const albumObjectId = new ObjectId(id);

    // 1. Fetch Album
    const album = await db.collection("albums").findOne({ _id: albumObjectId });

    if (!album) {
      return NextResponse.json({ success: false, error: "Album not found" }, { status: 404 });
    }

    // 2. Fetch Photos for this album ordered by sortOrder
    const photos = await db
      .collection("photos")
      .find({ albumId: albumObjectId })
      .sort({ sortOrder: 1, createdAt: 1 })
      .toArray();

    const formattedAlbum = {
      ...album,
      _id: album._id.toString(),
    };

    const formattedPhotos = photos.map((p) => ({
      ...p,
      _id: p._id.toString(),
      albumId: p.albumId.toString(),
    }));

    return NextResponse.json({
      success: true,
      album: formattedAlbum,
      photos: formattedPhotos,
    });
  } catch (error: any) {
    console.error("Error fetching album details:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch album" },
      { status: 500 }
    );
  }
}

// PUT /api/albums/[id] - Edit Album (ADMIN ONLY)
export async function PUT(req: Request, { params }: RouteParams) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid Album ID format" }, { status: 400 });
    }

    const db = await getDb();
    const albumObjectId = new ObjectId(id);
    const body = await req.json();

    const updateFields: Record<string, any> = {};

    if (body.clientName) updateFields.clientName = body.clientName;
    if (body.eventName) updateFields.eventName = body.eventName;
    if (body.slug) updateFields.slug = cleanSlug(body.slug);
    if (body.location !== undefined) updateFields.location = body.location;
    if (body.year !== undefined) updateFields.year = body.year;
    if (body.coverFocus !== undefined) updateFields.coverFocus = body.coverFocus;
    if (body.coverFocusMobile !== undefined) updateFields.coverFocusMobile = body.coverFocusMobile;
    if (body.status === "draft" || body.status === "published") updateFields.status = body.status;
    if (body.description !== undefined) updateFields.description = body.description;

    if (body.coverImage) {
      let coverUrl = body.coverImage;
      if (typeof coverUrl === "string" && coverUrl.startsWith("data:")) {
        coverUrl = await uploadToCloudinary(coverUrl, "photography/covers");
      }
      updateFields.coverImage = coverUrl;
    }

    const result = await db.collection("albums").updateOne(
      { _id: albumObjectId },
      { $set: updateFields }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, error: "Album not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Album updated successfully",
    });
  } catch (error: any) {
    console.error("Error updating album:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update album" },
      { status: 500 }
    );
  }
}

// DELETE /api/albums/[id] - Delete Album & Associated Photos (ADMIN ONLY)
export async function DELETE(req: Request, { params }: RouteParams) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid Album ID format" }, { status: 400 });
    }

    const db = await getDb();
    const albumObjectId = new ObjectId(id);

    // Fetch photos first to clean up Cloudinary assets
    const photos = await db.collection("photos").find({ albumId: albumObjectId }).toArray();
    for (const photo of photos) {
      if (photo.imageUrl && photo.imageUrl.includes("cloudinary")) {
        await deleteFromCloudinary(photo.imageUrl);
      }
    }

    // Delete photos collection documents
    await db.collection("photos").deleteMany({ albumId: albumObjectId });

    // Delete album document
    const result = await db.collection("albums").deleteOne({ _id: albumObjectId });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: "Album not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Album and all associated photos deleted successfully",
    });
  } catch (error: any) {
    console.error("Error deleting album:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete album" },
      { status: 500 }
    );
  }
}
