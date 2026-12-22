import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "public", "images");
const BACKUP_DIR = path.join(ROOT, "backups", "images-original");
const OPT_DIR = path.join(ROOT, "public", "images", "optimized");

const KEY_IMAGES = [
  { rel: "hero1.jpg", out: "hero1.webp", width: 1920, quality: 82 },
  { rel: "hero2.jpg", out: "hero2.webp", width: 1920, quality: 82 },
  { rel: "hero3.jpg", out: "hero3.webp", width: 1600, quality: 86 },
  { rel: "1.jpg", out: "about-bride.webp", width: 1200, quality: 82 },
  { rel: "2.jpg", out: "portrait-2.webp", width: 1000, quality: 80 },
  { rel: "3.jpg", out: "portrait-3.webp", width: 1000, quality: 80 },
  { rel: "4.jpg", out: "portrait-4.webp", width: 1000, quality: 80 },
  { rel: "POOVARASU & HARSHINI/ph5.jpg", out: "hero-ceremony.webp", width: 1920, quality: 82 },
  { rel: "POOVARASU & HARSHINI/ph1.jpg", out: "ig-ph1.webp", width: 900, quality: 80 },
  { rel: "POOVARASU & HARSHINI/ph4.jpg", out: "ig-ph4.webp", width: 900, quality: 80 },
  { rel: "MANIGANDAN & LOKESHWARI/ml5.jpg", out: "hero-outdoor.webp", width: 1920, quality: 82 },
  { rel: "MANIGANDAN & LOKESHWARI/ml1.jpg", out: "ig-ml1.webp", width: 900, quality: 80 },
  { rel: "MANIGANDAN & LOKESHWARI/ml3.jpg", out: "ig-ml3.webp", width: 900, quality: 80 },
  { rel: "MANIGANDAN & LOKESHWARI/ml4.jpg", out: "ig-ml4.webp", width: 900, quality: 80 },
  { rel: "PRAVIN & SNEHA/ps1.jpg", out: "ig-ps1.webp", width: 900, quality: 80 },
  { rel: "PRAVIN & SNEHA/ps2.jpg", out: "ig-ps2.webp", width: 900, quality: 80 },
  { rel: "PRAVIN & SNEHA/ps3.jpg", out: "ig-ps3.webp", width: 900, quality: 80 },
  { rel: "PRAVIN & SNEHA/ps4.jpg", out: "ig-ps4.webp", width: 900, quality: 80 },
  { rel: "RAJKUMAR & BARGAVI/AD105709.jpg", out: "ig-rb-landscape.webp", width: 1400, quality: 80 },
  { rel: "RAJKUMAR & BARGAVI/AD105743.jpg", out: "ig-rb-portrait.webp", width: 1000, quality: 80 },
];

async function run() {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  fs.mkdirSync(OPT_DIR, { recursive: true });

  // 1. Back up logo and create a trimmed logo-mark.png (original logo.png untouched!)
  const logoSrc = path.join(SRC_DIR, "logo.png");
  const logoBackup = path.join(BACKUP_DIR, "logo.png");
  if (!fs.existsSync(logoBackup)) {
    fs.copyFileSync(logoSrc, logoBackup);
  }
  await sharp(logoSrc)
    .trim({ threshold: 10 })
    .png({ compressionLevel: 9 })
    .toFile(path.join(OPT_DIR, "logo-mark.png"));
  console.log("Created trimmed optimized/logo-mark.png");

  // 2. Back up & convert key editorial/hero images to responsive WebP
  for (const item of KEY_IMAGES) {
    const src = path.join(SRC_DIR, item.rel);
    if (!fs.existsSync(src)) {
      console.warn("Skipping missing:", item.rel);
      continue;
    }

    // Safe backup of original
    const backupDest = path.join(BACKUP_DIR, item.rel);
    fs.mkdirSync(path.dirname(backupDest), { recursive: true });
    if (!fs.existsSync(backupDest)) {
      fs.copyFileSync(src, backupDest);
    }

    const outPath = path.join(OPT_DIR, item.out);
    const beforeKB = fs.statSync(src).size / 1024;
    await sharp(src)
      .rotate()
      .resize({ width: item.width, withoutEnlargement: true })
      .webp({ quality: item.quality, effort: 5 })
      .toFile(outPath);
    const afterKB = fs.statSync(outPath).size / 1024;
    console.log(
      `${item.out.padEnd(24)} ${beforeKB.toFixed(0).padStart(5)} KB -> ${afterKB
        .toFixed(0)
        .padStart(5)} KB (${Math.round((1 - afterKB / beforeKB) * 100)}% smaller)`
    );
  }

  // Also back up hero4.heic without deleting
  const heicSrc = path.join(SRC_DIR, "hero4.heic");
  const heicBackup = path.join(BACKUP_DIR, "hero4.heic");
  if (fs.existsSync(heicSrc) && !fs.existsSync(heicBackup)) {
    fs.copyFileSync(heicSrc, heicBackup);
  }

  console.log("Done! All originals preserved in backups/images-original/ and public/images/.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
