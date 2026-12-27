"use client";

import { useState } from "react";
import { MediaPicker, type MediaItem } from "@/components/admin/media-picker";
import { ActionButton } from "@/components/admin/ui";
import { imageSizes } from "@/lib/image-sizes";
import { addPhotographs } from "../actions";

/** Upload or pick many pictures and add them in one go. */
export function AddPhotographs({ library }: { library: MediaItem[] }) {
  const [items, setItems] = useState(library);
  const [picked, setPicked] = useState<number[]>([]);
  return (
    <div className="wrap mb-16"><div className="half space-y-2.5">
      <p className="a-label">Add several at once</p>
      <p className="a-help">Each picture’s alt text becomes its title. You can change titles, places and years afterwards.</p>
      <MediaPicker library={items} size={imageSizes.photographs} picked={picked} onChange={setPicked} onUploaded={(m) => { setItems((x) => [m, ...x]); setPicked((x) => [...x, m.id]); }} multiple imagesOnly />
      {picked.length > 0 && <ActionButton className="a-btn a-solid" action={async () => {
        const result = await addPhotographs(picked);
        if (result?.ok) setPicked([]);
        return result;
      }}>Add {picked.length} to the page</ActionButton>}
    </div></div>
  );
}
