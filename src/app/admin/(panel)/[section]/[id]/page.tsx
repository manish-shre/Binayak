import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/admin/ui";
import { RollLink } from "@/components/site/motion";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { isSection, sections } from "@/lib/sections";
import { EntryForm } from "../entry-form";

export const metadata: Metadata = { title: "Edit" };

/** Also serves /new, which opens the same form empty. */
export default async function EditEntry({ params }: { params: Promise<{ section: string; id: string }> }) {
  await requireAdmin();
  const { section, id: raw } = await params;
  if (!isSection(section)) notFound();
  const { kind, name, one } = sections[section];
  const isNew = raw === "new";
  const id = Number(raw);
  if (!isNew && (!Number.isSafeInteger(id) || id < 1)) notFound();
  const [e, library] = await Promise.all([isNew ? null : db.entry.findFirst({ where: { id, kind } }), db.media.findMany({ where: { type: "IMAGE" }, orderBy: { id: "desc" } })]);
  if (!isNew && !e) notFound();
  const page = section === "photographs" ? "/photographs" : `/${section}/${e?.slug}`;
  return (
    <>
      <PageHead title={e?.title ?? `New ${one}`} back={{ href: `/admin/${section}`, text: name }}>{e?.status === "PUBLISHED" && <RollLink href={page} text="Open page" className="a-btn" />}</PageHead>
      <EntryForm section={section} library={library} entry={{
        id: e?.id ?? null, title: e?.title ?? "", slug: e?.slug ?? "", summary: e?.summary ?? "", body: e?.body ?? "", label: e?.label ?? "", year: String(e?.year ?? ""),
        date: e?.date?.toISOString().slice(0, 10) ?? "", link: e?.link ?? "", status: e?.status ?? "DRAFT", coverId: e?.coverId ?? null,
      }} />
    </>
  );
}
