import { ActionButton, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteCategory } from "../actions";
import { CategoryForm } from "./category-form";

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { projects: true } } } });
  return (
    <>
      <PageHead title="Categories" count={categories.length} />
      <div className="wrap"><div className="half"><CategoryForm /></div></div>
      <ul className="wrap mt-24">
        {categories.map((c, i) => (
          <li key={c.id} className="grid items-center gap-4 border-b border-black py-5 first:border-t min-[810px]:grid-cols-2 min-[810px]:gap-0">
            <div className="label flex items-center justify-between pr-10"><span>[{String(i + 1).padStart(2, "0")}]</span><span>{c._count.projects} {c._count.projects === 1 ? "project" : "projects"}</span></div>
            <div className="flex items-end gap-2.5">
              <div className="min-w-0 flex-1"><CategoryForm category={c} /></div>
              <ActionButton label={`Delete ${c.name}`} confirm={`Delete “${c.name}”? Its projects will be kept.`} action={deleteCategory.bind(null, c.id)}>Delete</ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
