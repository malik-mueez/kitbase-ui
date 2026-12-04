import { useState, type ReactNode } from "react";
import { BY_ID } from "./thumbs";

/* antd-style overview: a searchable grid of cards per category, each with a tiny wireframe of the component. */

const P = "bg-[var(--pg-accent,#155dfc)]";
const L = "bg-zinc-300 dark:bg-zinc-600";
const S = "bg-zinc-200 dark:bg-zinc-700/70";
const bar = (w: string, c = L, h = "h-1.5") => <span className={`block rounded-sm ${h} ${w} ${c}`} />;
const box = (cls: string, children?: ReactNode) => <span className={`flex rounded ${cls}`}>{children}</span>;
const lines = (n: number, w = ["w-24", "w-20", "w-24", "w-16"]) => <span className="flex flex-col gap-1.5">{Array.from({ length: n }, (_, i) => <span key={i}>{bar(w[i % w.length])}</span>)}</span>;
const frame = (children: ReactNode, cls = "w-28 p-2") => <span className={`flex flex-col gap-1.5 rounded border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-800/60 ${cls}`}>{children}</span>;

/** Pick a wireframe by keyword in the name, then by category. First match wins. */
const THUMBS: [RegExp, () => ReactNode][] = [
  [/button gallery|fxbutton|^button/, () => <span className="flex flex-col items-center gap-1.5">{box(`h-4 w-14 ${P}`)}{box("h-4 w-14 border border-zinc-400 dark:border-zinc-500")}{box("h-4 w-14 bg-red-500/70")}</span>],
  [/toggle|switch/, () => <span className="flex gap-2">{[1, 0, 1, 0].map((on, i) => <span key={i} className={`relative h-3.5 w-7 rounded-full ${on ? P : L}`}><span className={`absolute top-0.5 size-2.5 rounded-full bg-white ${on ? "right-0.5" : "left-0.5"}`} /></span>)}</span>],
  [/checkbox|radio/, () => <span className="flex flex-col gap-1.5">{[1, 0, 0].map((on, i) => <span key={i} className="flex items-center gap-1.5">{box(`size-2.5 ${on ? P : "border border-zinc-400"}`)}{bar("w-16")}</span>)}</span>],
  [/rating/, () => <span className="flex gap-1 text-base text-amber-400">★★★★<span className="text-zinc-400">★</span></span>],
  [/slider|number input/, () => <span className="relative flex w-28 items-center">{bar("w-full", L, "h-1")}<span className={`absolute left-0 h-1 w-3/5 rounded ${P}`} /><span className="absolute left-[58%] size-3 rounded-full border-2 border-[var(--pg-accent,#155dfc)] bg-white" /></span>],
  [/date|time|calendar/, () => frame(<span className="grid grid-cols-7 gap-0.5">{Array.from({ length: 28 }, (_, i) => <span key={i} className={`size-2 rounded-[2px] ${i === 11 ? P : S}`} />)}</span>, "p-1.5")],
  [/upload|file/, () => <span className="flex flex-col items-center gap-1.5">{box("h-5 w-16 items-center justify-center border border-zinc-400 text-[9px] text-zinc-500", "↑ Upload")}{bar("w-20")}</span>],
  [/select|search|filter|input|textarea|pin|form|auth/, () => <span className="flex flex-col gap-1.5">{frame(bar("w-12"), "w-28 px-2 py-1.5")}{frame(<span className="flex justify-between">{bar("w-10")}<span className="text-[8px] text-zinc-400">▾</span></span>, "w-28 px-2 py-1.5")}{box(`h-3.5 w-10 ${P}`)}</span>],
  [/segmented|status tabs|tabs/, () => <span className="flex rounded bg-zinc-200 p-0.5 dark:bg-zinc-700">{[0, 1, 0].map((on, i) => <span key={i} className={`h-3.5 w-8 rounded-sm ${on ? "bg-white dark:bg-zinc-500" : ""}`} />)}</span>],
  [/table|data/, () => frame(<>{[0, 1, 2, 3].map((r) => <span key={r} className="flex gap-1.5">{[0, 1, 2].map((c) => <span key={c}>{bar("w-6", r === 0 ? "bg-zinc-400" : c === 2 ? P : L, "h-1")}</span>)}</span>)}</>)],
  [/bar chart/, () => <span className="flex h-12 items-end gap-1">{[40, 70, 55, 90, 65, 80].map((h, i) => <span key={i} className={`w-2.5 rounded-t-sm ${i % 2 ? P : L}`} style={{ height: `${h}%` }} />)}</span>],
  [/line|sparkline|area/, () => <svg viewBox="0 0 100 40" className="h-12 w-28"><path d="M0 32 L18 24 L34 28 L52 12 L70 18 L100 4" fill="none" stroke="var(--pg-accent,#155dfc)" strokeWidth="3" /><path d="M0 36 L20 30 L40 32 L60 24 L80 26 L100 18" fill="none" stroke="#a1a1aa" strokeWidth="2" /></svg>],
  [/donut|ring|gauge|progress ring/, () => <svg viewBox="0 0 36 36" className="size-12 -rotate-90"><circle cx="18" cy="18" r="14" fill="none" stroke="#d4d4d8" strokeWidth="5" /><circle cx="18" cy="18" r="14" fill="none" stroke="var(--pg-accent,#155dfc)" strokeWidth="5" strokeDasharray="60 100" /></svg>],
  [/heatmap/, () => <span className="grid grid-cols-8 gap-0.5">{Array.from({ length: 32 }, (_, i) => <span key={i} className="size-2.5 rounded-[2px]" style={{ background: `color-mix(in srgb, var(--pg-accent,#155dfc) ${(i * 37) % 100}%, #e4e4e7)` }} />)}</span>],
  [/funnel/, () => <span className="flex flex-col items-center gap-0.5">{["w-24", "w-18", "w-12", "w-7"].map((w, i) => <span key={i}>{bar(w, P, "h-2.5")}</span>)}</span>],
  [/stat|kpi|counter/, () => <span className="flex flex-col items-center"><span className="text-[9px] text-zinc-500">Active users</span><b className="font-display text-lg text-zinc-700 dark:text-zinc-200">112,893</b></span>],
  [/sidebar|shell|dashboard|full/, () => <span className="flex h-14 w-28 overflow-hidden rounded border border-zinc-300 dark:border-zinc-700">{box("w-7 rounded-none bg-[#003366]")}<span className="flex flex-1 flex-col gap-1 p-1.5">{bar("w-full", S, "h-2")}<span className="grid flex-1 grid-cols-3 gap-1">{[0, 1, 2].map((i) => <span key={i} className={`rounded-sm ${i === 0 ? P : S}`} />)}</span></span></span>],
  [/topbar|header|nav|mega/, () => <span className="flex w-28 flex-col gap-1">{frame(<span className="flex items-center gap-1.5">{box(`size-2 ${P}`)}{bar("w-6")}{bar("w-6")}<span className="ml-auto">{box(`h-2 w-5 ${P}`)}</span></span>, "w-28 px-1.5 py-1")}{frame(<span className="grid grid-cols-2 gap-1">{lines(2, ["w-8"])}{lines(2, ["w-8"])}</span>, "w-28 p-1.5")}</span>],
  [/breadcrumb/, () => <span className="flex items-center gap-1.5">{bar("w-6")}<span className="text-[9px] text-zinc-400">/</span>{bar("w-6")}<span className="text-[9px] text-zinc-400">/</span>{bar("w-6", P)}</span>],
  [/step|wizard|timeline/, () => <span className="flex flex-col gap-2">{[1, 1, 0].map((on, i) => <span key={i} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${on ? P : "border border-zinc-400"}`} />{bar(i === 1 ? "w-14" : "w-10")}</span>)}</span>],
  [/pagination/, () => <span className="flex items-center gap-1 text-[9px] text-zinc-500">‹{[1, 2, 3, 4, 5].map((n) => <span key={n} className={`flex size-3.5 items-center justify-center rounded-sm ${n === 1 ? "border border-[var(--pg-accent,#155dfc)] text-[var(--pg-accent,#155dfc)]" : ""}`}>{n}</span>)}›</span>],
  [/modal|dialog|popconfirm|cookie|customizer/, () => frame(<>{bar("w-12", "bg-zinc-400")}{lines(2, ["w-20", "w-16"])}<span className="flex justify-end gap-1">{box("h-2.5 w-6 border border-zinc-400")}{box(`h-2.5 w-6 ${P}`)}</span></>)],
  [/drawer/, () => <span className="flex h-14 w-28 justify-end overflow-hidden rounded border border-zinc-300 dark:border-zinc-700"><span className="flex w-12 flex-col gap-1 border-l border-zinc-300 bg-white p-1.5 dark:border-zinc-700 dark:bg-zinc-800">{bar("w-full", P, "h-1.5")}{lines(3, ["w-8", "w-6"])}</span></span>],
  [/dropdown|menu|command/, () => <span className="flex flex-col gap-1">{box(`h-3 w-14 ${P}`)}{frame(lines(3, ["w-14", "w-12", "w-14"]), "w-20 p-1.5")}</span>],
  [/tooltip|popover/, () => <span className="flex flex-col items-center"><span className="rounded bg-zinc-700 px-2 py-1">{bar("w-14", "bg-zinc-400")}</span><span className="size-0 border-x-4 border-t-4 border-x-transparent border-t-zinc-700" /></span>],
  [/toast|message|notification|alert|activity/, () => <span className="flex flex-col gap-1">{["bg-sky-500", "bg-red-500", "bg-emerald-500", "bg-amber-500"].map((c) => <span key={c} className="flex items-center gap-1.5 rounded border border-zinc-300 px-1.5 py-1 dark:border-zinc-700"><span className={`size-1.5 rounded-full ${c}`} />{bar("w-16")}</span>)}</span>],
  [/skeleton|loading/, () => <span className="flex animate-pulse flex-col gap-1.5">{lines(4, ["w-28", "w-24", "w-28", "w-16"])}</span>],
  [/spinner/, () => <span className="size-8 animate-spin rounded-full border-[3px] border-zinc-300 border-t-[var(--pg-accent,#155dfc)]" />],
  [/progress/, () => <span className="flex flex-col gap-2">{["w-3/4 bg-sky-500", "w-1/2 bg-emerald-500", "w-1/3 bg-red-500"].map((c) => <span key={c} className="relative block h-1 w-24 rounded bg-zinc-300 dark:bg-zinc-700"><span className={`absolute inset-y-0 left-0 rounded ${c}`} /></span>)}</span>],
  [/empty|result|error|status page/, () => <span className="flex flex-col items-center gap-1"><span className="flex size-8 items-center justify-center rounded-full bg-emerald-500 text-sm text-white">✓</span>{bar("w-16")}{box(`h-2.5 w-10 ${P}`)}</span>],
  [/accordion|collapse|faq/, () => frame(<>{["▾", "›", "›"].map((a, i) => <span key={i} className="flex items-center gap-1.5 border-b border-zinc-200 pb-1 last:border-0 dark:border-zinc-700"><span className="text-[8px] text-zinc-400">{a}</span>{bar("w-14")}</span>)}</>)],
  [/descriptions|list|leaderboard|team/, () => frame(<>{[0, 1, 2].map((i) => <span key={i} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />{bar("w-12")}<span className="ml-auto">{bar("w-4", P)}</span></span>)}</>)],
  [/image|lightbox|gallery|background/, () => <span className="relative flex h-12 w-20 items-end overflow-hidden rounded bg-zinc-200 dark:bg-zinc-700"><svg viewBox="0 0 80 48" className="absolute inset-0"><path d="M0 48 L28 20 L46 36 L58 26 L80 44 V48Z" fill="#a1a1aa" /><circle cx="18" cy="14" r="6" fill="#a1a1aa" /></svg></span>],
  [/avatar|profile|user/, () => <span className="flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className={`flex size-5 items-center justify-center rounded-full text-[8px] text-white ${i === 0 ? P : "bg-zinc-400"}`}>{"AB"[i % 2]}</span>)}</span>],
  [/tag|badge|chip/, () => <span className="flex flex-wrap justify-center gap-1">{["Tag 1", "Link", "New"].map((t, i) => <span key={t} className={`rounded border px-1.5 text-[9px] ${i === 2 ? "border-transparent bg-[var(--pg-accent,#155dfc)] text-white" : "border-zinc-300 text-zinc-500 dark:border-zinc-600"}`}>{t}</span>)}</span>],
  [/icon/, () => <span className="flex gap-2 text-lg text-[var(--pg-accent,#155dfc)]">●<span className="text-zinc-400">♥ ★</span></span>],
  [/typography|text|colours/, () => frame(<span className="flex items-center gap-1.5"><b className="font-serif text-lg text-[var(--pg-accent,#155dfc)]">Aa</b>{lines(2, ["w-10", "w-8"])}</span>, "w-20 p-1.5")],
  [/divider/, () => <span className="flex flex-col gap-1.5">{lines(2, ["w-24", "w-20"])}<span className="h-px w-28 bg-zinc-400" />{lines(2, ["w-24", "w-16"])}</span>],
  [/grid|flex|space|layout/, () => <span className="grid grid-cols-4 gap-1">{Array.from({ length: 8 }, (_, i) => <span key={i} className={`h-4 w-5 rounded-sm ${i % 3 ? "bg-[var(--pg-accent,#155dfc)]/70" : S}`} />)}</span>],
  [/card|widget|quick/, () => frame(<><span className="flex justify-between">{bar("w-10", "bg-zinc-400")}{box(`h-2 w-4 ${P}`)}</span>{lines(3)}</>)],
  [/kanban/, () => <span className="flex gap-1">{[3, 2, 1].map((n, c) => <span key={c} className="flex w-8 flex-col gap-1 rounded bg-zinc-200 p-1 dark:bg-zinc-700">{Array.from({ length: n }, (_, i) => <span key={i} className="h-2.5 rounded-sm bg-white dark:bg-zinc-500" />)}</span>)}</span>],
  [/chat|email|inbox/, () => <span className="flex w-28 flex-col gap-1"><span className="self-start rounded-lg bg-zinc-200 px-2 py-1 dark:bg-zinc-700">{bar("w-12")}</span><span className={`self-end rounded-lg px-2 py-1 ${P}`}>{bar("w-10", "bg-white/70")}</span><span className="self-start rounded-lg bg-zinc-200 px-2 py-1 dark:bg-zinc-700">{bar("w-8")}</span></span>],
  [/tour/, () => frame(<><span className="flex justify-between">{bar("w-10", "bg-zinc-400")}<span className="text-[8px] text-zinc-400">✕</span></span>{lines(2, ["w-20", "w-14"])}<span className="flex items-center justify-between"><span className="flex gap-0.5">{[1, 0, 0].map((o, i) => <span key={i} className={`size-1 rounded-full ${o ? P : L}`} />)}</span>{box(`h-2.5 w-7 ${P}`)}</span></>)],
  [/editor/, () => frame(<><span className="flex gap-1 border-b border-zinc-200 pb-1 text-[8px] font-bold text-zinc-500 dark:border-zinc-700">B <i>I</i> <u>U</u> H2 •≡</span>{lines(3)}</>)],
  [/scroll|parallax|reveal/, () => <span className="flex flex-col gap-1">{[1, 0.6, 0.3].map((o, i) => <span key={i} style={{ opacity: o, transform: `translateY(${i * 2}px)` }}>{box(`h-3 w-24 ${P}`)}</span>)}</span>],
  [/pricing/, () => <span className="flex items-end gap-1">{[0, 1, 0].map((h, i) => frame(<>{bar("w-6", h ? P : "bg-zinc-400")}{lines(3, ["w-6"])}</>, `w-9 p-1 ${h ? "h-16 border-[var(--pg-accent,#155dfc)]" : "h-13"}`))}</span>],
];
export const THUMB_KEYS = THUMBS.map(([re]) => re);
const FALLBACK = () => frame(<>{bar("w-14", P)}{lines(3)}</>);

export function Thumb({ id, name, category }: { id: string; name: string; category: string }) {
  if (BY_ID[id]) return <>{BY_ID[id]()}</>;
  const key = `${name} ${category}`.toLowerCase();
  const render = THUMBS.find(([re]) => re.test(key))?.[1] ?? FALLBACK;
  return <>{render()}</>;
}

export interface OverviewItem { id: string; name: string; category: string }

export function Overview({ title, groups, onOpen, accent }: { title: string; groups: { cat: string; items: OverviewItem[] }[]; onOpen: (id: string) => void; accent: string }) {
  const [q, setQ] = useState("");
  const shown = groups.map((g) => ({ ...g, items: g.items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="mx-auto max-w-[1400px] p-4 sm:p-6" style={{ ["--pg-accent" as string]: accent }}>
      <h1 className="text-2xl font-bold tracking-tight">{title} overview</h1>
      <p className="mt-1 text-sm text-zinc-500">{total} ready-to-use pieces. Each card opens a live preview with props controls and copyable code.</p>
      <div className="mt-5 flex items-center gap-2 border-b border-zinc-200 pb-2 dark:border-zinc-800">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search in ${title.toLowerCase()}`} aria-label="Search" className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400" />
        <svg className="size-4 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </div>
      {!shown.length && <p className="py-16 text-center text-sm text-zinc-500">Nothing matches “{q}”.</p>}
      {shown.map((g) => (
        <section key={g.cat} className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">{g.cat}<span className="rounded-md bg-zinc-100 px-1.5 text-xs font-medium text-zinc-500 dark:bg-zinc-800">{g.items.length}</span></h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {g.items.map((it) => (
              <button key={it.id} type="button" onClick={() => onOpen(it.id)}
                className="group overflow-hidden rounded-lg border border-zinc-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-[var(--pg-accent)] hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
                <span className="block border-b border-zinc-200 px-3 py-2 text-sm font-medium dark:border-zinc-800">{it.name}</span>
                <span className="flex h-36 items-center justify-center transition-transform duration-300 group-hover:scale-105"><Thumb id={it.id} name={it.name} category={it.category} /></span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
