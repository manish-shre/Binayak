"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Img } from "@/lib/content";
import { CursorArea, EASE, Pic } from "./motion";

export type Card = { slug: string; title: string; number: string; category: string; year: string; cover: Img | null };

export function ProjectGrid({ projects, base = "/works" }: { projects: Card[]; base?: string }) {
  return (
    <CursorArea label="View">
      <ul className="grid grid-cols-1 items-end gap-x-2.5 gap-y-10 min-[600px]:grid-cols-2 min-[810px]:grid-cols-3 min-[1200px]:grid-cols-5 min-[1200px]:gap-y-[100px]">
        {projects.map((p, i) => (
          <motion.li key={p.slug} initial="hide" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
            <Link href={`${base}/${p.slug}`} className="block min-[810px]:cursor-none">
              <motion.div className="rv overflow-hidden" variants={{ hide: { clipPath: "inset(100% 0 0 0)" }, show: { clipPath: "inset(0% 0 0 0)", transition: { duration: 0.9, ease: EASE, delay: (i % 5) * 0.07 } } }}>
                {p.cover ? <Pic img={p.cover} sizes="(min-width: 1200px) 20vw, (min-width: 810px) 33vw, (min-width: 600px) 50vw, 100vw" className="h-auto w-full" /> : <div className="aspect-[4/5] bg-neutral-200" />}
              </motion.div>
              <span className="label flex justify-between gap-4 px-2.5 pt-2.5"><span>{p.number}</span><span className="text-right">{p.title}</span></span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </CursorArea>
  );
}

export function ProjectList({ projects, base = "/works" }: { projects: Card[]; base?: string }) {
  const [hover, setHover] = useState<Img | null>(null);
  return (
    <CursorArea img={hover}>
      <ul className="border-t border-black" onPointerLeave={() => setHover(null)}>
        {projects.map((p) => (
          <li key={p.slug} className="border-b border-black" onPointerEnter={() => setHover(p.cover)}>
            <Link href={`${base}/${p.slug}`} className="wipe grid grid-cols-[3rem_1fr_auto] items-baseline gap-2 px-2.5 py-3 min-[810px]:grid-cols-[1fr_2fr_1fr_auto]">
              <span className="label">{p.number}</span>
              <span className="text-2xl font-medium uppercase leading-none tracking-[-0.04em] min-[810px]:text-4xl">{p.title}</span>
              <span className="label max-[809px]:hidden">{p.category}</span>
              <span className="label">{p.year}</span>
            </Link>
          </li>
        ))}
      </ul>
    </CursorArea>
  );
}

export function WorksBrowser({ projects }: { projects: Card[] }) {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [category, setCategory] = useState("");
  const categories = [...new Set(projects.map((p) => p.category).filter(Boolean))];
  const shown = projects.filter((p) => !category || p.category === category);
  const option = (text: string, active: boolean, onClick: () => void) => (
    <button key={text} type="button" aria-pressed={active} aria-current={active ? "page" : undefined} onClick={onClick} className={`navlink label py-1 ${active ? "" : "text-neutral-500"}`}>{text}</button>
  );
  return (
    <>
      <div className="mb-10 flex items-center justify-between gap-6 min-[810px]:mb-16 min-[810px]:items-start">
        <h1 className="display flex items-start gap-2 min-[810px]:sr-only">Works <span className="label" aria-hidden>[{shown.length}]</span></h1>
        <div role="group" aria-label="Category" className="flex flex-wrap gap-x-5 max-[809px]:hidden">
          {option("All", !category, () => setCategory(""))}
          {categories.map((c) => option(c, category === c, () => setCategory(c)))}
        </div>
        <div role="group" aria-label="Layout" className="flex gap-x-5 min-[810px]:block">{option("Grid", view === "grid", () => setView("grid"))}{option("List", view === "list", () => setView("list"))}</div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={view + category} initial={{ opacity: 0, filter: "blur(10px)" }} animate={{ opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }} exit={{ opacity: 0, filter: "blur(10px)" }} transition={{ duration: 0.3 }}>
          {view === "grid" ? <ProjectGrid projects={shown} /> : (
            <ProjectList projects={shown} />
          )}
        </motion.div>
      </AnimatePresence>
      {shown.length === 0 && <p className="copy">Projects will appear here soon.</p>}
    </>
  );
}

const SPOTS = [[4, 4, 17], [40, 2, 15], [74, 14, 17], [20, 58, 16], [62, 52, 18], [88, 62, 15], [46, 82, 15], [2, 86, 14]];

/** An endless plane of pictures around the next title. Drag it, or let it drift. */
export function NextProject({ slug, title, images }: { slug: string; title: string; images: Img[] }) {
  const plane = useRef<HTMLDivElement>(null);
  const moved = useRef(0);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = plane.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles = [...el.querySelectorAll<HTMLElement>("[data-tile]")];
    let x = 0, y = 0, vx = 0, vy = 0, px = 0, py = 0, raf = 0, drag = false, last = window.scrollY;
    const place = () => {
      const w = el.clientWidth * 1.3, h = el.clientHeight * 1.3;
      for (const [i, t] of tiles.entries()) {
        const [sx, sy] = SPOTS[i];
        const wrap = (v: number, size: number) => ((v % size) + size) % size;
        t.style.transform = `translate3d(${wrap((sx / 100) * w + x, w) - w * 0.15}px, ${wrap((sy / 100) * h + y, h) - h * 0.15}px, 0)`;
      }
    };
    const frame = () => {
      if (!drag) {
        vx += ((still ? 0 : -0.5) - vx) * 0.05;
        vy += ((still ? 0 : -0.25) - vy) * 0.05;
        x += vx;
        y += vy;
      }
      place();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    const down = (e: PointerEvent) => {
      drag = true;
      moved.current = 0;
      px = e.clientX;
      py = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      vx = e.clientX - px;
      vy = e.clientY - py;
      moved.current += Math.abs(vx) + Math.abs(vy);
      x += vx;
      y += vy;
      px = e.clientX;
      py = e.clientY;
    };
    const up = () => (drag = false);
    const scroll = () => {
      if (!still) y -= (window.scrollY - last) * 0.25;
      last = window.scrollY;
    };
    place();
    io.observe(el);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <>
    <section aria-label="Next project" className="wrap bg-white pb-12 min-[810px]:hidden">
      <Link href={`/works/${slug}`} className="block">
        <span className="display block">{title}</span>
        <span className="label mt-3 block">[ Next project ]</span>
        {images[0] && <Pic img={{ ...images[0], alt: "" }} sizes="100vw" className="mt-6 aspect-[4/5] w-full object-cover" />}
      </Link>
    </section>
    <section ref={plane} aria-label="Next project" className="max-[809px]:hidden relative h-[100svh] cursor-grab touch-pan-y select-none overflow-hidden bg-white active:cursor-grabbing">
      {images.slice(0, SPOTS.length).map((img, i) => (
        <div key={i} data-tile className="absolute left-0 top-0 transition-opacity duration-500" style={{ width: `max(${SPOTS[i][2]}vw, 120px)`, opacity: near ? 0.35 : 1 }}>
          <Pic img={{ ...img, alt: "" }} sizes="(min-width: 810px) 18vw, 120px" className="h-auto w-full" />
        </div>
      ))}
      <Link href={`/works/${slug}`} draggable={false} onClick={(e) => moved.current > 6 && e.preventDefault()} onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} className="absolute left-1/2 top-1/2 w-max max-w-[92vw] -translate-x-1/2 -translate-y-1/2 text-center text-white mix-blend-difference">
        <span className="display block">{title}</span>
        <span className="label mt-3 block">[ Next project ]</span>
      </Link>
      <p className="label pointer-events-none absolute inset-x-0 bottom-2.5 text-center text-white mix-blend-difference">[ Drag to move ]</p>
    </section>
    </>
  );
}
