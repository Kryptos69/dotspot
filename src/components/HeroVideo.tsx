"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const MASK_BOTTOM = "linear-gradient(to bottom, black 60%, transparent 100%)";

/**
 * One-screen hero: film fills the top of the viewport and fades out;
 * headline + glass search + stats sit directly below it on solid black —
 * video, text, and search are all visible together in the first screen.
 * On shorter screens the section simply grows and scrolls naturally.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const videoScale = useTransform(scrollY, [0, 700], [1.05, 1.14]);
  const videoY = useTransform(scrollY, [0, 700], [0, -20]);
  const contentOpacity = useTransform(scrollY, [0, 520], [1, 0.3]);
  const contentY = useTransform(scrollY, [0, 520], [0, -28]);

  useEffect(() => {
    if (reduce) videoRef.current?.pause();
  }, [reduce]);

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-black text-white" aria-label="Introduction">
      {/* Film — top of the hero screen, fading out before the copy zone */}
      <div className="relative min-h-[300px] flex-1" aria-hidden>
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
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black to-transparent" />
      </div>

      {/* Copy zone — headline, search, stats: all on solid black, same screen */}
      <div className="relative z-10 mx-auto w-full max-w-4xl flex-none px-5 pb-14 pt-2 text-center sm:px-8">
        <motion.div className="will-transform w-full" style={reduce ? undefined : { opacity: contentOpacity, y: contentY }}>
          {children}
        </motion.div>
      </div>
    </section>
  );
}
