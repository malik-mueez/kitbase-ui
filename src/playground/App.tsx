import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { brand } from "../../brand.config";
import { ThemeToggle, useTheme } from "../lib";
import { defaultsFor, registry, type Values } from "./registry";
import { wrapJsx, wrapTsx } from "./codegen";
import { PreviewFrame } from "./components/PreviewFrame";
import { Overview } from "./components/Overview";
import { CodeBlock, CopyButton } from "./components/CodeBlock";
import { Controls, fieldClass } from "./components/Controls";

const sources = import.meta.glob(["../lib/components/*.tsx", "../lib/blocks/*.tsx", "../lib/dashboard/*.tsx", "../lib/fx/*.tsx", "../lib/landing/*.tsx"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const cnSource = (import.meta.glob("../lib/utils/cn.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>)["../lib/utils/cn.ts"];

const VIEWPORTS = [
  { id: "mobile", label: "Mobile", width: 375, icon: "M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm4 17h2" },
  { id: "tablet", label: "Tablet", width: 768, icon: "M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm6 17h2" },
  { id: "desktop", label: "Desktop", width: 0, icon: "M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm5 17h8m-4-4v4" },
] as const;

const PRESETS = ["#155dfc", "#fa8c15", "#003366", "#7c3aed", "#e11d48", "#18181b"];
const TABS = [
  { id: "components", label: "Components", cats: ["Foundations", "Layout", "Actions", "Forms", "Data", "Display", "Feedback", "Overlays", "Loaders", "Navigation", "Filters", "Dashboard", "Charts", "Advanced"] },
  { id: "sections", label: "Sections", cats: ["Sections"] },
  { id: "dashboards", label: "Dashboards", cats: ["Dashboards", "Customizer"] },
  { id: "apps", label: "Apps", cats: ["Apps"] },
  { id: "pages", label: "Pages", cats: ["Pages"] },
  { id: "unique", label: "Unique", cats: ["Buttons FX", "Toggles FX", "Text FX", "Cards FX", "Backgrounds", "Scroll FX", "Auth FX"] },
  { id: "landing", label: "Landing", cats: ["Landing"] },
] as const;
const PAGE_IDS = ["dashboard-page", "dashboard-templates"];
const catOf = (e: { id: string; category: string }) => (PAGE_IDS.includes(e.id) ? "Dashboards" : e.category);
const tabOf = (e: { id: string; category: string }) => (TABS.find((t) => (t.cats as readonly string[]).includes(catOf(e))) ?? TABS[0]);

const FONTS = [
  { label: "Poppins", value: '"Poppins", "Inter", ui-sans-serif, sans-serif' },
  { label: "Inter", value: '"Inter", ui-sans-serif, sans-serif' },
  { label: "System", value: "ui-sans-serif, system-ui, sans-serif" },
];

const THEME_PRESETS = [
  { name: "Portal", primary: "#155dfc", radius: 0.375, font: FONTS[0].value },
  { name: "Navy", primary: "#003366", radius: 0.375, font: FONTS[1].value },
  { name: "Sunset", primary: "#ea580c", radius: 0.75, font: FONTS[0].value },
  { name: "Mono", primary: "#18181b", radius: 0.25, font: FONTS[2].value },
];
type CodeTab = "jsx" | "tsx" | "source";

/** A file's source followed by the local files it imports (recursively), so copy-paste works on its own. */
function withDeps(file: string) {
  const seen = new Set<string>();
  const out: string[] = [];
  const visit = (f: string) => {
    if (seen.has(f)) return;
    seen.add(f);
    const src = sources[`../lib/${f}.tsx`];
    if (src === undefined) return;
    out.push(seen.size === 1 ? src : `
// ── ${f}.tsx ──
${src}`);
    const dir = f.split("/")[0];
    for (const m of src.matchAll(/from "\.\.?\/([\w/]+)"/g)) {
      const raw = m[0].includes('"../') ? m[1] : `${dir}/${m[1]}`;
      if (!raw.startsWith("utils/")) visit(raw);
    }
  };
  visit(file);
  return out.join("\n");
}

function store<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage unavailable */ }
}

export function App() {
  const theme = useTheme({ storageKey: "pg:theme" });
  const appDark = theme.resolved === "dark";
  // Preview follows the app theme; the Light/Dark switch above the preview overrides it until the app theme changes
  const [previewDark, setPreviewDark] = useState(appDark);
  useEffect(() => setPreviewDark(appDark), [appDark]);
  const [activeId, setActiveId] = useState(() => (location.hash.slice(1).startsWith("overview") ? "" : location.hash.slice(1)) || "foundations");
  // antd-style overview grid for a tab; opens on first visit and when a header tab is clicked
  const [overview, setOverview] = useState<string | null>(() => (!location.hash || location.hash.startsWith("#overview") ? location.hash.slice(10) || "components" : null));
  const entry = registry.find((e) => e.id === activeId) ?? registry[0];
  const [values, setValues] = useState<Values>(() => defaultsFor(entry));
  const [className, setClassName] = useState("");
  const [viewport, setViewport] = useState<(typeof VIEWPORTS)[number]["id"]>("desktop");
  const [codeTab, setCodeTab] = useState<CodeTab>("jsx");
  const [primary, setPrimary] = useState(() => store("pg3:primary", "#155dfc"));
  const [radius, setRadius] = useState(() => store("pg3:radius", 0.375));
  const [font, setFont] = useState(() => store("pg3:font", FONTS[0].value));
  const [query, setQuery] = useState("");
  const [rtl, setRtl] = useState(false);

  useEffect(() => { document.title = `${brand.name} — Style guide`; }, []);
  useEffect(() => { save("pg3:primary", primary); save("pg3:radius", radius); save("pg3:font", font); }, [primary, radius, font]);

  const select = (id: string) => {
    const next = registry.find((e) => e.id === id)!;
    setActiveId(id);
    setOverview(null);
    setValues(defaultsFor(next));
    setClassName("");
    history.replaceState(null, "", `#${id}`);
  };

  const vars = useMemo(() => ({ "--ui-primary": primary, "--ui-radius": `${radius}rem`, "--ui-font-display": font }) as CSSProperties, [primary, radius, font]);

  const body = entry.code(values, className.trim());
  const code: Record<CodeTab, string> = {
    jsx: wrapJsx(brand.packageName, entry.imports, body, entry.preamble?.(values, false)),
    tsx: wrapTsx(brand.packageName, entry.imports, entry.typeName, body, entry.preamble?.(values, true), entry.typeImports),
    source: (sources[`../lib/${entry.sourceFile}.tsx`] ?? "") + "\n// ── utils/cn.ts ──\n" + cnSource,
  };
  const themeCss = `:root {\n  --ui-primary: ${primary};\n  --ui-primary-foreground: #ffffff;\n  --ui-radius: ${radius}rem;\n  --ui-font-display: ${font};\n}`;

  const vp = VIEWPORTS.find((v) => v.id === viewport)!;
  const tab = (overview && TABS.find((t) => t.id === overview)) || tabOf(entry);
  const inTab = registry.filter((e) => tabOf(e).id === tab.id);
  const filtered = inTab.filter((e) => e.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg text-sm font-bold text-white" style={{ background: primary }}>
            {brand.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase()}
          </div>
          <div className="leading-tight">
            <p className="font-semibold">{brand.name}</p>
            <p className="hidden text-xs text-zinc-500 sm:block">{brand.tagline}</p>
          </div>
        </div>
        <nav aria-label="Sections" className="mx-4 flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const first = registry.find((e) => tabOf(e).id === t.id);
            if (!first) return null;
            return (
              <button key={t.id} onClick={() => { setOverview(t.id); setQuery(""); history.replaceState(null, "", `#overview-${t.id}`); }} aria-current={t.id === tab.id ? "page" : undefined}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${t.id === tab.id ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}>
                {t.label}{(t.id === "unique" || t.id === "apps") && <span className="ml-1.5 rounded-full bg-[#fa8c15] px-1.5 py-px text-[10px] font-bold text-white">NEW</span>}
              </button>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <code className="hidden rounded-md bg-zinc-100 px-2 py-1 text-xs text-zinc-600 md:block dark:bg-zinc-800 dark:text-zinc-300">npm i {brand.packageName}</code>
          <ThemeToggle variant="segmented" mode={theme.mode} onChange={theme.setMode} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="shrink-0 border-zinc-200 bg-white lg:w-60 lg:overflow-y-auto lg:border-r dark:border-zinc-800 dark:bg-zinc-900">
          <div className="p-3 lg:hidden">
            <select value={entry.id} onChange={(e) => select(e.target.value)} className={fieldClass}>
              {inTab.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="hidden p-3 lg:block">
            <button onClick={() => { setOverview(tab.id); history.replaceState(null, "", `#overview-${tab.id}`); }}
              className={`mb-2 block w-full rounded-md px-2 py-1.5 text-left text-sm font-medium transition ${overview ? "text-white" : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800/50"}`} style={overview ? { background: primary } : undefined}>
              {tab.label} overview
            </button>
            <input placeholder={`Search ${tab.label.toLowerCase()}…`} value={query} onChange={(e) => setQuery(e.target.value)} className={fieldClass} />
            {tab.cats.map((cat) => {
              const items = filtered.filter((e) => catOf(e) === cat);
              if (!items.length) return null;
              return (
                <div key={cat} className="mt-4">
                  <p className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">{cat}</p>
                  {items.map((e) => (
                    <button key={e.id} onClick={() => select(e.id)}
                      className={`block w-full rounded-md px-2 py-1.5 text-left text-sm transition ${!overview && e.id === entry.id ? "bg-zinc-100 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-white" : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800/50"}`}>
                      {e.name}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 overflow-y-auto">
          {overview ? <Overview title={tab.label} accent={primary} onOpen={select} groups={tab.cats.map((cat) => ({ cat, items: inTab.filter((e) => catOf(e) === cat) }))} /> : <div className={`mx-auto space-y-5 p-4 sm:p-6 ${entry.bare ? "max-w-[1400px]" : "max-w-5xl"}`}>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{entry.name}</h1>
              <p className="mt-1 text-sm text-zinc-500">{entry.description}</p>
            </div>

            {/* Preview */}
            <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
                <div className="flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
                  {VIEWPORTS.map((v) => (
                    <button key={v.id} onClick={() => setViewport(v.id)} title={v.label}
                      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${viewport === v.id ? "bg-white shadow-sm dark:bg-zinc-950" : "text-zinc-500"}`}>
                      <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={v.icon} /></svg>
                      <span className="hidden sm:inline">{v.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setRtl(!rtl)} aria-pressed={rtl} title="Preview right-to-left (Arabic, Urdu)" className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${rtl ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"}`}>RTL</button>
                  <span className="text-xs text-zinc-400 tabular-nums">{vp.width ? `${vp.width}px` : "100%"}</span>
                  <div className="flex rounded-lg bg-zinc-100 p-0.5 text-xs font-medium dark:bg-zinc-800">
                    {[false, true].map((d) => (
                      <button key={String(d)} onClick={() => setPreviewDark(d)} className={`rounded-md px-2.5 py-1 transition ${previewDark === d ? "bg-white shadow-sm dark:bg-zinc-950" : "text-zinc-500"}`}>
                        {d ? "Dark" : "Light"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto bg-[radial-gradient(circle,_rgb(0_0_0/0.06)_1px,_transparent_1px)] bg-[size:16px_16px] p-3 dark:bg-[radial-gradient(circle,_rgb(255_255_255/0.06)_1px,_transparent_1px)]">
                <div className="mx-auto overflow-hidden rounded-lg border border-zinc-200 shadow-sm transition-[max-width] duration-300 dark:border-zinc-800"
                  style={{ maxWidth: vp.width || "100%", minWidth: vp.width || undefined }}>
                  <PreviewFrame key={entry.bare ? "bare" : "center"} refreshKey={entry.id} bare={entry.bare} dark={previewDark} dir={rtl ? "rtl" : "ltr"} vars={vars} height={entry.previewHeight ?? 340}>{entry.render(values, className.trim())}</PreviewFrame>
                </div>
              </div>
            </section>

            {/* Code */}
            <section className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
                <div className="flex gap-1">
                  {(["jsx", "tsx", "source"] as CodeTab[]).map((t) => (
                    <button key={t} onClick={() => setCodeTab(t)} className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${codeTab === t ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white dark:shadow-none" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"}`}>
                      {t === "source" ? "Component source" : `Example.${t}`}
                    </button>
                  ))}
                </div>
                <CopyButton text={code[codeTab]} label={`Copy ${codeTab === "source" ? "source" : codeTab.toUpperCase()}`} />
              </div>
              <CodeBlock code={code[codeTab]} />
            </section>
          </div>}
        </main>

        {/* Customization panel */}
        <aside hidden={!!overview} className="shrink-0 space-y-6 border-zinc-200 bg-white p-4 lg:w-72 lg:overflow-y-auto lg:border-l dark:border-zinc-800 dark:bg-zinc-900">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Props</h2>
              <button onClick={() => { setValues(defaultsFor(entry)); setClassName(""); }} className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white">Reset</button>
            </div>
            <Controls controls={entry.controls} values={values} onChange={(k, v) => setValues((p) => ({ ...p, [k]: v }))} />
          </section>

          <section>
            <h2 className="mb-1 text-sm font-semibold">Tailwind classes</h2>
            <p className="mb-2 text-xs text-zinc-500">Override styles with any utility — merged via <code>tailwind-merge</code>.</p>
            <textarea rows={3} value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. rounded-full px-8 shadow-xl" className={`${fieldClass} font-mono text-xs`} />
            <div className="mt-2 flex flex-wrap gap-1">
              {["rounded-full", "shadow-xl", "uppercase tracking-wide", "px-8", "ring-2 ring-offset-2"].map((c) => (
                <button key={c} onClick={() => setClassName((p) => (p ? `${p} ${c}` : c))} className="rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800">
                  +{c}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-1 text-sm font-semibold">Theme tokens (CSS)</h2>
            <p className="mb-3 text-xs text-zinc-500">Applies to every component via CSS variables. Start from a preset, then adjust.</p>
            <div className="mb-4 grid grid-cols-2 gap-1.5">
              {THEME_PRESETS.map((p) => {
                const on = p.primary === primary && p.radius === radius && p.font === font;
                return (
                  <button key={p.name} onClick={() => { setPrimary(p.primary); setRadius(p.radius); setFont(p.font); }}
                    className={`flex items-center gap-2 rounded-md border px-2 py-1.5 text-left text-xs transition ${on ? "border-zinc-900 dark:border-white" : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-700"}`}>
                    <span className="size-3 shrink-0 rounded-full" style={{ background: p.primary }} />
                    <span style={{ fontFamily: p.font }} className="font-semibold">{p.name}</span>
                  </button>
                );
              })}
            </div>
            <label className="mb-3 block space-y-1">
              <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">--ui-font-display</span>
              <select value={font} onChange={(e) => setFont(e.target.value)} className={fieldClass}>
                {FONTS.map((f) => <option key={f.label} value={f.value}>{f.label}</option>)}
              </select>
            </label>
            <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">--ui-primary</span>
            <div className="mt-1 mb-3 flex flex-wrap items-center gap-1.5">
              {PRESETS.map((c) => (
                <button key={c} onClick={() => setPrimary(c)} aria-label={c} className={`size-6 rounded-full ring-offset-2 transition dark:ring-offset-zinc-900 ${primary === c ? "ring-2 ring-zinc-400" : ""}`} style={{ background: c }} />
              ))}
              <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="size-6 cursor-pointer rounded border-0 bg-transparent p-0" aria-label="Custom color" />
            </div>
            <label className="block">
              <span className="flex justify-between font-mono text-xs text-zinc-600 dark:text-zinc-400"><span>--ui-radius</span><span>{radius}rem</span></span>
              <input type="range" min={0} max={1.5} step={0.125} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="mt-1 w-full accent-[#155dfc]" />
            </label>
            <div className="mt-3 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-transparent dark:bg-zinc-950">
              <div className="flex items-center justify-between border-b border-zinc-200 px-2 py-1.5 dark:border-zinc-800">
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">theme.css</span>
                <CopyButton text={themeCss} />
              </div>
              <pre className="overflow-x-auto p-2 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">{themeCss}</pre>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
