"use client";

import { Strip } from "@/components/site/home";
import { Pic } from "@/components/site/motion";
import type { Img } from "@/lib/content";

export function MediaStrip({ images }: { images: Img[] }) {
  return <Strip images={images} seconds={80}>{(img, i) => <div key={i} className="h-[200px] shrink-0 pr-1.5"><Pic img={img} sizes="320px" className="h-full w-auto max-w-none" /></div>}</Strip>;
}
