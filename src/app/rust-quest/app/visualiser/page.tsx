"use client";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { SectionLabel } from "@/components/rust-quest/ui";

type Step = {
  title: string;
  code: string;
  body: string;
  stackS: "active" | "moved" | "gone";
  stackT: "hidden" | "active" | "gone";
  heapS: "active" | "dim";
  note: string;
};

const STEPS: Step[] = [
  {
    title: "1 · Allocate on the heap",
    code: 'let s = String::from("hello");',
    body: "String is a heap type. Rust allocates \"hello\" on the heap and stores a fat pointer — ptr, len, capacity — in the stack slot for s.",
    stackS: "active",
    stackT: "hidden",
    heapS: "active",
    note: "One owner: s",
  },
  {
    title: "2 · The move",
    code: "let t = s;",
    body: "The stack triple is copied bit-for-bit, then s is invalidated. The heap allocation is untouched — only ownership moves. No allocation, no free.",
    stackS: "moved",
    stackT: "active",
    heapS: "active",
    note: "Owner: t · s invalid",
  },
  {
    title: "3 · Use after move is a compile error",
    code: 'println!("{}", s);  // ✕',
    body: "The compiler rejects this before the program ever runs. There is no runtime flag to check — the move was recorded in the type-checker's move graph.",
    stackS: "moved",
    stackT: "active",
    heapS: "active",
    note: "error[E0382]: use of moved value",
  },
  {
    title: "4 · Scope exit drops once",
    code: "}  // end of main",
    body: "When t goes out of scope, Rust calls String's Drop, freeing the heap buffer exactly once. Because s was moved out, there is no double-free to guard against.",
    stackS: "gone",
    stackT: "gone",
    heapS: "dim",
    note: "heap buffer freed · once",
  },
];

function Box({ label, sub, state }: { label: string; sub: string; state: "active" | "moved" | "hidden" | "gone" | "dim" }) {
  if (state === "hidden" || state === "gone")
    return (
      <div className="flex h-[52px] items-center justify-center rounded-lg border border-dashed border-rq-border font-mono text-[11px] text-rq-muted">
        {label} — {state === "gone" ? "dropped" : "not yet declared"}
      </div>
    );
  return (
    <div
      className={`rounded-lg border px-3 py-2.5 transition-all duration-300 ${
        state === "moved"
          ? "border-rq-err/50 bg-rq-err/5"
          : "border-rq-border bg-rq-elevated"
      } ${state === "dim" ? "opacity-40" : ""}`}
    >
      <p className="font-mono text-[12.5px] font-medium">
        {label}
        {state === "moved" && <span className="ml-2 text-[10px] uppercase tracking-wide text-rq-err">moved out</span>}
      </p>
      <p className="mt-0.5 font-mono text-[11px] text-rq-muted">{sub}</p>
    </div>
  );
}

export default function VisualiserPage() {
  const [step, setStep] = useState(0);
  const s = STEPS[step];

  return (
    <div className="mx-auto w-full max-w-[1120px] px-6 pb-16 pt-16 md:px-8 md:pt-8">
      <header className="border-b border-rq-border pb-5">
        <SectionLabel>Ownership visualiser</SectionLabel>
        <h1 className="mt-2 text-[20px] font-medium leading-7 tracking-[-0.02em]">Anatomy of a move</h1>
        <p className="mt-1 max-w-[62ch] text-[13.5px] leading-5 text-rq-secondary">
          The same program as the lesson, drawn the way the compiler sees it: stack slots,
          the heap allocation, and what happens to each on every step.
        </p>
      </header>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Steps */}
        <ol className="space-y-1" aria-label="Steps">
          {STEPS.map((st, i) => (
            <li key={st.title}>
              <button
                onClick={() => setStep(i)}
                className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors ${
                  i === step ? "bg-rq-elevated" : "hover:bg-rq-elevated/60"
                }`}
                aria-current={i === step ? "step" : undefined}
              >
                <span className={`text-[13px] font-medium ${i === step ? "text-rq-text" : "text-rq-secondary"}`}>{st.title}</span>
                <span className="block truncate font-mono text-[11px] text-rq-muted">{st.code}</span>
              </button>
            </li>
          ))}
          <li className="px-3 pt-4">
            <button
              onClick={() => setStep(0)}
              className="inline-flex items-center gap-1.5 text-[12px] text-rq-muted transition-colors hover:text-rq-text"
            >
              <RotateCcw size={12} /> Restart
            </button>
          </li>
        </ol>

        {/* Diagram */}
        <div className="overflow-hidden rounded-xl border border-rq-border bg-rq-surface">
          <div className="flex items-center gap-3 border-b border-rq-border px-4 py-3">
            <code className="font-mono text-[12.5px] text-rq-text">{s.code}</code>
            <span className={`ml-auto rounded-md border px-2 py-0.5 font-mono text-[10.5px] ${
              s.note.includes("error") ? "border-rq-err/40 text-rq-err" : "border-rq-border text-rq-secondary"
            }`}>
              {s.note}
            </span>
          </div>

          <div className="grid gap-6 p-5 sm:grid-cols-[1fr_auto_1fr]">
            {/* Stack */}
            <div>
              <p className="mb-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-rq-muted">Stack</p>
              <div className="space-y-2">
                <Box label="s" sub="ptr → heap · len 5 · cap 5" state={s.stackS} />
                <Box label="t" sub="ptr → heap · len 5 · cap 5" state={s.stackT} />
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden flex-col items-center justify-center gap-1 sm:flex" aria-hidden="true">
              <ArrowRight size={18} className={s.stackT === "active" ? "text-rq-accent" : "text-rq-border"} />
              <span className="font-mono text-[9px] text-rq-muted">owner</span>
            </div>

            {/* Heap */}
            <div>
              <p className="mb-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-rq-muted">Heap</p>
              <Box label={'"hello"'} sub="5 bytes · String buffer" state={s.heapS === "active" ? "active" : "dim"} />
              <p className="mt-2.5 text-[11.5px] leading-5 text-rq-muted">
                {step === 3 ? "Buffer returned to the allocator by Drop." : "Allocation is shared by neither — exactly one owner points here."}
              </p>
            </div>
          </div>

          <div className="border-t border-rq-border px-5 py-4">
            <h2 className="text-[14px] font-medium">{s.title.replace(/^\d+ · /, "")}</h2>
            <p className="mt-1.5 max-w-[68ch] text-[13.5px] leading-[1.75] text-rq-secondary">{s.body}</p>
            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={() => setStep((v) => Math.max(0, v - 1))}
                disabled={step === 0}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rq-border bg-rq-elevated px-3 text-[12.5px] text-rq-secondary transition-colors enabled:hover:text-rq-text disabled:opacity-40"
              >
                <ChevronLeft size={13} /> Back
              </button>
              <button
                onClick={() => setStep((v) => Math.min(STEPS.length - 1, v + 1))}
                disabled={step === STEPS.length - 1}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rq-text px-3 text-[12.5px] font-medium text-rq-bg transition-colors hover:bg-white disabled:opacity-40"
              >
                Next step <ChevronRight size={13} />
              </button>
              <span className="ml-auto font-mono text-[11px] text-rq-muted">
                {step + 1} / {STEPS.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
