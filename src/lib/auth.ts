import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "weddring_admin_session";
export const PENDING_OTP_COOKIE_NAME = "weddring_otp_pending";
export const OTP_VERIFIED_COOKIE_NAME = "weddring_otp_verified";

export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60; // 8 hours
export const PENDING_OTP_MAX_AGE_SECONDS = 5 * 60; // 5 minutes
export const OTP_VERIFIED_MAX_AGE_SECONDS = 10 * 60; // 10 minutes
export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

const IS_PROD = process.env.NODE_ENV === "production";

/** Returns missing/invalid auth env variable NAMES only (never prints secret values). */
export function getAuthEnvIssues(): string[] {
  const issues: string[] = [];
  const email = (process.env.ADMIN_EMAIL || "").trim();
  const hash = (process.env.ADMIN_PASSWORD_HASH || "").trim();
  const secret = process.env.SESSION_SECRET || "";

  if (!email) issues.push("ADMIN_EMAIL");
  if (!hash) issues.push("ADMIN_PASSWORD_HASH");
  else if (!hash.startsWith("$2") || hash.length < 50) {
    issues.push("ADMIN_PASSWORD_HASH (invalid bcrypt — escape '$' as '\\$' in .env)");
  }
  if (secret.length < 32) issues.push("SESSION_SECRET (min 32 chars)");
  return issues;
}

const g = globalThis as typeof globalThis & { __weddringAuthEnvChecked?: boolean };
export function warnMissingAuthEnvInDev(): void {
  if (IS_PROD || g.__weddringAuthEnvChecked) return;
  g.__weddringAuthEnvChecked = true;
  const missing = getAuthEnvIssues();
  if (missing.length > 0) {
    console.warn(`[Admin Auth] Missing/invalid env variables: ${missing.join(", ")}`);
  }
  const hasResend = Boolean((process.env.RESEND_API_KEY || "").trim());
  const hasTwilioEmail =
    Boolean((process.env.TWILIO_ACCOUNT_SID || "").trim()) &&
    Boolean((process.env.TWILIO_AUTH_TOKEN || "").trim());
  if (!hasResend && !hasTwilioEmail) {
    console.warn(
      "[Admin Auth] No email provider configured (RESEND_API_KEY or TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN). Dev mode will print OTP codes in this server terminal only."
    );
  }
}

function getSessionSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET || "";
  if (secret.length < 32) {
    throw new Error("SESSION_SECRET missing or too short");
  }
  return new TextEncoder().encode(secret);
}

/** HMAC-SHA256 hash of a 6-digit OTP bound to SESSION_SECRET and email */
export function hashOtpCode(code: string, email: string): string {
  const secret = process.env.SESSION_SECRET || "";
  if (secret.length < 32) {
    throw new Error("SESSION_SECRET missing or too short");
  }
  return crypto
    .createHmac("sha256", secret)
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest("hex");
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

/** Constant-time string comparison to avoid timing side-channels */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function maskEmail(email: string): string {
  const cleaned = (email || "").trim().toLowerCase();
  const [local, domain] = cleaned.split("@");
  if (!local || !domain) return "***@***";
  return `${local[0]}***@${domain}`;
}

export function maskPhoneNumber(phone: string): string {
  const cleaned = (phone || "").trim();
  if (cleaned.length < 6) return "******";
  const countryMatch = cleaned.match(/^(\+\d{1,3})/);
  const prefix = countryMatch ? `${countryMatch[1]} ` : "";
  const last4 = cleaned.slice(-4);
  return `${prefix}******${last4}`;
}

/** CSRF defense: confirm mutation requests originate from this host */
export function verifySameOrigin(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin) return true; // Non-browser server calls without Origin header

  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (siteUrl && originUrl.origin === new URL(siteUrl).origin) return true;
    return false;
  } catch {
    return false;
  }
}

export interface AdminSessionPayload {
  sub: string;
  role: "admin";
  scope: "admin";
  iat?: number;
  exp?: number;
}

export async function signPendingOtpToken(email: string, real = true): Promise<string> {
  const key = getSessionSecretKey();
  return new SignJWT({ sub: email, scope: "otp_pending", real })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${PENDING_OTP_MAX_AGE_SECONDS}s`)
    .sign(key);
}

export async function verifyPendingOtpToken(
  token: string | undefined
): Promise<{ sub: string; real: boolean } | null> {
  if (!token) return null;
  try {
    const key = getSessionSecretKey();
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (payload.scope !== "otp_pending" || typeof payload.sub !== "string") return null;
    return { sub: payload.sub, real: payload.real === true };
  } catch {
    return null;
  }
}

export async function signOtpVerifiedToken(email: string): Promise<string> {
  const key = getSessionSecretKey();
  return new SignJWT({ sub: email, scope: "otp_verified" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${OTP_VERIFIED_MAX_AGE_SECONDS}s`)
    .sign(key);
}

export async function verifyOtpVerifiedToken(
  token: string | undefined
): Promise<{ sub: string } | null> {
  if (!token) return null;
  try {
    const key = getSessionSecretKey();
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (payload.scope !== "otp_verified" || typeof payload.sub !== "string") return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}

export async function signAdminSessionToken(email: string): Promise<string> {
  const key = getSessionSecretKey();
  return new SignJWT({ sub: email, role: "admin", scope: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(key);
}

export async function verifyAdminSessionToken(
  token: string | undefined
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  try {
    const key = getSessionSecretKey();
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (
      payload.scope !== "admin" ||
      payload.role !== "admin" ||
      typeof payload.sub !== "string"
    ) {
      return null;
    }
    return payload as unknown as AdminSessionPayload;
  } catch {
    return null;
  }
}

export async function getServerAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function attachPendingOtpCookie(res: NextResponse, token: string): void {
  res.cookies.set(PENDING_OTP_COOKIE_NAME, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
    maxAge: PENDING_OTP_MAX_AGE_SECONDS,
  });
}

export function attachOtpVerifiedCookie(res: NextResponse, token: string): void {
  res.cookies.set(OTP_VERIFIED_COOKIE_NAME, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
    maxAge: OTP_VERIFIED_MAX_AGE_SECONDS,
  });
}

export function clearTempOtpCookies(res: NextResponse): void {
  res.cookies.set(PENDING_OTP_COOKIE_NAME, "", {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(OTP_VERIFIED_COOKIE_NAME, "", {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  clearTempOtpCookies(res);
}

/**
 * Guard every admin API route server-side.
 * Returns null if authorized, or a 401/403 NextResponse if blocked.
 */
export async function requireAdminApi(req: Request): Promise<NextResponse | null> {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Forbidden request origin" },
      { status: 403 }
    );
  }

  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  return null;
}
