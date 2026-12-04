import { Component, type ComponentType, type ReactNode } from "react";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { transform } from "sucrase";
import * as lib from "../../lib";

/* Live editor: compile the example's JSX in the browser and render it in the preview, W3Schools "Try it yourself" style. */

const MODULES: Record<string, unknown> = { react: React, "react/jsx-runtime": jsxRuntime };

export function compileLive(code: string, pkg: string): { Comp?: ComponentType; error?: string } {
  try {
    const js = transform(code, { transforms: ["jsx", "typescript", "imports"], jsxRuntime: "automatic", production: true }).code;
    const module = { exports: {} as Record<string, unknown> };
    const require = (name: string) => {
      if (name === pkg || name === "kitebase") return lib;
      if (name in MODULES) return MODULES[name];
      throw new Error(`Only "${pkg}" and "react" can be imported here (got "${name}")`);
    };
    new Function("require", "module", "exports", "React", js)(require, module, module.exports, React);
    const Comp = module.exports.default as ComponentType | undefined;
    return typeof Comp === "function" ? { Comp } : { error: "Add `export default function Example() { … }`" };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/** Catches runtime errors from the edited code so the playground keeps working */
export class LiveBoundary extends Component<{ children: ReactNode; onError: (msg: string) => void }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: Error) { return { error: e.message }; }
  componentDidCatch(e: Error) { this.props.onError(e.message); }
  render() {
    return this.state.error ? <div className="m-6 rounded-lg border border-red-300 bg-red-50 p-4 font-mono text-sm text-red-700">⚠ {this.state.error}</div> : this.props.children;
  }
}

export function LiveEditor({ value, onChange, onReset, error, auto, onAuto, onRun }: { value: string; onChange: (v: string) => void; onReset: () => void; error?: string; auto: boolean; onAuto: (v: boolean) => void; onRun: () => void }) {
  const lines = value.split("\n").length;
  const btn = "rounded-md px-2.5 py-1 text-xs font-medium transition";
  return (
    <div>
      <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-1.5 text-xs dark:border-zinc-800">
        <span className="font-medium text-emerald-600">● Live</span>
        <span className="text-zinc-500">Edit the code; the preview above updates as you type.</span>
        <label className="ml-auto flex items-center gap-1.5 text-zinc-500"><input type="checkbox" checked={auto} onChange={(e) => onAuto(e.target.checked)} />Auto-run</label>
        {!auto && <button onClick={onRun} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>Run ▶</button>}
        <button onClick={onReset} className={`${btn} text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800`}>Reset</button>
      </div>
      <div className="flex max-h-[480px] overflow-auto font-mono text-[13px] leading-6">
        <pre aria-hidden className="shrink-0 select-none border-r border-zinc-200 px-3 py-3 text-right text-zinc-400 dark:border-zinc-800">{Array.from({ length: lines }, (_, i) => i + 1).join("\n")}</pre>
        <textarea value={value} spellCheck={false} aria-label="Live code editor" onChange={(e) => onChange(e.target.value)} rows={lines} wrap="off"
          onKeyDown={(e) => {
            if (e.key === "Tab") { e.preventDefault(); const t = e.currentTarget, s = t.selectionStart; onChange(value.slice(0, s) + "  " + value.slice(t.selectionEnd)); requestAnimationFrame(() => t.setSelectionRange(s + 2, s + 2)); }
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun(); }
          }}
          className="min-w-0 flex-1 resize-none overflow-x-auto overflow-y-hidden bg-transparent px-3 py-3 whitespace-pre text-zinc-800 outline-none dark:text-zinc-200" />
      </div>
      {error && <p role="alert" className="border-t border-red-200 bg-red-50 px-3 py-2 font-mono text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">⚠ {error}</p>}
    </div>
  );
}
