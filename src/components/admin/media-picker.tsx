"use client";

import { useRef, useState } from "react";
import { uploadRule, type ImageSize } from "@/lib/image-sizes";
import { useToast } from "./ui";

export type MediaItem = { id: number; type: "IMAGE" | "VIDEO_EMBED"; url: string; alt: string; width: number | null; height: number | null };

export function Thumb({ item, width = 320, className = "h-full w-full object-cover" }: { item: MediaItem; width?: 320 | 480 | 960; className?: string }) {
  if (item.type === "VIDEO_EMBED") return <span className="label grid aspect-video h-full w-full place-items-center bg-black p-2 text-center text-white">▶ {item.alt || "Video"}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/_next/image?url=${encodeURIComponent(item.url)}&w=${width}&q=75`} alt={item.alt} width={item.width ?? undefined} height={item.height ?? undefined} loading="lazy" className={className} />;
}

export function UploadButton({ onUploaded, className = "a-btn" }: { onUploaded: (item: MediaItem) => void; className?: string }) {
  const [left, setLeft] = useState(0);
  const toast = useToast();
  async function upload(files: File[]) {
    let failed = "";
    for (const [i, file] of files.entries()) {
      setLeft(files.length - i);
      const body = new FormData();
      body.set("file", file);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const json = await res.json();
        if (res.ok) onUploaded(json);
        else failed = `${file.name}: ${json.error}`;
      } catch {
        failed = `${file.name}: the upload did not finish`;
      }
    }
    setLeft(0);
    if (files.length) toast(failed ? { ok: false, message: failed } : { ok: true, message: files.length === 1 ? "Image uploaded" : `${files.length} images uploaded` });
  }
  return (
    <label className={`${className} focus-within:outline-2 focus-within:outline-accent ${left ? "opacity-50" : ""}`}>
      {left ? `Uploading, ${left} left` : "+ Upload images"}
      <input type="file" accept="image/*" multiple className="sr-only" disabled={left > 0} onChange={(e) => {
        upload([...(e.target.files ?? [])]);
        e.target.value = "";
      }} />
    </label>
  );
}

export const Dimensions = ({ item }: { item: MediaItem }) => (item.type === "IMAGE" && item.width && item.height ? <>{item.width} × {item.height}</> : null);

/** The best picture size for one place on the site. */
export function SizeHint({ size }: { size: ImageSize }) {
  return (
    <div className="mt-3 border-l-2 border-black pl-2.5">
      <p className="a-label">Best size: {size.size}</p>
      <p className="a-help !mt-1 !max-w-[60ch]">{size.note} {uploadRule}</p>
    </div>
  );
}

/** Picks one or many items from the library. `picked` holds ids in display order. */
export function MediaPicker({ library, picked, onChange, onUploaded, size, multiple, imagesOnly }: {
  library: MediaItem[]; picked: number[]; onChange: (ids: number[]) => void; onUploaded: (item: MediaItem) => void; size: ImageSize; multiple?: boolean; imagesOnly?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const all = library.filter((m) => !imagesOnly || m.type === "IMAGE");
  const items = picked.flatMap((id) => all.find((m) => m.id === id) ?? []);
  const move = (i: number, step: number) => {
    const next = items.map((m) => m.id);
    [next[i], next[i + step]] = [next[i + step], next[i]];
    onChange(next);
  };
  const small = "label px-2 py-2 hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-20";
  return (
    <div>
      {items.length > 0 && (
        <ul className={`mb-2.5 ${multiple ? "grid grid-cols-2 items-end gap-x-1.5 gap-y-4 min-[600px]:grid-cols-4" : "max-w-sm"}`}>
          {items.map((item, i) => (
            <li key={item.id}>
              <Thumb item={item} width={multiple ? 320 : 960} className="h-auto w-full" />
              <div className="flex flex-wrap justify-between">
                <span className="label py-2">{multiple && <>{String(i + 1).padStart(3, "0")}<br /></>}<Dimensions item={item} /></span>
                <span className="flex">
                  {multiple && <button type="button" className={small} disabled={i === 0} aria-label="Move earlier" onClick={() => move(i, -1)}>←</button>}
                  {multiple && <button type="button" className={small} disabled={i === items.length - 1} aria-label="Move later" onClick={() => move(i, 1)}>→</button>}
                  <button type="button" className={small} aria-label="Remove" onClick={() => onChange(items.filter((m) => m.id !== item.id).map((m) => m.id))}>✕</button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="a-btn" onClick={() => dialog.current?.showModal()}>{multiple ? "Choose from library" : items.length ? "Change image" : "Choose image"}</button>
      <SizeHint size={size} />
      <dialog ref={dialog} aria-label="Media library" className="a-dialog m-0 h-screen max-h-none w-screen max-w-none overflow-y-auto bg-white">
        <div className="wrap sticky top-0 z-10 flex items-center justify-between gap-2.5 border-b border-black bg-white py-2.5">
          <div><p className="text-[36px] font-medium uppercase leading-[0.8] tracking-[-0.06em]">Library</p><p className="label mt-2">Best size: {size.size}</p></div>
          <div className="flex gap-2.5"><UploadButton onUploaded={onUploaded} /><button type="button" className="a-btn a-solid" onClick={() => dialog.current?.close()}>Done{multiple && picked.length > 0 && ` [${picked.length}]`}</button></div>
        </div>
        {all.length === 0 && <p className="wrap py-10">The library is empty. Upload an image to start.</p>}
        <div className="wrap grid grid-cols-2 items-end gap-x-2.5 gap-y-8 py-10 min-[600px]:grid-cols-4 min-[1200px]:grid-cols-7">
          {all.map((item) => {
            const at = picked.indexOf(item.id);
            return (
              <button key={item.id} type="button" aria-pressed={at >= 0} aria-label={item.alt || `Image ${item.id}`} className="group relative overflow-hidden" onClick={() => {
                if (multiple) onChange(at >= 0 ? picked.filter((p) => p !== item.id) : [...picked, item.id]);
                else {
                  onChange([item.id]);
                  dialog.current?.close();
                }
              }}>
                <Thumb item={item} className="h-auto w-full" />
                <span className="label block py-1.5 text-left text-neutral-500"><Dimensions item={item} /></span>
                <span aria-hidden className={`label absolute inset-0 flex items-start bg-black/75 p-2.5 text-white transition-[clip-path] duration-400 ${at >= 0 ? "[clip-path:inset(0)]" : "[clip-path:inset(100%_0_0_0)]"}`}>[{multiple ? String(at + 1).padStart(2, "0") : "In use"}]</span>
              </button>
            );
          })}
        </div>
      </dialog>
    </div>
  );
}
