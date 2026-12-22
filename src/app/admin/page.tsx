import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { getSiteConfig } from "@/lib/siteConfig";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let initialAlbums: any[] = [];
  try {
    const db = await getDb();
    const docs = await db.collection("albums").find({}).sort({ createdAt: -1 }).toArray();
    initialAlbums = docs.map((a: any) => ({
      _id: a._id.toString(),
      clientName: a.clientName || "",
      eventName: a.eventName || "Wedding",
      slug: a.slug || "",
      location: a.location || "Chennai, India",
      year: a.year || (a.createdAt ? new Date(a.createdAt).getFullYear().toString() : "2026"),
      coverImage: a.coverImage || "",
      coverFocus: a.coverFocus || "50% 20%",
      coverFocusMobile: a.coverFocusMobile || "50% 18%",
      status: a.status === "draft" ? "draft" : "published",
      description: a.description || "",
      createdAt: a.createdAt ? new Date(a.createdAt).toISOString() : "",
    }));
  } catch (err) {
    console.error("[AdminPage] Failed to load albums:", err);
  }

  const siteConfig = await getSiteConfig();

  return (
    <AdminDashboardClient
      adminEmail={session.sub}
      initialAlbums={initialAlbums}
      initialSiteConfig={siteConfig}
    />
  );
}
