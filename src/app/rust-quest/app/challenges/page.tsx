"use client";
import { useState } from "react";
import { CHALLENGES } from "@/lib/rust-quest/data";
import { CodePanel } from "@/components/rust-quest/CodePanel";
import { Badge, SectionLabel } from "@/components/rust-quest/ui";
import { Lightbulb, ListChecks } from "lucide-react";

export default function ChallengesPage() {
  const [selected, setSelected] = useState(CHALLENGES[0]);
  const [hintOpen, setHintOpen] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-6 pb-16 pt-16 md:px-8 md:pt-8">
      <header className="border-b border-rq-border pb-5">
        <h1 className="text-[20px] font-medium leading-7 tracking-[-0.02em]">Challenges</h1>
        <p className="mt-1 text-[13.5px] leading-5 text-rq-secondary">
          Small, exact problems. Each one compiles, runs, and is checked against its tests.
        </p>
      </header>

      <div className="mt-6 grid items-start gap-8 xl:grid-cols-[340px_minmax(0,1fr)]">
        {/* Challenge list — rows, not cards */}
        <section aria-label="Challenge list">
          <SectionLabel>All challenges</SectionLabel>
          <ul className="mt-3 divide-y divide-rq-border overflow-hidden rounded-xl border border-rq-border bg-rq-surface">
            {CHALLENGES.map((c) => {
              const active = c.id === selected.id;
              return (
                <li key={c.id}>
                  <button
                    onClick={() => { setSelected(c); setHintOpen(false); }}
                    className={`block w-full px-4 py-3.5 text-left transition-colors ${active ? "bg-rq-elevated" : "hover:bg-rq-elevated/60"}`}
                    aria-current={active ? "true" : undefined}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[13.5px] font-medium">{c.title}</span>
                      {active && <span className="h-1 w-1 rounded-full bg-rq-accent" />}
                    </span>
                    <span className="mt-1 flex items-center gap-2 font-mono text-[11px] text-rq-muted">
                      <span className={c.difficulty === "Medium" ? "text-rq-warn" : "text-rq-ok"}>{c.difficulty}</span>
                      <span>·</span>
                      <span>{c.xp} XP</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 px-1 text-[12px] leading-5 text-rq-muted">
            Solved challenges stay in your history with their final code and run output.
          </p>
        </section>

        {/* Selected challenge */}
        <section aria-label="Selected challenge" key={selected.id} className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] font-medium tracking-[-0.01em]">{selected.title}</h2>
            <Badge tone={selected.difficulty === "Medium" ? "accent" : "ok"}>{selected.difficulty}</Badge>
            <span className="font-mono text-[11px] text-rq-muted">{selected.xp} XP</span>
          </div>

          <p className="mt-3 max-w-[68ch] text-[14px] leading-[1.75] text-rq-secondary">{selected.prompt}</p>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <SectionLabel>Constraints</SectionLabel>
              <ul className="mt-2 space-y-1.5">
                {selected.constraints.map((c) => (
                  <li key={c} className="flex gap-2 text-[12.5px] leading-5 text-rq-secondary">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-rq-muted" /> {c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionLabel>Tests</SectionLabel>
              <ul className="mt-2 space-y-1.5">
                {selected.tests.map((t) => (
                  <li key={t} className="flex items-center gap-2 text-[12.5px] text-rq-secondary">
                    <ListChecks size={13} className="shrink-0 text-rq-muted" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6">
            <CodePanel
              initialCode={selected.starter}
              height="320px"
              checkLabel="All tests pass. XP awarded."
              extraCheck={(code, r) => r.ok && selected.check(code)}
            />
          </div>

          <div className="mt-4">
            <button
              onClick={() => setHintOpen((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rq-border bg-rq-elevated px-3 text-[12.5px] text-rq-secondary transition-colors hover:text-rq-text"
              aria-expanded={hintOpen}
            >
              <Lightbulb size={13} className="text-rq-warn" />
              {hintOpen ? "Hide hint" : "Show hint"} <span className="font-mono text-[10px] text-rq-muted">−10 XP</span>
            </button>
            {hintOpen && (
              <p className="mt-2.5 max-w-[68ch] rounded-lg border border-rq-border bg-rq-surface px-4 py-3 text-[13px] leading-[1.7] text-rq-secondary">
                {selected.hint}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
