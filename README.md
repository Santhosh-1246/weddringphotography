# WEDDRING PHOTOGRAPHY

Dark cinematic luxury wedding photography website with **Next.js 16 (App Router)**, **Tailwind CSS v4**, **Framer Motion**, **Lenis**, **GSAP ScrollTrigger**, **MongoDB Atlas**, **Cloudinary**, **Sharp**, and **Twilio Verify 2-Step Admin Login**.

---

## 1. Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## 2. Environment Variables (`.env` / `.env.local`)

Copy placeholders from [`.env.example`](.env.example). **Never commit `.env` or `.env.local`.**

```env
# Existing Database & Cloudinary
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/photography?appName=Cluster0
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Admin 2-Step Login (SERVER-SIDE ONLY)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD_HASH=$2b$12$...
ADMIN_PHONE=+91XXXXXXXXXX
SESSION_SECRET=a-long-random-string-at-least-32-characters
```

### Generate `ADMIN_PASSWORD_HASH`

```bash
node scripts/hash-password.mjs
```

Type your password locally and paste the printed `ADMIN_PASSWORD_HASH=...` line into `.env.local` (or Vercel Environment Variables).

### Generate `SESSION_SECRET`

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## 3. Setting Up Twilio Verify (SMS OTP)

1. Sign in to [Twilio Console](https://console.twilio.com/).
2. Copy **Account SID** (`AC...`) → `TWILIO_ACCOUNT_SID` and **Auth Token** → `TWILIO_AUTH_TOKEN`.
3. Go to **Verify → Services → Create new** (Friendly Name: `Weddring Admin`).
4. Copy the **Service SID** (`VA...`) → `TWILIO_VERIFY_SERVICE_SID`.
5. On a Twilio trial account, verify your `ADMIN_PHONE` (`+91...`) under **Phone Numbers → Verified Caller IDs**.

---

## 4. Admin Panel & 2-Step Login

- Visit **`/admin/login`** (not linked anywhere on the public site; marked `noindex` in metadata & `robots.txt`).
- **Step 1:** Enter `ADMIN_EMAIL` and your password (verified via `bcrypt`, rate-limited to **5 attempts / 15 min** per IP and account).
- **Step 2:** Enter the **6-digit SMS OTP** sent via Twilio Verify to your masked mobile number (`+91 ******1234`, max **3 sends / 15 min**, **45s resend cooldown**).
- Sessions use an **`HttpOnly`, `Secure` (prod), `SameSite=Strict` signed JWT cookie** with **8-hour expiry** and **30-minute inactivity auto-logout**.
- Inside **`/admin`**:
  - Create / edit / delete galleries (with **Draft / Published** toggle)
  - Separate **Cover Image** upload with an **interactive face focal-point crop picker** (live 4:5 Card & 16:9 Hero preview)
  - **50+ multi-file drag-and-drop upload queue** (per-file progress bars, retry, drag-to-reorder, delete, `"Set Cover"`)
  - Server-side Sharp validation (`JPG/PNG/WebP` only, max `15MB`, strips EXIF/GPS, auto-orients, measures exact `width`/`height`, converts to WebP & stores on Cloudinary)
  - Manage **Homepage Hero Slides** and **Wedding Films** (YouTube / Vimeo / Cloudinary MP4 URLs)

---

## 5. Brand Assets & Theme Customization

- Brand colors live at the top of [`src/app/globals.css`](src/app/globals.css) (`--bg-deep: #120000`, `--bg-maroon: #2B0505`, `--crimson: #5A0008`, `--red: #E3001B`, `--red-glow: #FF2A3D`, `--peach: #E8A98A`).
- To regenerate trimmed logos, the `"W"` icon, favicons (`src/app/icon.png`, `src/app/apple-icon.png`), and corner ribbon theme backgrounds:
  ```bash
  node scripts/build-brand-assets.mjs
  ```
- Originals are safely preserved in `backups/brand-original/` and `backups/images-original/`.

---

## 6. Deploying to Production (Vercel)

1. Push the repository to GitHub (confirm `.env` and `.env.local` are **not** committed).
2. Add all environment variables from `.env.example` in **Vercel → Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_SITE_URL` to your production `https://` domain (required for SEO canonical URLs, sitemap, and CSRF origin checks).
4. Uploaded images persist automatically on **Cloudinary** (Vercel's filesystem is read-only).
5. The Next.js `"Compiling"` dev badge only renders during `npm run dev` — it is automatically stripped in production builds (`npm run build && npm run start`).
