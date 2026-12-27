import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Thumb } from "@/components/admin/media-picker";
import { ActionButton, PageHead } from "@/components/admin/ui";
import { RollLink } from "@/components/site/motion";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { entryOrder, entryWhen, isSection, sections } from "@/lib/sections";
import { deleteEntry, moveEntry } from "../actions";
import { AddPhotographs } from "./add-photographs";

type Props = { params: Promise<{ section: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return isSection(section) ? { title: sections[section].name } : {};
}

export default async function EntriesPage({ params }: Props) {
  await requireAdmin();
  const { section } = await params;
  if (!isSection(section)) notFound();
  const { kind, name, one } = sections[section];
  const photos = section === "photographs";
  const [entries, library] = await Promise.all([
    db.entry.findMany({ where: { kind }, include: { cover: true }, orderBy: entryOrder(section) }),
    photos ? db.media.findMany({ where: { type: "IMAGE" }, orderBy: { id: "desc" } }) : [],
  ]);
  const button = "label border border-white px-3 py-2.5 disabled:opacity-30";
  return (
    <>
      <PageHead title={name} count={entries.length}><RollLink href={`/admin/${section}/new`} text={`New ${one}`} className="a-btn a-solid" /></PageHead>
      {photos && <AddPhotographs library={library} />}
      <p className="wrap label mb-6"><Link href={`/admin/content/${section}.intro`} className="navlink">Edit the page heading →</Link></p>
      {entries.length === 0 && <p className="wrap">Nothing here yet. Add the first {one} to fill the page.</p>}
      <ul className="wrap">
        {entries.map((e, i) => (
          <li key={e.id} className="wipe grid grid-cols-[64px_1fr] items-center gap-x-4 gap-y-3 border-b border-black px-2.5 py-2.5 first:border-t min-[810px]:grid-cols-[3rem_64px_2.2fr_1fr_0.8fr_auto]">
            <span className="label max-[809px]:hidden">{String(i + 1).padStart(3, "0")}</span>
            <span className="keep block h-16 w-16 bg-neutral-200">{e.cover && <Thumb item={e.cover} />}</span>
            <Link href={`/admin/${section}/${e.id}`} className="min-w-0 break-words py-2 text-[clamp(24px,2.6vw,44px)] font-medium uppercase leading-none tracking-[-0.045em]">{e.title}</Link>
            <span className="label max-[809px]:hidden">{e.label}{e.label && <br />}{entryWhen(e)}</span>
            <span className="label max-[809px]:col-start-2">{e.status === "DRAFT" ? "□ Draft" : "■ Published"}</span>
            <span className="flex gap-1.5 max-[809px]:col-start-2">
              {section !== "articles" && <>
                <ActionButton label={`Move ${e.title} up`} disabled={i === 0} action={moveEntry.bind(null, e.id, -1)} className={button}>↑</ActionButton>
                <ActionButton label={`Move ${e.title} down`} disabled={i === entries.length - 1} action={moveEntry.bind(null, e.id, 1)} className={button}>↓</ActionButton>
              </>}
              <ActionButton label={`Delete ${e.title}`} confirm={`Delete “${e.title}”? This cannot be undone.`} action={deleteEntry.bind(null, e.id)} className={button}>Delete</ActionButton>
            </span>
          </li>
        ))}
      </ul>
      <div className="h-24" />
    </>
  );
}
