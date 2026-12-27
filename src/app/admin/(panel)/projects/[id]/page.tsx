import { notFound } from "next/navigation";
import { PageHead } from "@/components/admin/ui";
import { RollLink } from "@/components/site/motion";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProjectForm } from "../project-form";

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const [p, categories, library] = await Promise.all([
    db.project.findUnique({ where: { id }, include: { gallery: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.media.findMany({ orderBy: { id: "desc" } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHead title={p.title} back={{ href: "/admin/projects", text: "Projects" }}>{p.status === "PUBLISHED" && <RollLink href={`/works/${p.slug}`} text="Open page" className="a-btn" />}</PageHead>
      <ProjectForm categories={categories} library={library} project={{
        id: p.id, title: p.title, slug: p.slug, summary: p.summary, body: p.body, client: p.client ?? "", year: String(p.year ?? ""), liveUrl: p.liveUrl ?? "", status: p.status,
        featured: p.featured, seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "", coverId: p.coverId, categoryId: p.categoryId, gallery: p.gallery.map((g) => g.mediaId),
      }} />
    </>
  );
}
