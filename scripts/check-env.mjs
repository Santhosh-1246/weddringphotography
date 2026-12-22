import fs from "node:fs";
import path from "node:path";
import nextEnv from "@next/env";
import { MongoClient } from "mongodb";

const { loadEnvConfig } = nextEnv;
const root = process.cwd();
const hasEnv = fs.existsSync(path.join(root, ".env"));
const hasEnvLocal = fs.existsSync(path.join(root, ".env.local"));

// Load env exactly the way Next.js does (catches dotenv-expand '$' issues!)
const { combinedEnv: env } = loadEnvConfig(root, true, {
  info: () => {},
  error: () => {},
});

console.log("=== ENV FILES ===");
console.log(`.env       : ${hasEnv ? "FOUND" : "MISSING"}`);
console.log(`.env.local : ${hasEnvLocal ? "FOUND" : "MISSING"}`);

console.log("\n=== REQUIRED VARIABLES (loaded via @next/env, values hidden) ===");
function check(name, validator) {
  const val = env[name] || "";
  if (!val) {
    console.log(`${name.padEnd(24)} : MISSING`);
    return false;
  }
  const res = validator ? validator(val) : { ok: true };
  if (res.ok) {
    console.log(`${name.padEnd(24)} : OK${res.note ? ` (${res.note})` : ""}`);
    return true;
  }
  console.log(`${name.padEnd(24)} : INVALID (${res.note})`);
  return false;
}

check("ADMIN_EMAIL", (v) => ({
  ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  note: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "valid email format" : "not a valid email",
}));
check("ADMIN_PASSWORD_HASH", (v) => ({
  ok: v.startsWith("$2") && v.length >= 50,
  note:
    v.startsWith("$2") && v.length >= 50
      ? `bcrypt format, len=${v.length}`
      : `len=${v.length} — escape '$' as '\\$' in .env for Next.js!`,
}));
check("SESSION_SECRET", (v) => ({
  ok: v.length >= 32,
  note: `len=${v.length}${v.length < 32 ? ", need >= 32" : ""}`,
}));
const hasMongo = check("MONGODB_URI", (v) => ({
  ok: v.startsWith("mongodb://") || v.startsWith("mongodb+srv://"),
  note: v.startsWith("mongodb") ? "URI format valid" : "must start with mongodb:// or mongodb+srv://",
}));

console.log("\n=== EMAIL PROVIDERS (values hidden) ===");
const hasResend = check("RESEND_API_KEY", (v) => ({
  ok: v.startsWith("re_"),
  note: v.startsWith("re_") ? "Resend key format" : "does not start with re_",
}));
check("MAIL_FROM");
const hasTwilioSid = check("TWILIO_ACCOUNT_SID", (v) => ({
  ok: v.startsWith("AC") && v.length === 34,
  note: v.startsWith("AC") ? `len=${v.length}` : "must start with AC",
}));
const hasTwilioToken = check("TWILIO_AUTH_TOKEN", (v) => ({
  ok: v.length >= 20,
  note: `len=${v.length}`,
}));

if (hasResend) {
  console.log("Mail status              : Primary=Resend" + (hasTwilioSid && hasTwilioToken ? ", Fallback=Twilio Comms" : ""));
} else if (hasTwilioSid && hasTwilioToken) {
  console.log("Mail status              : Primary=Twilio Comms (Note: trial accounts restrict custom HTML templates; dev terminal fallback active)");
} else {
  console.log("Mail status              : DEV TERMINAL FALLBACK (no provider configured)");
}

console.log("\n=== CONNECTIVITY CHECKS ===");
if (hasMongo) {
  let client;
  try {
    client = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    await client.db().command({ ping: 1 });
    console.log(`MongoDB ping             : OK (db=${client.db().databaseName})`);
  } catch (err) {
    console.log(`MongoDB ping             : FAIL (${err?.name}: ${err?.message})`);
  } finally {
    await client?.close().catch(() => {});
  }
} else {
  console.log("MongoDB ping             : SKIPPED (MONGODB_URI missing/invalid)");
}

if (hasResend) {
  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}` },
    });
    const body = await res.json().catch(() => ({}));
    const isSendOnly = body?.name === "restricted_api_key";
    console.log(
      `Resend API auth          : ${
        res.ok
          ? "OK (full access)"
          : isSendOnly
          ? "OK (send-only restricted key — normal for /emails)"
          : `HTTP ${res.status} (${body?.name || body?.message || "check key/permissions"})`
      }`
    );
  } catch (err) {
    console.log(`Resend API auth          : FAIL (${err?.name}: ${err?.message})`);
  }
}

if (hasTwilioSid && hasTwilioToken) {
  try {
    const auth = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString("base64");
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}.json`,
      { headers: { Authorization: `Basic ${auth}` } }
    );
    console.log(`Twilio credentials       : ${res.ok ? "OK" : `FAIL HTTP ${res.status}`}`);
  } catch (err) {
    console.log(`Twilio credentials       : FAIL (${err?.name}: ${err?.message})`);
  }
}
