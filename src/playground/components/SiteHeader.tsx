import { useEffect, useMemo, useRef, useState } from "react";
import { brand } from "../../../brand.config";
import { Drawer, Markdown } from "../../lib";
import changelog from "../../../CHANGELOG.md?raw";
import pkg from "../../../package.json";
import type { ComponentEntry } from "../registry";

/* Documentation-site header (Ant Design style): logo, global search, section links, resources,
   version + changelog, language, direction, theme and GitHub. */

export type Lang = "en" | "ur";
export const UI_TEXT = {
  en: { search: "Search components…", overview: "overview", resources: "Resources", changelog: "Changelog", direction: "Text direction", language: "Language", theme: "Theme", noResults: "No components found" },
  ur: { search: "کمپوننٹ تلاش کریں…", overview: "جائزہ", resources: "وسائل", changelog: "تبدیلیاں", direction: "تحریر کی سمت", language: "زبان", theme: "تھیم", noResults: "کوئی کمپوننٹ نہیں ملا" },
};
export const TAB_UR: Record<string, string> = { components: "کمپوننٹس", sections: "سیکشنز", dashboards: "ڈیش بورڈز", apps: "ایپس اور AI", pages: "پیجز", unique: "منفرد", landing: "لینڈنگ" };

interface Tab { id: string; label: string }
interface Props {
  tabs: readonly Tab[];
  activeTab: string;
  onTab: (id: string) => void;
  entries: ComponentEntry[];
  tabOf: (e: ComponentEntry) => Tab;
  onOpen: (id: string) => void;
  accent: string;
  mode: "light" | "dark" | "system";
  onMode: (m: "light" | "dark" | "system") => void;
  rtl: boolean;
  onRtl: (v: boolean) => void;
  lang: Lang;
  onLang: (l: Lang) => void;
}

const versions = [...changelog.matchAll(/^## (\d+\.\d+\.\d+)/gm)].map((m) => m[1]);
const iconBtn = "flex size-8 shrink-0 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white";
const Svg = ({ d, className = "size-4" }: { d: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

const RESOURCES = [
  { label: "Getting started", hint: "npm i kitebase, import styles", href: "#overview-components" },
  { label: "CLI", hint: "npx kitebase add data-grid", href: "#data-grid" },
  { label: "Next.js starter", hint: "templates/nextjs, AI assistant included", href: "#ai-chat" },
  { label: "Theme customizer", hint: "Colors, radius, layouts", href: "#theme-customizer" },
  { label: "License", hint: "Free, Pro and Extended", href: "#overview-components" },
];

export function SiteHeader({ tabs, activeTab, onTab, entries, tabOf, onOpen, accent, mode, onMode, rtl, onRtl, lang, onLang }: Props) {
  const t = UI_TEXT[lang];
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [res, setRes] = useState(false);
  const [log, setLog] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const resBox = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return entries
      .filter((e) => `${e.name} ${e.category} ${e.description}`.toLowerCase().includes(s))
      .sort((a, b) => Number(!a.name.toLowerCase().startsWith(s)) - Number(!b.name.toLowerCase().startsWith(s)))
      .slice(0, 8);
  }, [q, entries]);

  // ⌘K / Ctrl+K or "/" focuses search; clicks outside close the popups
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); input.current?.focus(); setOpen(true); }
    };
    const down = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
      if (!resBox.current?.contains(e.target as Node)) setRes(false);
    };
    addEventListener("keydown", key); addEventListener("mousedown", down);
    return () => { removeEventListener("keydown", key); removeEventListener("mousedown", down); };
  }, []);

  const go = (e: ComponentEntry) => { onOpen(e.id); setQ(""); setOpen(false); input.current?.blur(); };
  const label = (tab: Tab) => (lang === "ur" ? TAB_UR[tab.id] ?? tab.label : tab.label);
  const nextMode = { light: "dark", dark: "system", system: "light" } as const;

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-950" dir={lang === "ur" ? "rtl" : "ltr"}>
      {/* Logo */}
      <a href="#overview-components" onClick={(e) => { e.preventDefault(); onTab("components"); }} className="flex shrink-0 items-center gap-2.5">
        <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
          <path d="M16 2 30 16 16 30 2 16Z" fill="none" stroke={accent} strokeWidth="3" strokeLinejoin="round" />
          <path d="M16 9 23 16 16 23 9 16Z" fill="#fa8c15" />
        </svg>
        <span className="hidden font-semibold tracking-tight text-zinc-900 sm:block dark:text-white">{brand.name}</span>
      </a>

      {/* Search */}
      <div ref={box} className="relative ms-2 min-w-0 flex-1 md:max-w-xs">
        <label className="flex h-8 items-center gap-2 rounded-md px-2 text-sm text-zinc-500 focus-within:bg-zinc-100 hover:bg-zinc-50 dark:focus-within:bg-zinc-900 dark:hover:bg-zinc-900">
          <Svg d="m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14" className="size-4 shrink-0" />
          <input ref={input} value={q} placeholder={t.search} aria-label={t.search} role="combobox" aria-expanded={open && !!q} aria-controls="site-search"
            onChange={(e) => { setQ(e.target.value); setOpen(true); setIdx(0); }} onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter" && results[idx]) go(results[idx]);
              if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
            }}
            className="min-w-0 flex-1 bg-transparent text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white" />
          <kbd className="hidden rounded border border-zinc-200 px-1 font-sans text-[10px] text-zinc-400 lg:block dark:border-zinc-700">Ctrl K</kbd>
        </label>
        {open && q && (
          <ul id="site-search" role="listbox" className="absolute top-full z-50 mt-1 w-[min(420px,90vw)] overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            {results.length ? results.map((e, i) => (
              <li key={e.id} role="option" aria-selected={i === idx} onMouseEnter={() => setIdx(i)} onMouseDown={(ev) => { ev.preventDefault(); go(e); }}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${i === idx ? "bg-zinc-100 dark:bg-zinc-800" : ""}`}>
                <span className="min-w-0 flex-1"><span className="font-medium text-zinc-900 dark:text-white">{e.name}</span><span className="block truncate text-xs text-zinc-500">{e.description}</span></span>
                <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800">{label(tabOf(e))} · {e.category}</span>
              </li>
            )) : <li className="px-3 py-3 text-sm text-zinc-500">{t.noResults}</li>}
          </ul>
        )}
      </div>

      {/* Section links */}
      <nav aria-label="Sections" className="hidden min-w-0 items-center gap-0.5 lg:flex">
        <div className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => onTab(tab.id)} aria-current={tab.id === activeTab ? "page" : undefined}
            className="relative shrink-0 px-2.5 py-4 text-sm whitespace-nowrap text-zinc-700 transition hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
            style={tab.id === activeTab ? { color: accent } : undefined}>
            {label(tab)}
            {(tab.id === "unique" || tab.id === "apps") && <span className="ms-1 rounded-full bg-[#fa8c15] px-1.5 py-px text-[9px] font-bold text-white">NEW</span>}
            {tab.id === activeTab && <span className="absolute inset-x-2.5 bottom-0 h-0.5 rounded-full" style={{ background: accent }} />}
          </button>
        ))}
        </div>
        <div ref={resBox} className="relative shrink-0">
          <button onClick={() => setRes(!res)} aria-expanded={res} className="flex items-center gap-1 whitespace-nowrap px-2.5 py-4 text-sm text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white">
            {t.resources}<Svg d="m6 9 6 6 6-6" className="size-3.5" />
          </button>
          {res && (
            <div className="absolute end-0 top-full z-50 w-64 rounded-lg border border-zinc-200 bg-white p-1 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
              {RESOURCES.map((r) => (
                <a key={r.label} href={r.href} onClick={(e) => { e.preventDefault(); setRes(false); const h = r.href.slice(1); if (h.startsWith("overview-")) onTab(h.slice(9)); else onOpen(h); }}
                  className="block rounded-md px-3 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                  <span className="font-medium text-zinc-900 dark:text-white">{r.label}</span>
                  <span className="block text-xs text-zinc-500">{r.hint}</span>
                </a>
              ))}
              <button onClick={() => { setRes(false); setLog(true); }} className="block w-full rounded-md px-3 py-2 text-start text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <span className="font-medium text-zinc-900 dark:text-white">{t.changelog}</span><span className="block text-xs text-zinc-500">What's new in each version</span>
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile: section picker */}
      <select value={activeTab} onChange={(e) => onTab(e.target.value)} aria-label="Section" className="h-8 rounded-md border border-zinc-200 bg-transparent px-2 text-sm lg:hidden dark:border-zinc-700">
        {tabs.map((tab) => <option key={tab.id} value={tab.id}>{label(tab)}</option>)}
      </select>

      {/* Tools */}
      <div className="ms-auto flex shrink-0 items-center gap-1">
        <select value={pkg.version} onChange={() => setLog(true)} aria-label="Version" title={t.changelog}
          className="hidden h-7 rounded-md border border-zinc-200 bg-transparent px-1.5 text-xs text-zinc-600 sm:block dark:border-zinc-700 dark:text-zinc-300">
          {versions.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <button onClick={() => onLang(lang === "en" ? "ur" : "en")} title={t.language} aria-label={t.language} className={`${iconBtn} w-auto px-1.5 text-xs font-semibold`}>
          {lang === "en" ? "اردو" : "EN"}
        </button>
    
        <button onClick={() => onMode(nextMode[mode])} title={`${t.theme}: ${mode}`} aria-label={`${t.theme}: ${mode}`} className={iconBtn}>
          <Svg d={mode === "light" ? "M12 3v1m0 16v1m9-9h-1M4 12H3m15.4-6.4-.7.7M6.3 17.7l-.7.7m12.8 0-.7-.7M6.3 6.3l-.7-.7M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0" : mode === "dark" ? "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8" : "M3 4h18v12H3zM8 20h8M12 16v4"} />
        </button>
        {brand.repo ? (
          <a href={brand.repo} target="_blank" rel="noreferrer" title="GitHub" aria-label="GitHub repository" className={iconBtn}>
            <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5" /></svg>
          </a>
        ) : null}
      </div>

      <Drawer open={log} onClose={() => setLog(false)} title={`${t.changelog} · v${pkg.version}`}>
        <div className="text-sm"><Markdown text={changelog.replace(/^# .*\n/, "")} /></div>
      </Drawer>
    </header>
  );
}
