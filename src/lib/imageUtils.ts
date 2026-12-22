export function getSafeImageUrl(url: string | undefined): string {
  if (!url) return "/images/optimized/hero1.webp";
  if (url.startsWith("data:") || url.startsWith("blob:")) return url;

  try {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      const sanitized = url.replace(/#/g, "%23");
      const parsed = new URL(sanitized);
      return parsed.href;
    }
    return encodeURI(url).replace(/#/g, "%23");
  } catch {
    return encodeURI(url).replace(/#/g, "%23");
  }
}

/**
 * Injects responsive Cloudinary transforms (f_auto,q_auto,c_limit,w_<width>)
 * for fast card thumbnails (900px) and detail views (1600px).
 * Leaves full-size lightbox requests and non-Cloudinary URLs untouched.
 */
export function getSizedImageUrl(
  url: string | undefined,
  maxWidth: number
): string {
  const safe = getSafeImageUrl(url);
  if (!safe.includes("res.cloudinary.com") || !safe.includes("/upload/")) {
    return safe;
  }
  // Avoid double-transforming if a transform segment is already present
  const [prefix, rest] = safe.split("/upload/");
  if (!rest) return safe;
  if (/^(f_auto|q_auto|w_|c_)/.test(rest)) return safe;
  return `${prefix}/upload/f_auto,q_auto,c_limit,w_${maxWidth}/${rest}`;
}

/** Title-cases shouty uppercase labels cleanly for eyebrows/filters (e.g. "OUT DOOR SHOOT" -> "Outdoor Shoot") */
export function formatCategoryLabel(raw: string | undefined): string {
  const cleaned = (raw || "Wedding").trim().replace(/\s+/g, " ");
  if (/^out\s*door\s*shoot$/i.test(cleaned)) return "Outdoor Shoot";
  return cleaned
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
