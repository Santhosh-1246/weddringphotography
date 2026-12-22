import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getClientIp,
  getServerAdminSession,
  verifySameOrigin,
} from "@/lib/auth";
import { logAuthEvent } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Forbidden origin" }, { status: 403 });
  }

  const session = await getServerAdminSession();
  if (session) {
    await logAuthEvent({
      type: "logout",
      ip: getClientIp(req),
      emailHint: session.sub,
    });
  }

  const res = NextResponse.json({ success: true });
  clearAuthCookies(res);
  return res;
}
