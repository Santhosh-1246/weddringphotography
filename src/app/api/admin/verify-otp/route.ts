import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  attachOtpVerifiedCookie,
  clearTempOtpCookies,
  getAuthEnvIssues,
  getClientIp,
  hashOtpCode,
  PENDING_OTP_COOKIE_NAME,
  safeEqual,
  signOtpVerifiedToken,
  verifyPendingOtpToken,
  verifySameOrigin,
} from "@/lib/auth";
import { verifyOtpSchema } from "@/lib/adminSchemas";
import {
  getActiveAdminOtp,
  incrementOtpAttempts,
  invalidateAdminOtp,
  markOtpUsed,
  MAX_OTP_ATTEMPTS,
} from "@/lib/otpStore";
import { checkAndIncrementRateLimit, logAuthEvent } from "@/lib/rateLimit";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Forbidden origin" }, { status: 403 });
  }

  const ip = getClientIp(req);

  try {
    const missing = getAuthEnvIssues();
    if (missing.length > 0) {
      console.error("[Admin Verify OTP] Missing env vars:", missing.join(", "));
      return NextResponse.json(
        { success: false, error: "Login service is temporarily unavailable" },
        { status: 503 }
      );
    }

    const cookieStore = await cookies();
    const pendingCookie = cookieStore.get(PENDING_OTP_COOKIE_NAME)?.value;
    const pending = await verifyPendingOtpToken(pendingCookie);

    if (!pending) {
      const res = NextResponse.json(
        {
          success: false,
          restart: true,
          error: "Verification session expired. Please start again.",
        },
        { status: 401 }
      );
      clearTempOtpCookies(res);
      return res;
    }

    const body = await req.json().catch(() => null);
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired code" },
        { status: 400 }
      );
    }

    // Non-admin dummy pending cookie: always fail generically with rate limit
    if (!pending.real) {
      const fakeLimit = await checkAndIncrementRateLimit(
        `otp:fake:${ip}`,
        MAX_OTP_ATTEMPTS,
        5 * 60 * 1000
      );
      await logAuthEvent({ type: "otp_failed", ip, emailHint: pending.sub, reason: "invalid_code" });
      if (!fakeLimit.allowed || fakeLimit.remaining === 0) {
        const res = NextResponse.json(
          {
            success: false,
            restart: true,
            error: "Too many incorrect codes. Please start again.",
          },
          { status: 429 }
        );
        clearTempOtpCookies(res);
        return res;
      }
      return NextResponse.json(
        { success: false, error: "Invalid or expired code" },
        { status: 401 }
      );
    }

    const stored = await getActiveAdminOtp(pending.sub);
    if (!stored || !stored.codeHash) {
      const res = NextResponse.json(
        {
          success: false,
          restart: true,
          error: "Invalid or expired code",
        },
        { status: 401 }
      );
      clearTempOtpCookies(res);
      return res;
    }

    if (stored.attempts >= MAX_OTP_ATTEMPTS) {
      await invalidateAdminOtp(pending.sub);
      await logAuthEvent({ type: "otp_locked", ip, emailHint: pending.sub, reason: "max_wrong_otp_attempts" });
      const res = NextResponse.json(
        {
          success: false,
          restart: true,
          error: "Too many incorrect codes. Please start again.",
        },
        { status: 429 }
      );
      clearTempOtpCookies(res);
      return res;
    }

    const expectedHash = hashOtpCode(parsed.data.code, pending.sub);
    const matches = safeEqual(expectedHash, stored.codeHash);

    if (!matches) {
      const attempts = await incrementOtpAttempts(pending.sub);
      await logAuthEvent({ type: "otp_failed", ip, emailHint: pending.sub, reason: "wrong_code" });

      if (attempts >= MAX_OTP_ATTEMPTS) {
        await invalidateAdminOtp(pending.sub);
        await logAuthEvent({
          type: "otp_locked",
          ip,
          emailHint: pending.sub,
          reason: "max_wrong_otp_attempts",
        });
        const res = NextResponse.json(
          {
            success: false,
            restart: true,
            error: "Too many incorrect codes. Please start again.",
          },
          { status: 429 }
        );
        clearTempOtpCookies(res);
        return res;
      }

      return NextResponse.json(
        { success: false, error: "Invalid or expired code" },
        { status: 401 }
      );
    }

    // Single-use: invalidate immediately after successful match
    await markOtpUsed(pending.sub);

    const verifiedToken = await signOtpVerifiedToken(pending.sub);
    const res = NextResponse.json({ success: true, step: "password" });
    clearTempOtpCookies(res);
    attachOtpVerifiedCookie(res, verifiedToken);
    return res;
  } catch (err) {
    const info = err instanceof Error ? `${err.name}: ${err.message}` : "Unknown error";
    console.error("[Admin Verify OTP] Error:", info);
    return NextResponse.json(
      { success: false, error: "Login service is temporarily unavailable" },
      { status: 503 }
    );
  }
}
