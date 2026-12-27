import type { MetadataRoute } from "next";
import { getEntries, getProjects, siteUrl } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const entries = await Promise.all((["books", "articles", "collab"] as const).map(async (key) => (await getEntries(key)).map((e) => ({ url: `${base}/${key}/${e.slug}`, lastModified: e.updatedAt }))));
  return [
    ...["", "/about", "/books", "/articles", "/photographs", "/collab", "/works", "/contact", "/privacy"].map((p) => ({ url: base + (p || "/") })),
    ...(await getProjects()).map((p) => ({ url: `${base}/works/${p.slug}`, lastModified: p.updatedAt })),
    ...entries.flat(),
  ];
}
