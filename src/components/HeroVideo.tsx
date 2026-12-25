"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const MASK_RADIAL = "radial-gradient(ellipse 82% 86% at 50% 50%, black 58%, transparent 100%)";

/**
 * One-screen hero, nothing cropped:
 * - Left: headline (silver gradient), tagline, glass search, stats.
 * - Right: the FULL 16:9 film frame inside an exact 16:9 box — every
 *   pixel of the video is visible, edges faded into black by a radial
 *   mask so it blends instead of sitting in a hard rectangle.
 * Mobile stacks copy first, film below.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const contentOpacity = useTransform(scrollY, [0, 520], [1, 0.35]);
  const contentY = useTransform(scrollY, [0, 520], [0, -28]);
  const videoY = useTransform(scrollY, [0, 700], [0, -16]);

  useEffect(() => {
    if (reduce) videoRef.current?.pause();
  }, [reduce]);

  return (
    <section className="relative overflow-hidden bg-black text-white" aria-label="Introduction">
      <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-white/[0.04] blur-[110px]" aria-hidden />
      <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-white/[0.05] blur-[100px]" aria-hidden />

      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1440px] items-center gap-12 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8 lg:pb-20">
        <motion.div className="will-transform order-1 w-full max-w-[560px]" style={reduce ? undefined : { opacity: contentOpacity, y: contentY }}>
          {children}
        </motion.div>

        <motion.div
          className="will-transform relative order-2 mx-auto aspect-video w-full max-w-[860px] lg:mx-0 lg:justify-self-end"
          style={reduce ? undefined : { y: videoY }}
          aria-hidden
        >
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ WebkitMaskImage: MASK_RADIAL, maskImage: MASK_RADIAL }}
            autoPlay muted loop playsInline preload="metadata"
            poster="/hero-poster.jpg"
            aria-hidden tabIndex={-1}
          >
            <source src="/hero-v2.mp4" type="video/mp4" />
          </video>
        </motion.div>
      </div>
    </section>
  );
}
