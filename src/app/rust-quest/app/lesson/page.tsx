"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bookmark, Check } from "lucide-react";
import { CodePanel } from "@/components/rust-quest/CodePanel";
import { Badge, SectionLabel } from "@/components/rust-quest/ui";

const STARTER = `fn main() {
    let s = String::from("hello");
    let t = s;

    println!("{}", s);
}`;

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-rq-elevated px-1.5 py-0.5 font-mono text-[12.5px] text-rq-text ring-1 ring-rq-border">{children}</code>;
}

export default function LessonPage() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-6 pb-16 pt-16 md:px-8 md:pt-8">
      {/* Lesson header */}
      <header className="flex flex-wrap items-center gap-3 border-b border-rq-border pb-4">
        <Link href="/rust-quest/app" className="inline-flex items-center gap-1.5 text-[12.5px] text-rq-secondary transition-colors hover:text-rq-text">
          <ArrowLeft size={13} /> Ownership
        </Link>
        <span className="text-rq-border">/</span>
        <span className="text-[12.5px] text-rq-muted">Lesson 1 of 4</span>
        <div className="ml-auto flex items-center gap-2">
          <Badge>In progress</Badge>
          <button className="inline-flex h-7 items-center gap-1.5 rounded-md border border-rq-border bg-rq-elevated px-2.5 text-[12px] text-rq-secondary transition-colors hover:text-rq-text" aria-label="Bookmark lesson">
            <Bookmark size={12} /> Save
          </button>
        </div>
      </header>

      <div className="mt-6 grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* ------- Left: content ------- */}
        <article className="min-w-0 max-w-[68ch]">
          <h1 className="text-[24px] font-medium leading-8 tracking-[-0.02em]">Ownership &amp; the move</h1>
          <p className="mt-3 text-[14.5px] leading-[1.75] text-rq-secondary">
            Rust tracks every value&apos;s owner at compile time. When ownership moves, the
            previous variable stops existing — the compiler will not let you use it again.
            This single rule is what removes garbage collection and null pointers from the language.
          </p>

          <h2 className="mt-8 text-[15px] font-medium tracking-[-0.01em]">The rule</h2>
          <ol className="mt-3 space-y-2 text-[14px] leading-[1.8] text-rq-secondary">
            <li><span className="font-mono text-rq-muted">1.</span> Each value has exactly one owner.</li>
            <li><span className="font-mono text-rq-muted">2.</span> Ownership can be transferred (“moved”).</li>
            <li><span className="font-mono text-rq-muted">3.</span> When the owner goes out of scope, the value is dropped.</li>
          </ol>

          <h2 className="mt-8 text-[15px] font-medium tracking-[-0.01em]">A move looks like an assignment</h2>
          <p className="mt-3 text-[14px] leading-[1.8] text-rq-secondary">
            For heap data such as <Code>String</Code>, <Code>let t = s;</Code> does not copy the
            characters on the heap. It copies the stack pointer, length and capacity — then
            invalidates <Code>s</Code>. Try it: run the broken program on the right and read the
            diagnostic, then fix it with <Code>.clone()</Code> or by printing <Code>t</Code>.
          </p>

          <div className="mt-6 rounded-xl border border-rq-border bg-rq-surface px-4 py-3.5">
            <SectionLabel>Concept note</SectionLabel>
            <p className="mt-2 text-[13.5px] leading-[1.7] text-rq-secondary">
              Integers are <Code>Copy</Code> types — <Code>let b = a;</Code> duplicates the value and
              both stay usable. Heap types move instead. To see the stack/heap state change,
              open the{" "}
              <Link href="/rust-quest/app/visualiser" className="text-rq-accent underline decoration-rq-accent/40 underline-offset-4 hover:decoration-rq-accent">
                ownership visualiser
              </Link>
              .
            </p>
          </div>

          <h2 className="mt-8 text-[15px] font-medium tracking-[-0.01em]">Your turn</h2>
          <p className="mt-3 text-[14px] leading-[1.8] text-rq-secondary">
            Make the program compile and print <Code>hello</Code> — without deleting either
            variable. The checker verifies the output and that a clone (or printing{" "}
            <Code>t</Code>) is used.
          </p>

          <ul className="mt-6 space-y-2">
            {[
              "Run the starter code and read the use-after-move error",
              "Fix the move — clone, or print the new owner",
              "Run again: output should be exactly hello",
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-2.5 text-[13.5px] leading-6 text-rq-secondary">
                <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-rq-border font-mono text-[9px] text-rq-muted">{i + 1}</span>
                {step}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex items-center justify-between border-t border-rq-border pt-5">
            <Link href="/rust-quest/app" className="inline-flex items-center gap-1.5 text-[13px] text-rq-secondary transition-colors hover:text-rq-text">
              <ArrowLeft size={14} /> Previous
            </Link>
            <Link href="/rust-quest/app/playground" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rq-border bg-rq-elevated px-3 text-[13px] font-medium transition-colors hover:border-rq-muted/50">
              <Check size={13} className="text-rq-ok" /> Mark &amp; continue <ArrowRight size={13} />
            </Link>
          </div>
        </article>

        {/* ------- Right: editor ------- */}
        <div className="min-w-0 xl:sticky xl:top-8">
          <div className="mb-2 flex items-center justify-between">
            <SectionLabel>Try it</SectionLabel>
            <span className="font-mono text-[11px] text-rq-muted">exercise · 80 XP</span>
          </div>
          <CodePanel
            initialCode={STARTER}
            height="300px"
            checkLabel="Correct — s was cloned (or t printed), so ownership stayed valid."
            extraCheck={(code, r) => r.ok && r.stdout.trim() === "hello" && (code.includes("clone()") || code.includes('println!("{}", t)'))}
          />
          <p className="mt-3 text-[12px] leading-5 text-rq-muted">
            The editor keeps your position. Ctrl+Enter compiles and runs in place.
          </p>
        </div>
      </div>
    </div>
  );
}
