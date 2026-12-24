"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Hero film treatment (Apple-style): headline on black first, then the
 * Dotspot motion film plays full-width beneath it. The film contains its
 * own UI scenes, so using it behind the headline made the two layers clash;
 * as a full-bleed reel under the copy it reads as a product film instead.
 * Web-optimised loop: 1080p60, <1MB, faded head/tail for a clean loop.
 * Scroll motion uses transform/opacity only (GPU-friendly).
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 480], [1, 0.25]);
  const y = useTransform(scrollY, [0, 480], [0, -44]);
  const videoScale = useTransform(scrollY, [0, 800], [1.04, 1.14]);

  return (
    <section className="relative overflow-hidden bg-black text-white" aria-label="Introduction">
      <motion.div className="will-transform relative z-10 mx-auto w-full max-w-5xl px-5 pb-14 pt-24 text-center sm:px-8 sm:pb-16 sm:pt-32" style={reduce ? undefined : { opacity, y }}>
        {children}
      </motion.div>

      <div className="relative" aria-hidden>
        <motion.div className="will-transform" style={reduce ? undefined : { scale: videoScale }}>
          <video
            className="h-[54vh] w-full object-cover sm:h-[72vh]"
            autoPlay muted loop playsInline preload="metadata"
            poster="/hero-poster.jpg"
            aria-hidden tabIndex={-1}
          >
            <source src="/hero.mp4" type="video/mp4" />
          </video>
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
      </div>
    </section>
  );
}
