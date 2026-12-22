import { getDb } from "@/lib/mongodb";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const MAX_PASSWORD_ATTEMPTS = 5;
export const MAX_OTP_SENDS = 3;
export const MAX_OTP_VERIFY_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 45 * 1000; // 45 seconds

interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export async function checkAndIncrementRateLimit(
  bucketKey: string,
  limit: number,
  windowMs = WINDOW_MS
): Promise<RateLimitResult> {
  const db = await getDb();
  const col = db.collection("rate_limits");
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMs);

  const existing = await col.findOne({ key: bucketKey });

  if (!existing || !existing.firstAttemptAt || existing.firstAttemptAt < windowStart) {
    await col.updateOne(
      { key: bucketKey },
      {
        $set: {
          key: bucketKey,
          count: 1,
          firstAttemptAt: now,
          lastAttemptAt: now,
          expiresAt: new Date(now.getTime() + windowMs),
        },
      },
      { upsert: true }
    );
    return { allowed: true, retryAfterSeconds: 0, remaining: Math.max(0, limit - 1) };
  }

  if (existing.count >= limit) {
    const resetAt = new Date(existing.firstAttemptAt).getTime() + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now.getTime()) / 1000));
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  await col.updateOne(
    { key: bucketKey },
    {
      $inc: { count: 1 },
      $set: { lastAttemptAt: now },
    }
  );

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, limit - (existing.count + 1)),
  };
}

export async function clearRateLimit(bucketKey: string): Promise<void> {
  try {
    const db = await getDb();
    await db.collection("rate_limits").deleteOne({ key: bucketKey });
  } catch {
    // Non-fatal
  }
}

export async function isRateLimited(
  bucketKey: string,
  limit: number,
  windowMs = WINDOW_MS
): Promise<boolean> {
  const db = await getDb();
  const existing = await db.collection("rate_limits").findOne({ key: bucketKey });
  if (!existing?.firstAttemptAt) return false;
  const windowStart = new Date(Date.now() - windowMs);
  if (existing.firstAttemptAt < windowStart) return false;
  return existing.count >= limit;
}

export async function checkOtpCooldown(
  bucketKey: string,
  cooldownMs = OTP_RESEND_COOLDOWN_MS
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const db = await getDb();
  const existing = await db.collection("rate_limits").findOne({ key: bucketKey });
  if (!existing?.lastAttemptAt) return { allowed: true, retryAfterSeconds: 0 };

  const elapsed = Date.now() - new Date(existing.lastAttemptAt).getTime();
  if (elapsed < cooldownMs) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((cooldownMs - elapsed) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Log failed authentication events server-side WITHOUT ever storing passwords or OTP codes */
export async function logAuthEvent(event: {
  type: "password_failed" | "password_locked" | "otp_sent" | "otp_failed" | "otp_locked" | "login_success" | "logout";
  ip: string;
  emailHint?: string;
  reason?: string;
}): Promise<void> {
  try {
    const db = await getDb();
    await db.collection("auth_logs").insertOne({
      type: event.type,
      ip: event.ip,
      emailHint: event.emailHint ? event.emailHint.slice(0, 3) + "***" : undefined,
      reason: event.reason,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("[AuthLog] Failed to record auth event:", err);
  }
}
