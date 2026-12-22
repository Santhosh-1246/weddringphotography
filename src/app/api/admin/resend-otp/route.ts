import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  attachPendingOtpCookie,
  clearTempOtpCookies,
  getAuthEnvIssues,
  getClientIp,
  hashOtpCode,
  PENDING_OTP_COOKIE_NAME,
  signPendingOtpToken,
  verifyPendingOtpToken,
  verifySameOrigin,
} from "@/lib/auth";
import { generateOtpCode, sendAdminOtpEmail } from "@/lib/mailer";
import { saveAdminOtp } from "@/lib/otpStore";
import {
  checkAndIncrementRateLimit,
  checkOtpCooldown,
  logAuthEvent,
} from "@/lib/rateLimit";

const MAX_OTP_REQUESTS = 5;
const COOLDOWN_SECONDS = 45;

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Forbidden origin" }, { status: 403 });
  }

  const ip = getClientIp(req);

  try {
    const missing = getAuthEnvIssues();
    if (missing.length > 0) {
      console.error("[Admin Resend OTP] Missing env vars:", missing.join(", "));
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
          error: "Session expired. Please start again.",
        },
        { status: 401 }
      );
      clearTempOtpCookies(res);
      return res;
    }

    const cooldownKey = `otp:cd:ip:${ip}`;
    const cooldown = await checkOtpCooldown(cooldownKey, COOLDOWN_SECONDS * 1000);
    if (!cooldown.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Please wait ${cooldown.retryAfterSeconds}s before resending.`,
          retryAfter: cooldown.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const ipLimit = await checkAndIncrementRateLimit(`otp:req:ip:${ip}`, MAX_OTP_REQUESTS);
    if (!ipLimit.allowed) {
      await logAuthEvent({ type: "otp_locked", ip, emailHint: pending.sub, reason: "resend_rate_limit" });
      return NextResponse.json(
        { success: false, error: "Too many code requests. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    await checkAndIncrementRateLimit(cooldownKey, 1000, COOLDOWN_SECONDS * 1000);

    if (pending.real) {
      const code = generateOtpCode();
      const codeHash = hashOtpCode(code, pending.sub);
      await saveAdminOtp(pending.sub, codeHash);
      await sendAdminOtpEmail(pending.sub, code);
      await logAuthEvent({ type: "otp_sent", ip, emailHint: pending.sub, reason: "resend" });
    }

    const refreshedToken = await signPendingOtpToken(pending.sub, pending.real);
    const res = NextResponse.json({
      success: true,
      message: "If this email is authorized, a new code has been sent.",
      cooldownSeconds: COOLDOWN_SECONDS,
    });
    attachPendingOtpCookie(res, refreshedToken);
    return res;
  } catch (err) {
    const info = err instanceof Error ? `${err.name}: ${err.message}` : "Unknown error";
    console.error("[Admin Resend OTP] Error:", info);
    return NextResponse.json(
      { success: false, error: "Login service is temporarily unavailable" },
      { status: 503 }
    );
  }
}
