import { Dimensions, Thumb } from "@/components/admin/media-picker";
import { ActionButton, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { blocks, isBlockKey } from "@/lib/blocks";
import { db } from "@/lib/db";
import { imageSizes, uploadRule } from "@/lib/image-sizes";
import { deleteMedia } from "../actions";
import { AltForm, Upload, VideoForm } from "./media-tools";

export default async function MediaPage() {
  await requireAdmin();
  const [media, saved] = await Promise.all([
    db.media.findMany({ orderBy: { id: "desc" }, include: { coverOf: { select: { title: true } }, entries: { select: { title: true } }, usedIn: { select: { project: { select: { title: true } } } } } }),
    db.contentBlock.findMany(),
  ]);
  const text = saved.map((b) => ({ label: isBlockKey(b.key) ? `${blocks[b.key].page}, ${blocks[b.key].label}` : b.key, json: JSON.stringify(b.value) }));
  return (
    <>
      <PageHead title="Media" count={media.length}><Upload /></PageHead>
      <div className="wrap"><div className="half"><VideoForm />
        <details className="mt-12 border-y border-black">
          <summary className="a-label cursor-pointer py-3">Picture size guide</summary>
          <p className="a-help !mt-0 mb-4">{uploadRule}</p>
          <dl>{Object.values(imageSizes).map((s) => (
            <div key={s.place} className="grid gap-x-4 gap-y-1 border-t border-neutral-300 py-3 min-[600px]:grid-cols-2"><dt className="a-label">{s.place}<br />{s.size}</dt><dd className="a-help !mt-0">{s.note}</dd></div>
          ))}</dl>
        </details>
      </div></div>
      {media.length === 0 && <p className="wrap mt-16">The library is empty. Upload images to use them on the site.</p>}
      <ul className="wrap mt-24 grid grid-cols-1 items-end gap-x-2.5 gap-y-16 min-[500px]:grid-cols-2 min-[810px]:grid-cols-3 min-[1200px]:grid-cols-5">
        {media.map((m) => {
          const used = [...new Set([...m.coverOf.map((p) => p.title), ...m.entries.map((e) => e.title), ...m.usedIn.map((u) => u.project.title), ...text.filter((b) => b.json.includes(m.url)).map((b) => b.label)])];
          return (
            <li key={m.id}>
              <Thumb item={m} width={480} className="h-auto w-full" />
              <div className="label flex items-start justify-between gap-3 py-2.5">
                <span title={used.join("; ")} className="line-clamp-1">{used.length ? `Used in ${used.join("; ")}` : "Not used"}</span>
                <ActionButton className="shrink-0 uppercase hover:underline" label={`Delete ${m.alt || "item"}`} action={deleteMedia.bind(null, m.id)} confirm={used.length ? `This is in use in: ${used.join("; ")}. Delete it anyway?` : "Delete this item? This cannot be undone."}>[ Delete ]</ActionButton>
              </div>
              <p className="label pb-2 text-neutral-500"><Dimensions item={m} /></p>
              <AltForm id={m.id} alt={m.alt} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
