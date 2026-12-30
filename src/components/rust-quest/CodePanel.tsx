"use client";
import { useState } from "react";
import { Play, RotateCcw, CheckCircle2, XCircle, Loader2, TerminalSquare } from "lucide-react";
import { RustEditor } from "./RustEditor";
import { runRust, type RunResult } from "@/lib/rust-quest/runner";

export function CodePanel({
  initialCode,
  height = "420px",
  extraCheck,
  checkLabel,
}: {
  initialCode: string;
  height?: string;
  extraCheck?: (code: string, result: RunResult) => boolean;
  checkLabel?: string;
}) {
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [checked, setChecked] = useState<boolean | null>(null);

  const run = () => {
    setRunning(true);
    setChecked(null);
    window.setTimeout(() => {
      const r = runRust(code);
      setResult(r);
      setRunning(false);
      if (extraCheck) setChecked(r.ok && extraCheck(code, r));
    }, 280);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-rq-border bg-rq-surface">
      <div className="flex h-11 items-center gap-2 border-b border-rq-border px-3">
        <span className="font-mono text-[12px] text-rq-secondary">src/main.rs</span>
        <span className="hidden font-mono text-[10px] text-rq-muted sm:inline">rustc 1.83 · edition 2021</span>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => setCode(initialCode)}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-rq-border bg-rq-elevated px-2.5 text-[12px] text-rq-secondary transition-colors hover:text-rq-text"
            title="Reset starter code"
          >
            <RotateCcw size={12} /> Reset
          </button>
          <button
            onClick={run}
            disabled={running}
            className="inline-flex h-7 items-center gap-1.5 rounded-md bg-rq-text px-3 text-[12px] font-medium text-rq-bg transition-colors hover:bg-white disabled:opacity-60"
          >
            {running ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} fill="currentColor" />}
            {running ? "Running" : "Run"}
            <kbd className="hidden rounded border border-rq-bg/25 px-1 font-mono text-[9px] opacity-70 sm:inline">⌃↵</kbd>
          </button>
        </div>
      </div>

      <div style={{ height }}>
        <RustEditor value={code} onChange={setCode} onRun={(c) => { setCode(c); run(); }} />
      </div>

      {/* Output / diagnostics — quiet, terminal-like, no decoration */}
      <div className="border-t border-rq-border bg-rq-bg">
        <div className="flex h-9 items-center gap-2 border-b border-rq-border px-3">
          <TerminalSquare size={13} className="text-rq-muted" />
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-rq-muted">Output</span>
          {result && checked !== null && (
            <span className={`ml-auto inline-flex items-center gap-1 text-[11.5px] font-medium ${checked ? "text-rq-ok" : "text-rq-err"}`}>
              {checked ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {checked ? "Checks passed" : "Checks pending"}
            </span>
          )}
          {result && (
            <span className="ml-auto font-mono text-[10px] text-rq-muted first:ml-0">
              {result.ok ? "exit 0" : `exit 1`} · {result.ms}ms
            </span>
          )}
        </div>
        <div className="max-h-44 overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-[1.7]">
          {!result && !running && <p className="text-rq-muted">Press Run — or Ctrl+Enter in the editor — to compile.</p>}
          {running && <p className="text-rq-secondary">Compiling main.rs…</p>}
          {result?.diagnostics.map((d, i) => (
            <div key={i} className="mb-1.5">
              <p className="text-rq-err">
                <span className="text-rq-muted">error</span> {d.message}
                <span className="text-rq-muted"> · main.rs:{d.line}</span>
              </p>
              {d.help && <p className="text-rq-secondary">help: {d.help}</p>}
            </div>
          ))}
          {result?.stdout && <pre className="whitespace-pre-wrap text-rq-text">{result.stdout}</pre>}
          {result?.ok && extraCheck && checkLabel && checked && (
            <p className="text-rq-ok">{checkLabel}</p>
          )}
        </div>
      </div>
    </div>
  );
}
