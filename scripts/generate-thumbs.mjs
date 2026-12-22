import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OPT_DIR = path.join(ROOT, "public", "images", "optimized");
const THUMB_DIR = path.join(OPT_DIR, "thumbs");

const GALLERY_FILES = [
  "hero2.webp",
  "hero-outdoor.webp",
  "ig-rb-landscape.webp",
  "hero1.webp",
  "hero-ceremony.webp",
  "hero3.webp",
  "portrait-2.webp",
  "portrait-3.webp",
  "portrait-4.webp",
  "ig-ml1.webp",
  "ig-ml3.webp",
  "ig-ml4.webp",
  "ig-ph1.webp",
  "ig-ph4.webp",
  "ig-ps1.webp",
  "ig-ps2.webp",
  "ig-ps3.webp",
  "ig-ps4.webp",
  "ig-rb-portrait.webp",
];

async function run() {
  fs.mkdirSync(THUMB_DIR, { recursive: true });

  for (const file of GALLERY_FILES) {
    const src = path.join(OPT_DIR, file);
    if (!fs.existsSync(src)) {
      console.warn("Missing:", file);
      continue;
    }
    const out = path.join(THUMB_DIR, file);
    const meta = await sharp(src).metadata();
    const beforeKB = fs.statSync(src).size / 1024;
    await sharp(src)
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(out);
    const thumbMeta = await sharp(out).metadata();
    const afterKB = fs.statSync(out).size / 1024;
    console.log(
      `${file.padEnd(22)} ${meta.width}x${meta.height} -> ${thumbMeta.width}x${thumbMeta.height}  ${beforeKB
        .toFixed(0)
        .padStart(4)} KB -> ${afterKB.toFixed(0).padStart(4)} KB`
    );
  }
  console.log("Thumbnails generated in public/images/optimized/thumbs/ (originals untouched).");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
