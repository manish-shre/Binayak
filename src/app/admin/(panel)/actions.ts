"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { Prisma, type EntryKind } from "@/generated/prisma/client";
import { logout, requireAdmin } from "@/lib/auth";
import { blocks, isBlockKey } from "@/lib/blocks";
import { db } from "@/lib/db";
import { isSection, sections, type SectionKey } from "@/lib/sections";
import { fieldsSchema, invalid, webUrl, type FormState } from "@/lib/validate";
import { toEmbedUrl } from "@/lib/video";

const id = z.number().int().positive();
const refresh = () => revalidatePath("/", "layout");
const failed: FormState = { ok: false, message: "Something went wrong. Nothing was saved." };
const isCode = (e: unknown, code: string) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

/* Projects */

const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);
const slugField = z.string().trim().max(150).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");
const projectSchema = z.object({
  title: z.string().trim().min(2, "Use at least 2 characters").max(150),
  slug: slugField,
  summary: z.string().trim().min(1, "This field is required").max(300),
  body: z.string().trim().max(20000),
  client: z.preprocess(emptyToNull, z.string().trim().max(190).nullable()),
  year: z.preprocess(emptyToNull, z.coerce.number("Enter a year").int().min(1950, "Enter a year").max(2100, "Enter a year").nullable()),
  liveUrl: z.preprocess(emptyToNull, webUrl.nullable()),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  featured: z.preprocess((v) => v === "on", z.boolean()),
  seoTitle: z.preprocess(emptyToNull, z.string().trim().max(190).nullable()),
  seoDescription: z.preprocess(emptyToNull, z.string().trim().max(300).nullable()),
  coverId: z.preprocess(emptyToNull, z.coerce.number().int().positive().nullable()),
  categoryId: z.preprocess(emptyToNull, z.coerce.number().int().positive().nullable()),
  gallery: z.string().regex(/^(\d+(,\d+)*)?$/).transform((v) => [...new Set(v ? v.split(",").map(Number) : [])]),
});

export async function saveProject(projectId: number | null, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = projectSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { gallery, ...data } = parsed.data;
  const items = gallery.map((mediaId, sortOrder) => ({ mediaId, sortOrder }));
  try {
    if (projectId === null) {
      const last = await db.project.aggregate({ _max: { sortOrder: true } });
      await db.project.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? 0) + 1, gallery: { create: items } } });
    } else {
      await db.project.update({ where: { id: id.parse(projectId) }, data: { ...data, gallery: { deleteMany: {}, create: items } } });
    }
  } catch (e) {
    if (isCode(e, "P2002")) return { ok: false, message: "Not saved. Check the marked fields.", errors: { slug: "That address is already used" } };
    console.error(e);
    return failed;
  }
  refresh();
  redirect("/admin/projects?done=Project+saved");
}

export async function deleteProject(projectId: number): Promise<FormState> {
  await requireAdmin();
  await db.project.deleteMany({ where: { id: id.parse(projectId) } });
  refresh();
  return { ok: true, message: "Project deleted" };
}

export async function moveProject(projectId: number, step: -1 | 1): Promise<FormState> {
  await requireAdmin();
  const rows = await db.project.findMany({ select: { id: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  const from = rows.findIndex((r) => r.id === projectId);
  const to = from + (step === 1 ? 1 : -1);
  if (from < 0 || !rows[to]) return { ok: false, message: "It cannot move further" };
  [rows[from], rows[to]] = [rows[to], rows[from]];
  await db.$transaction(rows.map((r, i) => db.project.update({ where: { id: r.id }, data: { sortOrder: i + 1 } })));
  refresh();
  return { ok: true, message: "Order saved" };
}

/* Books, articles, photographs and collabs */

const entrySchema = (key: SectionKey) => {
  const photo = key === "photographs";
  return z.object({
    title: z.string().trim().min(photo ? 1 : 2, photo ? "This field is required" : "Use at least 2 characters").max(150),
    slug: photo ? slugField.optional() : slugField,
    summary: photo ? z.string().trim().max(300) : z.string().trim().min(1, "This field is required").max(300),
    body: z.string().trim().max(photo ? 0 : 100000),
    label: z.preprocess(emptyToNull, z.string().trim().max(190).nullable()),
    year: z.preprocess(emptyToNull, z.coerce.number("Enter a year").int().min(1000, "Enter a year").max(2100, "Enter a year").nullable()),
    date: z.preprocess(emptyToNull, z.iso.date("Enter a date").transform((v) => new Date(v)).nullable()),
    link: z.preprocess(emptyToNull, webUrl.nullable()),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    coverId: z.preprocess(emptyToNull, z.coerce.number().int().positive().nullable()).refine((v) => !photo || v !== null, "Choose the photograph"),
  });
};

const nextOrder = async (kind: EntryKind) => ((await db.entry.aggregate({ where: { kind }, _max: { sortOrder: true } }))._max.sortOrder ?? 0) + 1;

export async function saveEntry(section: string, entryId: number | null, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  if (!isSection(section)) return failed;
  const { kind, one } = sections[section];
  const parsed = entrySchema(section).safeParse({ summary: "", body: "", ...Object.fromEntries(form) });
  if (!parsed.success) return invalid(parsed.error);
  const { slug, ...data } = parsed.data;
  try {
    if (entryId === null) await db.entry.create({ data: { ...data, kind, slug: slug ?? randomUUID(), sortOrder: await nextOrder(kind) } });
    else await db.entry.update({ where: { id: id.parse(entryId), kind }, data: { ...data, slug } });
  } catch (e) {
    if (isCode(e, "P2002")) return { ok: false, message: "Not saved. Check the marked fields.", errors: { slug: "That address is already used" } };
    console.error(e);
    return failed;
  }
  refresh();
  redirect(`/admin/${section}?done=${one[0].toUpperCase()}${one.slice(1)}+saved`);
}

/** Puts many library images on the Photographs page at once. */
export async function addPhotographs(mediaIds: number[]): Promise<FormState> {
  await requireAdmin();
  const ids = z.array(id).min(1).max(200).parse(mediaIds);
  const media = new Map((await db.media.findMany({ where: { id: { in: ids }, type: "IMAGE" } })).map((m) => [m.id, m]));
  const first = await nextOrder("PHOTO");
  const data = ids.flatMap((v) => media.get(v) ?? []).map((m, i) => ({ kind: "PHOTO" as const, title: m.alt.slice(0, 150) || "Untitled", slug: randomUUID(), summary: "", body: "", status: "PUBLISHED" as const, coverId: m.id, sortOrder: first + i }));
  await db.entry.createMany({ data });
  refresh();
  return { ok: true, message: data.length === 1 ? "Photograph added" : `${data.length} photographs added` };
}

export async function deleteEntry(entryId: number): Promise<FormState> {
  await requireAdmin();
  await db.entry.deleteMany({ where: { id: id.parse(entryId) } });
  refresh();
  return { ok: true, message: "Deleted" };
}

export async function moveEntry(entryId: number, step: -1 | 1): Promise<FormState> {
  await requireAdmin();
  const entry = await db.entry.findUnique({ where: { id: id.parse(entryId) }, select: { kind: true } });
  if (!entry) return { ok: false, message: "It was already deleted" };
  const rows = await db.entry.findMany({ where: { kind: entry.kind }, select: { id: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  const from = rows.findIndex((r) => r.id === entryId);
  const to = from + (step === 1 ? 1 : -1);
  if (!rows[to]) return { ok: false, message: "It cannot move further" };
  [rows[from], rows[to]] = [rows[to], rows[from]];
  await db.$transaction(rows.map((r, i) => db.entry.update({ where: { id: r.id }, data: { sortOrder: i + 1 } })));
  refresh();
  return { ok: true, message: "Order saved" };
}

/* Categories */

const categorySchema = z.object({ name: z.string().trim().min(2, "Use at least 2 characters").max(60), slug: slugField });

export async function saveCategory(categoryId: number | null, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  try {
    if (categoryId === null) await db.category.create({ data: parsed.data });
    else await db.category.update({ where: { id: id.parse(categoryId) }, data: parsed.data });
  } catch (e) {
    if (isCode(e, "P2002")) return { ok: false, message: "Not saved", errors: { name: "That name or address is already used" } };
    console.error(e);
    return failed;
  }
  refresh();
  return { ok: true, message: "Category saved" };
}

export async function deleteCategory(categoryId: number): Promise<FormState> {
  await requireAdmin();
  await db.category.deleteMany({ where: { id: id.parse(categoryId) } });
  refresh();
  return { ok: true, message: "Category deleted. Its projects were kept." };
}

/* Media */

export async function saveAlt(mediaId: number, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z.object({ alt: z.string().trim().max(190, "Use at most 190 characters") }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  await db.media.updateMany({ where: { id: id.parse(mediaId) }, data: parsed.data });
  refresh();
  return { ok: true, message: "Description saved" };
}

export async function addVideo(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const url = toEmbedUrl(String(form.get("url") ?? ""));
  if (!url) return { ok: false, message: "Not saved", errors: { url: "Use a YouTube or Vimeo link" } };
  const alt = String(form.get("alt") ?? "").trim().slice(0, 190);
  if (!alt) return { ok: false, message: "Not saved", errors: { alt: "Describe the video" } };
  await db.media.create({ data: { type: "VIDEO_EMBED", url, alt, width: 1600, height: 900 } });
  refresh();
  return { ok: true, message: "Video added" };
}

export async function deleteMedia(mediaId: number): Promise<FormState> {
  await requireAdmin();
  const media = await db.media.findUnique({ where: { id: id.parse(mediaId) } });
  if (!media) return { ok: false, message: "It was already deleted" };
  await db.media.delete({ where: { id: media.id } });
  if (media.type === "IMAGE") {
    await unlink(path.join(/* turbopackIgnore: true */ process.env.UPLOAD_DIR!, path.basename(media.url))).catch(() => {});
  }
  refresh();
  return { ok: true, message: "Deleted" };
}

/* Page content and settings */

export async function saveBlock(key: string, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  if (!isBlockKey(key)) return failed;
  let input: unknown;
  try {
    input = JSON.parse(String(form.get("value")));
  } catch {
    return failed;
  }
  const parsed = fieldsSchema(blocks[key].fields).safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const value = parsed.data as Prisma.InputJsonObject;
  await db.contentBlock.upsert({ where: { key }, create: { key, value }, update: { value } });
  refresh();
  return { ok: true, message: "Saved" };
}

/* Messages */

export async function setRead(messageId: number, isRead: boolean): Promise<FormState> {
  await requireAdmin();
  await db.message.updateMany({ where: { id: id.parse(messageId) }, data: { isRead: Boolean(isRead) } });
  revalidatePath("/admin", "layout");
  return { ok: true, message: isRead ? "Marked as read" : "Marked as unread" };
}

export async function deleteMessage(messageId: number): Promise<FormState> {
  await requireAdmin();
  await db.message.deleteMany({ where: { id: id.parse(messageId) } });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Message deleted" };
}
