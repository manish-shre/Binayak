"use client";

import { useState } from "react";
import { MediaPicker, type MediaItem } from "@/components/admin/media-picker";
import { ActionForm, Row } from "@/components/admin/ui";
import { imageSizes } from "@/lib/image-sizes";
import { sections, type SectionKey } from "@/lib/sections";
import { toSlug } from "@/lib/slug";
import { saveEntry } from "../actions";

export type EntryValues = { id: number | null; title: string; slug: string; summary: string; body: string; label: string; year: string; date: string; link: string; status: "DRAFT" | "PUBLISHED"; coverId: number | null };

export function EntryForm({ section, entry, library }: { section: SectionKey; entry: EntryValues; library: MediaItem[] }) {
  const info = sections[section];
  const photo = section === "photographs";
  const [slug, setSlug] = useState(entry.slug);
  const [slugTouched, setTouched] = useState(entry.id !== null);
  const [cover, setCover] = useState(entry.coverId ? [entry.coverId] : []);
  const [items, setItems] = useState(library);
  return (
    <ActionForm action={saveEntry.bind(null, section, entry.id)} submit={`Save ${info.one}`} bar className="wrap">
      {(errors) => {
        const props = (name: keyof EntryValues) => ({ id: `e-${name}`, name, className: "a-input", "aria-invalid": Boolean(errors[name]), "aria-describedby": `e-${name}-help e-${name}-error` });
        const text = (name: keyof EntryValues, label: string, extra?: React.InputHTMLAttributes<HTMLInputElement>, help?: string) => (
          <Row label={label} id={`e-${name}`} help={help} error={errors[name]}><input {...props(name)} defaultValue={String(entry[name] ?? "")} {...extra} /></Row>
        );
        const area = (name: keyof EntryValues, label: string, rows: number, help?: string) => (
          <Row label={label} id={`e-${name}`} help={help} error={errors[name]}><textarea {...props(name)} rows={rows} defaultValue={String(entry[name] ?? "")} /></Row>
        );
        return (
          <>
            {text("title", "Title", { className: "a-input a-big", placeholder: "Title", onChange: (e) => { if (!slugTouched) setSlug(toSlug(e.target.value)); } })}
            <Row label="Status" help="Drafts never appear on the site.">
              <div className="flex flex-wrap gap-x-8">
                <label className="a-choice label"><input type="radio" name="status" value="DRAFT" defaultChecked={entry.status === "DRAFT"} />Draft</label>
                <label className="a-choice label"><input type="radio" name="status" value="PUBLISHED" defaultChecked={entry.status === "PUBLISHED"} />Published</label>
              </div>
            </Row>
            <Row label={photo ? "Photograph" : "Cover"} error={errors.coverId}>
              <MediaPicker library={items} size={imageSizes[section]} picked={cover} onChange={setCover} onUploaded={(m) => setItems((x) => [m, ...x])} imagesOnly />
              <input type="hidden" name="coverId" value={cover[0] ?? ""} />
            </Row>
            {area("summary", photo ? "Caption" : "Summary", 3, photo ? "Optional. Shown when the photograph is open." : "Up to 300 characters.")}
            {!photo && area("body", section === "articles" ? "Article" : "Text", 14, "Leave an empty line between paragraphs. Start a line with ## for a subheading.")}
            {text("label", info.label)}
            {section === "articles" ? text("date", "Date", { type: "date" }, "Articles are listed newest first.") : text("year", "Year", { inputMode: "numeric" })}
            {!photo && text("link", info.linkLabel, { placeholder: "https://" }, "Optional.")}
            {!photo && <Row label="Page address" id="e-slug" help={`/${section}/${slug || "…"}`} error={errors.slug}>
              <input {...props("slug")} value={slug} onChange={(e) => { setTouched(true); setSlug(e.target.value); }} />
            </Row>}
          </>
        );
      }}
    </ActionForm>
  );
}
