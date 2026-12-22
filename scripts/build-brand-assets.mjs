import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const BRAND_DIR = path.join(ROOT, "public", "brand");
const BACKUP_DIR = path.join(ROOT, "backups", "brand-original");

const LOGO_SRC =
  "C:/Users/SANDY/.gemini/antigravity/brain/7323e581-4559-4c59-854d-5116e72b16ac/.user_uploaded/media_1797669443912_78789b4b.png";
const THEME_SRC =
  "C:/Users/SANDY/.gemini/antigravity/brain/7323e581-4559-4c59-854d-5116e72b16ac/.user_uploaded/uploaded_media_1797669530355.jpg";

async function run() {
  fs.mkdirSync(BRAND_DIR, { recursive: true });
  fs.mkdirSync(BACKUP_DIR, { recursive: true });

  // Back up originals safely
  fs.copyFileSync(LOGO_SRC, path.join(BACKUP_DIR, "logo-original.png"));
  fs.copyFileSync(THEME_SRC, path.join(BACKUP_DIR, "theme-original.jpg"));

  // 1. Trimmed full transparent logo (2x & 1x)
  const trimmedLogoBuf = await sharp(LOGO_SRC).trim({ threshold: 5 }).png().toBuffer();
  const logoMeta = await sharp(trimmedLogoBuf).metadata();
  console.log(`Trimmed logo: ${logoMeta.width}x${logoMeta.height}`);

  await sharp(trimmedLogoBuf)
    .resize({ width: 720, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(BRAND_DIR, "logo-full.png"));

  await sharp(trimmedLogoBuf)
    .resize({ width: 720, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(BRAND_DIR, "logo-full.webp"));

  await sharp(trimmedLogoBuf)
    .resize({ width: 320, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(BRAND_DIR, "logo-full-sm.webp"));

  // 2. Icon-only "W" ribbon mark (crop upper ~66% of the trimmed logo above the wordmark)
  const iconCropHeight = Math.round(logoMeta.height * 0.68);
  const wIconBuf = await sharp(trimmedLogoBuf)
    .extract({ left: 0, top: 0, width: logoMeta.width, height: iconCropHeight })
    .trim({ threshold: 8 })
    .png()
    .toBuffer();
  const wMeta = await sharp(wIconBuf).metadata();
  console.log(`Trimmed W icon: ${wMeta.width}x${wMeta.height}`);

  await sharp(wIconBuf)
    .resize({ width: 256, height: 256, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(BRAND_DIR, "icon-w.png"));

  await sharp(wIconBuf)
    .resize({ width: 192, height: 192, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(BRAND_DIR, "icon-w.webp"));

  // 3. App icons (favicon icon.png & apple-icon.png on deep maroon #120000 square)
  const icon512W = await sharp(wIconBuf)
    .resize({ width: 370, height: 370, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  await sharp({
    create: { width: 512, height: 512, channels: 4, background: { r: 18, g: 0, b: 0, alpha: 1 } },
  })
    .composite([{ input: icon512W, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(ROOT, "src", "app", "icon.png"));

  const icon180W = await sharp(wIconBuf)
    .resize({ width: 132, height: 132, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  await sharp({
    create: { width: 180, height: 180, channels: 4, background: { r: 18, g: 0, b: 0, alpha: 1 } },
  })
    .composite([{ input: icon180W, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(ROOT, "src", "app", "apple-icon.png"));

  // 4. Desktop theme background (mask out baked-in center logo with smooth radial #120000 vignette)
  const centerMaskSvg = Buffer.from(
    `<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="mask" cx="50%" cy="52%" r="48%" fx="50%" fy="52%">
          <stop offset="0%" stop-color="#120000" stop-opacity="1" />
          <stop offset="56%" stop-color="#140000" stop-opacity="1" />
          <stop offset="82%" stop-color="#180102" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#120000" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#mask)" />
    </svg>`
  );

  await sharp(THEME_SRC)
    .resize(1920, 1080, { fit: "cover" })
    .composite([{ input: centerMaskSvg }])
    .webp({ quality: 84, effort: 5 })
    .toFile(path.join(BRAND_DIR, "theme-bg.webp"));

  // 5. Mobile portrait theme background (extracted from clean logo-free theme-bg.webp + soft edge feathering)
  const cleanDesktopBuf = await sharp(path.join(BRAND_DIR, "theme-bg.webp")).toBuffer();
  const topLeftRibbon = await sharp(cleanDesktopBuf)
    .extract({ left: 0, top: 0, width: 700, height: 560 })
    .resize(900, 720)
    .toBuffer();
  const bottomRightRibbon = await sharp(cleanDesktopBuf)
    .extract({ left: 1120, top: 560, width: 800, height: 520 })
    .resize(960, 624)
    .toBuffer();

  const mobileVignetteSvg = Buffer.from(
    `<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="mv" cx="50%" cy="50%" r="58%">
          <stop offset="0%" stop-color="#120000" stop-opacity="0.98" />
          <stop offset="62%" stop-color="#120000" stop-opacity="0.82" />
          <stop offset="100%" stop-color="#120000" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#120000" stop-opacity="0" />
          <stop offset="30%" stop-color="#120000" stop-opacity="0" />
          <stop offset="38%" stop-color="#120000" stop-opacity="1" />
          <stop offset="65%" stop-color="#120000" stop-opacity="1" />
          <stop offset="74%" stop-color="#120000" stop-opacity="0" />
          <stop offset="100%" stop-color="#120000" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#topFade)" />
      <rect width="1080" height="1920" fill="url(#mv)" />
    </svg>`
  );

  await sharp({
    create: { width: 1080, height: 1920, channels: 4, background: { r: 18, g: 0, b: 0, alpha: 1 } },
  })
    .composite([
      { input: topLeftRibbon, top: 0, left: 0 },
      { input: bottomRightRibbon, top: 1920 - 624, left: 1080 - 960 },
      { input: mobileVignetteSvg },
    ])
    .webp({ quality: 84, effort: 5 })
    .toFile(path.join(BRAND_DIR, "theme-bg-mobile.webp"));

  console.log("Brand assets created in public/brand/ + src/app/icon.png + src/app/apple-icon.png");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
