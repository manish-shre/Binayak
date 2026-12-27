import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlock, getEntries, getEntry, toImg } from "@/lib/content";
import { entryWhen, sections, type SectionKey } from "@/lib/sections";
import { Lines, Pic, Rise } from "./motion";
import type { Card } from "./projects";
import { Prose, SectionHead } from "./sections";

export async function getEntryCards(section: SectionKey): Promise<Card[]> {
  return (await getEntries(section)).map((e, i) => ({
    slug: e.slug, title: e.title, number: String(i + 1).padStart(3, "0"), category: e.label ?? "", year: entryWhen(e), cover: e.cover?.type === "IMAGE" ? toImg(e.cover) : null,
  }));
}

/** Heading and opening text of a section page, then its list. */
export async function SectionPage({ section, empty, children }: { section: SectionKey; empty: boolean; children: React.ReactNode }) {
  const intro = await getBlock(`${section}.intro`);
  return (
    <section className="relative min-h-[80vh] bg-white pb-32 pt-28 min-[810px]:pt-44">
      <SectionHead left={intro.left} right={intro.right} heading={intro.heading} as="h1" />
      {intro.text && <div className="wrap min-[810px]:pl-0"><Rise className="half"><p className="copy mt-6 max-w-[52ch] whitespace-pre-line">{intro.text}</p></Rise></div>}
      <div className="wrap mt-16 min-[810px]:mt-24">{empty ? <p className="copy">{sections[section].name} will appear here soon.</p> : children}</div>
    </section>
  );
}

export async function entryMetadata(section: SectionKey, slug: string): Promise<Metadata> {
  const entry = await getEntry(section, slug);
  if (!entry) return {};
  return { title: entry.title, description: entry.summary, ...(entry.cover?.type === "IMAGE" ? { openGraph: { images: [toImg(entry.cover)] } } : {}) };
}

/** One book, article or collab. */
export async function EntryPage({ section, slug }: { section: SectionKey; slug: string }) {
  const entry = await getEntry(section, slug);
  if (!entry) notFound();
  const all = await getEntries(section);
  const next = all[(all.findIndex((e) => e.id === entry.id) + 1) % all.length];
  const info = sections[section];
  const facts = [[info.label, entry.label], [entry.date ? "Date" : "Year", entryWhen(entry)]].filter(([, v]) => v);
  const cover = entry.cover?.type === "IMAGE" ? toImg(entry.cover) : null;
  return (
    <article className="wrap relative bg-white pb-24 pt-28 min-[810px]:pt-44">
      <Link href={`/${section}`} className="navlink label mb-6">← {info.name}</Link>
      <Lines as="h1" now text={entry.title} className="display" />
      <div className="mt-14 grid gap-10 min-[810px]:grid-cols-2 min-[810px]:gap-0">
        <div>{cover && <Rise className="min-[810px]:sticky min-[810px]:top-20 min-[810px]:max-w-[34vw]"><Pic img={cover} sizes="(min-width: 810px) 34vw, 100vw" priority className="h-auto w-full" /></Rise>}</div>
        <Rise>
          <p className="max-w-[40ch] text-2xl font-medium leading-[1.1] tracking-[-0.03em]">{entry.summary}</p>
          {facts.length > 0 && <dl className="label mt-10 space-y-1">{facts.map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-28 text-neutral-500">{k}</dt><dd>{v}</dd></div>)}</dl>}
          {entry.link && <p className="label mt-6"><a className="underline" href={entry.link} target="_blank" rel="noreferrer">[ {info.linkText} ]</a></p>}
          {entry.body && <div className="mt-14"><Prose text={entry.body} /></div>}
        </Rise>
      </div>
      {next.id !== entry.id && (
        <Link href={`/${section}/${next.slug}`} className="wipe mt-32 grid grid-cols-[1fr_auto] items-baseline gap-4 border-y border-black px-2.5 py-4">
          <span className="text-2xl font-medium uppercase leading-none tracking-[-0.04em] min-[810px]:text-4xl">{next.title}</span><span className="label">[ Next {info.one} ]</span>
        </Link>
      )}
    </article>
  );
}
