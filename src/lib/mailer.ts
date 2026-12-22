import crypto from "node:crypto";

export interface SendMailResult {
  sent: boolean;
  provider: "resend" | "twilio-comms" | "dev-console";
  id?: string;
}

function getBaseSiteUrl(): string {
  const url = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").trim();
  return url.replace(/\/+$/, "");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildOtpEmailHtml(code: string): string {
  const logoUrl = `${getBaseSiteUrl()}/brand/logo-full-dark.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Admin Login Code</title>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#ffffff;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;border:1px solid #e9e4df;border-top:3px solid #D0021B;background-color:#ffffff;padding:36px 28px;">
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <img src="${escapeHtml(logoUrl)}" alt="WEDDRING PHOTOGRAPHY" width="140" style="display:block;height:auto;max-width:140px;" />
            </td>
          </tr>
          <tr>
            <td align="center" style="font-size:11px;letter-spacing:0.26em;text-transform:uppercase;color:#D0021B;font-weight:600;padding-bottom:10px;">
              Admin Studio Security
            </td>
          </tr>
          <tr>
            <td align="center" style="font-size:22px;font-weight:600;color:#1a1a1a;padding-bottom:12px;">
              Your admin login code
            </td>
          </tr>
          <tr>
            <td align="center" style="font-size:14px;line-height:1.6;color:#6b6b6b;padding-bottom:24px;">
              Enter the 6-digit verification code below to continue signing in to your Weddring Photography admin panel.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <div style="display:inline-block;padding:16px 28px;border:1px solid #f2c6cc;background-color:#fff5f5;font-size:34px;font-weight:700;letter-spacing:0.28em;color:#D0021B;font-variant-numeric:tabular-nums;">
                ${escapeHtml(code)}
              </div>
            </td>
          </tr>
          <tr>
            <td align="center" style="font-size:13px;color:#1a1a1a;font-weight:500;padding-bottom:18px;">
              Valid for 5 minutes &bull; Single use only
            </td>
          </tr>
          <tr>
            <td align="center" style="border-top:1px solid #e9e4df;padding-top:18px;font-size:12px;line-height:1.5;color:#6b6b6b;">
              If you didn&apos;t request this code, you can safely ignore this email. No changes have been made to your account.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildSecurityAlertEmailHtml(details: {
  timeText: string;
  device: string;
  location: string;
}): string {
  const safeTime = escapeHtml(details.timeText);
  const safeDevice = escapeHtml(details.device);
  const safeLocation = escapeHtml(details.location);
  const logoUrl = `${getBaseSiteUrl()}/brand/logo-full-dark.png`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Security Alert: New Login Detected</title>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#ffffff;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;border:1px solid #e9e4df;border-top:3px solid #D0021B;background-color:#ffffff;padding:32px 28px;">
          <tr>
            <td align="center" style="padding-bottom:20px;">
              <img src="${escapeHtml(logoUrl)}" alt="WEDDRING PHOTOGRAPHY" width="132" style="display:block;height:auto;max-width:132px;" />
            </td>
          </tr>
          <tr>
            <td>
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#D0021B;font-weight:600;">
                Weddring Photography Admin
              </p>
              <h2 style="margin:0 0 14px;font-size:22px;font-weight:600;color:#1a1a1a;">
                Security Alert
              </h2>
              <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#444444;">
                We detected a new login to your account from a new device or location.
              </p>
              <div style="margin:0 0 20px;padding:14px 18px;background-color:#fff5f5;border-left:3px solid #D0021B;font-size:14px;line-height:1.7;color:#1a1a1a;">
                <p style="margin:0;"><strong>Time:</strong> ${safeTime}</p>
                <p style="margin:0;"><strong>Device:</strong> ${safeDevice}</p>
                <p style="margin:0;"><strong>Location:</strong> ${safeLocation}</p>
              </div>
              <p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#444444;">
                If this was you, no action is needed.
              </p>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#444444;">
                If you do not recognize this activity, please secure your account immediately by changing your password.
              </p>
              <p style="margin:0;font-size:13px;line-height:1.6;color:#6b6b6b;border-top:1px solid #e9e4df;padding-top:16px;">
                Thank you for helping us keep your account secure.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function parseFromHeader(raw: string): { address: string; name: string } {
  const trimmed = raw.trim();
  const match = trimmed.match(/^"?([^"<]+?)"?\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim(), address: match[2].trim() };
  }
  return { name: "Weddring Admin", address: trimmed };
}

/**
 * Lazy-initialized server-only email sender.
 * Priority: Resend (preferred) -> Twilio Comms Email API -> dev terminal fallback (dev only).
 */
async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  devFallbackText?: string;
}): Promise<SendMailResult> {
  const isProd = process.env.NODE_ENV === "production";
  const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
  const mailFromRaw = (process.env.MAIL_FROM || "").trim();
  const twilioSid = (process.env.TWILIO_ACCOUNT_SID || "").trim();
  const twilioToken = (process.env.TWILIO_AUTH_TOKEN || "").trim();

  const errors: string[] = [];

  // Provider 1 (preferred): Resend API
  if (resendApiKey) {
    try {
      const fromHeader = mailFromRaw || "Weddring Admin <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromHeader,
          to: [params.to],
          subject: params.subject,
          html: params.html,
        }),
      });

      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { id?: string };
        return { sent: true, provider: "resend", id: data.id };
      }

      const errData = (await res.json().catch(() => ({}))) as { name?: string; message?: string };
      const summary = `Resend HTTP ${res.status}${errData.name ? ` (${errData.name})` : ""}: ${errData.message || "request rejected"}`;
      console.error(`[Mailer] ${summary}`);
      errors.push(summary);
    } catch (err) {
      const summary = `Resend ${err instanceof Error ? `${err.name}: ${err.message}` : "network error"}`;
      console.error(`[Mailer] ${summary}`);
      errors.push(summary);
    }
  }

  // Provider 2 (fallback): Twilio Comms Email API (https://comms.twilio.com/v1/Emails)
  if (twilioSid && twilioToken) {
    try {
      const fromObj = mailFromRaw
        ? parseFromHeader(mailFromRaw)
        : { address: `${twilioSid}@twilio.email`, name: "Weddring Admin" };
      const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");

      const res = await fetch("https://comms.twilio.com/v1/Emails", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromObj,
          to: [{ address: params.to }],
          content: {
            subject: params.subject,
            html: params.html,
          },
        }),
      });

      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { operationId?: string };
        return { sent: true, provider: "twilio-comms", id: data.operationId };
      }

      const errData = (await res.json().catch(() => ({}))) as { code?: number; message?: string };
      const summary = `TwilioComms HTTP ${res.status}${errData.code ? ` (code ${errData.code})` : ""}: ${errData.message || "request rejected"}`;
      console.error(`[Mailer] ${summary}`);
      errors.push(summary);
    } catch (err) {
      const summary = `TwilioComms ${err instanceof Error ? `${err.name}: ${err.message}` : "network error"}`;
      console.error(`[Mailer] ${summary}`);
      errors.push(summary);
    }
  }

  // Dev-only terminal fallback (strictly disabled in production)
  if (!isProd) {
    console.log("========================================");
    if (errors.length > 0) {
      console.log(`[DEV MAILER] Email provider(s) failed -> ${errors.join(" | ")}`);
    } else {
      console.log("[DEV MAILER] No email provider configured (RESEND_API_KEY / TWILIO_*).");
    }
    console.log(`[DEV MAILER] Subject: ${params.subject}`);
    if (params.devFallbackText) {
      console.log(`[DEV MAILER] ${params.devFallbackText}`);
    }
    console.log("========================================");
    return { sent: true, provider: "dev-console" };
  }

  console.error(
    `[Mailer] All email providers failed in production (${errors.join(" | ") || "none configured"})`
  );
  throw new Error("Email service is temporarily unavailable");
}

export async function sendAdminOtpEmail(to: string, code: string): Promise<SendMailResult> {
  return sendEmail({
    to,
    subject: "Your Weddring Admin Login Code",
    html: buildOtpEmailHtml(code),
    devFallbackText: `Admin Login OTP Code: ${code} (valid for 5 minutes)`,
  });
}

export async function sendSecurityAlertEmail(params: {
  to: string;
  userAgent: string;
  ip: string;
}): Promise<void> {
  const timeText = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date()) + " IST";

  const device = formatUserAgent(params.userAgent);
  const location = params.ip && params.ip !== "unknown" ? `IP ${params.ip}` : "Unknown location";

  try {
    await sendEmail({
      to: params.to,
      subject: "Security Alert: New Login Detected",
      html: buildSecurityAlertEmailHtml({ timeText, device, location }),
      devFallbackText: `Security Alert sent for login at ${timeText} (${device}, ${location})`,
    });
  } catch (err) {
    console.error("[Mailer] Non-fatal: failed to send security alert email:", err instanceof Error ? err.message : err);
  }
}

function formatUserAgent(ua: string): string {
  const raw = ua || "";
  if (!raw) return "Unknown device";

  let browser = "Browser";
  if (/Edg\//i.test(raw)) browser = "Edge";
  else if (/Chrome\//i.test(raw)) browser = "Chrome";
  else if (/Firefox\//i.test(raw)) browser = "Firefox";
  else if (/Safari\//i.test(raw)) browser = "Safari";

  let os = "Unknown OS";
  if (/Windows/i.test(raw)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(raw)) os = "macOS";
  else if (/Android/i.test(raw)) os = "Android";
  else if (/iPhone|iPad|iOS/i.test(raw)) os = "iOS";
  else if (/Linux/i.test(raw)) os = "Linux";

  return `${browser} on ${os}`;
}

/** Generate a cryptographically secure 6-digit numeric OTP */
export function generateOtpCode(): string {
  return crypto.randomInt(100000, 1000000).toString();
}
