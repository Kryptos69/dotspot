"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const MASK_BOTTOM = "linear-gradient(to bottom, black 62%, transparent 100%)";

/**
 * Hero film, properly separated from copy:
 * - The film fills the TOP of the hero edge-to-edge and fades out before
 *   the text zone begins — no scene ever plays behind the headline.
 * - Tagline + search sit below on solid black, revealed on scroll.
 * 1440p120 loop without the white end-card; transform/opacity-only motion.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const videoScale = useTransform(scrollY, [0, 700], [1.04, 1.12]);
  const videoY = useTransform(scrollY, [0, 700], [0, -24]);

  useEffect(() => {
    if (reduce) videoRef.current?.pause();
  }, [reduce]);

  return (
    <section className="relative overflow-hidden bg-black text-white" aria-label="Introduction">
      {/* Film across the top — full bleed, fading out before the copy zone */}
      <div className="relative h-[56svh] min-h-[320px] lg:h-[64svh]" aria-hidden>
        <motion.div className="will-transform absolute inset-0" style={reduce ? undefined : { scale: videoScale, y: videoY }}>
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
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
      </div>

      {/* Copy zone — solid black, nothing moving behind the text */}
      <div className="relative z-10 mx-auto -mt-6 w-full max-w-4xl px-5 pb-24 text-center sm:px-8">
        {children}
      </div>
    </section>
  );
}
