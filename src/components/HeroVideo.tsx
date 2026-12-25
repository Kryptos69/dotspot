"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const MASK_BOTTOM = "linear-gradient(to bottom, black 34%, transparent 78%)";

/**
 * Full-screen hero film: the Dotspot film fills the entire hero viewport
 * edge-to-edge. Its bottom dissolves into black (mask + gradients) and the
 * tagline/search sit anchored at the bottom over that fade — readable over
 * the film, revealed with a soft drift as you scroll. 1440p120 loop, no
 * white end-card, transform/opacity-only motion.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const videoScale = useTransform(scrollY, [0, 800], [1.05, 1.16]);
  const contentOpacity = useTransform(scrollY, [0, 520], [1, 0.35]);
  const contentY = useTransform(scrollY, [0, 520], [0, -36]);

  useEffect(() => {
    if (reduce) videoRef.current?.pause();
  }, [reduce]);

  return (
    <section className="relative overflow-hidden bg-black text-white" aria-label="Introduction">
      <motion.div className="will-transform absolute inset-0" style={reduce ? undefined : { scale: videoScale }} aria-hidden>
        <video
          ref={videoRef}
          className="h-full w-full object-cover object-[center_35%]"
          style={{ WebkitMaskImage: MASK_BOTTOM, maskImage: MASK_BOTTOM }}
          autoPlay muted loop playsInline preload="metadata"
          poster="/hero-poster.jpg"
          aria-hidden tabIndex={-1}
        >
          <source src="/hero-v2.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* Legibility gradients: top shade + deep bottom fade into black */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-black via-black/75 to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black/45 to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black/45 to-transparent" aria-hidden />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-4xl flex-col items-center justify-end px-5 pb-20 pt-40 text-center sm:px-8">
        <motion.div className="will-transform w-full" style={reduce ? undefined : { opacity: contentOpacity, y: contentY }}>
          {children}
        </motion.div>
      </div>
    </section>
  );
}
