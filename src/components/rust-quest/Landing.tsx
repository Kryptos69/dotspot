"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PATHS } from "@/lib/rust-quest/data";

const ease = [0.22, 1, 0.36, 1] as const;

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Zo-style paper circuit: discs of work travel a track through labelled stations. */
function Circuit() {
  const reduce = useReducedMotion();
  const stations = ["Lesson", "Editor", "Compile", "Tests", "Progress"];
  return (
    <div className="relative mx-auto w-full max-w-[1060px] px-6" aria-hidden="true">
      <svg viewBox="0 0 1000 150" className="w-full" role="img" aria-label="A paper track where a lesson passes the editor, compiler, tests and progress stations.">
        <defs>
          <pattern id="paper-grain" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.7" fill="#232221" opacity="0.05" />
          </pattern>
        </defs>
        {/* track */}
        <line x1="40" y1="86" x2="960" y2="86" stroke="#D8D0BE" strokeWidth="10" strokeLinecap="round" />
        <line x1="40" y1="86" x2="960" y2="86" stroke="#232221" strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
        {/* stations */}
        {stations.map((s, i) => {
          const x = 110 + i * 195;
          return (
            <g key={s}>
              <circle cx={x} cy={86} r="17" fill="#EFE9DF" stroke="#232221" strokeOpacity="0.4" strokeWidth="1.2" />
              <circle cx={x} cy={86} r="17" fill="url(#paper-grain)" />
              <text x={x} y={128} textAnchor="middle" fontSize="13" fill="#625D58" fontFamily="var(--font-jetbrains), monospace">
                {s}
              </text>
              <text x={x} y={52} textAnchor="middle" fontSize="11" fill="#9A937F" fontFamily="var(--font-jetbrains), monospace">
                0{i + 1}
              </text>
            </g>
          );
        })}
        {/* travelling discs */}
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} r="9" fill="#232221">
            {!reduce && (
              <animateMotion
                dur="11s"
                begin={`${i * -2.75}s`}
                repeatCount="indefinite"
                path="M 40 86 L 960 86"
                calcMode="linear"
              />
            )}
            {reduce && <animate attributeName="cx" values="40;960" dur="11s" repeatCount="indefinite" />}
            <animate attributeName="cy" values="86;86" dur="1s" repeatCount="indefinite" />
          </circle>
        ))}
        {[0, 1].map((i) => (
          <circle key={`b${i}`} r="6" fill="#B7AE97" stroke="#232221" strokeOpacity="0.3">
            {!reduce && (
              <animateMotion dur="11s" begin={`${i * -5.5 - 1.4}s`} repeatCount="indefinite" path="M 40 86 L 960 86" calcMode="linear" />
            )}
          </circle>
        ))}
      </svg>
    </div>
  );
}

const PRIMITIVES = [
  { n: "01", title: "Interactive editor", body: "Monaco under the hood, a Rust toolchain behind it. Edit, compile and run without leaving the lesson." },
  { n: "02", title: "Guided paths", body: "Four sequenced modules from first variables to traits — each lesson unlocks the next, like a syllabus with memory." },
  { n: "03", title: "Compiler-grade feedback", body: "Real rustc-shaped diagnostics: line numbers, the error, and the fix. Quiet when it passes, exact when it doesn't." },
  { n: "04", title: "Challenges & tests", body: "Small problems with starter code, constraints and test results. Hints cost XP; solving cleanly earns it." },
  { n: "05", title: "Ownership visualiser", body: "Stack slots, heap allocations and drop — drawn precisely, stepped through at your pace." },
  { n: "06", title: "Streaks & mastery", body: "Progress you can see at a glance: lessons done, challenge XP, and skill mastery per module. No noise beyond that." },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-paper-bg font-geist text-paper-ink antialiased selection:bg-paper-ink selection:text-paper-bg">
      {/* ---------- Header (Zo: h-16, max-w-6xl, border-b) ---------- */}
      <header className="sticky top-0 z-50 border-b border-paper-line bg-paper-bg/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-6 sm:gap-8">
          <Link href="/rust-quest" className="flex items-center gap-2" aria-label="Rust Quest home">
            <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-paper-ink font-mono text-[13px] font-bold text-paper-bg">R</span>
            <span className="text-[17px] font-semibold tracking-[-0.02em]">Rust Quest</span>
          </Link>
          <nav className="hidden items-center gap-6 text-[15px] text-paper-graphite sm:flex" aria-label="Primary">
            <a href="#paths" className="transition-colors hover:text-paper-ink">Paths</a>
            <a href="#workspace" className="transition-colors hover:text-paper-ink">Workspace</a>
            <a href="#how" className="transition-colors hover:text-paper-ink">How it works</a>
            <a href="#pricing" className="transition-colors hover:text-paper-ink">Pricing</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/rust-quest/app" className="hidden min-h-11 items-center rounded-lg border border-paper-ink/25 px-4 text-sm font-medium transition-colors hover:bg-paper-bone sm:inline-flex">
              Sign in
            </Link>
            <Link href="/rust-quest/app" className="inline-flex min-h-11 items-center rounded-lg border border-paper-ink bg-paper-ink px-4 text-sm font-medium text-paper-bg transition-colors hover:bg-paper-ink/88">
              Start learning
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ---------- Hero (Zo: centred, max-w-800 display, max-w-600 body) ---------- */}
        <section className="flex flex-col gap-12 pb-4 pt-24 max-md:gap-8 max-md:pt-14">
          <div className="flex flex-col items-center gap-6 px-[clamp(20px,5vw,72px)] text-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}
              className="rounded-full border border-paper-line bg-paper-bone/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-paper-graphite"
            >
              Rust, taught like documentation — practised like a lab
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08, ease }}
              className="max-w-[800px] text-balance text-[clamp(38px,6vw,64px)] font-medium leading-[1.06] tracking-[-0.03em]"
            >
              Learn Rust by building, in your browser.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.16, ease }}
              className="max-w-[600px] text-[17px] leading-relaxed text-paper-graphite"
            >
              A guided path through ownership, borrowing and traits — with a real editor,
              real compiler feedback and challenges that check your code. No setup, no slogans.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.24, ease }}
              className="mt-2 grid w-fit gap-3 max-sm:min-w-[220px] sm:grid-cols-2"
            >
              <Link href="/rust-quest/app" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-paper-ink bg-paper-ink px-5 text-sm font-medium text-paper-bg transition-colors hover:bg-paper-ink/88">
                Get started <ArrowRight size={15} />
              </Link>
              <Link href="/rust-quest/app/playground" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-paper-ink/25 px-5 text-sm font-medium transition-colors hover:bg-paper-bone">
                Open the playground
              </Link>
            </motion.div>
            <p className="font-mono text-[11.5px] text-paper-graphite/70">14 lessons · 4 modules · free to start · no install</p>
          </div>

          <Reveal>
            <Circuit />
          </Reveal>
        </section>

        {/* ---------- Workspace primitives (Zo sections: title-2 + body-lg centred) ---------- */}
        <section id="workspace" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
          <Reveal>
            <h2 className="mx-auto max-w-[800px] text-center text-[clamp(26px,4vw,38px)] font-medium leading-[1.15] tracking-[-0.02em]">
              Everything a lesson needs, in one workspace
            </h2>
            <p className="mx-auto mt-5 max-w-[600px] text-center text-[16.5px] leading-relaxed text-paper-graphite">
              Reading, coding, compiling and checking — arranged so each step is next to the last,
              instead of scattered across tabs and terminals.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <dl className="mx-auto mt-14 max-w-3xl divide-y divide-paper-line border-y border-paper-line">
              {PRIMITIVES.map((p) => (
                <div key={p.n} className="grid gap-2 py-5 sm:grid-cols-[56px_220px_1fr] sm:gap-6">
                  <dt className="contents">
                    <span className="font-mono text-[12px] text-paper-graphite/60">{p.n}</span>
                    <span className="text-[15px] font-medium tracking-[-0.01em]">{p.title}</span>
                  </dt>
                  <dd className="max-w-[52ch] text-[14.5px] leading-relaxed text-paper-graphite">{p.body}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        {/* ---------- Paths (TryHackMe-style catalogue, restrained) ---------- */}
        <section id="paths" className="scroll-mt-20 border-y border-paper-line bg-paper-bone/40">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <Reveal>
              <h2 className="mx-auto max-w-[800px] text-center text-[clamp(26px,4vw,38px)] font-medium leading-[1.15] tracking-[-0.02em]">
                Go from first variable <span className="whitespace-nowrap">to traits</span>
              </h2>
              <p className="mx-auto mt-5 max-w-[600px] text-center text-[16.5px] leading-relaxed text-paper-graphite">
                Four sequenced paths. Enrol in one, finish its lessons in order, and each
                challenge builds on the last — the same lab structure that works for security training, applied to Rust.
              </p>
            </Reveal>
            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-paper-line bg-paper-line sm:grid-cols-2">
              {PATHS.map((m, i) => (
                <Reveal key={m.id} delay={i * 0.06} className="h-full">
                  <article className="flex h-full flex-col bg-paper-bg px-6 py-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-paper-graphite">
                      {m.difficulty} · {m.lessons.length} lessons
                    </p>
                    <h3 className="mt-2 text-[18px] font-medium tracking-[-0.01em]">{m.title}</h3>
                    <p className="mt-1.5 flex-1 text-[14px] leading-relaxed text-paper-graphite">{m.description}</p>
                    <ul className="mt-4 space-y-1.5 border-t border-paper-line pt-4">
                      {m.lessons.slice(0, 3).map((l) => (
                        <li key={l.id} className="flex items-center gap-2 text-[13px] text-paper-graphite">
                          <Check size={13} className="text-paper-ink/60" /> {l.title}
                          <span className="ml-auto font-mono text-[11px]">{l.xp} XP</span>
                        </li>
                      ))}
                      {m.lessons.length > 3 && (
                        <li className="pl-5 font-mono text-[11px] text-paper-graphite/70">+ {m.lessons.length - 3} more</li>
                      )}
                    </ul>
                    <Link href="/rust-quest/app" className="group mt-5 inline-flex items-center gap-1 text-[13.5px] font-medium">
                      Enrol in path
                      <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
          <Reveal>
            <h2 className="mx-auto max-w-[800px] text-center text-[clamp(26px,4vw,38px)] font-medium leading-[1.15] tracking-[-0.02em]">
              Read. Run. Fix. Continue.
            </h2>
          </Reveal>
          <div className="mx-auto mt-12 grid max-w-4xl gap-10 text-left sm:grid-cols-3">
            {[
              { n: "01", t: "Read the lesson", b: "Short, edited explanations — the way good technical docs are written. One concept at a time." },
              { n: "02", t: "Run it yourself", b: "The editor sits beside the text. Change a line, break the borrow checker, read exactly why it failed." },
              { n: "03", t: "Prove it", b: "A challenge with tests at the end of each module turns reading into a skill you can measure." },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <p className="font-mono text-[12px] text-paper-graphite/60">{s.n}</p>
                <h3 className="mt-2 text-[16px] font-medium">{s.t}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-paper-graphite">{s.b}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mx-auto mt-16 grid max-w-3xl grid-cols-2 divide-x divide-paper-line border-y border-paper-line text-center sm:grid-cols-4">
              {[["14", "lessons"], ["20+", "challenges"], ["6d", "avg. streak"], ["0", "installs"]].map(([v, l]) => (
                <div key={l} className="px-4 py-5">
                  <p className="text-[22px] font-medium tracking-[-0.02em]">{v}</p>
                  <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wide text-paper-graphite">{l}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ---------- Pricing / CTA ---------- */}
        <section id="pricing" className="scroll-mt-20 border-t border-paper-line">
          <div className="mx-auto max-w-6xl px-6 py-24 text-center">
            <Reveal>
              <h2 className="mx-auto max-w-[700px] text-balance text-[clamp(28px,4.5vw,44px)] font-medium leading-[1.12] tracking-[-0.02em]">
                Start free. Stay because it works.
              </h2>
              <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-relaxed text-paper-graphite">
                Foundations and Ownership are free. Pro unlocks every path, challenge and
                the full visualiser library — one price, no tiers inside tiers.
              </p>
              <div className="mt-8 grid w-fit gap-3 max-sm:min-w-[220px] max-sm:mx-auto sm:grid-cols-2">
                <Link href="/rust-quest/app" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-paper-ink bg-paper-ink px-5 text-sm font-medium text-paper-bg transition-colors hover:bg-paper-ink/88">
                  Start learning free <ArrowRight size={15} />
                </Link>
                <Link href="/rust-quest/app/challenges" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-paper-ink/25 px-5 text-sm font-medium transition-colors hover:bg-paper-bone">
                  Try a challenge
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-paper-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-paper-ink font-mono text-[11px] font-bold text-paper-bg">R</span>
              <span className="text-[15px] font-semibold tracking-[-0.02em]">Rust Quest</span>
            </p>
            <p className="mt-3 max-w-[34ch] text-[13px] leading-relaxed text-paper-graphite">
              A focused environment for learning Rust — lessons, labs and challenges in one workspace.
            </p>
          </div>
          {[
            { h: "Product", links: [["Paths", "#paths"], ["Workspace", "#workspace"], ["Playground", "/rust-quest/app/playground"], ["Challenges", "/rust-quest/app/challenges"]] },
            { h: "Learn", links: [["Dashboard", "/rust-quest/app"], ["Ownership lesson", "/rust-quest/app/lesson"], ["Visualiser", "/rust-quest/app/visualiser"]] },
            { h: "Company", links: [["About", "#how"], ["Pricing", "#pricing"]] },
          ].map((col) => (
            <nav key={col.h} aria-label={col.h}>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-paper-graphite">{col.h}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-[13.5px] text-paper-graphite transition-colors hover:text-paper-ink">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-paper-line">
          <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-6 py-5 font-mono text-[11px] text-paper-graphite/70">
            © 2026 Rust Quest · Built for learners, checked by rustc.
            <span className="ml-auto">Design after Zo Computer&apos;s paper system · paths after guided-lab platforms</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
