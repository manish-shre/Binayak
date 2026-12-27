import type { Metadata } from "next";
import { SectionPage, getEntryCards } from "@/components/site/entries";
import { ProjectList } from "@/components/site/projects";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Articles" };

export default async function Articles() {
  const cards = await getEntryCards("articles");
  return <SectionPage section="articles" empty={!cards.length}><ProjectList projects={cards} base="/articles" /></SectionPage>;
}
