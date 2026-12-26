"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Right-side film, ENTIRE frame visible:
 * - The video sits in an exact 16:9 box on the right — object-cover in a
 *   true-ratio box crops nothing, so every scene plays in full.
 * - Only the panel's far-left edge (18%) feather-fades into black and a
 *   soft radial edge melt removes any border — the film blends into the
 *   page without losing a single scene.
 * - Headline + glass search live on the left, in the same hero screen.
 * Mobile stacks copy first, film below at full width.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const contentOpacity = useTransform(scrollY, [0, 520], [1, 0.3]);
  const contentY = useTransform(scrollY, [0, 520], [0, -28]);
  const videoY = useTransform(scrollY, [0, 700], [0, -16]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduce) { v.pause(); return; }
    // Pause decoding when the hero is off-screen — biggest smoothness win.
    const io = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }); },
      { threshold: 0.05 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-black text-white" aria-label="Introduction">
      <div className="pointer-events-none absolute right-[8%] top-1/2 h-[420px] w-[560px] -translate-y-1/2 rounded-full bg-white/[0.04]" aria-hidden />

      <div className="relative z-10 mx-auto grid w-full max-w-[1640px] items-center gap-12 px-5 py-28 sm:px-8 lg:grid-cols-[0.8fr_1.35fr] lg:gap-4">
        <motion.div className="order-1 w-full max-w-[560px]" style={reduce ? undefined : { opacity: contentOpacity, y: contentY }}>
          {children}
        </motion.div>

        <motion.div
          className="relative order-2 mx-auto aspect-video w-full max-w-[1060px] lg:mx-0 lg:justify-self-end"
          style={reduce ? undefined : { y: videoY }}
          aria-hidden
        >
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover brightness-[1.06]"
            style={{
              WebkitMaskImage: "radial-gradient(ellipse 86% 88% at 52% 50%, black 60%, transparent 100%)",
              maskImage: "radial-gradient(ellipse 86% 88% at 52% 50%, black 60%, transparent 100%)",
            }}
            autoPlay muted loop playsInline preload="metadata"
            poster="/hero-poster.jpg"
            aria-hidden tabIndex={-1}
          >
            <source src="/hero-v2.mp4" type="video/mp4" />
          </video>
          {/* Feather every edge into the page — no border, small melt on the left */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[24%] bg-gradient-to-r from-black via-black/45 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[10%] bg-gradient-to-l from-black/60 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/80 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}
