"use client";

import { useId, useState } from "react";
import type { Field } from "@/lib/blocks";
import type { ImageSize } from "@/lib/image-sizes";
import type { FormState } from "@/lib/validate";
import { MediaPicker, type MediaItem } from "./media-picker";
import { ActionForm, Row, useAsk } from "./ui";

type Value = Record<string, unknown>;
type Props = { fields: Field[]; value: Value; onChange: (v: Value) => void; errors: Record<string, string>; path?: string; library: MediaItem[]; onUploaded: (m: MediaItem) => void };

const blank = (fields: Field[]): Value => Object.fromEntries(fields.map((f) => [f.name, f.type === "list" || f.type === "images" ? [] : ""]));

function Fields({ fields, value, onChange, errors, path = "", library, onUploaded }: Props) {
  const base = useId();
  const ask = useAsk();
  return fields.map((field) => {
    const key = path + field.name;
    const id = base + field.name;
    const error = errors[key];
    const set = (v: unknown) => onChange({ ...value, [field.name]: v });
    const current = value[field.name];
    const shared = { id, value: String(current ?? ""), "aria-invalid": Boolean(error), "aria-describedby": `${id}-help ${id}-error`, className: "a-input", onChange: (e: { target: { value: string } }) => set(e.target.value) };

    let control: React.ReactNode;
    if (field.type === "textarea") control = <textarea {...shared} rows={(field.max ?? 500) > 2000 ? 18 : (field.max ?? 500) > 200 ? 4 : 3} />;
    else if (field.type === "image" || field.type === "images") {
      const urls = field.type === "image" ? (current ? [String(current)] : []) : ((current as string[]) ?? []);
      control = <ImageField urls={urls} library={library} onUploaded={onUploaded} multiple={field.type === "images"} size={field.size} onChange={(next) => set(field.type === "image" ? (next[0] ?? "") : next)} />;
    } else if (field.type === "list") {
      const items = (current as Value[]) ?? [];
      const swap = (i: number, j: number) => {
        const next = [...items];
        [next[i], next[j]] = [next[j], next[i]];
        set(next);
      };
      control = (
        <div className="space-y-6">
          {items.map((item, i) => (
            <fieldset key={i} className="a-nest border-t border-black pt-2.5">
              <legend className="sr-only">{field.itemLabel} {i + 1}</legend>
              <p aria-hidden className="label">[{String(i + 1).padStart(2, "0")}]</p>
              <Fields fields={field.fields} value={item} errors={errors} library={library} onUploaded={onUploaded} path={`${key}.${i}.`} onChange={(v) => set(items.map((x, j) => (j === i ? v : x)))} />
              <div className="mt-2 flex gap-1.5">
                <button type="button" className="a-btn" disabled={i === 0} aria-label="Move up" onClick={() => swap(i, i - 1)}>↑</button>
                <button type="button" className="a-btn" disabled={i === items.length - 1} aria-label="Move down" onClick={() => swap(i, i + 1)}>↓</button>
                <button type="button" className="a-btn" onClick={async () => (await ask(`Remove ${field.itemLabel.toLowerCase()} ${i + 1}? It is gone for good once you save.`, "Remove")) && set(items.filter((_, j) => j !== i))}>Remove</button>
              </div>
            </fieldset>
          ))}
          <button type="button" className="a-btn" disabled={items.length >= (field.max ?? 30)} onClick={() => set([...items, blank(field.fields)])}>+ Add {field.itemLabel.toLowerCase()}</button>
        </div>
      );
    } else control = <input {...shared} type={field.type === "email" ? "email" : "text"} />;

    const simple = !["image", "images", "list"].includes(field.type);
    return <Row key={field.name} label={field.label} id={simple ? id : undefined} help={field.help} error={error}>{control}</Row>;
  });
}

function ImageField({ urls, library, multiple, size, onUploaded, onChange }: { size: ImageSize; urls: string[]; library: MediaItem[]; multiple: boolean; onUploaded: (m: MediaItem) => void; onChange: (urls: string[]) => void }) {
  return (
    <MediaPicker library={library} onUploaded={onUploaded} multiple={multiple} size={size} imagesOnly
      picked={urls.flatMap((u) => library.find((m) => m.url === u)?.id ?? [])}
      onChange={(ids) => onChange(ids.flatMap((id) => library.find((m) => m.id === id)?.url ?? []))} />
  );
}

export function BlockForm({ action, fields, initial, library }: { action: (p: FormState, f: FormData) => Promise<FormState>; fields: Field[]; initial: Value; library: MediaItem[] }) {
  const [value, setValue] = useState<Value>(initial);
  const [items, setItems] = useState(library);
  return (
    <ActionForm action={action} bar className="wrap">
      {(errors) => (
        <>
          <input type="hidden" name="value" value={JSON.stringify(value)} />
          <Fields fields={fields} value={value} onChange={setValue} errors={errors} library={items} onUploaded={(m) => setItems((x) => [m, ...x])} />
        </>
      )}
    </ActionForm>
  );
}
