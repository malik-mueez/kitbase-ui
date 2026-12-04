import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../dashboard/icons";

/* AI chat kit: Markdown, StreamingText, ThinkingIndicator, ToolCallCard, ChatBubble, PromptInput and a complete AiChat screen. */

/* ───────────────────────────── Markdown (small subset) ───────────────────────────── */

function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g).map((p, i) => {
    if (/^`[^`]+`$/.test(p)) return <code key={i} className="rounded bg-[var(--ui-surface-raised)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--ui-heading)]">{p.slice(1, -1)}</code>;
    if (/^\*\*.+\*\*$/.test(p)) return <strong key={i} className="font-semibold text-[var(--ui-heading)]">{p.slice(2, -2)}</strong>;
    if (/^\*.+\*$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2">{link[1]}</a>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5 text-xs text-zinc-400"><span>{lang || "code"}</span>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="flex items-center gap-1 hover:text-white"><Icon name={copied ? "check" : "copy"} size={13} />{copied ? "Copied" : "Copy"}</button></div>
      <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed"><code>{code}</code></pre>
    </div>
  );
}

/** Renders headings, lists, quotes, fenced code, inline code, bold, italic and links. Unfinished code fences render as code while streaming. */
export function Markdown({ text, className }: { text: string; className?: string }) {
  const out: ReactNode[] = [];
  const parts = text.split(/```/);
  parts.forEach((part, i) => {
    if (i % 2) { const nl = part.indexOf("\n"); out.push(<CodeBlock key={i} lang={nl > 0 ? part.slice(0, nl).trim() : ""} code={(nl >= 0 ? part.slice(nl + 1) : part).replace(/\n$/, "")} />); return; }
    let list: { ordered: boolean; items: string[] } | null = null;
    const flush = (k: string) => { if (list) { const L = list.ordered ? "ol" : "ul"; out.push(<L key={k} className={cn("my-2 space-y-1 pl-5", list.ordered ? "list-decimal" : "list-disc")}>{list.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</L>); list = null; } };
    part.split("\n").forEach((line, j) => {
      const k = `${i}-${j}`, li = line.match(/^\s*([-*]|\d+\.)\s+(.*)/);
      if (li) { const ordered = /\d/.test(li[1]); if (!list || list.ordered !== ordered) { flush(k + "f"); list = { ordered, items: [] }; } list.items.push(li[2]); return; }
      flush(k + "f");
      const h = line.match(/^(#{1,3})\s+(.*)/);
      if (h) out.push(<p key={k} className={cn("mt-3 mb-1 font-display font-semibold text-[var(--ui-heading)]", h[1].length === 1 ? "text-lg" : "text-base")}>{inline(h[2])}</p>);
      else if (line.startsWith("> ")) out.push(<blockquote key={k} className="my-2 border-l-4 border-primary/40 pl-3 text-[var(--ui-text-secondary)] italic">{inline(line.slice(2))}</blockquote>);
      else if (line.trim()) out.push(<p key={k} className="my-1.5">{inline(line)}</p>);
    });
    flush(`${i}-end`);
  });
  return <div className={cn("text-sm leading-relaxed", className)}>{out}</div>;
}

/* ───────────────────────────── Streaming & thinking ───────────────────────────── */

/** Types `text` out token by token. Calls onDone when finished. */
export function StreamingText({ text, speed = 18, onDone, className }: { text: string; speed?: number; onDone?: () => void; className?: string }) {
  const [n, setN] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    setN(0);
    const tokens = text.split(/(\s+)/).length;
    let i = 0;
    const t = setInterval(() => { i += 1; setN(i); if (i >= tokens) { clearInterval(t); done.current?.(); } }, speed);
    return () => clearInterval(t);
  }, [text, speed]);
  const shown = text.split(/(\s+)/).slice(0, n).join("");
  return <div className={className}><Markdown text={shown} />{shown.length < text.length && <span className="ml-0.5 inline-block h-4 w-1.5 animate-[fx-blink_1s_steps(1)_infinite] bg-primary align-middle" />}</div>;
}

export function ThinkingIndicator({ variant = "dots", label = "Thinking", steps }: { variant?: "dots" | "shimmer" | "steps"; label?: string; steps?: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (variant !== "steps" || !steps?.length) return; const t = setInterval(() => setI((x) => Math.min(x + 1, steps.length - 1)), 900); return () => clearInterval(t); }, [variant, steps]);
  if (variant === "shimmer") return <span className="animate-[fx-text-shimmer_2s_linear_infinite] bg-[linear-gradient(90deg,var(--ui-text-secondary)_30%,var(--ui-heading)_50%,var(--ui-text-secondary)_70%)] bg-[length:200%_100%] bg-clip-text text-sm font-medium [-webkit-text-fill-color:transparent]">{label}…</span>;
  if (variant === "steps" && steps) return (
    <ul className="space-y-1.5 text-sm">{steps.map((s, n) => (
      <li key={s} className={cn("flex items-center gap-2 transition-opacity", n > i && "opacity-30")}>
        {n < i ? <Icon name="checkCircle" size={15} className="text-emerald-500" /> : n === i ? <span className="size-3.5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" /> : <span className="size-3.5 rounded-full border-2 border-[var(--ui-border)]" />}{s}
      </li>))}
    </ul>
  );
  return <span className="inline-flex items-center gap-2 text-sm text-[var(--ui-text-secondary)]"><span className="flex gap-1">{[0, 1, 2].map((n) => <span key={n} className="size-1.5 animate-[ui-dot_1.2s_ease-in-out_infinite] rounded-full bg-primary" style={{ animationDelay: `${n * 0.15}s` }} />)}</span>{label}</span>;
}

export function ToolCallCard({ name, args, result, status = "done" }: { name: string; args?: Record<string, unknown>; result?: ReactNode; status?: "running" | "done" | "error" }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="my-2 overflow-hidden rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface-soft)] text-sm">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-2 px-3 py-2 text-left">
        {status === "running" ? <span className="size-3.5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" /> : <Icon name={status === "error" ? "alert" : "zap"} size={14} className={status === "error" ? "text-red-500" : "text-primary"} />}
        <span className="font-mono text-xs text-[var(--ui-heading)]">{name}</span>
        <span className="text-xs text-[var(--ui-text-secondary)]">{status === "running" ? "running…" : status === "error" ? "failed" : "completed"}</span>
        <Icon name="chevronDown" size={14} className={cn("ml-auto transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="space-y-2 border-t border-[var(--ui-border)] p-3">{args && <pre className="overflow-x-auto rounded-lg bg-[var(--ui-surface)] p-2 font-mono text-xs">{JSON.stringify(args, null, 2)}</pre>}{result}</div>}
    </div>
  );
}

/* ───────────────────────────── Messages & input ───────────────────────────── */

export interface AiMessage { id: string; role: "user" | "assistant"; content: string; tool?: { name: string; args?: Record<string, unknown>; result?: string }; files?: string[] }

export function ChatBubble({ message, streaming, onStreamDone, variant = "bubbles", onRegenerate }: { message: AiMessage; streaming?: boolean; onStreamDone?: () => void; variant?: "bubbles" | "flat"; onRegenerate?: () => void }) {
  const me = message.role === "user";
  const [copied, setCopied] = useState(false);
  return (
    <div className={cn("group flex gap-3 animate-[ui-fade-up_.25s_ease-out]", me && variant === "bubbles" && "flex-row-reverse")}>
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold", me ? "bg-[var(--ui-surface-raised)] text-[var(--ui-heading)]" : "bg-linear-to-br from-primary to-violet-500 text-white")}>{me ? "You" : <Icon name="zap" size={15} />}</span>
      <div className={cn("min-w-0", variant === "bubbles" ? "max-w-[80%]" : "flex-1")}>
        {message.files?.length ? <div className="mb-1.5 flex flex-wrap gap-1.5">{message.files.map((f) => <span key={f} className="flex items-center gap-1 rounded-lg border border-[var(--ui-border)] px-2 py-1 text-xs"><Icon name="file" size={12} className="text-primary" />{f}</span>)}</div> : null}
        <div className={cn(variant === "bubbles" && (me ? "rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-white [&_strong]:text-white" : "rounded-2xl rounded-tl-sm bg-[var(--ui-surface-raised)] px-4 py-2.5"), variant === "flat" && "pt-1")}>
          {message.tool && <ToolCallCard name={message.tool.name} args={message.tool.args} result={message.tool.result && <p className="text-xs">{message.tool.result}</p>} status={streaming ? "running" : "done"} />}
          {streaming ? <StreamingText text={message.content} onDone={onStreamDone} /> : <Markdown text={message.content} />}
        </div>
        {!me && !streaming && (
          <div className="mt-1 flex gap-1 opacity-0 transition group-hover:opacity-100">
            <button type="button" aria-label="Copy" onClick={() => { navigator.clipboard?.writeText(message.content); setCopied(true); setTimeout(() => setCopied(false), 1200); }} className="rounded-md p-1.5 text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]"><Icon name={copied ? "check" : "copy"} size={14} /></button>
            {onRegenerate && <button type="button" aria-label="Regenerate" onClick={onRegenerate} className="rounded-md p-1.5 text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]"><Icon name="refresh" size={14} /></button>}
          </div>
        )}
      </div>
    </div>
  );
}

export interface PromptInputProps { onSend: (text: string, files: string[]) => void; onStop?: () => void; busy?: boolean; models?: string[]; model?: string; onModelChange?: (m: string) => void; placeholder?: string; variant?: "card" | "pill" }

export function PromptInput({ onSend, onStop, busy, models, model, onModelChange, placeholder = "Ask anything…", variant = "card" }: PromptInputProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const ta = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const grow = () => { const el = ta.current; if (el) { el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 200)}px`; } };
  const send = () => { if (!text.trim() || busy) return; onSend(text.trim(), files); setText(""); setFiles([]); requestAnimationFrame(grow); };
  const sendBtn = busy
    ? <button type="button" onClick={onStop} aria-label="Stop generating" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--ui-heading)] text-[var(--ui-surface)]"><span className="size-3 rounded-sm bg-current" /></button>
    : <button type="button" onClick={send} disabled={!text.trim()} aria-label="Send" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white transition enabled:hover:scale-105 disabled:opacity-40"><Icon name="arrowUp" size={17} /></button>;
  return (
    <div className={cn("border border-[var(--ui-border)] bg-[var(--ui-surface)] shadow-sm transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10", variant === "pill" ? "flex items-end gap-2 rounded-[28px] p-2" : "rounded-2xl p-3")}>
      <input ref={fileInput} type="file" multiple hidden onChange={(e) => setFiles((f) => [...f, ...[...(e.target.files ?? [])].map((x) => x.name)])} />
      {variant === "pill" && <button type="button" aria-label="Attach files" onClick={() => fileInput.current?.click()} className="flex size-9 shrink-0 items-center justify-center rounded-full text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]"><Icon name="plus" size={18} /></button>}
      <div className="min-w-0 flex-1">
        {files.length > 0 && <div className="mb-2 flex flex-wrap gap-1.5">{files.map((f) => <span key={f} className="flex items-center gap-1 rounded-lg bg-[var(--ui-surface-raised)] px-2 py-1 text-xs"><Icon name="file" size={12} />{f}<button type="button" aria-label={`Remove ${f}`} onClick={() => setFiles((x) => x.filter((y) => y !== f))}><Icon name="x" size={11} /></button></span>)}</div>}
        <textarea ref={ta} rows={1} value={text} onChange={(e) => { setText(e.target.value); grow(); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder={placeholder} aria-label="Message"
          className="block max-h-[200px] w-full resize-none bg-transparent px-1 py-1.5 text-sm text-[var(--ui-heading)] outline-none placeholder:text-[var(--ui-text-secondary)]" />
      </div>
      {variant === "pill" ? sendBtn : (
        <div className="mt-2 flex items-center gap-2">
          <button type="button" aria-label="Attach files" onClick={() => fileInput.current?.click()} className="flex size-8 items-center justify-center rounded-lg text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]"><Icon name="link" size={16} /></button>
          {models && <select value={model} onChange={(e) => onModelChange?.(e.target.value)} aria-label="Model" className="h-8 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2 text-xs font-medium">{models.map((m) => <option key={m}>{m}</option>)}</select>}
          <span className="ml-auto hidden text-[11px] text-[var(--ui-text-secondary)] sm:block">Enter to send · Shift+Enter new line</span>
          {sendBtn}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────────── Full screen ───────────────────────────── */

const DEMO_REPLY = `Here's a quick summary of **this month's sales**:

- Revenue is up **12.4%** to $48,250
- 1,284 orders, mostly from the *website*
- Top seller: Malik Mueez (42 deals)

To pull the same numbers in code:

\`\`\`ts
const res = await fetch("/api/stats?range=30d");
const { revenue, orders } = await res.json();
\`\`\`

> Tip: connect your CRM in **Settings → Integrations** to include pipeline data.`;

const SUGGESTIONS = ["Summarise this month's sales", "Draft a follow-up email", "Which listings are expiring?", "Explain churn in simple words"];

export interface AiChatProps {
  /** Return the assistant's reply. Omit to use the built-in demo reply. */
  onAsk?: (prompt: string, history: AiMessage[]) => Promise<string> | string;
  models?: string[];
  variant?: "bubbles" | "flat";
  inputVariant?: "card" | "pill";
  thinking?: "dots" | "shimmer" | "steps";
  sidebar?: boolean;
  title?: string;
  className?: string;
}

export function AiChat({ onAsk, models = ["Claude Opus 5.5", "Claude Sonnet 5.5", "Claude Haiku 5.5"], variant = "bubbles", inputVariant = "card", thinking = "steps", sidebar = true, title = "Kitebase Assistant", className }: AiChatProps) {
  const [msgs, setMsgs] = useState<AiMessage[]>([]);
  const [model, setModel] = useState(models[0]);
  const [phase, setPhase] = useState<"idle" | "thinking" | "streaming">("idle");
  const [streamId, setStreamId] = useState<string | null>(null);
  const cancelled = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs, phase]);

  const ask = async (text: string, files: string[] = [], history = msgs) => {
    const user: AiMessage = { id: crypto.randomUUID(), role: "user", content: text, files };
    const next = [...history, user];
    setMsgs(next); setPhase("thinking"); cancelled.current = false;
    const reply = onAsk ? await onAsk(text, next) : await new Promise<string>((r) => setTimeout(() => r(DEMO_REPLY), 2400));
    if (cancelled.current) return;
    const id = crypto.randomUUID();
    setMsgs((m) => [...m, { id, role: "assistant", content: reply, tool: onAsk ? undefined : { name: "get_sales_stats", args: { range: "30d", currency: "USD" }, result: "4 metrics returned in 182 ms" } }]);
    setStreamId(id); setPhase("streaming");
  };
  const stop = () => { cancelled.current = true; setPhase("idle"); setStreamId(null); };
  const regenerate = () => { const lastUser = [...msgs].reverse().find((m) => m.role === "user"); if (!lastUser) return; const i = msgs.indexOf(lastUser); ask(lastUser.content, lastUser.files, msgs.slice(0, i)); };

  return (
    <div className={cn("flex h-[100dvh] min-h-[560px] bg-[var(--ui-bg-layout)] font-sans text-[var(--ui-text)]", className)}>
      {sidebar && (
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 md:flex">
          <button type="button" onClick={() => { stop(); setMsgs([]); }} className="flex h-10 items-center gap-2 rounded-xl border border-[var(--ui-border)] px-3 text-sm font-medium text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]"><Icon name="plus" size={16} />New chat</button>
          <p className="mt-5 mb-1 px-2 text-[11px] font-semibold tracking-wide text-[var(--ui-text-secondary)] uppercase">Recent</p>
          {["Q4 pricing strategy", "Invoice reminders", "Rotterdam shipment", "Onboarding email"].map((t, i) => <button key={t} type="button" className={cn("truncate rounded-lg px-2 py-2 text-left text-sm", i === 0 ? "bg-[var(--ui-surface-raised)] font-medium text-[var(--ui-heading)]" : "hover:bg-[var(--ui-surface-raised)]")}>{t}</button>)}
          <div className="mt-auto flex items-center gap-2 rounded-xl p-2 hover:bg-[var(--ui-surface-raised)]"><span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">MM</span><span className="text-sm"><b className="block text-[var(--ui-heading)]">Malik Mueez</b><span className="text-xs text-[var(--ui-text-secondary)]">Pro plan</span></span></div>
        </aside>
      )}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-2 border-b border-[var(--ui-border)] bg-[var(--ui-surface)] px-4"><b className="font-display text-[var(--ui-heading)]">{title}</b><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{model}</span></header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
            {!msgs.length && (
              <div className="pt-[8vh] text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-violet-500 text-white shadow-lg shadow-primary/30"><Icon name="zap" size={26} /></span>
                <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--ui-heading)]">How can I help, Mueez?</h2>
                <div className="mx-auto mt-6 grid max-w-xl gap-2 sm:grid-cols-2">{SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => ask(s)} className="rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 text-left text-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md">{s}</button>)}</div>
              </div>
            )}
            {msgs.map((m) => <ChatBubble key={m.id} message={m} variant={variant} streaming={m.id === streamId} onStreamDone={() => { setStreamId(null); setPhase("idle"); }} onRegenerate={m === msgs.at(-1) ? regenerate : undefined} />)}
            {phase === "thinking" && <div className="flex gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-violet-500 text-white"><Icon name="zap" size={15} /></span><div className="pt-1.5"><ThinkingIndicator variant={thinking} steps={["Reading your question", "Calling get_sales_stats", "Writing the answer"]} /></div></div>}
            <div ref={end} />
          </div>
        </div>
        <div className="mx-auto w-full max-w-3xl px-4 pb-4">
          <PromptInput onSend={(t, f) => ask(t, f)} onStop={stop} busy={phase !== "idle"} models={models} model={model} onModelChange={setModel} variant={inputVariant} />
          <p className="mt-2 text-center text-[11px] text-[var(--ui-text-secondary)]">AI can make mistakes. Check important info.</p>
        </div>
      </main>
    </div>
  );
}
