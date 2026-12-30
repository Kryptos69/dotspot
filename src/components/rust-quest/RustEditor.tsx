"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false, loading: () => <EditorFallback /> });

function EditorFallback() {
  return (
    <div className="flex h-full items-center justify-center font-mono text-[12px] text-rq-muted">
      Loading editor…
    </div>
  );
}

// Register a restrained editor theme matched to the #101010 surface scale.
let themeRegistered = false;
function ensureTheme(monaco: unknown) {
  if (themeRegistered) return;
  const m = monaco as {
    editor: { defineTheme: (n: string, t: unknown) => void };
  };
  m.editor.defineTheme("rust-quest", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "9B87F5" },
      { token: "string", foreground: "7BC98A" },
      { token: "number", foreground: "D19A66" },
      { token: "comment", foreground: "666666", fontStyle: "italic" },
      { token: "type", foreground: "E5C07B" },
      { token: "identifier", foreground: "F2F2F2" },
    ],
    colors: {
      "editor.background": "#151515",
      "editor.lineHighlightBackground": "#1B1B1B",
      "editorLineNumber.foreground": "#4A4A4A",
      "editorLineNumber.activeForeground": "#969696",
      "editorCursor.foreground": "#9B87F5",
      "editor.selectionBackground": "#9B87F540",
      "editorIndentGuide.background1": "#232323",
      "editorIndentGuide.activeBackground1": "#333333",
      "minimap.background": "#151515",
    },
  });
  themeRegistered = true;
}

export function RustEditor({
  value,
  onChange,
  onRun,
  height = "100%",
}: {
  value: string;
  onChange: (v: string) => void;
  onRun?: (code: string) => void;
  height?: string | number;
}) {
  const valueRef = useRef(value);
  valueRef.current = value;

  return (
    <MonacoEditor
      height={height}
      language="rust"
      theme="rust-quest"
      value={value}
      onChange={(v) => onChange(v ?? "")}
      beforeMount={(monaco) => ensureTheme(monaco)}
      onMount={(editor, monaco) => {
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
          onRun?.(valueRef.current);
        });
        editor.focus();
      }}
      options={{
        fontFamily: "var(--font-jetbrains), ui-monospace, monospace",
        fontSize: 13,
        lineHeight: 1.65,
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 14, bottom: 14 },
        renderLineHighlight: "line",
        smoothScrolling: true,
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        bracketPairColorization: { enabled: true },
      }}
    />
  );
}
