"use client";

import Lenis from "lenis";
import { MotionConfig, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Img } from "@/lib/content";

export const EASE = [0.22, 1, 0.36, 1] as const;

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const lenis = useRef<Lenis>(null);
  const path = usePathname();
  useEffect(() => {
    if (reduced) return;
    const instance = new Lenis({ lerp: 0.1, autoRaf: true, anchors: true });
    lenis.current = instance;
    return () => {
      instance.destroy();
      lenis.current = null;
    };
  }, [reduced]);
  // Drop leftover momentum from the previous page.
  useEffect(() => lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true }), [path]);
  const first = useRef(path);
  useEffect(() => {
    const done = () => (document.documentElement.dataset.visited = "");
    if (first.current !== path) done();
    const timer = setTimeout(done, 4000);
    return () => clearTimeout(timer);
  }, [path]);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Lines({ text, as = "h2", className = "", now }: { text: string; as?: "h1" | "h2" | "p"; className?: string; now?: boolean }) {
  const Tag = motion[as];
  const run = now ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.3 } };
  return (
    <Tag className={className} initial="hide" {...run} transition={{ staggerChildren: 0.08 }}>
      {text.split("\n").map((line, i) => (
        <span className="mask" key={i}>
          <motion.span className="rv" variants={{ hide: { y: "110%" }, show: { y: 0, transition: { duration: 0.9, ease: EASE, delay: i * 0.08 } } }}>{line}</motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function Rise({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={`rv ${className ?? ""}`} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.7, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

export function RollText({ text }: { text: string }) {
  return (
    <>
      <i aria-hidden>[</i>
      <b aria-hidden>{[...text].map((c, i) => <span key={i} data-c={c} style={{ "--i": i } as React.CSSProperties}>{c}</span>)}</b>
      <span className="sr-only">{text}</span>
      <i aria-hidden>]</i>
    </>
  );
}
export const RollLink = ({ href, text, className = "" }: { href: string; text: string; className?: string }) => (
  <Link href={href} className={`roll label ${className}`}><RollText text={text} /></Link>
);
export const RollButton = ({ text, ...rest }: { text: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...rest} className={`roll label ${rest.className ?? ""}`}><RollText text={text} /></button>
);

export function Pic({ img, sizes, className, priority }: { img: Img; sizes: string; className?: string; priority?: boolean }) {
  return <Image src={img.url} alt={img.alt} width={img.width} height={img.height} sizes={sizes} className={className} draggable={false} {...(priority ? { loading: "eager" as const } : {})} />;
}

/** Replaces the pointer with a label, or with a picture, inside its children. Mouse only. */
export function CursorArea({ label, img, children, className }: { label?: string; img?: Img | null; children: React.ReactNode; className?: string }) {
  const [on, setOn] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 500, damping: 60 });
  const sy = useSpring(y, { stiffness: 500, damping: 60 });
  return (
    <div className={className}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        x.set(e.clientX);
        y.set(e.clientY);
        if (!on) {
          sx.jump(e.clientX);
          sy.jump(e.clientY);
          setOn(true);
        }
      }}
      onPointerLeave={() => setOn(false)}>
      {children}
      {on && (img || label) && (
        <motion.div aria-hidden style={{ x: sx, y: sy }} className={`pointer-events-none fixed left-0 top-0 z-40 ${img ? "" : "mix-blend-difference"}`}>
          {img ? <motion.div key={img.url} initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} transition={{ duration: 0.4, ease: EASE }} className="ml-4 mt-4 w-64"><Pic img={img} sizes="256px" className="h-auto w-full" /></motion.div>
            : <span className="label block translate-x-3 translate-y-2 text-white">[{label}]</span>}
        </motion.div>
      )}
    </div>
  );
}
