"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { ReactNode } from "react";

const MASK = "linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)";

/**
 * Blended hero film: the Dotspot v2 motion film (1440p120) sits behind the
 * headline as an ambient layer. Its edges are masked into the black hero
 * background, and a black gradient keeps type perfectly legible while the
 * film's scenes drift behind at reduced opacity. Scroll-linked motion uses
 * transform/opacity only.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 520], [1, 0.2]);
  const y = useTransform(scrollY, [0, 520], [0, -48]);
  const videoScale = useTransform(scrollY, [0, 800], [1.08, 1.18]);

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-black text-white" aria-label="Introduction">
      <motion.div className="will-transform absolute inset-0" style={reduce ? undefined : { scale: videoScale }} aria-hidden>
        <video
          className="h-full w-full object-cover opacity-45"
          style={{ WebkitMaskImage: MASK, maskImage: MASK }}
          autoPlay muted loop playsInline preload="metadata"
          poster="/hero-poster.jpg"
          aria-hidden tabIndex={-1}
        >
          <source src="/hero-v2.mp4" type="video/mp4" />
        </video>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/85" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_45%,transparent_0%,rgba(0,0,0,0.55)_100%)]" aria-hidden />

      <motion.div className="will-transform relative z-10 mx-auto w-full max-w-5xl px-5 pb-28 pt-36 text-center sm:px-8" style={reduce ? undefined : { opacity, y }}>
        {children}
      </motion.div>
    </section>
  );
}
