import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode, type RefObject } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../dashboard/icons";

/* Data entry: AutoComplete, Cascader, ColorPicker, Mentions, Transfer, Tree, TreeSelect. */

const field = "flex min-h-[var(--ui-control-h,36px)] w-full items-center rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 text-sm text-[var(--ui-heading)] transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15";
const pop = "absolute z-50 mt-1 overflow-hidden rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] py-1 text-sm shadow-lg animate-[ui-fade-up_.12s_ease-out]";
const optCls = (on: boolean, sel?: boolean) => cn("flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left", on && "bg-[var(--ui-surface-raised)]", sel && "font-semibold text-primary");

/** Close a popup when clicking outside `ref` (works inside iframes) */
function useOutside(ref: RefObject<HTMLElement | null>, onOut: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const doc = ref.current?.ownerDocument ?? document;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) onOut(); };
    doc.addEventListener("mousedown", h);
    return () => doc.removeEventListener("mousedown", h);
  });
}

/* ── AutoComplete ── */
export interface AutoCompleteProps { options: string[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; onSelect?: (v: string) => void; placeholder?: string; label?: string; highlight?: boolean; className?: string }
export function AutoComplete({ options, value, defaultValue = "", onChange, onSelect, placeholder = "Type to search…", label, highlight = true, className }: AutoCompleteProps) {
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useOutside(ref, () => setOpen(false), open);
  const list = v ? options.filter((o) => o.toLowerCase().includes(v.toLowerCase())).slice(0, 8) : [];
  const set = (s: string) => { setInner(s); onChange?.(s); };
  const pick = (s: string) => { set(s); onSelect?.(s); setOpen(false); };
  const mark = (o: string) => { if (!highlight || !v) return o; const i = o.toLowerCase().indexOf(v.toLowerCase()); return <>{o.slice(0, i)}<mark className="bg-transparent font-semibold text-primary">{o.slice(i, i + v.length)}</mark>{o.slice(i + v.length)}</>; };
  return (
    <div ref={ref} className={cn("relative font-sans", className)}>
      {label && <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[var(--ui-heading)]">{label}</label>}
      <div className={field}><input id={id} value={v} placeholder={placeholder} role="combobox" aria-expanded={open && list.length > 0} aria-autocomplete="list" autoComplete="off"
        onChange={(e) => { set(e.target.value); setOpen(true); setIdx(0); }} onFocus={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(list.length - 1, i + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); } if (e.key === "Enter" && list[idx]) { e.preventDefault(); pick(list[idx]); } if (e.key === "Escape") setOpen(false); }}
        className="w-full bg-transparent outline-none placeholder:text-[var(--ui-text-secondary)]" /></div>
      {open && list.length > 0 && <ul role="listbox" className={cn(pop, "w-full")}>{list.map((o, i) => <li key={o} role="option" aria-selected={i === idx} onMouseDown={(e) => { e.preventDefault(); pick(o); }} onMouseEnter={() => setIdx(i)} className={optCls(i === idx)}>{mark(o)}</li>)}</ul>}
    </div>
  );
}

/* ── Cascader ── */
export interface CascaderOption { value: string; label: string; children?: CascaderOption[] }
export interface CascaderProps { options: CascaderOption[]; value?: string[]; defaultValue?: string[]; onChange?: (path: string[], labels: string[]) => void; placeholder?: string; separator?: string; className?: string }
export function Cascader({ options, value, defaultValue = [], onChange, placeholder = "Please select", separator = " / ", className }: CascaderProps) {
  const [inner, setInner] = useState(defaultValue);
  const sel = value ?? inner;
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState<string[]>(sel);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false), open);
  const columns: CascaderOption[][] = [options];
  path.forEach((p, i) => { const kids = columns[i]?.find((o) => o.value === p)?.children; if (kids) columns.push(kids); });
  const labels = (vals: string[]) => { let lvl = options; return vals.map((v) => { const o = lvl.find((x) => x.value === v); lvl = o?.children ?? []; return o?.label ?? v; }); };
  const choose = (depth: number, o: CascaderOption) => {
    const next = [...path.slice(0, depth), o.value];
    setPath(next);
    if (!o.children?.length) { setInner(next); onChange?.(next, labels(next)); setOpen(false); }
  };
  return (
    <div ref={ref} className={cn("relative font-sans", className)}>
      <button type="button" onClick={() => { setOpen(!open); setPath(sel); }} aria-haspopup="listbox" aria-expanded={open} className={cn(field, "justify-between text-left")}>
        <span className={cn("truncate", !sel.length && "text-[var(--ui-text-secondary)]")}>{sel.length ? labels(sel).join(separator) : placeholder}</span><Icon name="chevronDown" size={14} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className={cn(pop, "flex py-0")}>{columns.map((col, d) => (
        <ul key={d} role="listbox" className="max-h-64 min-w-36 overflow-y-auto border-r border-[var(--ui-border-soft)] py-1 last:border-0">
          {col.map((o) => <li key={o.value} role="option" aria-selected={path[d] === o.value} onClick={() => choose(d, o)} className={optCls(path[d] === o.value, sel[d] === o.value)}>
            <span className="flex-1">{o.label}</span>{o.children?.length ? <Icon name="chevronRight" size={13} className="text-[var(--ui-text-secondary)]" /> : null}</li>)}
        </ul>))}
      </div>}
    </div>
  );
}

/* ── ColorPicker ── */
const hsvToHex = (h: number, s: number, v: number) => { const f = (n: number) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, "0"); }; return `#${f(5)}${f(3)}${f(1)}`; };
const hexToHsv = (hex: string) => {
  const m = hex.replace("#", "").match(/^([\da-f]{6})$/i); if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = d === 0 ? 0 : max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return { h: (h + 360) % 360, s: max ? d / max : 0, v: max };
};
export interface ColorPickerProps { value?: string; defaultValue?: string; onChange?: (hex: string) => void; presets?: string[]; showText?: boolean; inline?: boolean; className?: string }
export function ColorPicker({ value, defaultValue = "#155dfc", onChange, presets = ["#155dfc", "#003366", "#fa8c15", "#10b981", "#ef4444", "#a855f7", "#0ea5e9", "#18181b"], showText = true, inline, className }: ColorPickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const hex = value ?? inner;
  const [hsv, setHsv] = useState(() => hexToHsv(hex) ?? { h: 220, s: 0.9, v: 0.99 });
  const [text, setText] = useState(hex);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false), open && !inline);
  const emit = (n: { h: number; s: number; v: number }) => { setHsv(n); const h = hsvToHex(n.h, n.s, n.v); setInner(h); setText(h); onChange?.(h); };
  const drag = (el: HTMLElement, fn: (x: number, y: number) => void) => (e: RPointerEvent) => {
    const go = (ev: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(); fn(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height))); };
    go(e); const win = el.ownerDocument.defaultView!;
    const up = () => { win.removeEventListener("pointermove", go); win.removeEventListener("pointerup", up); };
    win.addEventListener("pointermove", go); win.addEventListener("pointerup", up);
  };
  const sv = useRef<HTMLDivElement>(null), hue = useRef<HTMLDivElement>(null);
  const panel = (
    <div className={cn("w-60 space-y-3 rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 shadow-lg", !inline && "absolute z-50 mt-1 animate-[ui-fade-up_.12s_ease-out]")}>
      <div ref={sv} onPointerDown={(e) => sv.current && drag(sv.current, (x, y) => emit({ ...hsv, s: x, v: 1 - y }))(e)} className="relative h-36 cursor-crosshair touch-none rounded-md" style={{ background: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsv.h} 100% 50%))` }}>
        <span className="pointer-events-none absolute size-3.5 -translate-1/2 rounded-full border-2 border-white shadow" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
      </div>
      <div ref={hue} role="slider" aria-label="Hue" aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(hsv.h)} tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") emit({ ...hsv, h: (hsv.h + 5) % 360 }); if (e.key === "ArrowLeft") emit({ ...hsv, h: (hsv.h + 355) % 360 }); }}
        onPointerDown={(e) => hue.current && drag(hue.current, (x) => emit({ ...hsv, h: x * 359 }))(e)} className="relative h-3 cursor-pointer touch-none rounded-full" style={{ background: "linear-gradient(to right,red,#ff0,lime,cyan,blue,#f0f,red)" }}>
        <span className="pointer-events-none absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-white shadow" style={{ left: `${(hsv.h / 359) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }} />
      </div>
      <div className="flex items-center gap-2"><span className="size-8 shrink-0 rounded-md border border-[var(--ui-border)]" style={{ background: hex }} />
        <input value={text} aria-label="Hex colour" onChange={(e) => { setText(e.target.value); const n = hexToHsv(e.target.value); if (n) emit(n); }} className="h-8 w-full rounded-md border border-[var(--ui-border)] bg-transparent px-2 font-mono text-xs uppercase outline-none focus:border-primary" /></div>
      <div className="grid grid-cols-8 gap-1.5">{presets.map((p) => <button key={p} type="button" aria-label={p} onClick={() => emit(hexToHsv(p)!)} className={cn("size-6 rounded-md ring-offset-2 ring-offset-[var(--ui-surface)] transition hover:scale-110", hex.toLowerCase() === p.toLowerCase() && "ring-2 ring-primary")} style={{ background: p }} />)}</div>
    </div>
  );
  if (inline) return <div className={cn("font-sans", className)}>{panel}</div>;
  return (
    <div ref={ref} className={cn("relative inline-block font-sans", className)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={cn(field, "w-auto gap-2 px-1.5")}><span className="size-6 rounded" style={{ background: hex }} />{showText && <span className="pr-1.5 font-mono text-xs uppercase">{hex}</span>}</button>
      {open && panel}
    </div>
  );
}

/* ── Mentions ── */
export interface MentionsProps { options: { value: string; label?: string; avatar?: string }[]; prefix?: string; value?: string; defaultValue?: string; onChange?: (v: string) => void; rows?: number; placeholder?: string; className?: string }
export function Mentions({ options, prefix = "@", value, defaultValue = "", onChange, rows = 3, placeholder = `Type ${"@"} to mention someone`, className }: MentionsProps) {
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  const [q, setQ] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const ta = useRef<HTMLTextAreaElement>(null);
  const list = q === null ? [] : options.filter((o) => (o.label ?? o.value).toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  const update = (s: string, caret: number) => { setInner(s); onChange?.(s); const m = s.slice(0, caret).match(new RegExp(`\\${prefix}(\\w*)$`)); setQ(m ? m[1] : null); setIdx(0); };
  const insert = (o: { value: string }) => {
    const el = ta.current!, caret = el.selectionStart, start = v.slice(0, caret).lastIndexOf(prefix);
    const next = `${v.slice(0, start)}${prefix}${o.value} ${v.slice(caret)}`;
    setInner(next); onChange?.(next); setQ(null);
    requestAnimationFrame(() => { el.focus(); const p = start + o.value.length + 2; el.setSelectionRange(p, p); });
  };
  return (
    <div className={cn("relative font-sans", className)}>
      <textarea ref={ta} rows={rows} value={v} placeholder={placeholder} aria-label="Message with mentions" onChange={(e) => update(e.target.value, e.target.selectionStart)} onBlur={() => setTimeout(() => setQ(null), 120)}
        onKeyDown={(e) => { if (!list.length) return; if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => (i + 1) % list.length); } if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => (i - 1 + list.length) % list.length); } if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); insert(list[idx]); } if (e.key === "Escape") setQ(null); }}
        className="w-full resize-y rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 text-sm text-[var(--ui-heading)] outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      {list.length > 0 && <ul role="listbox" className={cn(pop, "w-56")}>{list.map((o, i) => <li key={o.value} role="option" aria-selected={i === idx} onMouseDown={(e) => { e.preventDefault(); insert(o); }} className={optCls(i === idx)}>
        <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">{(o.label ?? o.value).slice(0, 2).toUpperCase()}</span>{o.label ?? o.value}<span className="ml-auto text-xs text-[var(--ui-text-secondary)]">{prefix}{o.value}</span></li>)}</ul>}
    </div>
  );
}

/* ── Transfer ── */
export interface TransferItem { key: string; title: string; description?: string; disabled?: boolean }
export interface TransferProps { dataSource: TransferItem[]; targetKeys?: string[]; defaultTargetKeys?: string[]; onChange?: (keys: string[]) => void; titles?: [string, string]; showSearch?: boolean; className?: string }
export function Transfer({ dataSource, targetKeys, defaultTargetKeys = [], onChange, titles = ["Available", "Selected"], showSearch = true, className }: TransferProps) {
  const [inner, setInner] = useState(defaultTargetKeys);
  const target = targetKeys ?? inner;
  const [checked, setChecked] = useState<string[]>([]);
  const [q, setQ] = useState(["", ""]);
  const move = (toRight: boolean) => {
    const keys = checked.filter((k) => target.includes(k) !== toRight && !dataSource.find((d) => d.key === k)?.disabled);
    const next = toRight ? [...target, ...keys] : target.filter((k) => !keys.includes(k));
    setInner(next); onChange?.(next); setChecked((c) => c.filter((k) => !keys.includes(k)));
  };
  const pane = (side: 0 | 1) => {
    const items = dataSource.filter((d) => target.includes(d.key) === (side === 1) && d.title.toLowerCase().includes(q[side].toLowerCase()));
    const on = items.filter((i) => checked.includes(i.key) && !i.disabled);
    const all = items.filter((i) => !i.disabled);
    return (
      <div className="flex h-72 w-56 flex-col overflow-hidden rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)]">
        <label className="flex items-center gap-2 border-b border-[var(--ui-border)] px-3 py-2 text-sm"><input type="checkbox" className="accent-[var(--ui-primary)]" checked={all.length > 0 && on.length === all.length} ref={(el) => { if (el) el.indeterminate = on.length > 0 && on.length < all.length; }} onChange={(e) => setChecked((c) => (e.target.checked ? [...new Set([...c, ...all.map((i) => i.key)])] : c.filter((k) => !all.some((i) => i.key === k))))} />
          <span className="text-[var(--ui-text-secondary)]">{on.length ? `${on.length}/` : ""}{items.length} items</span><b className="ml-auto text-[var(--ui-heading)]">{titles[side]}</b></label>
        {showSearch && <div className="p-2"><input value={q[side]} onChange={(e) => setQ((s) => (side ? [s[0], e.target.value] : [e.target.value, s[1]]))} placeholder="Search" aria-label={`Search ${titles[side]}`} className="h-8 w-full rounded-md border border-[var(--ui-border)] bg-transparent px-2 text-sm outline-none focus:border-primary" /></div>}
        <ul className="flex-1 overflow-y-auto">{items.map((i) => <li key={i.key}><label className={cn("flex items-start gap-2 px-3 py-1.5 text-sm hover:bg-[var(--ui-row-hover)]", i.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer")}>
          <input type="checkbox" disabled={i.disabled} className="mt-0.5 accent-[var(--ui-primary)]" checked={checked.includes(i.key)} onChange={() => setChecked((c) => (c.includes(i.key) ? c.filter((k) => k !== i.key) : [...c, i.key]))} />
          <span><span className="block text-[var(--ui-heading)]">{i.title}</span>{i.description && <span className="text-xs text-[var(--ui-text-secondary)]">{i.description}</span>}</span></label></li>)}
          {!items.length && <li className="py-10 text-center text-xs text-[var(--ui-text-secondary)]">No data</li>}</ul>
      </div>
    );
  };
  const canRight = checked.some((k) => !target.includes(k)), canLeft = checked.some((k) => target.includes(k));
  const arrow = "flex size-7 items-center justify-center rounded-md border border-[var(--ui-border)] transition enabled:bg-primary enabled:text-white disabled:opacity-40";
  return (
    <div className={cn("flex flex-wrap items-center gap-3 font-sans", className)}>
      {pane(0)}
      <div className="flex flex-col gap-2"><button type="button" aria-label="Move to selected" disabled={!canRight} onClick={() => move(true)} className={arrow}><Icon name="chevronRight" size={15} /></button><button type="button" aria-label="Move back" disabled={!canLeft} onClick={() => move(false)} className={arrow}><Icon name="chevronLeft" size={15} /></button></div>
      {pane(1)}
    </div>
  );
}

/* ── Tree ── */
export interface TreeNode { key: string; title: ReactNode; children?: TreeNode[]; disabled?: boolean; icon?: ReactNode }
export interface TreeProps { data: TreeNode[]; checkable?: boolean; checkedKeys?: string[]; defaultCheckedKeys?: string[]; onCheck?: (keys: string[]) => void; selectedKey?: string; onSelect?: (key: string, node: TreeNode) => void; defaultExpandedKeys?: string[]; defaultExpandAll?: boolean; showLine?: boolean; className?: string }

const leafKeys = (n: TreeNode): string[] => (n.children?.length ? n.children.flatMap(leafKeys) : n.disabled ? [] : [n.key]);
const allKeys = (ns: TreeNode[]): string[] => ns.flatMap((n) => [n.key, ...allKeys(n.children ?? [])]);

export function Tree({ data, checkable, checkedKeys, defaultCheckedKeys = [], onCheck, selectedKey, onSelect, defaultExpandedKeys, defaultExpandAll, showLine, className }: TreeProps) {
  const [expanded, setExpanded] = useState<string[]>(() => defaultExpandAll ? allKeys(data) : defaultExpandedKeys ?? data.map((n) => n.key));
  const [innerChecked, setInnerChecked] = useState(defaultCheckedKeys);
  const checked = checkedKeys ?? innerChecked;
  const [innerSel, setInnerSel] = useState<string>();
  const sel = selectedKey ?? innerSel;
  const toggleCheck = (n: TreeNode) => {
    const leaves = leafKeys(n), allOn = leaves.every((k) => checked.includes(k));
    const next = allOn ? checked.filter((k) => !leaves.includes(k)) : [...new Set([...checked, ...leaves])];
    setInnerChecked(next); onCheck?.(next);
  };
  const render = (nodes: TreeNode[], depth: number): ReactNode => (
    <ul role={depth ? "group" : "tree"} className={cn(depth > 0 && showLine && "ml-[11px] border-l border-dashed border-[var(--ui-border)] pl-2", depth > 0 && !showLine && "pl-5")}>
      {nodes.map((n) => {
        const kids = n.children?.length, open = expanded.includes(n.key), leaves = leafKeys(n);
        const on = leaves.length > 0 && leaves.every((k) => checked.includes(k)), some = !on && leaves.some((k) => checked.includes(k));
        return (
          <li key={n.key} role="treeitem" aria-expanded={kids ? open : undefined} aria-selected={sel === n.key}>
            <div className={cn("group flex items-center gap-1 rounded-md py-0.5 pr-2", n.disabled && "opacity-50")}>
              <button type="button" tabIndex={kids ? 0 : -1} aria-label={open ? "Collapse" : "Expand"} onClick={() => kids && setExpanded((e) => (open ? e.filter((k) => k !== n.key) : [...e, n.key]))} className={cn("flex size-5 items-center justify-center rounded text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]", !kids && "invisible")}>
                <Icon name="chevronRight" size={13} className={cn("transition-transform", open && "rotate-90")} />
              </button>
              {checkable && <input type="checkbox" disabled={n.disabled} aria-label={`Check ${typeof n.title === "string" ? n.title : n.key}`} checked={on} ref={(el) => { if (el) el.indeterminate = some; }} onChange={() => toggleCheck(n)} className="accent-[var(--ui-primary)]" />}
              <button type="button" disabled={n.disabled} onClick={() => { setInnerSel(n.key); onSelect?.(n.key, n); }} className={cn("flex items-center gap-1.5 rounded px-1.5 py-0.5 text-sm transition", sel === n.key ? "bg-primary/10 font-medium text-primary" : "text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]")}>{n.icon}{n.title}</button>
            </div>
            {kids && open ? render(n.children!, depth + 1) : null}
          </li>
        );
      })}
    </ul>
  );
  return <div className={cn("font-sans", className)}>{render(data, 0)}</div>;
}

/* ── TreeSelect ── */
export interface TreeSelectProps { data: TreeNode[]; multiple?: boolean; value?: string[]; defaultValue?: string[]; onChange?: (keys: string[]) => void; placeholder?: string; className?: string }
export function TreeSelect({ data, multiple, value, defaultValue = [], onChange, placeholder = "Please select", className }: TreeSelectProps) {
  const [inner, setInner] = useState(defaultValue);
  const val = value ?? inner;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false), open);
  const titles = useMemo(() => { const m = new Map<string, ReactNode>(); const walk = (ns: TreeNode[]) => ns.forEach((n) => { m.set(n.key, n.title); walk(n.children ?? []); }); walk(data); return m; }, [data]);
  const set = (k: string[]) => { setInner(k); onChange?.(k); };
  return (
    <div ref={ref} className={cn("relative font-sans", className)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={cn(field, "h-auto flex-wrap justify-between gap-1 py-1 text-left")}>
        {val.length ? <span className="flex flex-wrap gap-1">{multiple ? val.map((k) => <span key={k} className="flex items-center gap-1 rounded bg-[var(--ui-surface-raised)] px-1.5 py-0.5 text-xs">{titles.get(k)}<span role="button" tabIndex={0} aria-label="Remove" onClick={(e) => { e.stopPropagation(); set(val.filter((x) => x !== k)); }}>×</span></span>) : titles.get(val[0])}</span>
          : <span className="text-[var(--ui-text-secondary)]">{placeholder}</span>}
        <Icon name="chevronDown" size={14} className={cn("ml-auto transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className={cn(pop, "max-h-72 w-full overflow-y-auto p-1")}>
        <Tree data={data} defaultExpandAll checkable={multiple} checkedKeys={multiple ? val : undefined} onCheck={set} selectedKey={multiple ? undefined : val[0]} onSelect={(k, n) => { if (!multiple && !n.children?.length) { set([k]); setOpen(false); } }} />
      </div>}
    </div>
  );
}
