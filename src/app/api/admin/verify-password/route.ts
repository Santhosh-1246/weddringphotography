import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  clearAuthCookies,
  clearTempOtpCookies,
  getAuthEnvIssues,
  getClientIp,
  OTP_VERIFIED_COOKIE_NAME,
  safeEqual,
  signAdminSessionToken,
  verifyOtpVerifiedToken,
  verifySameOrigin,
} from "@/lib/auth";
import { verifyPasswordSchema } from "@/lib/adminSchemas";
import { sendSecurityAlertEmail } from "@/lib/mailer";
import {
  checkAndIncrementRateLimit,
  clearRateLimit,
  logAuthEvent,
  MAX_PASSWORD_ATTEMPTS,
} from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Forbidden origin" }, { status: 403 });
  }

  const ip = getClientIp(req);

  try {
    const missing = getAuthEnvIssues();
    if (missing.length > 0) {
      console.error("[Admin Verify Password] Missing env vars:", missing.join(", "));
      return NextResponse.json(
        { success: false, error: "Login service is temporarily unavailable" },
        { status: 503 }
      );
    }

    const cookieStore = await cookies();
    const verifiedCookie = cookieStore.get(OTP_VERIFIED_COOKIE_NAME)?.value;
    const verified = await verifyOtpVerifiedToken(verifiedCookie);

    if (!verified) {
      const res = NextResponse.json(
        {
          success: false,
          restart: true,
          error: "Verification expired. Please start again.",
        },
        { status: 401 }
      );
      clearTempOtpCookies(res);
      return res;
    }

    const allowedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const passwordHash = (process.env.ADMIN_PASSWORD_HASH || "").trim();

    if (!safeEqual(verified.sub.toLowerCase(), allowedEmail)) {
      const res = NextResponse.json(
        { success: false, restart: true, error: "Invalid credentials" },
        { status: 401 }
      );
      clearTempOtpCookies(res);
      return res;
    }

    const body = await req.json().catch(() => null);
    const parsed = verifyPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 400 }
      );
    }

    // Rate limit: max 5 password attempts per 15 min per IP and per account
    const ipLimit = await checkAndIncrementRateLimit(`pw:ip:${ip}`, MAX_PASSWORD_ATTEMPTS);
    const accLimit = await checkAndIncrementRateLimit(`pw:acc:${allowedEmail}`, MAX_PASSWORD_ATTEMPTS);

    if (!ipLimit.allowed || !accLimit.allowed) {
      await logAuthEvent({ type: "password_locked", ip, emailHint: allowedEmail });
      const res = NextResponse.json(
        {
          success: false,
          restart: true,
          error: "Too many failed attempts. Please start again in 15 minutes.",
        },
        { status: 429 }
      );
      clearTempOtpCookies(res);
      return res;
    }

    const passwordMatches = await bcrypt.compare(parsed.data.password, passwordHash);
    if (!passwordMatches) {
      await logAuthEvent({
        type: "password_failed",
        ip,
        emailHint: allowedEmail,
        reason: "invalid_password",
      });

      if (ipLimit.remaining === 0 || accLimit.remaining === 0) {
        await logAuthEvent({ type: "password_locked", ip, emailHint: allowedEmail });
        const res = NextResponse.json(
          {
            success: false,
            restart: true,
            error: "Too many failed attempts. Please start again in 15 minutes.",
          },
          { status: 429 }
        );
        clearTempOtpCookies(res);
        return res;
      }

      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    await clearRateLimit(`pw:ip:${ip}`);
    await clearRateLimit(`pw:acc:${allowedEmail}`);
    await logAuthEvent({ type: "login_success", ip, emailHint: allowedEmail });

    const sessionToken = await signAdminSessionToken(allowedEmail);
    const userAgent = req.headers.get("user-agent") || "";

    // Non-blocking Security Alert email using the approved template
    void sendSecurityAlertEmail({
      to: allowedEmail,
      userAgent,
      ip,
    });

    const res = NextResponse.json({ success: true, redirect: "/admin" });
    clearAuthCookies(res);
    attachSessionCookie(res, sessionToken);
    return res;
  } catch (err) {
    const info = err instanceof Error ? `${err.name}: ${err.message}` : "Unknown error";
    console.error("[Admin Verify Password] Error:", info);
    return NextResponse.json(
      { success: false, error: "Login service is temporarily unavailable" },
      { status: 503 }
    );
  }
}
