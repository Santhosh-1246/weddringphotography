import { getDb } from "@/lib/mongodb";
import type { MasonryPhoto } from "@/components/sections/Portfolio";
import type { FilmItem } from "@/components/sections/Films";

export interface HeroSlideConfig {
  src: string;
  alt: string;
  objectPosition: string;
  focusMobile?: string;
  caption: string;
}

export interface SiteConfig {
  heroSlides?: HeroSlideConfig[];
  selectedWorks?: MasonryPhoto[];
  films?: FilmItem[];
  updatedAt?: string | Date;
}

export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const db = await getDb();
    const doc = await db.collection("site_config").findOne({ _id: "global" as any });
    if (!doc) return {};
    return {
      heroSlides: Array.isArray(doc.heroSlides) ? doc.heroSlides : undefined,
      selectedWorks: Array.isArray(doc.selectedWorks) ? doc.selectedWorks : undefined,
      films: Array.isArray(doc.films) ? doc.films : undefined,
      updatedAt: doc.updatedAt,
    };
  } catch (err) {
    console.warn("[SiteConfig] Falling back to defaults:", err);
    return {};
  }
}

export async function updateSiteConfig(partial: Partial<SiteConfig>): Promise<void> {
  const db = await getDb();
  await db.collection("site_config").updateOne(
    { _id: "global" as any },
    {
      $set: {
        ...partial,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );
}
