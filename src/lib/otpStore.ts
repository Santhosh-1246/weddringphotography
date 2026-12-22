import { getDb } from "@/lib/mongodb";

export const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const MAX_OTP_ATTEMPTS = 5;

export interface StoredAdminOtp {
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  used: boolean;
  lastSentAt: Date;
  createdAt: Date;
}

const COLLECTION = "admin_otps";
const IS_PROD = process.env.NODE_ENV === "production";

const g = globalThis as typeof globalThis & {
  __weddringDevOtpMap?: Map<string, StoredAdminOtp>;
  __weddringWarnedOtpFallback?: boolean;
};

function getDevMap(): Map<string, StoredAdminOtp> {
  if (!g.__weddringDevOtpMap) {
    g.__weddringDevOtpMap = new Map<string, StoredAdminOtp>();
  }
  return g.__weddringDevOtpMap;
}

function warnDevFallback(err: unknown): void {
  if (!g.__weddringWarnedOtpFallback) {
    g.__weddringWarnedOtpFallback = true;
    const msg = err instanceof Error ? `${err.name}: ${err.message}` : "Unknown DB error";
    console.warn(`[OtpStore] MongoDB unavailable in dev (${msg}). Falling back to in-memory Map.`);
  }
}

export async function saveAdminOtp(email: string, codeHash: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const now = new Date();
  const record: StoredAdminOtp = {
    email: normalized,
    codeHash,
    expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    attempts: 0,
    used: false,
    lastSentAt: now,
    createdAt: now,
  };

  try {
    const db = await getDb();
    await db.collection<StoredAdminOtp>(COLLECTION).updateOne(
      { email: normalized },
      { $set: record },
      { upsert: true }
    );
  } catch (err) {
    if (IS_PROD) throw err;
    warnDevFallback(err);
    getDevMap().set(normalized, record);
  }
}

export async function getActiveAdminOtp(email: string): Promise<StoredAdminOtp | null> {
  const normalized = email.trim().toLowerCase();
  try {
    const db = await getDb();
    const doc = await db.collection<StoredAdminOtp>(COLLECTION).findOne({ email: normalized });
    if (!doc || doc.used || !doc.expiresAt) return null;
    if (new Date(doc.expiresAt).getTime() <= Date.now()) return null;
    return doc;
  } catch (err) {
    if (IS_PROD) throw err;
    warnDevFallback(err);
    const doc = getDevMap().get(normalized);
    if (!doc || doc.used || doc.expiresAt.getTime() <= Date.now()) return null;
    return doc;
  }
}

export async function incrementOtpAttempts(email: string): Promise<number> {
  const normalized = email.trim().toLowerCase();
  try {
    const db = await getDb();
    const res = await db
      .collection<StoredAdminOtp>(COLLECTION)
      .findOneAndUpdate(
        { email: normalized },
        { $inc: { attempts: 1 } },
        { returnDocument: "after" }
      );
    return res?.attempts ?? MAX_OTP_ATTEMPTS;
  } catch (err) {
    if (IS_PROD) throw err;
    warnDevFallback(err);
    const map = getDevMap();
    const doc = map.get(normalized);
    if (!doc) return MAX_OTP_ATTEMPTS;
    doc.attempts += 1;
    map.set(normalized, doc);
    return doc.attempts;
  }
}

export async function markOtpUsed(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  try {
    const db = await getDb();
    await db
      .collection<StoredAdminOtp>(COLLECTION)
      .updateOne({ email: normalized }, { $set: { used: true, codeHash: "" } });
  } catch (err) {
    if (IS_PROD) throw err;
    warnDevFallback(err);
    const map = getDevMap();
    const doc = map.get(normalized);
    if (doc) {
      doc.used = true;
      doc.codeHash = "";
      map.set(normalized, doc);
    }
  }
}

export async function invalidateAdminOtp(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  try {
    const db = await getDb();
    await db.collection<StoredAdminOtp>(COLLECTION).deleteOne({ email: normalized });
  } catch (err) {
    if (IS_PROD) throw err;
    warnDevFallback(err);
    getDevMap().delete(normalized);
  }
}
