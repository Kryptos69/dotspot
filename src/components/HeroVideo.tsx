"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const MASK_BOTTOM = "linear-gradient(to bottom, black 58%, transparent 100%)";

/**
 * Hero: the Dotspot film plays across the TOP of the hero, its bottom edge
 * dissolving into black. The tagline + search sit below/overlapping the
 * film's fade and reveal as you scroll into them. The white logo end-card
 * is trimmed from the loop — no white flash. 1440p120, transform-only motion.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const videoScale = useTransform(scrollY, [0, 700], [1.04, 1.14]);
  const videoOpacity = useTransform(scrollY, [0, 700], [1, 0.55]);

  useEffect(() => {
    if (reduce) videoRef.current?.pause();
  }, [reduce]);

  return (
    <section className="relative overflow-hidden bg-black text-white" aria-label="Introduction">
      {/* Film across the top, fading into the page */}
      <div className="relative mx-auto aspect-video w-full max-w-5xl px-4 sm:px-6" aria-hidden>
        <motion.div className="will-transform absolute inset-4 sm:inset-x-6 sm:inset-y-0" style={reduce ? undefined : { scale: videoScale, opacity: videoOpacity }}>
          <video
            ref={videoRef}
            className="h-full w-full object-cover object-[center_38%]"
            style={{ WebkitMaskImage: MASK_BOTTOM, maskImage: MASK_BOTTOM }}
            autoPlay muted loop playsInline preload="metadata"
            poster="/hero-poster.jpg"
            aria-hidden tabIndex={-1}
          >
            <source src="/hero-v2.mp4" type="video/mp4" />
          </video>
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-black/60 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-black/60 to-transparent" />
      </div>

      {/* Tagline + search revealed below the film */}
      <div className="relative z-10 mx-auto -mt-14 w-full max-w-4xl px-5 pb-24 text-center sm:px-8 lg:-mt-20">
        {children}
      </div>
    </section>
  );
}
