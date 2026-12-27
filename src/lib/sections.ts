/**
 * Books, Articles, Photographs and Collab share one table, one admin form and
 * one set of actions. Everything that differs between them is listed here.
 */
export const sections = {
  books: { kind: "BOOK", name: "Books", one: "book", label: "Publisher", linkLabel: "Link to buy or read", linkText: "Get the book" },
  articles: { kind: "ARTICLE", name: "Articles", one: "article", label: "Published in", linkLabel: "Link to the original", linkText: "Read the original" },
  photographs: { kind: "PHOTO", name: "Photographs", one: "photograph", label: "Place", linkLabel: "", linkText: "" },
  collab: { kind: "COLLAB", name: "Collab", one: "collab", label: "With", linkLabel: "Link", linkText: "Visit" },
} as const;

export type SectionKey = keyof typeof sections;
export const sectionKeys = Object.keys(sections) as SectionKey[];
export const isSection = (key: string): key is SectionKey => Object.hasOwn(sections, key);

/** Articles run newest first. Everything else keeps the order set in the admin. */
export const entryOrder = (key: SectionKey) =>
  key === "articles" ? [{ date: "desc" as const }, { id: "desc" as const }] : [{ sortOrder: "asc" as const }, { id: "asc" as const }];

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const entryWhen = (e: { date: Date | null; year: number | null }) => (e.date ? day.format(e.date) : e.year ? String(e.year) : "");
