import "server-only";
import type { Card } from "@/components/site/projects";
import { getProjects, toImg } from "./content";

export async function getCards(): Promise<(Card & { featured: boolean })[]> {
  return (await getProjects()).map((p, i) => ({
    slug: p.slug, title: p.title, number: String(i + 1).padStart(3, "0"), category: p.category?.name ?? "", year: String(p.year ?? ""),
    cover: p.cover?.type === "IMAGE" ? toImg(p.cover) : null, featured: p.featured,
  }));
}
