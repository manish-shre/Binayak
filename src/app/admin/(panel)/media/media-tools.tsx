"use client";

import { useRouter } from "next/navigation";
import { UploadButton } from "@/components/admin/media-picker";
import { ActionForm, FieldError } from "@/components/admin/ui";
import { addVideo, saveAlt } from "../actions";

export function Upload() {
  const router = useRouter();
  return <UploadButton className="a-btn a-solid" onUploaded={() => router.refresh()} />;
}

export function VideoForm() {
  return (
    <ActionForm action={addVideo} submit="Add video" className="grid items-end gap-5 min-[600px]:grid-cols-[1fr_1fr_auto] min-[600px]:gap-2.5" onSaved={(f) => f.reset()}>
      {(errors) => (
        <>
          <label className="a-label">YouTube or Vimeo link<input name="url" aria-invalid={Boolean(errors.url)} className="a-input copy normal-case" placeholder="https://" /><FieldError>{errors.url}</FieldError></label>
          <label className="a-label">Description<input name="alt" aria-invalid={Boolean(errors.alt)} className="a-input copy normal-case" placeholder="What it shows" /><FieldError>{errors.alt}</FieldError></label>
        </>
      )}
    </ActionForm>
  );
}

export function AltForm({ id, alt }: { id: number; alt: string }) {
  return (
    <ActionForm action={saveAlt.bind(null, id)} className="flex items-end gap-1.5">
      {(errors) => (
        <div className="min-w-0 flex-1">
          <input name="alt" aria-label="Alt text" aria-invalid={Boolean(errors.alt) || undefined} className={`a-input !pb-1.5 text-sm ${alt ? "" : "!border-accent"}`} defaultValue={alt} placeholder="Alt text is missing" />
          <FieldError>{errors.alt}</FieldError>
        </div>
      )}
    </ActionForm>
  );
}
