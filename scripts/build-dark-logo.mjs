import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const BRAND_DIR = path.join(ROOT, "public", "brand");

async function run() {
  const srcPath = path.join(BRAND_DIR, "logo-full.png");
  const { data, info } = await sharp(srcPath).raw().ensureAlpha().toBuffer({ resolveWithObject: true });

  // Upper ~68% is the glossy 3D red ribbon "W" mark + viewfinder bracket (preserve verbatim!).
  // Lower ~32% is the pure white "WEDDRING — PHOTOGRAPHY —" wordmark (recolor to #1A1A1A ink!).
  const splitRow = Math.round(info.height * 0.68);
  const out = Buffer.from(data);

  for (let y = splitRow; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * info.channels;
      const a = out[idx + 3];
      if (a > 0) {
        // Recolor white/grey wordmark pixels to #1A1A1A (26, 26, 26) keeping alpha smooth
        out[idx] = 26;
        out[idx + 1] = 26;
        out[idx + 2] = 26;
      }
    }
  }

  const darkPngBuf = await sharp(out, {
    raw: { width: info.width, height: info.height, channels: info.channels },
  })
    .png({ compressionLevel: 9 })
    .toBuffer();

  await sharp(darkPngBuf).toFile(path.join(BRAND_DIR, "logo-full-dark.png"));

  await sharp(darkPngBuf)
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(BRAND_DIR, "logo-full-dark.webp"));

  await sharp(darkPngBuf)
    .resize({ width: 320, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(BRAND_DIR, "logo-full-dark-sm.webp"));

  console.log(`Generated dark-wordmark logos (${info.width}x${info.height}, split at y=${splitRow}).`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
