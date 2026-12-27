"use client";

import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { Img } from "@/lib/content";
import { toBackgroundUrl, toEmbedUrl } from "@/lib/video";
import { Pic } from "./motion";

/** A camera turning inside a room hung with the owner's own images. */
export function Room({ images, brand, titles, video }: { images: Img[]; brand: string; titles: string[]; video?: string }) {
  const embed = video ? toEmbedUrl(video) : null;
  if (embed) {
    return (
      <div className="room" aria-hidden>
        <iframe src={toBackgroundUrl(embed)} title="Showreel" tabIndex={-1} loading="lazy" allow="autoplay" className="pointer-events-none absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.8cqh)] -translate-x-1/2 -translate-y-1/2" />
      </div>
    );
  }
  const pic = (i: number, className = "") => images.length > 0 && <div className={`min-h-0 overflow-hidden ${className}`}><Pic img={{ ...images[i % images.length], alt: "" }} sizes="40vw" /></div>;
  const wall = (w: number, className: string, children: React.ReactNode) => <div className={`room-wall ${className}`} style={{ "--w": w } as React.CSSProperties}>{children}</div>;
  const big = { fontSize: "calc(var(--u) * 7)", lineHeight: 1, letterSpacing: "-0.05em" };
  return (
    <div className="room" aria-hidden>
      <div className="room-view"><div className="room-lens"><div className="room-cam">
        {wall(0, "grid grid-cols-2 grid-rows-2 gap-[1cqw]", <>{pic(0)}{pic(1)}{pic(2)}{pic(3)}</>)}
        {wall(1, "grid grid-cols-[3fr_2fr] items-center gap-[4cqw]", <><div className="font-semibold uppercase" style={big}>{titles.slice(0, 5).map((t) => <div key={t} className="truncate">{t}</div>)}</div>{pic(4, "h-[70%]")}</>)}
        {wall(2, "flex flex-col justify-between", <><div className="grid h-[52%] grid-cols-4 gap-[1cqw]">{pic(5)}{pic(6)}{pic(7)}{pic(8)}</div><div className="whitespace-nowrap font-semibold uppercase" style={{ ...big, fontSize: "calc(var(--u) * 15)" }}>{brand}</div></>)}
        {wall(3, "grid grid-cols-2 content-center gap-[1cqw]", <>{pic(9, "aspect-[4/3]")}{pic(10, "aspect-[4/3]")}</>)}
      </div></div></div>
    </div>
  );
}

/** Grows from a small window to the full screen while two words close in from the sides. */
export function Showcase({ first, second, children }: { first: string; second: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(p, [0, 1], [0.2, 1]);
  const shade = useTransform(p, [0.3, 1], [0, 0.5]);
  const inset = useTransform(scale, (s) => (1 - s) * 50);
  const words = useMotionTemplate`inset(${inset}% ${inset}%)`;
  const left = useTransform(p, (v) => `${(v - 1) * 86}vw`);
  const right = useTransform(p, (v) => `${(1 - v) * 86}vw`);
  return (
    <section ref={ref} aria-label={`${first} ${second}`} className="relative h-[400vh] bg-white">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div style={{ scale }} className="h-full w-full will-change-transform">{children}<motion.div style={{ opacity: shade }} className="absolute inset-0 bg-black" /></motion.div>
        <motion.div style={{ clipPath: words }} className="display absolute inset-0 flex items-center justify-center text-white max-[809px]:flex-col">
          <motion.span style={{ x: left }}>{first}</motion.span><motion.span style={{ x: right }}>{second}</motion.span>
        </motion.div>
      </div>
    </section>
  );
}
