"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Split hero: copy + search on the left, the Dotspot film on the right in a
 * true 16:9 frame (no crop-zoom). The film's left/top/bottom edges fade into
 * the black background (mask + gradient overlays) so it blends, not boxes.
 * On mobile it stacks under the copy at full width.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 520], [1, 0.25]);
  const y = useTransform(scrollY, [0, 520], [0, -36]);
  const videoScale = useTransform(scrollY, [0, 800], [1.02, 1.1]);
  const videoY = useTransform(scrollY, [0, 800], [0, -18]);

  return (
    <section className="relative overflow-hidden bg-black text-white" aria-label="Introduction">
      <div className="mx-auto grid min-h-[100svh] w-full max-w-[1500px] items-center gap-10 px-5 pb-20 pt-28 sm:px-8 lg:grid-cols-[0.8fr_1.45fr] lg:gap-2 lg:pb-24">
        <motion.div className="will-transform relative z-10 w-full max-w-[560px]" style={reduce ? undefined : { opacity, y }}>
          {children}
        </motion.div>

        <motion.div
          className="will-transform relative mx-auto aspect-video w-full max-w-[1040px] lg:mx-0 lg:justify-self-end"
          style={reduce ? undefined : { scale: videoScale, y: videoY }}
          aria-hidden
        >
          <video
            className="h-full w-full object-cover brightness-110"
            style={{
              WebkitMaskImage: "radial-gradient(ellipse 78% 82% at 54% 50%, black 52%, transparent 100%)",
              maskImage: "radial-gradient(ellipse 78% 82% at 54% 50%, black 52%, transparent 100%)",
            }}
            autoPlay muted loop playsInline preload="metadata"
            poster="/hero-poster.jpg"
            aria-hidden tabIndex={-1}
          >
            <source src="/hero-v2.mp4" type="video/mp4" />
          </video>
          {/* edge melts */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-36 bg-gradient-to-l from-black/80 to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}
