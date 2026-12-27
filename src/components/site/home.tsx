"use client";

import { AnimatePresence, animate, motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Img } from "@/lib/content";
import { CursorArea, EASE, Pic, RollButton } from "./motion";

export function Strip({ images, seconds, children }: { images: Img[]; seconds: number; children: (img: Img, i: number, copy: boolean) => React.ReactNode }) {
  // Repeat short sets so that one copy is always wider than the screen.
  const set = images.length ? Array.from({ length: Math.max(images.length, 8) }, (_, i) => images[i % images.length]) : [];
  return (
    <div className="strip" style={{ "--time": `${seconds}s` } as React.CSSProperties}>
      {[false, true].map((copy) => <div key={String(copy)} className="flex shrink-0" aria-hidden={copy || undefined}>{set.map((img, i) => children(img, i, copy || i >= images.length))}</div>)}
    </div>
  );
}

export function ServiceRow({ number, title, kind, description, images }: { number: string; title: string; kind: string; description: string; images: Img[] }) {
  const [view, setView] = useState<"images" | "text">(images.length ? "images" : "text");
  const tab = (id: "images" | "text", text: string) => (
    <button type="button" aria-pressed={view === id} onClick={() => setView(id)} className={`label py-1 transition-colors duration-300 ${view === id ? "" : "text-neutral-500 hover:text-black"}`}>{text}</button>
  );
  return (
    <li className="mb-3 grid gap-4 border-b border-black pb-3 min-[810px]:grid-cols-2 min-[810px]:gap-0">
      <div className="flex min-h-[110px] flex-col justify-between pr-2.5 min-[810px]:h-[200px]">
        <div><p className="label">[{number}]</p><h3 className="label">{title}</h3></div>
        <div className="flex items-center justify-between"><p className="label">{kind}</p>
          {images.length > 0 && <div className="flex items-center gap-2">{tab("images", "Images")}<span className="label" aria-hidden>/</span>{tab("text", "Description")}</div>}
        </div>
      </div>
      <div className="h-[200px] overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {view === "images" ? (
            <motion.div key="i" initial="off" animate="on" exit="off">
              <Strip images={images} seconds={60}>{(img, i, copy) => (
                <motion.div key={i} className="h-[200px] shrink-0 pr-1.5" variants={{ off: { y: "101%", transition: { duration: 0.4, ease: [0.44, 0, 1, 1], delay: (i % 6) * 0.04 } }, on: { y: 0, transition: { duration: 0.6, ease: EASE, delay: (i % 6) * 0.05 } } }}>
                  <Pic img={copy ? { ...img, alt: "" } : img} sizes="320px" className="h-full w-auto max-w-none" />
                </motion.div>
              )}</Strip>
            </motion.div>
          ) : (
            <motion.p key="t" initial={{ opacity: 0, filter: "blur(10px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(10px)" }} transition={{ duration: 0.4 }} className="copy max-w-[60ch]">{description}</motion.p>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** Letters turn from grey to black with the scroll position. */
export function Ink({ text }: { text: string }) {
  const start = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: start, offset: ["start 0.85", "start 0.2"] });
  const total = text.length;
  const p = useTransform(scrollYProgress, (v) => v * (total + 2));
  let n = 0;
  return (
    <>
      <div ref={start} className="h-px" />
      <motion.p className="ink display" style={{ "--p": p } as never}>
        <span className="sr-only" style={{ opacity: 1 }}>{text}</span>
        {text.split(" ").map((word, w) => (
          <span key={w} aria-hidden style={{ opacity: 1 }}>
            <span className="inline-block" style={{ opacity: 1 }}>{[...word].map((c, i) => <span key={i} style={{ "--i": n++ } as React.CSSProperties}>{c}</span>)}</span>{" "}
          </span>
        ))}
      </motion.p>
    </>
  );
}

/** Hides the pinned panels once they are fully covered, so they stop using power. */
export function CoveredBy({ children }: { children: React.ReactNode }) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      document.querySelectorAll<HTMLElement>("[data-pinned]").forEach((el) => (el.style.visibility = e.isIntersecting ? "hidden" : ""));
    }, { rootMargin: "99999px 0px -100% 0px" });
    io.observe(end.current!);
    return () => io.disconnect();
  }, []);
  return <>{children}<div ref={end} className="relative h-px bg-white" /></>;
}

export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 1 });
  const reduced = useReducedMotion();
  useEffect(() => {
    const m = value.match(/^(\D*)(\d+)(.*)$/);
    if (!seen || reduced || !m || !ref.current) return;
    const el = ref.current;
    const run = animate(0, Number(m[2]), { duration: 1.6, ease: EASE, onUpdate: (v) => (el.textContent = m[1] + Math.round(v) + m[3]) });
    return () => {
      run.stop();
      el.textContent = value;
    };
  }, [seen, value, reduced]);
  return <span ref={ref} className="tabular-nums">{value}</span>;
}

export function Faq({ items }: { items: { question: string; tag: string; answer: string }[] }) {
  const [open, setOpen] = useState(-1);
  return (
    <ul className="wrap">
      {items.map((item, i) => (
        <li key={i} className="border-b border-black">
          <h3>
            <button type="button" id={`q${i}`} aria-expanded={open === i} aria-controls={`a${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="wipe label grid w-full grid-cols-[1fr_auto] items-center gap-3 px-2.5 py-[22px] text-left font-medium min-[810px]:grid-cols-[2fr_1.25fr_0.7fr_auto]">
              <span className="max-[809px]:hidden">[{String(i + 1).padStart(2, "0")}]</span>
              <span>{item.question}</span>
              <span className="max-[809px]:hidden">{item.tag}</span>
              <span aria-hidden className={`transition-transform duration-300 ${open === i ? "rotate-180" : ""}`}>▼</span>
            </button>
          </h3>
          <motion.div id={`a${i}`} role="region" aria-labelledby={`q${i}`} initial={false} animate={open === i ? { height: "auto", opacity: 1, visibility: "visible" } : { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
            <p className="copy half max-w-[60ch] px-2.5 pb-6 pt-4 min-[810px]:px-0">{item.answer}</p>
          </motion.div>
        </li>
      ))}
    </ul>
  );
}

export function Testimonials({ items, left, right, heading }: { items: { quote: string; name: string; role: string; photo: Img | null }[]; left: string; right: string; heading: string }) {
  const [at, setAt] = useState(0);
  const item = items[at % items.length];
  const many = items.length > 1;
  const next = () => many && setAt((n) => (n + 1) % items.length);
  return (
    <section className="relative bg-black text-white">
      <CursorArea label={many ? "Next" : undefined} className={many ? "min-[810px]:cursor-none" : ""}>
        <div onClick={next} className="wrap relative flex min-h-[100svh] flex-col items-center justify-center gap-14 py-24 text-center">
          <p className="label absolute left-2.5 top-10 min-[810px]:top-[30%]">{left}</p><p className="label absolute right-2.5 top-10 min-[810px]:top-[30%]">{right}</p>
          <h2 className="display">{heading}</h2>
          <div aria-live="polite" className="min-h-[220px]">
            <AnimatePresence mode="wait">
              <motion.figure key={at} exit={{ opacity: 0, filter: "blur(10px)", transition: { duration: 0.3 } }} className="flex flex-col items-center gap-8">
                <blockquote className="copy max-w-[46ch]">“<span className="sr-only">{item.quote}</span><span aria-hidden>{item.quote.split(" ").map((w, i) => (
                  <motion.span key={i} className="inline-block whitespace-pre" initial={{ opacity: 0, filter: "blur(10px)", y: 6 }} whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.025 }}>{w} </motion.span>
                ))}</span>”</blockquote>
                <motion.figcaption initial={{ opacity: 0, filter: "blur(10px)" }} whileInView={{ opacity: 1, filter: "blur(0px)" }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }} className="label flex flex-col items-center gap-1">
                  {item.photo && <Pic img={item.photo} sizes="128px" className="mb-3 h-14 w-14 object-cover" />}
                  <span>{item.name}</span><span className="text-neutral-400">{item.role}</span>
                </motion.figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          {many && <RollButton text="Next" type="button" onClick={(e) => { e.stopPropagation(); next(); }} />}
        </div>
      </CursorArea>
    </section>
  );
}

function Stacked({ index, count, progress, children }: { index: number; count: number; progress: ReturnType<typeof useScroll>["scrollYProgress"]; children: React.ReactNode }) {
  const local = useTransform(progress, (p) => Math.min(1, Math.max(0, index === count - 1 ? 0 : p * count - index)));
  const scale = useTransform(local, [0, 1], [1, 0.8]);
  const opacity = useTransform(local, [0, 0.8], [1, 0]);
  return <li className="sticky top-[62px] overflow-hidden bg-white min-[810px]:top-0 min-[810px]:h-screen"><motion.div style={{ scale, opacity }} className="h-full">{children}</motion.div></li>;
}

/** Stacked cards: each one shrinks and fades as the next slides over it. Full-screen from 810px up, content-sized on phones. */
export function Stack({ children }: { children: React.ReactNode[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  return <ul ref={ref} className="relative max-[809px]:space-y-9">{children.map((c, i) => <Stacked key={i} index={i} count={children.length} progress={scrollYProgress}>{c}</Stacked>)}</ul>;
}

const HEIGHTS = [440, 440, 240, 520, 330, 480];
export function PhotoStrip({ images }: { images: Img[] }) {
  if (!images.length) return null;
  return (
    <section aria-label="Pictures" className="relative overflow-hidden bg-white pb-32">
      <Strip images={images} seconds={90}>{(img, i, copy) => (
        <div key={i} className="w-[78vw] shrink-0 pr-1.5 min-[600px]:w-[356px]" style={{ height: HEIGHTS[i % HEIGHTS.length] }}><Pic img={copy ? { ...img, alt: "" } : img} sizes="(min-width: 600px) 356px, 78vw" className="h-full w-full object-cover" /></div>
      )}</Strip>
    </section>
  );
}
