import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { siteConfigSchema } from "@/lib/adminSchemas";
import { getSiteConfig, updateSiteConfig } from "@/lib/siteConfig";

export async function GET() {
  const config = await getSiteConfig();
  return NextResponse.json({ success: true, config });
}

export async function PUT(req: Request) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const parsed = siteConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid site configuration payload" },
        { status: 400 }
      );
    }
    await updateSiteConfig(parsed.data);
    return NextResponse.json({ success: true, message: "Site settings saved" });
  } catch (err: any) {
    console.error("[SiteConfig PUT] Error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to save settings" },
      { status: 500 }
    );
  }
}
