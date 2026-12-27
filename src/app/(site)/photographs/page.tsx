import type { Metadata } from "next";
import { SectionPage } from "@/components/site/entries";
import { PhotoWall } from "@/components/site/photo-wall";
import { getEntries, toImg } from "@/lib/content";
import { entryWhen } from "@/lib/sections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Photographs" };

export default async function Photographs() {
  const photos = (await getEntries("photographs")).flatMap((e) => (e.cover?.type === "IMAGE"
    ? [{ id: e.id, title: e.title, text: e.summary, meta: [e.label, entryWhen(e)].filter(Boolean).join(", "), img: { ...toImg(e.cover), alt: e.cover.alt || e.title } }] : []));
  return <SectionPage section="photographs" empty={!photos.length}><PhotoWall photos={photos} /></SectionPage>;
}
