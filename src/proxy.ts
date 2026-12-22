import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "weddring_admin_session";

const PUBLIC_ADMIN_PATHS = new Set(["/admin/login"]);
const PUBLIC_ADMIN_API_PATHS = new Set([
  "/api/admin/request-otp",
  "/api/admin/verify-otp",
  "/api/admin/verify-password",
  "/api/admin/resend-otp",
  "/api/admin/logout",
]);

async function hasValidAdminSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const secret = process.env.SESSION_SECRET || "";
  if (!token || secret.length < 32) return false;

  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return (
      payload.scope === "admin" &&
      payload.role === "admin" &&
      typeof payload.sub === "string"
    );
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /api/admin/* (except auth endpoints)
  if (pathname.startsWith("/api/admin/")) {
    if (PUBLIC_ADMIN_API_PATHS.has(pathname)) {
      return NextResponse.next();
    }
    const valid = await hasValidAdminSession(request);
    if (!valid) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // Protect /admin and /admin/* (except /admin/login)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (PUBLIC_ADMIN_PATHS.has(pathname)) {
      const res = NextResponse.next();
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }
    const valid = await hasValidAdminSession(request);
    if (!valid) {
      const loginUrl = new URL("/admin/login", request.url);
      const res = NextResponse.redirect(loginUrl);
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
