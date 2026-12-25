"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Right-full-screen film, fading left:
 * - The film fills the whole hero (edge-to-edge, full height) anchored right.
 * - A left→right black gradient makes the LEFT side solid black while the
 *   RIGHT stays fully visible — the film melts away behind the copy zone,
 *   no border or rectangle edge anywhere.
 * - Headline + glass search + stats live on the left, over solid black,
 *   completely clear of the moving film.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();
  const videoScale = useTransform(scrollY, [0, 700], [1.04, 1.12]);
  const contentOpacity = useTransform(scrollY, [0, 520], [1, 0.3]);
  const contentY = useTransform(scrollY, [0, 520], [0, -28]);

  useEffect(() => {
    if (reduce) videoRef.current?.pause();
  }, [reduce]);

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-black text-white" aria-label="Introduction">
      {/* Film — full screen, anchored right */}
      <motion.div className="will-transform absolute inset-0" style={reduce ? undefined : { scale: videoScale }} aria-hidden>
        <video
          ref={videoRef}
          className="h-full w-full object-cover object-[78%_center]"
          autoPlay muted loop playsInline preload="metadata"
          poster="/hero-poster.jpg"
          aria-hidden tabIndex={-1}
        >
          <source src="/hero-v2.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* Fade: solid black on the left → transparent on the right (film stays clear there) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(to right, black 0%, black 44%, rgba(0,0,0,0.72) 64%, transparent 88%)" }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-black/55 lg:hidden" aria-hidden />

      {/* Copy on the left, over solid black */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center px-5 py-32 sm:px-8 lg:grid-cols-2">
        <motion.div className="will-transform w-full max-w-xl" style={reduce ? undefined : { opacity: contentOpacity, y: contentY }}>
          {children}
        </motion.div>
        <div className="hidden lg:block" aria-hidden />
      </div>
    </section>
  );
}
