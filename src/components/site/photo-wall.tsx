"use client";

import { useEffect, useRef, useState } from "react";
import type { Img } from "@/lib/content";
import { CursorArea, Pic, Rise } from "./motion";

export type Photo = { id: number; title: string; text: string; meta: string; img: Img };

/** Photographs in the order set in the admin. A click opens one full screen; arrow keys and swipes move on. */
export function PhotoWall({ photos }: { photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const startX = useRef(0);
  const [at, setAt] = useState<number | null>(null);
  const step = (n: number) => setAt((i) => (i === null ? i : (i + n + photos.length) % photos.length));
  const isOpen = at !== null;
  useEffect(() => {
    if (!isOpen) return;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [isOpen]);
  const photo = at === null ? null : photos[at];
  return (
    <>
      <CursorArea label="View">
        <ul className="grid items-end gap-x-1.5 gap-y-10 min-[600px]:grid-cols-2 min-[1200px]:grid-cols-3">
          {photos.map((p, i) => (
            <li key={p.id}>
              <Rise>
                <button type="button" aria-label={`View ${p.title}`} className="block w-full min-[810px]:cursor-none" onClick={() => { setAt(i); dialog.current?.showModal(); }}>
                  <Pic img={p.img} sizes="(min-width: 1200px) 33vw, (min-width: 600px) 50vw, 100vw" priority={i < 2} className="h-auto w-full" />
                </button>
                <p className="label flex justify-between gap-4 px-2.5 pt-2.5"><span>{p.title}</span><span className="text-right">{p.meta}</span></p>
              </Rise>
            </li>
          ))}
        </ul>
      </CursorArea>
      <dialog ref={dialog} data-lenis-prevent aria-label="Photograph" onClose={() => setAt(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
        onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const moved = e.changedTouches[0].clientX - startX.current; if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1); }}
        className="a-dialog m-0 h-[100dvh] max-h-none w-screen max-w-none bg-black text-white">
        {photo && (
          <div className="flex h-full flex-col p-2.5">
            <div className="label flex justify-between"><span>{String(at! + 1).padStart(3, "0")} / {String(photos.length).padStart(3, "0")}</span><button type="button" className="py-1 uppercase" onClick={() => dialog.current?.close()}>[ Close ]</button></div>
            <div className="relative my-2.5 min-h-0 flex-1"><Pic key={photo.id} img={photo.img} sizes="100vw" priority className="page-in absolute inset-0 h-full w-full object-contain" /></div>
            <div className="label grid grid-cols-[1fr_auto] items-end gap-4">
              <div aria-live="polite"><p>{photo.title}{photo.meta && ` — ${photo.meta}`}</p>{photo.text && <p className="copy mt-1 max-w-[60ch] font-sans normal-case">{photo.text}</p>}</div>
              {photos.length > 1 && <div className="flex gap-4"><button type="button" className="py-1 uppercase" onClick={() => step(-1)}>[ Previous ]</button><button type="button" className="py-1 uppercase" onClick={() => step(1)}>[ Next ]</button></div>}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
