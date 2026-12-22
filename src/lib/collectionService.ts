import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { CollectionItem } from "@/types/collection";
import { INITIAL_COLLECTIONS } from "./collectionsData";

/**
 * Clean and normalize a slug or title string.
 */
export function cleanSlug(text: string): string {
  return (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Fetch all collections, merging documents from both `collections`
 * and `albums` (joined with `photos`) collections in MongoDB.
 */
export async function getAllCollections(): Promise<CollectionItem[]> {
  try {
    const db = await getDb();

    // 1. Fetch from 'collections' collection
    const dbCollections = await db
      .collection("collections")
      .find({})
      .sort({ order: 1, createdAt: -1 })
      .toArray();

    const formattedCollections: CollectionItem[] = dbCollections.map((col: any) => ({
      _id: col._id.toString(),
      id: col.slug || col.id || col._id.toString(),
      slug: col.slug || col.id || col._id.toString(),
      coupleName: col.coupleName || "Wedding",
      year: col.year || "2024",
      category: col.category || "Wedding",
      coverImage: col.coverImage || "/images/optimized/hero1.webp",
      coverFocus: col.coverFocus || "50% 20%",
      coverFocusMobile: col.coverFocusMobile || "50% 18%",
      location: col.location || "Chennai, India",
      featuredImages: col.featuredImages || col.galleryImages || [col.coverImage],
      galleryImages: col.galleryImages || col.featuredImages || [col.coverImage],
      description: col.description || "",
      order: typeof col.order === "number" ? col.order : 0,
      createdAt: col.createdAt,
    }));

    // Keep track of existing slugs/names to prevent duplicates
    const seenSlugs = new Set(
      formattedCollections.map((c) => (c.slug || c.id).toLowerCase())
    );
    const seenNames = new Set(
      formattedCollections.map((c) => c.coupleName.toLowerCase().trim())
    );

    // 2. Fetch from 'albums' collection (exclude drafts on public site)
    const dbAlbums = await db
      .collection("albums")
      .find({ status: { $ne: "draft" } })
      .sort({ createdAt: -1 })
      .toArray();

    for (const album of dbAlbums) {
      const albumSlug = album.slug || cleanSlug(album.clientName);
      const albumName = (album.clientName || "").toLowerCase().trim();

      // If already present in collections, skip to avoid duplicates
      if (seenSlugs.has(albumSlug) || seenNames.has(albumName)) {
        continue;
      }

      // Fetch photos for this album
      const albumObjId = album._id;
      const photos = await db
        .collection("photos")
        .find({
          albumId: { $in: [albumObjId, albumObjId.toString()] },
        })
        .sort({ sortOrder: 1, createdAt: 1 })
        .toArray();

      const photoUrls = photos.map((p: any) => p.imageUrl);
      const finalCover = album.coverImage || photoUrls[0] || "/images/hero1.jpg";
      const finalGallery = photoUrls.length > 0 ? photoUrls : [finalCover];

      formattedCollections.push({
        _id: album._id.toString(),
        id: albumSlug || album._id.toString(),
        slug: albumSlug || album._id.toString(),
        coupleName: album.clientName || "Wedding",
        year: album.year || (album.createdAt ? new Date(album.createdAt).getFullYear().toString() : "2026"),
        category: album.eventName || "Wedding",
        coverImage: finalCover,
        coverFocus: album.coverFocus || "50% 20%",
        coverFocusMobile: album.coverFocusMobile || "50% 18%",
        location: album.location || "Chennai, India",
        featuredImages: finalGallery.slice(0, 6),
        galleryImages: finalGallery,
        description: album.description || "",
        createdAt: album.createdAt,
        order: album.createdAt ? new Date(album.createdAt).getTime() : 0,
      });

      seenSlugs.add(albumSlug);
      seenNames.add(albumName);
    }

    if (formattedCollections.length > 0) {
      console.log(
        `[CollectionService] getAllCollections found ${formattedCollections.length} items (${dbCollections.length} from 'collections', ${dbAlbums.length} from 'albums').`
      );
      return formattedCollections;
    }
  } catch (error: any) {
    console.warn("[CollectionService] MongoDB getAllCollections failed:", error?.message || error);
  }

  // Fallback to initial hardcoded collections if database is completely empty or down
  console.log("[CollectionService] Using INITIAL_COLLECTIONS fallback.");
  return INITIAL_COLLECTIONS;
}

/**
 * Fetch a single collection by slug, id, ObjectId, or couple name.
 * Searches:
 *  1. 'collections' collection
 *  2. 'albums' collection (joined with photos)
 *  3. INITIAL_COLLECTIONS fallback dataset
 */
export async function getCollectionBySlug(rawSlug: string): Promise<CollectionItem | null> {
  if (!rawSlug) return null;

  const decoded = decodeURIComponent(rawSlug).trim();
  const normalized = decoded.toLowerCase();
  const isObjectId = ObjectId.isValid(decoded) && decoded.length === 24;
  const objId = isObjectId ? new ObjectId(decoded) : null;

  console.log(
    `[CollectionService] getCollectionBySlug: "${rawSlug}" (normalized: "${normalized}", isObjectId: ${isObjectId})`
  );

  try {
    const db = await getDb();

    // 1. Search 'collections' collection
    const colOrConditions: any[] = [
      { slug: normalized },
      { id: normalized },
      { slug: decoded },
      { id: decoded },
      { coupleName: { $regex: new RegExp(`^${escapeRegex(decoded.replace(/[-_]/g, " "))}$`, "i") } },
      { coupleName: { $regex: new RegExp(`^${escapeRegex(normalized)}$`, "i") } },
    ];
    if (objId) {
      colOrConditions.push({ _id: objId });
    }

    const colDoc = await db.collection("collections").findOne({ $or: colOrConditions });

    if (colDoc) {
      console.log(
        `[CollectionService] Found in 'collections': "${colDoc.coupleName}" (slug: "${colDoc.slug || colDoc.id}")`
      );
      const gallery =
        colDoc.galleryImages && colDoc.galleryImages.length > 0
          ? colDoc.galleryImages
          : colDoc.featuredImages || [colDoc.coverImage];

      return {
        _id: colDoc._id.toString(),
        id: colDoc.slug || colDoc.id || colDoc._id.toString(),
        slug: colDoc.slug || colDoc.id || colDoc._id.toString(),
        coupleName: colDoc.coupleName || "Wedding",
        year: colDoc.year || "2024",
        category: colDoc.category || "Wedding",
        coverImage: colDoc.coverImage || gallery[0] || "/images/optimized/hero1.webp",
        coverFocus: colDoc.coverFocus || "50% 20%",
        coverFocusMobile: colDoc.coverFocusMobile || "50% 18%",
        location: colDoc.location || "Chennai, India",
        featuredImages: colDoc.featuredImages || gallery.slice(0, 6),
        galleryImages: gallery,
        description: colDoc.description || "",
        createdAt: colDoc.createdAt,
      };
    }

    // 2. Search 'albums' collection
    const albumOrConditions: any[] = [
      { slug: normalized },
      { slug: decoded },
      { clientName: { $regex: new RegExp(`^${escapeRegex(decoded.replace(/[-_]/g, " "))}$`, "i") } },
      { clientName: { $regex: new RegExp(`^${escapeRegex(normalized)}$`, "i") } },
    ];
    if (objId) {
      albumOrConditions.push({ _id: objId });
    }

    const albumDoc = await db.collection("albums").findOne({ $or: albumOrConditions });

    if (albumDoc) {
      console.log(
        `[CollectionService] Found in 'albums': "${albumDoc.clientName}" (id: ${albumDoc._id}, slug: "${albumDoc.slug}")`
      );

      // Fetch photos for this album
      const photos = await db
        .collection("photos")
        .find({
          albumId: { $in: [albumDoc._id, albumDoc._id.toString()] },
        })
        .sort({ sortOrder: 1, createdAt: 1 })
        .toArray();

      console.log(
        `[CollectionService] Loaded ${photos.length} photos for album "${albumDoc.clientName}"`
      );

      const photoUrls = photos.map((p: any) => p.imageUrl);
      const finalCover = albumDoc.coverImage || photoUrls[0] || "/images/hero1.jpg";
      const finalGallery = photoUrls.length > 0 ? photoUrls : [finalCover];
      const finalSlug = albumDoc.slug || cleanSlug(albumDoc.clientName) || albumDoc._id.toString();

      return {
        _id: albumDoc._id.toString(),
        id: finalSlug,
        slug: finalSlug,
        coupleName: albumDoc.clientName || "Wedding",
        year: albumDoc.year || (albumDoc.createdAt ? new Date(albumDoc.createdAt).getFullYear().toString() : "2026"),
        category: albumDoc.eventName || "Wedding",
        coverImage: finalCover,
        coverFocus: albumDoc.coverFocus || "50% 20%",
        coverFocusMobile: albumDoc.coverFocusMobile || "50% 18%",
        location: albumDoc.location || "Chennai, India",
        featuredImages: finalGallery.slice(0, 6),
        galleryImages: finalGallery,
        description: albumDoc.description || "",
        createdAt: albumDoc.createdAt,
      };
    }
  } catch (error: any) {
    console.error("[CollectionService] Database lookup error:", error?.message || error);
  }

  // 3. Fallback to INITIAL_COLLECTIONS
  const fallback = INITIAL_COLLECTIONS.find(
    (c) =>
      c.slug === normalized ||
      c.id === normalized ||
      c.slug === decoded ||
      c.id === decoded ||
      c.coupleName.toLowerCase() === normalized ||
      c.coupleName.toLowerCase() === decoded.replace(/[-_]/g, " ")
  );

  if (fallback) {
    console.log(`[CollectionService] Matched static INITIAL_COLLECTIONS: "${fallback.coupleName}"`);
    return fallback;
  }

  console.warn(
    `[CollectionService] Record NOT found in 'collections', 'albums', or fallback dataset for slug: "${rawSlug}"`
  );
  return null;
}

function escapeRegex(text: string): string {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
}

