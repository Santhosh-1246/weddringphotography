import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Legacy two-step gallery route — permanently redirects to the unified
 * single-page editorial gallery at /weddings/[slug].
 */
export default async function GalleryRedirectPage({ params }: PageProps) {
  const { slug } = await params;
  redirect(`/weddings/${encodeURIComponent(slug)}`);
}
