import { useMemo, useState } from "react";

const KEYWORDS = /\b(import|export|default|function|return|const|let|from|type|interface|extends|if|else|as|new|true|false|null|undefined)\b/;
const TOKEN = new RegExp(
  [
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.source, // 1 comment
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/.source, // 2 string
    /(<\/?[A-Za-z][\w.]*)/.source, // 3 tag
    `(${KEYWORDS.source})`, // 4 keyword
    /(\b[a-zA-Z_]\w*(?==))/.source, // 5 attr
  ].join("|"),
  "g",
);

function highlight(code: string) {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let out = "";
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "text-zinc-400 italic dark:text-zinc-500" : m[2] ? "text-emerald-700 dark:text-emerald-400" : m[3] ? "text-sky-700 dark:text-sky-400" : m[4] ? "text-fuchsia-700 dark:text-fuchsia-400" : "text-amber-700 dark:text-amber-300";
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = m.index! + m[0].length;
  }
  return out + esc(code.slice(last));
}

export function CodeBlock({ code }: { code: string }) {
  const html = useMemo(() => highlight(code), [code]);
  return (
    <pre className="max-h-[420px] overflow-auto p-4 font-mono text-[13px] leading-relaxed text-zinc-800 dark:text-zinc-200">
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700">
      {done ? "✓ Copied" : label}
    </button>
  );
}
