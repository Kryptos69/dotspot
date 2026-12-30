import { CodePanel } from "@/components/rust-quest/CodePanel";
import { STARTER_MAIN } from "@/lib/rust-quest/data";
import { Badge } from "@/components/rust-quest/ui";

export default function PlaygroundPage() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-6 pb-16 pt-16 md:px-8 md:pt-8">
      <header className="flex flex-wrap items-end gap-3 pb-5">
        <div>
          <h1 className="text-[20px] font-medium leading-7 tracking-[-0.02em]">Playground</h1>
          <p className="mt-1 max-w-[62ch] text-[13.5px] leading-5 text-rq-secondary">
            A scratch workspace with the same toolchain the lessons use. Edit freely —
            nothing here affects your progress until you choose it as a challenge submission.
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge tone="ok">rustc 1.83 stable</Badge>
          <Badge>edition 2021</Badge>
        </div>
      </header>

      <CodePanel initialCode={STARTER_MAIN} height="480px" />

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Diagnostics",
            body: "Compiler errors land under the editor with the line number and a suggested fix — the same language rustc uses, trimmed to what you need here.",
          },
          {
            title: "Keyboard",
            body: "Ctrl+Enter runs. The editor is fully keyboard navigable; Tab inserts spaces, Shift+Tab dedents.",
          },
          {
            title: "Deterministic runs",
            body: "Each run is a fresh process in the sandbox. Output, exit code and compile time are reported on every run.",
          },
        ].map((c) => (
          <div key={c.title} className="rounded-xl border border-rq-border bg-rq-surface px-4 py-3.5">
            <h2 className="text-[13px] font-medium">{c.title}</h2>
            <p className="mt-1.5 text-[12.5px] leading-[1.7] text-rq-secondary">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
