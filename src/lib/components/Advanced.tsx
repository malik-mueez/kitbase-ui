import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "../dashboard/icons";

/* Advanced components: command palette, lightbox, onboarding tour, cookie banner, rich text editor, mega menu. */

/** Portal into the document the component lives in (works inside iframes too). */
function useOwnerDoc() {
  const ref = useRef<HTMLSpanElement>(null);
  const [doc, setDoc] = useState<Document | null>(null);
  useLayoutEffect(() => setDoc(ref.current?.ownerDocument ?? document), []);
  return [ref, doc] as const;
}

const surface = "border border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-text)] shadow-2xl";

/* ───────────────────────────── CommandPalette ───────────────────────────── */

export interface CommandItem { id: string; label: string; group?: string; icon?: IconName; shortcut?: string; onSelect?: () => void }
export interface CommandPaletteProps {
  items: CommandItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Open with ⌘K / Ctrl+K. Default true */
  hotkey?: boolean;
  placeholder?: string;
  variant?: "default" | "spotlight" | "minimal";
  /** Render inline instead of as a modal (for previews) */
  inline?: boolean;
}

export function CommandPalette({ items, open: openProp, onOpenChange, hotkey = true, placeholder = "Type a command or search…", variant = "default", inline }: CommandPaletteProps) {
  const [inner, setInner] = useState(false);
  const open = inline || (openProp ?? inner);
  const setOpen = (v: boolean) => { setInner(v); onOpenChange?.(v); };
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const [anchor, doc] = useOwnerDoc();
  useEffect(() => {
    const win = doc?.defaultView;
    if (!hotkey || inline || !win) return;
    const on = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(!open); } };
    win.addEventListener("keydown", on);
    return () => win.removeEventListener("keydown", on);
  });
  useEffect(() => { if (open) { setQ(""); setIdx(0); setTimeout(() => input.current?.focus(), 0); } }, [open]);
  const list = useMemo(() => items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase())), [items, q]);
  const groups = useMemo(() => [...new Set(list.map((i) => i.group ?? "Results"))], [list]);
  const choose = (i?: CommandItem) => { if (!i) return; i.onSelect?.(); if (!inline) setOpen(false); };
  if (!open) return <span ref={anchor} hidden />;
  const box = (
    <div role="dialog" aria-label="Command palette" onKeyDown={(e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(list.length - 1, i + 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
      if (e.key === "Enter") choose(list[idx]);
      if (e.key === "Escape" && !inline) setOpen(false);
    }} className={cn("w-full max-w-xl overflow-hidden font-sans", surface, variant === "spotlight" ? "rounded-3xl bg-[var(--ui-surface)]/85 backdrop-blur-xl" : variant === "minimal" ? "rounded-lg shadow-lg" : "rounded-2xl", !inline && "animate-[ui-zoom-in_.15s_ease-out]")}>
      <div className={cn("flex items-center gap-3 px-4", variant === "spotlight" ? "h-16" : "h-13 border-b border-[var(--ui-border)]")}>
        <Icon name="search" size={variant === "spotlight" ? 22 : 18} className="text-[var(--ui-text-secondary)]" />
        <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }} placeholder={placeholder} aria-label="Search commands" role="combobox" aria-expanded aria-controls="cmd-list" aria-activedescendant={list[idx] ? `cmd-${list[idx].id}` : undefined}
          className={cn("flex-1 bg-transparent outline-none placeholder:text-[var(--ui-text-secondary)]", variant === "spotlight" ? "text-xl" : "text-sm")} />
        <kbd className="rounded border border-[var(--ui-border)] px-1.5 py-0.5 text-[10px] text-[var(--ui-text-secondary)]">ESC</kbd>
      </div>
      <ul id="cmd-list" role="listbox" className="max-h-80 overflow-y-auto p-2">
        {!list.length && <li className="py-8 text-center text-sm text-[var(--ui-text-secondary)]">No results for “{q}”</li>}
        {groups.map((g) => (
          <li key={g} role="presentation">
            {variant !== "minimal" && <p className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-[var(--ui-text-secondary)] uppercase">{g}</p>}
            <ul role="group">{list.filter((i) => (i.group ?? "Results") === g).map((i) => {
              const n = list.indexOf(i);
              return (
                <li key={i.id} id={`cmd-${i.id}`} role="option" aria-selected={n === idx} onMouseMove={() => setIdx(n)} onClick={() => choose(i)}
                  className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm", n === idx ? "bg-primary text-white" : "text-[var(--ui-heading)]")}>
                  {i.icon && <Icon name={i.icon} size={16} className={n === idx ? "text-white" : "text-[var(--ui-text-secondary)]"} />}
                  <span className="flex-1">{i.label}</span>
                  {i.shortcut && <kbd className={cn("text-[11px]", n === idx ? "text-white/80" : "text-[var(--ui-text-secondary)]")}>{i.shortcut}</kbd>}
                </li>
              );
            })}</ul>
          </li>
        ))}
      </ul>
      <footer className="flex gap-4 border-t border-[var(--ui-border)] px-4 py-2 text-[11px] text-[var(--ui-text-secondary)]"><span>↑↓ navigate</span><span>↵ select</span><span className="ml-auto">⌘K toggle</span></footer>
    </div>
  );
  if (inline) return box;
  return <><span ref={anchor} hidden />{doc && createPortal(<div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>{box}</div>, doc.body)}</>;
}

/* ───────────────────────────── Lightbox ───────────────────────────── */

export interface LightboxImage { src: string; alt: string; caption?: string }
export interface LightboxProps { images: LightboxImage[]; layout?: "grid" | "masonry" | "carousel"; columns?: 2 | 3 | 4 }

export function Lightbox({ images, layout = "grid", columns = 3 }: LightboxProps) {
  const [open, setOpen] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const go = (d: number) => setOpen((o) => (o === null ? o : (o + d + images.length) % images.length));
  const [anchor, doc] = useOwnerDoc();
  useEffect(() => {
    const win = doc?.defaultView;
    if (open === null || !win) return;
    const on = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    win.addEventListener("keydown", on);
    return () => win.removeEventListener("keydown", on);
  });
  const cols = { 2: "grid-cols-2", 3: "grid-cols-2 sm:grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" }[columns];
  const thumb = (img: LightboxImage, i: number, cls?: string) => (
    <button key={img.src} type="button" onClick={() => { setOpen(i); setZoom(false); }} aria-label={`Open ${img.alt}`} className={cn("group relative block overflow-hidden rounded-xl", cls)}>
      <img src={img.src} alt={img.alt} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-110" />
      <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100"><Icon name="eye" size={22} /></span>
    </button>
  );
  return (
    <>
      <span ref={anchor} hidden />
      {layout === "masonry" ? <div className={cn("gap-3 [&>*]:mb-3", columns === 2 ? "columns-2" : columns === 4 ? "columns-2 sm:columns-4" : "columns-2 sm:columns-3")}>{images.map((im, i) => thumb(im, i, i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/3]"))}</div>
        : layout === "carousel" ? <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">{images.map((im, i) => thumb(im, i, "aspect-[4/3] w-72 shrink-0 snap-start"))}</div>
          : <div className={cn("grid gap-3", cols)}>{images.map((im, i) => thumb(im, i, "aspect-square"))}</div>}
      {open !== null && doc && createPortal(
        <div role="dialog" aria-modal aria-label="Image viewer" className="fixed inset-0 z-[100] flex flex-col bg-black/90 text-white backdrop-blur animate-[ui-fade-in_.2s_ease-out]">
          <header className="flex items-center gap-2 p-4 text-sm"><span className="tabular-nums">{open + 1} / {images.length}</span><span className="ml-2 truncate text-white/70">{images[open].caption ?? images[open].alt}</span>
            <button type="button" aria-label={zoom ? "Zoom out" : "Zoom in"} onClick={() => setZoom(!zoom)} className="ml-auto rounded-full p-2 hover:bg-white/10"><Icon name={zoom ? "minus" : "plus"} size={20} /></button>
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="rounded-full p-2 hover:bg-white/10"><Icon name="x" size={20} /></button></header>
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-14" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <img key={open} src={images[open].src} alt={images[open].alt} onClick={() => setZoom(!zoom)} className={cn("max-h-full max-w-full rounded-lg object-contain transition-transform duration-300 animate-[ui-zoom-in_.25s_ease-out]", zoom ? "scale-[1.8] cursor-zoom-out" : "cursor-zoom-in")} />
            <button type="button" aria-label="Previous" onClick={() => go(-1)} className="absolute left-3 rounded-full bg-white/10 p-3 hover:bg-white/20"><Icon name="chevronLeft" size={22} /></button>
            <button type="button" aria-label="Next" onClick={() => go(1)} className="absolute right-3 rounded-full bg-white/10 p-3 hover:bg-white/20"><Icon name="chevronRight" size={22} /></button>
          </div>
          <div className="flex justify-center gap-2 overflow-x-auto p-4">{images.map((im, i) => <button key={im.src} type="button" aria-label={`Show ${im.alt}`} onClick={() => setOpen(i)} className={cn("h-14 w-20 shrink-0 overflow-hidden rounded-md ring-2 transition", i === open ? "ring-white" : "opacity-50 ring-transparent hover:opacity-100")}><img src={im.src} alt="" className="size-full object-cover" /></button>)}</div>
        </div>, doc.body)}
    </>
  );
}

/* ───────────────────────────── Tour ───────────────────────────── */

export interface TourStep { target: string; title: string; content: ReactNode }
export interface TourProps { steps: TourStep[]; open: boolean; onClose: () => void; /** Element whose descendants are searched for targets (defaults to document) */ root?: HTMLElement | null; variant?: "spotlight" | "card" }

export function Tour({ steps, open, onClose, root, variant = "spotlight" }: TourProps) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [anchor, doc] = useOwnerDoc();
  useEffect(() => { if (open) setI(0); }, [open]);
  useLayoutEffect(() => {
    const w = doc?.defaultView;
    if (!open || !doc || !w) return;
    const find = () => { const el = (root ?? doc).querySelector(steps[i]?.target); el?.scrollIntoView({ block: "nearest" }); setRect(el ? el.getBoundingClientRect() : null); };
    find();
    w.addEventListener("resize", find);
    return () => w.removeEventListener("resize", find);
  }, [open, i, steps, root, doc]);
  const win = doc?.defaultView;
  if (!open || !steps[i] || !doc || !win) return <span ref={anchor} hidden />;
  const s = steps[i], pad = 6, last = i === steps.length - 1;
  const top = rect ? Math.min(rect.bottom + 14, win.innerHeight - 200) : win.innerHeight / 2 - 90;
  const left = rect ? Math.max(12, Math.min(rect.left, win.innerWidth - 332)) : win.innerWidth / 2 - 160;
  return <><span ref={anchor} hidden />{createPortal(
    <div className="fixed inset-0 z-[100] font-sans">
      {variant === "spotlight" && rect
        ? <div className="pointer-events-none absolute rounded-xl transition-all duration-300 ease-out" style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2, boxShadow: "0 0 0 9999px rgb(0 0 0 / .55)" }} />
        : <div className="absolute inset-0 bg-black/40" />}
      {variant === "card" && rect && <div className="pointer-events-none absolute animate-[fx-ripple_1.5s_ease-out_infinite] rounded-full border-2 border-primary" style={{ top: rect.top + rect.height / 2 - 12, left: rect.left + rect.width / 2 - 12, width: 24, height: 24 }} />}
      <div role="dialog" aria-label={s.title} className={cn("absolute w-80 rounded-2xl p-5 transition-all duration-300", surface)} style={{ top, left }}>
        <div className="mb-1 flex items-center justify-between"><b className="font-display text-[var(--ui-heading)]">{s.title}</b><button type="button" aria-label="Close tour" onClick={onClose} className="rounded p-1 text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]"><Icon name="x" size={15} /></button></div>
        <div className="text-sm text-[var(--ui-text-secondary)]">{s.content}</div>
        <div className="mt-4 flex items-center gap-2">
          <span className="flex gap-1">{steps.map((_, n) => <span key={n} className={cn("h-1.5 rounded-full transition-all", n === i ? "w-5 bg-primary" : "w-1.5 bg-[var(--ui-border)]")} />)}</span>
          {i > 0 && <button type="button" onClick={() => setI(i - 1)} className="ml-auto rounded-md px-3 py-1.5 text-sm text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]">Back</button>}
          <button type="button" onClick={() => (last ? onClose() : setI(i + 1))} className={cn("rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white", i === 0 && "ml-auto")}>{last ? "Finish" : "Next"}</button>
        </div>
      </div>
    </div>, doc.body)}</>;
}

/* ───────────────────────────── CookieBanner ───────────────────────────── */

export interface CookieBannerProps { variant?: "bar" | "card" | "modal"; storageKey?: string; onDecision?: (choice: { analytics: boolean; marketing: boolean }) => void; /** Ignore saved choice (for previews) */ forceShow?: boolean }

export function CookieBanner({ variant = "card", storageKey = "kitebase:cookies", onDecision, forceShow }: CookieBannerProps) {
  const [show, setShow] = useState(() => { try { return forceShow || !localStorage.getItem(storageKey); } catch { return true; } });
  const [custom, setCustom] = useState(false);
  const [prefs, setPrefs] = useState({ analytics: true, marketing: false });
  if (!show) return forceShow ? <button type="button" onClick={() => setShow(true)} className="rounded-md bg-primary px-3 py-2 text-sm text-white">Show cookie banner again</button> : null;
  const decide = (p: typeof prefs) => { try { localStorage.setItem(storageKey, JSON.stringify(p)); } catch { /* ignore */ } onDecision?.(p); setShow(false); };
  const actions = (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => setCustom(!custom)} className="rounded-md border border-[var(--ui-border)] px-3 py-2 text-sm font-medium text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]">{custom ? "Hide" : "Customize"}</button>
      <button type="button" onClick={() => decide({ analytics: false, marketing: false })} className="rounded-md border border-[var(--ui-border)] px-3 py-2 text-sm font-medium text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]">Reject all</button>
      <button type="button" onClick={() => decide(custom ? prefs : { analytics: true, marketing: true })} className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-[var(--ui-primary-hover)]">{custom ? "Save choices" : "Accept all"}</button>
    </div>
  );
  const toggles = custom && (
    <div className="mt-3 space-y-2 rounded-lg bg-[var(--ui-surface-soft)] p-3 text-sm">
      <label className="flex items-center justify-between"><span>Necessary <span className="text-xs text-[var(--ui-text-secondary)]">(always on)</span></span><input type="checkbox" checked disabled /></label>
      {(["analytics", "marketing"] as const).map((k) => <label key={k} className="flex items-center justify-between capitalize">{k}<input type="checkbox" checked={prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} className="accent-[var(--ui-primary)]" /></label>)}
    </div>
  );
  const text = <p className="text-sm text-[var(--ui-text-secondary)]">We use cookies to improve your experience and analyse traffic. Read our <a href="#" className="font-medium text-primary underline">cookie policy</a>.</p>;
  const wrap = forceShow ? "absolute" : "fixed";
  if (variant === "bar") return <div role="region" aria-label="Cookie consent" className={cn(wrap, "inset-x-0 bottom-0 z-[90] border-t border-[var(--ui-border)] bg-[var(--ui-surface)] p-4 font-sans shadow-[0_-8px_30px_rgb(0_0_0/.08)] animate-[ui-fade-up_.3s_ease-out]")}><div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4"><span className="text-2xl">🍪</span><div className="min-w-60 flex-1">{text}{toggles}</div>{actions}</div></div>;
  if (variant === "modal") return <div className={cn(wrap, "inset-0 z-[90] flex items-center justify-center bg-black/45 p-4 font-sans")}><div role="dialog" aria-label="Cookie consent" className={cn("w-full max-w-md rounded-2xl p-6 animate-[ui-zoom-in_.2s_ease-out]", surface)}><div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-2xl">🍪</div><b className="font-display text-lg text-[var(--ui-heading)]">We value your privacy</b><div className="mt-2 mb-4">{text}</div>{toggles}<div className="mt-4">{actions}</div></div></div>;
  return <div role="region" aria-label="Cookie consent" className={cn(wrap, "bottom-4 left-4 z-[90] w-[calc(100%-2rem)] max-w-sm rounded-2xl p-5 font-sans animate-[ui-fade-up_.3s_ease-out]", surface)}><b className="mb-1 flex items-center gap-2 text-[var(--ui-heading)]">🍪 Cookies</b>{text}{toggles}<div className="mt-4">{actions}</div></div>;
}

/* ───────────────────────────── RichTextEditor ───────────────────────────── */

export interface RichTextEditorProps { defaultValue?: string; onChange?: (html: string) => void; placeholder?: string; variant?: "classic" | "bubble" | "minimal"; minHeight?: number }

const TOOLS: { cmd: string; label: string; arg?: string; glyph: ReactNode }[] = [
  { cmd: "bold", label: "Bold", glyph: <b>B</b> }, { cmd: "italic", label: "Italic", glyph: <i className="font-serif">I</i> }, { cmd: "underline", label: "Underline", glyph: <u>U</u> }, { cmd: "strikeThrough", label: "Strikethrough", glyph: <s>S</s> },
  { cmd: "formatBlock", arg: "H2", label: "Heading", glyph: "H2" }, { cmd: "formatBlock", arg: "BLOCKQUOTE", label: "Quote", glyph: "❝" },
  { cmd: "insertUnorderedList", label: "Bullet list", glyph: "•≡" }, { cmd: "insertOrderedList", label: "Numbered list", glyph: "1≡" },
  { cmd: "createLink", label: "Link", glyph: <Icon name="link" size={14} /> }, { cmd: "removeFormat", label: "Clear formatting", glyph: "⌫" },
];

/** Lightweight contentEditable editor. Uses document.execCommand, which works in all browsers but is deprecated, so swap in Tiptap or Lexical for heavy use. */
export function RichTextEditor({ defaultValue = "<p>Start writing <b>something great</b>…</p>", onChange, placeholder = "Write…", variant = "classic", minHeight = 180 }: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string[]>([]);
  const [bubble, setBubble] = useState<{ x: number; y: number } | null>(null);
  const [words, setWords] = useState(0);
  useEffect(() => { if (ref.current) { ref.current.innerHTML = defaultValue; setWords(ref.current.innerText.trim().split(/\s+/).filter(Boolean).length); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const doc = () => ref.current?.ownerDocument ?? document;
  const sync = () => {
    const d = doc();
    setActive(["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList"].filter((c) => { try { return d.queryCommandState(c); } catch { return false; } }));
    if (variant === "bubble") {
      const sel = d.getSelection();
      if (sel && !sel.isCollapsed && ref.current?.contains(sel.anchorNode)) { const r = sel.getRangeAt(0).getBoundingClientRect(), b = ref.current.getBoundingClientRect(); setBubble({ x: r.left - b.left + r.width / 2, y: r.top - b.top }); } else setBubble(null);
    }
  };
  const run = (t: (typeof TOOLS)[number]) => {
    ref.current?.focus();
    const arg = t.cmd === "createLink" ? (doc().defaultView?.prompt("Link URL", "https://") ?? undefined) : t.arg;
    if (t.cmd === "createLink" && !arg) return;
    doc().execCommand(t.cmd, false, arg);
    sync(); input();
  };
  const input = () => { const el = ref.current; if (!el) return; onChange?.(el.innerHTML); setWords(el.innerText.trim().split(/\s+/).filter(Boolean).length); };
  const bar = (cls: string, tools = TOOLS) => (
    <div role="toolbar" aria-label="Formatting" className={cls}>{tools.map((t) => (
      <button key={t.label} type="button" title={t.label} aria-label={t.label} aria-pressed={active.includes(t.cmd)} onMouseDown={(e) => { e.preventDefault(); run(t); }}
        className={cn("flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 text-sm transition", active.includes(t.cmd) ? "bg-primary text-white" : variant === "bubble" ? "text-white hover:bg-white/15" : "text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]")}>{t.glyph}</button>
    ))}</div>
  );
  return (
    <div className={cn("relative font-sans", variant !== "minimal" && "overflow-visible rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15")}>
      {variant === "classic" && bar("flex flex-wrap gap-0.5 border-b border-[var(--ui-border)] p-1.5")}
      {variant === "bubble" && bubble && <div className="absolute z-10 -translate-x-1/2 -translate-y-full animate-[ui-fade-in_.12s] pb-2" style={{ left: bubble.x, top: bubble.y }}>{bar("flex gap-0.5 rounded-lg bg-zinc-900 p-1 shadow-xl", TOOLS.slice(0, 6))}</div>}
      <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label="Editor" data-placeholder={placeholder} onInput={input} onKeyUp={sync} onMouseUp={sync} onBlur={() => setBubble(null)}
        className="prose-sm max-w-none p-4 text-sm leading-relaxed text-[var(--ui-heading)] outline-none empty:before:text-[var(--ui-text-secondary)] empty:before:content-[attr(data-placeholder)] [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
        style={{ minHeight }} />
      {variant !== "minimal" && <footer className="flex justify-between border-t border-[var(--ui-border-soft)] px-4 py-1.5 text-[11px] text-[var(--ui-text-secondary)]"><span>{variant === "bubble" ? "Select text to format" : "Ctrl+B / I / U"}</span><span>{words} words</span></footer>}
    </div>
  );
}

/* ───────────────────────────── MegaMenu ───────────────────────────── */

export interface MegaMenuLink { label: string; description?: string; icon?: IconName; href?: string; badge?: string }
export interface MegaMenuItem { label: string; columns?: { title: string; links: MegaMenuLink[] }[]; feature?: { title: string; text: string; cta: string }; href?: string }
export interface MegaMenuProps { items: MegaMenuItem[]; brand?: ReactNode; variant?: "light" | "dark" | "glass"; trigger?: "hover" | "click" }

export function MegaMenu({ items, brand = "Kitebase", variant = "light", trigger = "hover" }: MegaMenuProps) {
  const [open, setOpen] = useState<number | null>(null);
  const timer = useRef<number>(undefined);
  const enter = (i: number) => { if (trigger !== "hover") return; clearTimeout(timer.current); setOpen(i); };
  const leave = () => { if (trigger !== "hover") return; timer.current = window.setTimeout(() => setOpen(null), 120); };
  const dark = variant === "dark";
  const nav = dark ? "bg-[#003366] text-white" : variant === "glass" ? "bg-white/70 backdrop-blur-xl dark:bg-zinc-900/70" : "bg-[var(--ui-surface)]";
  return (
    <nav aria-label="Main" className={cn("relative z-40 border-b font-sans", dark ? "border-white/10" : "border-[var(--ui-border)]", nav)} onMouseLeave={leave} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4">
        <span className={cn("mr-6 font-display text-lg font-bold", !dark && "text-[var(--ui-heading)]")}>{brand}</span>
        {items.map((it, i) => it.columns ? (
          <button key={it.label} type="button" aria-expanded={open === i} onMouseEnter={() => enter(i)} onClick={() => setOpen(open === i ? null : i)}
            className={cn("flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition", dark ? "hover:bg-white/10" : "text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]", open === i && (dark ? "bg-white/10" : "bg-[var(--ui-surface-raised)]"))}>
            {it.label}<Icon name="chevronDown" size={14} className={cn("transition-transform", open === i && "rotate-180")} />
          </button>
        ) : <a key={it.label} href={it.href ?? "#"} onMouseEnter={leave} className={cn("rounded-md px-3 py-2 text-sm font-medium", dark ? "hover:bg-white/10" : "text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]")}>{it.label}</a>)}
        <a href="#" className="ml-auto rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">Get started</a>
      </div>
      {open !== null && items[open]?.columns && (
        <div onMouseEnter={() => clearTimeout(timer.current)} className="absolute inset-x-0 top-full animate-[ui-fade-in_.18s_ease-out] border-b border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-text)] shadow-xl">
          <div className="mx-auto grid max-w-6xl gap-8 p-6" style={{ gridTemplateColumns: `repeat(${items[open].columns!.length}, minmax(0,1fr))${items[open].feature ? " 280px" : ""}` }}>
            {items[open].columns!.map((c) => (
              <div key={c.title}><p className="mb-3 text-xs font-semibold tracking-wide text-[var(--ui-text-secondary)] uppercase">{c.title}</p>
                <ul className="space-y-1">{c.links.map((l) => (
                  <li key={l.label}><a href={l.href ?? "#"} className="group flex gap-3 rounded-lg p-2 transition hover:bg-[var(--ui-surface-raised)]">
                    {l.icon && <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white"><Icon name={l.icon} size={17} /></span>}
                    <span><b className="flex items-center gap-2 text-sm font-medium text-[var(--ui-heading)]">{l.label}{l.badge && <span className="rounded-full bg-[var(--ui-accent)] px-1.5 text-[10px] text-white">{l.badge}</span>}</b>{l.description && <span className="text-xs text-[var(--ui-text-secondary)]">{l.description}</span>}</span>
                  </a></li>))}
                </ul>
              </div>
            ))}
            {items[open].feature && <div className="rounded-2xl bg-linear-to-br from-primary to-[#003366] p-5 text-white"><b className="font-display text-lg">{items[open].feature!.title}</b><p className="mt-2 text-sm text-white/75">{items[open].feature!.text}</p><a href="#" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">{items[open].feature!.cta}<Icon name="arrowRight" size={14} /></a></div>}
          </div>
        </div>
      )}
    </nav>
  );
}
