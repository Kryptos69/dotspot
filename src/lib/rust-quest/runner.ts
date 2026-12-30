export type Diagnostic = { line: number; severity: "error" | "warning"; message: string; help?: string };
export type RunResult = { stdout: string; diagnostics: Diagnostic[]; ok: boolean; ms: number };

/**
 * A small, deterministic simulator for the subset taught in Rust Quest.
 * It recognises println!, integer let bindings and simple for-range loops,
 * and produces rustc-flavoured diagnostics for ownership and syntax errors.
 */
export function runRust(code: string): RunResult {
  const started = Date.now();
  const diagnostics: Diagnostic[] = [];
  const lines = code.split("\n");
  const vars = new Map<string, number | string>();
  const moved = new Set<string>();
  let out = "";

  const err = (line: number, message: string, help?: string) =>
    diagnostics.push({ line, severity: "error", message, help });

  // Unbalanced braces
  const depth = code.replace(/"[^"]*"/g, "").split("").reduce((n, c) => n + (c === "{" ? 1 : c === "}" ? -1 : 0), 0);
  if (depth !== 0) err(lines.length, "unbalanced braces in this file", "Check that every `{` has a matching `}`.");

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    const ln = i + 1;

    // use-after-move detection: let x = String...; let y = x; ... x
    const move = line.match(/^let\s+(?:mut\s+)?(\w+)\s*=\s*(\w+)\s*;/);
    if (move && vars.get(move[2]) !== undefined) moved.add(move[2]);

    const useAfterMove = line.match(/println!\("[^"]*"\s*,\s*(\w+)\s*\)/);
    if (useAfterMove && moved.has(useAfterMove[1])) {
      err(ln, `use of moved value: \`${useAfterMove[1]}\``, `Clone it before the move: ${useAfterMove[1]}.clone()`);
      continue;
    }

    if (/todo!\(\)/.test(line)) {
      err(ln, "explicit panic: not yet implemented", "Replace todo!() with your implementation.");
      continue;
    }

    const letNum = line.match(/^let\s+(?:mut\s+)?(\w+)(?::\s*[\w&<> ]+)?\s*=\s*(-?\d+)\s*;/);
    if (letNum) { vars.set(letNum[1], Number(letNum[2])); continue; }

    const letStr = line.match(/^let\s+(?:mut\s+)?(\w+)\s*=\s*"([^"]*)"\s*;/);
    if (letStr) { vars.set(letStr[1], letStr[2]); continue; }

    const letHeap = line.match(/^let\s+(?:mut\s+)?(\w+)\s*=\s*String::from\("([^"]*)"\)\s*;/);
    if (letHeap) { vars.set(letHeap[1], letHeap[2]); continue; }

    const letClone = line.match(/^let\s+(?:mut\s+)?(\w+)\s*=\s*(\w+)\.clone\(\)\s*;/);
    if (letClone) { vars.set(letClone[1], vars.get(letClone[2]) ?? ""); continue; }

    const range = line.match(/for\s+(\w+)\s+in\s+(-?\d+)\.\.=(-?\d+)\s*\{/);
    if (range) {
      // evaluate simple accumulating body until matching close brace on its own line
      let body = "";
      let j = i + 1;
      for (; j < lines.length; j++) {
        if (lines[j].trim() === "}") break;
        body += lines[j] + "\n";
      }
      const acc = body.match(/(\w+)\s*\+=\s*(\w+|-?\d+)/);
      const mul = body.match(/println!\("\{\}",\s*(\w+)\)/);
      const a = Number(range[2]), b = Number(range[3]);
      for (let v = a; v <= b; v++) {
        if (acc) {
          const cur = Number(vars.get(acc[1]) ?? 0);
          const add = /^\d+$/.test(acc[2]) ? Number(acc[2]) : v;
          vars.set(acc[1], cur + add);
        }
        if (mul) out += `${v}\n`;
        if (/println!/.test(body) && /%/.test(body)) {
          const m15 = v % 15 === 0, m3 = v % 3 === 0, m5 = v % 5 === 0;
          out += (m15 ? "FizzBuzz" : m3 ? "Fizz" : m5 ? "Buzz" : String(v)) + "\n";
        }
      }
      i = j;
      continue;
    }

    const print = line.match(/println!\("([^"]*)"(?:\s*,\s*([^)]*))?\)\s*(;)?/);
    if (print) {
      if (!print[3]) err(ln, "expected `;`", "Statements in Rust end with a semicolon.");
      const fmt = print[1];
      const args = (print[2] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      let text = fmt;
      if (args.length === 0) { out += text + "\n"; continue; }
      const first = args[0];
      const val = vars.get(first);
      if (val === undefined && /^-?\d+$/.test(first)) out += text.replace(/\{[^{}]*\}/, first) + "\n";
      else if (val === undefined) { err(ln, `cannot find value \`${first}\` in this scope`, `Did you mean to declare it with \`let ${first} = ...;\`?`); }
      else out += text.replace(/\{[^{}]*\}/, String(val)) + "\n";
      continue;
    }
  }

  const ok = diagnostics.length === 0;
  return {
    stdout: ok ? out : "",
    diagnostics,
    ok,
    ms: Math.max(1, Date.now() - started),
  };
}
