import { NextResponse } from "next/server";
import {
  attachPendingOtpCookie,
  getAuthEnvIssues,
  getClientIp,
  hashOtpCode,
  safeEqual,
  signPendingOtpToken,
  verifySameOrigin,
  warnMissingAuthEnvInDev,
} from "@/lib/auth";
import { requestOtpSchema } from "@/lib/adminSchemas";
import { generateOtpCode, sendAdminOtpEmail } from "@/lib/mailer";
import { saveAdminOtp } from "@/lib/otpStore";
import {
  checkAndIncrementRateLimit,
  checkOtpCooldown,
  logAuthEvent,
} from "@/lib/rateLimit";

const MAX_OTP_REQUESTS = 5;
const COOLDOWN_SECONDS = 45;
const GENERIC_SUCCESS_MSG = "If this email is authorized, a code has been sent.";

export async function POST(req: Request) {
  warnMissingAuthEnvInDev();

  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Forbidden origin" }, { status: 403 });
  }

  const ip = getClientIp(req);

  try {
    const missing = getAuthEnvIssues();
    if (missing.length > 0) {
      console.error("[Admin Request OTP] Missing env vars:", missing.join(", "));
      return NextResponse.json(
        { success: false, error: "Login service is temporarily unavailable" },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = requestOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const emailInput = parsed.data.email.trim().toLowerCase();
    const allowedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

    // Enforce 45s cooldown per IP before sending another code
    const cooldownKey = `otp:cd:ip:${ip}`;
    const cooldown = await checkOtpCooldown(cooldownKey, COOLDOWN_SECONDS * 1000);
    if (!cooldown.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Please wait ${cooldown.retryAfterSeconds}s before requesting another code.`,
          retryAfter: cooldown.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    // Rate limit: max 5 OTP requests per 15 min per IP
    const ipLimit = await checkAndIncrementRateLimit(`otp:req:ip:${ip}`, MAX_OTP_REQUESTS);
    if (!ipLimit.allowed) {
      await logAuthEvent({ type: "otp_locked", ip, emailHint: emailInput, reason: "request_rate_limit" });
      return NextResponse.json(
        {
          success: false,
          error: "Too many code requests. Please try again in 15 minutes.",
          retryAfter: ipLimit.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    await checkAndIncrementRateLimit(cooldownKey, 1000, COOLDOWN_SECONDS * 1000);

    const isAllowedAdmin = safeEqual(emailInput, allowedEmail);

    if (isAllowedAdmin) {
      const code = generateOtpCode();
      const codeHash = hashOtpCode(code, allowedEmail);
      await saveAdminOtp(allowedEmail, codeHash);
      await sendAdminOtpEmail(allowedEmail, code);
      await logAuthEvent({ type: "otp_sent", ip, emailHint: allowedEmail });
    } else {
      await logAuthEvent({ type: "otp_failed", ip, emailHint: emailInput, reason: "non_admin_email" });
    }

    // Always issue a pending cookie and identical generic response to prevent email enumeration
    const pendingToken = await signPendingOtpToken(isAllowedAdmin ? allowedEmail : emailInput, isAllowedAdmin);
    const res = NextResponse.json({
      success: true,
      message: GENERIC_SUCCESS_MSG,
      cooldownSeconds: COOLDOWN_SECONDS,
    });
    attachPendingOtpCookie(res, pendingToken);
    return res;
  } catch (err) {
    const info = err instanceof Error ? `${err.name}: ${err.message}` : "Unknown error";
    console.error("[Admin Request OTP] Error:", info);
    return NextResponse.json(
      { success: false, error: "Login service is temporarily unavailable" },
      { status: 503 }
    );
  }
}
