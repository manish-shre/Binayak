"use client";

import { useState } from "react";
import { MediaPicker, type MediaItem } from "@/components/admin/media-picker";
import { ActionForm, Row } from "@/components/admin/ui";
import { imageSizes } from "@/lib/image-sizes";
import { toSlug } from "@/lib/slug";
import { saveProject } from "../actions";

export type ProjectValues = {
  id: number | null; title: string; slug: string; summary: string; body: string; client: string; year: string; liveUrl: string;
  status: "DRAFT" | "PUBLISHED"; featured: boolean; seoTitle: string; seoDescription: string; coverId: number | null; categoryId: number | null; gallery: number[];
};

export function ProjectForm({ project, categories, library }: { project: ProjectValues; categories: { id: number; name: string }[]; library: MediaItem[] }) {
  const [slug, setSlug] = useState(project.slug);
  const [slugTouched, setTouched] = useState(project.id !== null);
  const [cover, setCover] = useState(project.coverId ? [project.coverId] : []);
  const [gallery, setGallery] = useState(project.gallery);
  const [items, setItems] = useState(library);
  const onUploaded = (m: MediaItem) => setItems((x) => [m, ...x]);

  return (
    <ActionForm action={saveProject.bind(null, project.id)} submit="Save project" bar className="wrap">
      {(errors) => {
        const props = (name: keyof ProjectValues) => ({ id: `p-${name}`, name, className: "a-input", "aria-invalid": Boolean(errors[name]), "aria-describedby": `p-${name}-help p-${name}-error` });
        const text = (name: keyof ProjectValues, label: string, extra?: React.InputHTMLAttributes<HTMLInputElement>, help?: string) => (
          <Row label={label} id={`p-${name}`} help={help} error={errors[name]}><input {...props(name)} defaultValue={String(project[name] ?? "")} {...extra} /></Row>
        );
        const area = (name: keyof ProjectValues, label: string, rows: number, help?: string) => (
          <Row label={label} id={`p-${name}`} help={help} error={errors[name]}><textarea {...props(name)} rows={rows} defaultValue={String(project[name] ?? "")} /></Row>
        );
        return (
          <>
            {text("title", "Title", { className: "a-input a-big", placeholder: "Project name", onChange: (e) => { if (!slugTouched) setSlug(toSlug(e.target.value)); } })}
            <Row label="Status" help="Drafts never appear on the site.">
              <div className="flex flex-wrap gap-x-8">
                <label className="a-choice label"><input type="radio" name="status" value="DRAFT" defaultChecked={project.status === "DRAFT"} />Draft</label>
                <label className="a-choice label"><input type="radio" name="status" value="PUBLISHED" defaultChecked={project.status === "PUBLISHED"} />Published</label>
                <label className="a-choice label"><input type="checkbox" name="featured" defaultChecked={project.featured} />Show on the home page</label>
              </div>
            </Row>
            <Row label="Cover" error={errors.coverId}>
              <MediaPicker library={items} size={imageSizes.projectCover} picked={cover} onChange={setCover} onUploaded={onUploaded} imagesOnly />
              <input type="hidden" name="coverId" value={cover[0] ?? ""} />
            </Row>
            {area("summary", "Summary", 3, "Up to 300 characters.")}
            {area("body", "Story", 10, "Leave an empty line between paragraphs. Start a line with ## for a subheading.")}
            <Row label="Gallery" help="Shown in this order." error={errors.gallery}>
              <MediaPicker library={items} size={imageSizes.projectGallery} picked={gallery} onChange={setGallery} onUploaded={onUploaded} multiple />
              <input type="hidden" name="gallery" value={gallery.join(",")} />
            </Row>
            <Row label="Category" id="p-categoryId" error={errors.categoryId}>
              <select {...props("categoryId")} defaultValue={project.categoryId ?? ""}>
                <option value="">None</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Row>
            {text("client", "Client")}
            {text("year", "Year", { inputMode: "numeric" })}
            {text("liveUrl", "Live link", { placeholder: "https://" })}
            <Row label="Page address" id="p-slug" help={`/works/${slug || "…"}`} error={errors.slug}>
              <input {...props("slug")} value={slug} onChange={(e) => { setTouched(true); setSlug(e.target.value); }} />
            </Row>
            {text("seoTitle", "Search title", undefined, "Optional. The project title is used if this is empty.")}
            {area("seoDescription", "Search description", 2, "Optional. The summary is used if this is empty.")}
          </>
        );
      }}
    </ActionForm>
  );
}
