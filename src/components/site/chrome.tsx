"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Img } from "@/lib/content";
import { EASE, Pic } from "./motion";

const tick = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
export function Clock({ timezone }: { timezone: string }) {
  const second = useSyncExternalStore(tick, () => Math.floor(Date.now() / 1000), () => 0);
  const text = second
    ? new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "shortOffset" }).format(second * 1000)
    : "--:--:--";
  return <span className="tabular-nums">{text}</span>;
}

const MENU = [["/", "Home"], ["/about", "About"], ["/books", "Books"], ["/articles", "Articles"], ["/photographs", "Photographs"], ["/collab", "Collab"]] as const;

export function Nav({ brand, logo, location, timezone, counts }: { brand: string; logo: Img | null; location: string; timezone: string; counts: Record<string, number> }) {
  const path = usePathname();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 80);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const link = ([href, text]: readonly [string, string]) => (
    <Link key={href} href={href} className="navlink" aria-current={(href === "/" ? path === "/" : path.startsWith(href)) ? "page" : undefined} onClick={() => setOpen(false)}>{text}{counts[href] ? <span className="pl-0.5">[{counts[href]}]</span> : null}</Link>
  );
  return (
    <>
      <motion.header onFocusCapture={() => setHidden(false)} animate={{ y: hidden && !open ? "-110%" : 0 }} transition={{ duration: 0.4, ease: [0.44, 0, 0.56, 1] }} className="wrap fixed inset-x-0 top-0 z-50 grid grid-cols-2 pt-2.5 text-white mix-blend-difference">
        <Link href="/" aria-label={`${brand}, home`} className="w-fit text-[36px] font-medium uppercase leading-[0.8] tracking-[-0.07em]" onClick={() => setOpen(false)}>
          {logo ? <Pic img={logo} sizes="200px" className="h-7 w-auto" priority /> : brand}
        </Link>
        <nav aria-label="Main" className="label hidden justify-between gap-3 font-medium min-[810px]:flex">
          {[0, 2, 4].map((i) => <div key={i}>{MENU.slice(i, i + 2).map(link)}</div>)}
          <div className="whitespace-nowrap text-right max-[959px]:hidden"><Clock timezone={timezone} /><br />{location}</div>
        </nav>
        <button type="button" className="label justify-self-end self-start py-2 min-[810px]:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>[ {open ? "Close" : "Menu"} ]</button>
      </motion.header>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Phone menu" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.5, ease: EASE }} className="wrap fixed inset-0 z-40 flex flex-col justify-end bg-black pb-6 text-white min-[810px]:hidden">
            {MENU.map(([href, text], i) => (
              <span className="mask" key={href}><motion.span initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.06 }}>
                <Link href={href} className="block text-[clamp(40px,13.5vw,64px)] font-medium uppercase leading-none tracking-[-0.05em]" onClick={() => setOpen(false)}>{text}</Link>
              </motion.span></span>
            ))}
            <p className="label mt-8"><Clock timezone={timezone} /><br />{location}</p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

/** The brand name set as wide as the page, whatever its length. */
export function Wordmark({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number>();
  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !word.current) return;
      const now = parseFloat(getComputedStyle(word.current).fontSize);
      setSize((box.current.clientWidth / word.current.getBoundingClientRect().width) * now * 0.995);
    };
    fit();
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, [text]);
  return (
    <motion.div ref={box} aria-hidden className="overflow-hidden" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
      <span ref={word} className="inline-block whitespace-nowrap font-semibold uppercase leading-[0.78] tracking-[-0.05em]" style={{ fontSize: size ?? `${150 / Math.max(text.length, 1)}vw`, paddingBlock: "0.02em" }}>
        {[...text].map((c, i) => (
          <motion.span key={i} className="rv inline-block whitespace-pre" variants={{ hide: { y: "105%" }, show: { y: 0, transition: { duration: 1, ease: EASE, delay: i * 0.05 } } }}>{c}</motion.span>
        ))}
      </span>
    </motion.div>
  );
}
