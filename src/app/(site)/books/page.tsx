import type { Metadata } from "next";
import { SectionPage, getEntryCards } from "@/components/site/entries";
import { ProjectGrid } from "@/components/site/projects";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Books" };

export default async function Books() {
  const cards = await getEntryCards("books");
  return <SectionPage section="books" empty={!cards.length}><ProjectGrid projects={cards} base="/books" /></SectionPage>;
}
