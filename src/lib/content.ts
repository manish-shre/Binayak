import "server-only";
import { cache } from "react";
import { db } from "./db";
import { entryOrder, sectionKeys, sections, type SectionKey } from "./sections";
import { blocks, type BlockKey, type BlockValue } from "./blocks";

export type Img = { url: string; alt: string; width: number; height: number };

const allBlocks = cache(async () => new Map((await db.contentBlock.findMany()).map((b) => [b.key, b.value])));

export async function getBlock<K extends BlockKey>(key: K): Promise<BlockValue<K>> {
  const saved = (await allBlocks()).get(key);
  return { ...blocks[key].defaults, ...(saved && typeof saved === "object" ? saved : {}) } as BlockValue<K>;
}

const allImages = cache(async () => {
  const rows = await db.media.findMany({ where: { type: "IMAGE" }, select: { url: true, alt: true, width: true, height: true } });
  return new Map(rows.map((m) => [m.url, toImg(m)]));
});

export const toImg = (m: { url: string; alt: string; width: number | null; height: number | null }): Img => ({ url: m.url, alt: m.alt, width: m.width ?? 1600, height: m.height ?? 1200 });

/** Looks up saved image addresses and skips any that were deleted. */
export async function getImages(urls: string[]): Promise<Img[]> {
  if (!urls.length) return [];
  const map = await allImages();
  return urls.flatMap((url) => map.get(url) ?? []);
}
export const getImage = async (url: string) => (url ? ((await getImages([url]))[0] ?? null) : null);

export const getProjects = cache(async () =>
  db.project.findMany({
    where: { status: "PUBLISHED" },
    include: { cover: true, category: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  }),
);

export const getProject = cache(async (slug: string) =>
  db.project.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { cover: true, category: true, gallery: { include: { media: true }, orderBy: { sortOrder: "asc" } } },
  }),
);

export const getEntries = cache(async (section: SectionKey) =>
  db.entry.findMany({ where: { kind: sections[section].kind, status: "PUBLISHED" }, include: { cover: true }, orderBy: entryOrder(section) }),
);

export const getEntry = cache(async (section: SectionKey, slug: string) =>
  db.entry.findFirst({ where: { kind: sections[section].kind, slug, status: "PUBLISHED" }, include: { cover: true } }),
);

/** How many of each are on the site, keyed by menu address. */
export async function getEntryCounts(): Promise<Record<string, number>> {
  const rows = await db.entry.groupBy({ by: ["kind"], where: { status: "PUBLISHED" }, _count: true });
  return Object.fromEntries(sectionKeys.map((key) => [`/${key}`, rows.find((r) => r.kind === sections[key].kind)?._count ?? 0]));
}

export const coverImages = async () => (await getProjects()).flatMap((p) => (p.cover?.type === "IMAGE" ? toImg(p.cover) : []));

/** The carousel ring on the home page and the admin login: chosen images, or project covers if none are chosen. */
export async function getRingImages(): Promise<Img[]> {
  const own = await getImages((await getBlock("home.hero")).images);
  return own.length ? own : coverImages();
}

export const siteUrl = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
