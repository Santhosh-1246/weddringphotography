import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { INITIAL_COLLECTIONS } from "@/lib/collectionsData";
import { requireAdminApi } from "@/lib/auth";

/**
 * GET /api/seed?secret=<SEED_SECRET>
 *
 * Seeds (or re-seeds) MongoDB with the current INITIAL_COLLECTIONS.
 * Protected by a secret key set in environment variables.
 *
 * Usage:
 *   https://<your-vercel-domain>/api/seed?secret=<SEED_SECRET>
 *
 * Set SEED_SECRET in Vercel → Settings → Environment Variables.
 * If SEED_SECRET is not set, the endpoint will reject all requests.
 */
export async function GET(req: Request) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  const url = new URL(req.url);
  const secret = url.searchParams.get("secret");
  const expectedSecret = process.env.SEED_SECRET;

  if (!expectedSecret) {
    return NextResponse.json(
      {
        success: false,
        error:
          "SEED_SECRET environment variable is not set. Configure it in Vercel → Settings → Environment Variables.",
      },
      { status: 500 }
    );
  }

  if (secret !== expectedSecret) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Invalid seed secret." },
      { status: 401 }
    );
  }

  try {
    const db = await getDb();
    const col = db.collection("collections");

    // Clear existing collections
    await col.deleteMany({});

    // Insert the current INITIAL_COLLECTIONS
    const toInsert = INITIAL_COLLECTIONS.map((c, idx) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { _id, ...rest } = c as any;
      return {
        ...rest,
        order: idx + 1,
        seededAt: new Date(),
      };
    });

    const result = await col.insertMany(toInsert as any[]);

    return NextResponse.json({
      success: true,
      message: `✅ MongoDB seeded successfully with ${result.insertedCount} collections.`,
      collections: INITIAL_COLLECTIONS.map((c) => c.coupleName),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: `MongoDB seeding failed: ${error.message}`,
        hint: "Make sure MONGODB_URI is configured in Vercel → Settings → Environment Variables.",
      },
      { status: 500 }
    );
  }
}
