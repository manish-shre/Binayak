"use client";

import { ActionForm, FieldError } from "@/components/admin/ui";
import { toSlug } from "@/lib/slug";
import { saveCategory } from "../actions";

export function CategoryForm({ category }: { category?: { id: number; name: string } }) {
  return (
    <ActionForm submit={category ? "Rename" : "Add"} className="flex items-end gap-2.5 max-[599px]:flex-wrap" onSaved={(f) => !category && f.reset()}
      action={(prev, form) => {
        form.set("slug", toSlug(String(form.get("name"))) || "category");
        return saveCategory(category?.id ?? null, prev, form);
      }}>
      {(errors) => (
        <div className="min-w-0 flex-1 max-[599px]:basis-full">
          <input name="name" aria-label={category ? `Name of ${category.name}` : "New category"} aria-invalid={Boolean(errors.name ?? errors.slug)} className="a-input a-big" defaultValue={category?.name} placeholder={category ? "" : "New category"} />
          <FieldError>{errors.name ?? errors.slug}</FieldError>
        </div>
      )}
    </ActionForm>
  );
}
