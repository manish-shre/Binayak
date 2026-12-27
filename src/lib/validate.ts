import { z } from "zod";
import type { Field } from "./blocks";
import { toEmbedUrl } from "./video";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

export const mediaUrl = z.string().regex(/^\/media\/[0-9a-f-]{36}\.webp$/, "Choose an image from the library");
/** Only http and https, so a saved link can never run script. */
export const webUrl = z.string().trim().max(500).refine((v) => /^https?:\/\/\S+$/i.test(v) && URL.canParse(v), "Enter a full address starting with https://");

const optional = (schema: z.ZodType, required?: boolean): z.ZodType =>
  required ? schema : z.union([z.literal(""), schema]);

function fieldSchema(field: Field): z.ZodType {
  switch (field.type) {
    case "text":
    case "textarea": {
      const text = z.string().trim().max(field.max ?? 500, `Use at most ${field.max ?? 500} characters`);
      return field.required ? text.min(1, "This field is required") : text;
    }
    case "url":
      return optional(webUrl, field.required);
    case "email":
      return optional(z.email("Enter a valid email address"), field.required);
    case "video":
      return optional(z.string().trim().refine((v) => toEmbedUrl(v) !== null, "Use a YouTube or Vimeo link"), field.required);
    case "timezone":
      return z.string().trim().refine((v) => {
        try {
          return Boolean(new Intl.DateTimeFormat("en", { timeZone: v }));
        } catch {
          return false;
        }
      }, "Use a time zone such as Asia/Kathmandu");
    case "image":
      return optional(mediaUrl);
    case "images":
      return z.array(mediaUrl).max(40);
    case "list":
      return z.array(fieldsSchema(field.fields)).max(field.max ?? 30, `Use at most ${field.max ?? 30}`);
  }
}

export function fieldsSchema(fields: Field[]) {
  return z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)])));
}

/** One message per field, keyed like "items.0.title". */
export function toErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[issue.path.join(".")] ??= issue.message;
  return out;
}

export const invalid = (error: z.ZodError): FormState => ({ ok: false, message: "Not saved. Check the marked fields.", errors: toErrors(error) });
