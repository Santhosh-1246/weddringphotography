import type { MetadataRoute } from "next";
import { getAllCollections } from "@/lib/collectionService";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://weddringphotography.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/weddings`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  try {
    const collections = await getAllCollections();
    const collectionRoutes: MetadataRoute.Sitemap = collections.flatMap((col) => {
      const slug = col.slug || col.id;
      if (!slug) return [];
      return [
        {
          url: `${SITE_URL}/weddings/${slug}`,
          lastModified: col.createdAt ? new Date(col.createdAt) : new Date(),
          changeFrequency: "monthly" as const,
          priority: 0.8,
        },
      ];
    });
    return [...staticRoutes, ...collectionRoutes];
  } catch {
    return staticRoutes;
  }
}
