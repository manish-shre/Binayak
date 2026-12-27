import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProjectForm } from "../project-form";

export default async function NewProject() {
  await requireAdmin();
  const [categories, library] = await Promise.all([db.category.findMany({ orderBy: { name: "asc" } }), db.media.findMany({ orderBy: { id: "desc" } })]);
  return (
    <>
      <PageHead title="New project" back={{ href: "/admin/projects", text: "Projects" }} />
      <ProjectForm categories={categories} library={library} project={{ id: null, title: "", slug: "", summary: "", body: "", client: "", year: "", liveUrl: "", status: "DRAFT", featured: false, seoTitle: "", seoDescription: "", coverId: null, categoryId: null, gallery: [] }} />
    </>
  );
}
