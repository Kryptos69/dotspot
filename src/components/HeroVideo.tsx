"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const MASK_RADIAL = "radial-gradient(ellipse 88% 88% at 50% 42%, black 62%, transparent 100%)";

/**
 * Top film, filled to the screen, nothing cropped, no borders:
 * - The film spans the full width in its exact 16:9 ratio
 *   (height = min(100svh, 56.25vw)) so the ENTIRE frame is always visible.
 * - A radial mask fades every edge into the black background — the film
 *   melts into the page instead of sitting in a rectangle.
 * - Headline + glass search + stats sit below on solid black and reveal
 *   on scroll (HeroLine whileInView), untouched by the film.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const videoY = useTransform(scrollY, [0, 700], [0, -24]);
  const contentY = useTransform(scrollY, [300, 700], [24, 0]);

  useEffect(() => {
    if (reduce) videoRef.current?.pause();
  }, [reduce]);

  return (
    <section className="relative overflow-hidden bg-black text-white" aria-label="Introduction">
      {/* Film across the top — full width, exact ratio, edge-faded (no border) */}
      <div className="relative h-[min(100svh,56.25vw)] min-h-[300px] w-full" aria-hidden>
        <motion.div className="will-transform absolute inset-0" style={reduce ? undefined : { y: videoY }}>
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            style={{ WebkitMaskImage: MASK_RADIAL, maskImage: MASK_RADIAL }}
            autoPlay muted loop playsInline preload="metadata"
            poster="/hero-poster.jpg"
            aria-hidden tabIndex={-1}
          >
            <source src="/hero-v2.mp4" type="video/mp4" />
          </video>
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black to-transparent" />
      </div>

      {/* Copy below the film — revealed on scroll, on solid black */}
      <div className="relative z-10 mx-auto -mt-16 w-full max-w-4xl px-5 pb-24 text-center sm:px-8 lg:-mt-24">
        <motion.div className="will-transform w-full" style={reduce ? undefined : { y: contentY }}>
          {children}
        </motion.div>
      </div>
    </section>
  );
}
