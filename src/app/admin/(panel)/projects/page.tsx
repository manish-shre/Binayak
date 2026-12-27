import Link from "next/link";
import { Thumb } from "@/components/admin/media-picker";
import { ActionButton, PageHead } from "@/components/admin/ui";
import { RollLink } from "@/components/site/motion";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteProject, moveProject } from "../actions";

export default async function ProjectsPage() {
  await requireAdmin();
  const projects = await db.project.findMany({ include: { cover: true, category: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHead title="Projects" count={projects.length}><RollLink href="/admin/projects/new" text="New project" className="a-btn a-solid" /></PageHead>
      {projects.length === 0 && <p className="wrap">No projects yet. Create the first one to fill the site.</p>}
      <ul className="wrap">
        {projects.map((p, i) => (
          <li key={p.id} className="wipe grid grid-cols-[64px_1fr] items-center gap-x-4 gap-y-3 border-b border-black px-2.5 py-2.5 first:border-t min-[810px]:grid-cols-[3rem_64px_2.2fr_1fr_0.8fr_auto]">
            <span className="label max-[809px]:hidden">{String(i + 1).padStart(3, "0")}</span>
            <span className="keep block h-16 w-16 bg-neutral-200">{p.cover && <Thumb item={p.cover} />}</span>
            <Link href={`/admin/projects/${p.id}`} className="py-2 text-[clamp(24px,2.6vw,44px)] font-medium uppercase leading-none tracking-[-0.045em]">{p.title}</Link>
            <span className="label max-[809px]:hidden">{p.category?.name ?? "No category"}</span>
            <span className="label max-[809px]:col-start-2">{p.status === "DRAFT" ? "□ Draft" : "■ Published"}{p.featured && <><br />On home page</>}</span>
            <span className="flex gap-1.5 max-[809px]:col-start-2">
              <ActionButton label={`Move ${p.title} up`} disabled={i === 0} action={moveProject.bind(null, p.id, -1)} className="label border border-white px-3 py-2.5 disabled:opacity-30">↑</ActionButton>
              <ActionButton label={`Move ${p.title} down`} disabled={i === projects.length - 1} action={moveProject.bind(null, p.id, 1)} className="label border border-white px-3 py-2.5 disabled:opacity-30">↓</ActionButton>
              <ActionButton label={`Delete ${p.title}`} confirm={`Delete “${p.title}”? This cannot be undone.`} action={deleteProject.bind(null, p.id)} className="label border border-white px-3 py-2.5">Delete</ActionButton>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
