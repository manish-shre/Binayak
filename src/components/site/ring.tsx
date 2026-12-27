"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect } from "react";
import type { Img } from "@/lib/content";
import { Pic } from "./motion";

/** Degrees the ring leans when the cursor is at the edge of the window. */
const LEAN = 63;

/** Twelve pages hinged on one tilted, turning spine. The whole ring leans toward the cursor. */
export function Ring({ images }: { images: Img[] }) {
  const reduced = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 400, damping: 40 });
  const rotateY = useSpring(0, { stiffness: 400, damping: 40 });
  useEffect(() => {
    if (reduced) return;
    const lean = (x: number, y: number) => {
      rotateX.set((0.5 - y / window.innerHeight) * 2 * LEAN);
      rotateY.set((x / window.innerWidth - 0.5) * 2 * LEAN);
    };
    const mouse = (e: MouseEvent) => lean(e.clientX, e.clientY);
    const touch = (e: TouchEvent) => lean(e.touches[0].clientX, e.touches[0].clientY);
    window.addEventListener("mousemove", mouse, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    return () => {
      window.removeEventListener("mousemove", mouse);
      window.removeEventListener("touchmove", touch);
    };
  }, [reduced, rotateX, rotateY]);

  if (!images.length) return null;
  return (
    <div aria-hidden className="ring-stage absolute inset-0 grid place-items-center">
      <motion.div className="ring-lean" style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        <div className="ring-tilt"><div className="ring-spin">
          {Array.from({ length: 12 }, (_, i) => <div key={i} className="ring-card" style={{ "--i": i } as React.CSSProperties}><Pic img={{ ...images[i % images.length], alt: "" }} sizes="320px" priority /></div>)}
        </div></div>
      </motion.div>
    </div>
  );
}
