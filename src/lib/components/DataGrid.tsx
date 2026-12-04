import { useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../dashboard/icons";

/* Data grid: virtualised rows, sort, filter, resize, pin, drag-reorder, inline edit, grouping, selection, CSV export. */

export interface GridColumn<T> {
  key: keyof T & string;
  title: string;
  width?: number;
  /** Stick to the left edge while scrolling horizontally */
  pinned?: boolean;
  editable?: boolean;
  type?: "text" | "number";
  align?: "left" | "right" | "center";
  render?: (value: T[keyof T], row: T) => ReactNode;
}

export interface DataGridProps<T extends { id: string | number }> {
  rows: T[];
  columns: GridColumn<T>[];
  /** Body height in px; rows outside it aren't rendered */
  height?: number;
  rowHeight?: number;
  /** Group rows by this column (users can change it from the toolbar) */
  groupBy?: keyof T & string;
  selectable?: boolean;
  onRowsChange?: (rows: T[]) => void;
  density?: "compact" | "default" | "comfortable";
  striped?: boolean;
  exportName?: string;
  className?: string;
}

type Item<T> = { kind: "group"; key: string; count: number } | { kind: "row"; row: T };

export function DataGrid<T extends { id: string | number }>({ rows: initial, columns: initialCols, height = 440, rowHeight: rh, groupBy: initialGroup, selectable = true, onRowsChange, density = "default", striped = false, exportName = "export", className }: DataGridProps<T>) {
  const rowHeight = rh ?? { compact: 32, default: 40, comfortable: 52 }[density];
  const [rows, setRows] = useState(initial);
  const [cols, setCols] = useState(initialCols.map((c) => ({ ...c, width: c.width ?? 150 })));
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [query, setQuery] = useState("");
  const [groupBy, setGroupBy] = useState<string>(initialGroup ?? "");
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<T["id"]>>(new Set());
  const [editing, setEditing] = useState<{ id: T["id"]; key: string } | null>(null);
  const [dragCol, setDragCol] = useState<string | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const body = useRef<HTMLDivElement>(null);

  const ordered = useMemo(() => [...cols.filter((c) => c.pinned), ...cols.filter((c) => !c.pinned)], [cols]);
  const left = useMemo(() => { let x = selectable ? 40 : 0; return ordered.map((c) => { const l = x; x += c.width; return l; }); }, [ordered, selectable]);
  const total = ordered.reduce((s, c) => s + c.width, selectable ? 40 : 0);

  const view = useMemo(() => {
    const q = query.toLowerCase();
    let list = q ? rows.filter((r) => cols.some((c) => String(r[c.key] ?? "").toLowerCase().includes(q))) : rows;
    if (sort) list = [...list].sort((a, b) => { const x = a[sort.key as keyof T], y = b[sort.key as keyof T]; return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir; });
    if (!groupBy) return list.map((row): Item<T> => ({ kind: "row", row }));
    const groups = new Map<string, T[]>();
    for (const r of list) { const k = String(r[groupBy as keyof T]); groups.set(k, [...(groups.get(k) ?? []), r]); }
    return [...groups].flatMap(([key, rs]): Item<T>[] => [{ kind: "group", key, count: rs.length }, ...(collapsed.includes(key) ? [] : rs.map((row): Item<T> => ({ kind: "row", row })))]);
  }, [rows, cols, query, sort, groupBy, collapsed]);

  const visibleRows = view.filter((v): v is { kind: "row"; row: T } => v.kind === "row").map((v) => v.row);
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - 6);
  const end = Math.min(view.length, Math.ceil((scrollTop + height) / rowHeight) + 6);

  const update = (next: T[]) => { setRows(next); onRowsChange?.(next); };
  const commit = (id: T["id"], key: string, raw: string, type?: string) => { update(rows.map((r) => (r.id === id ? { ...r, [key]: type === "number" ? Number(raw) || 0 : raw } : r))); setEditing(null); };
  const allOn = visibleRows.length > 0 && visibleRows.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allOn ? new Set() : new Set(visibleRows.map((r) => r.id)));
  const toggle = (id: T["id"]) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const resize = (key: string, e: RPointerEvent) => {
    e.preventDefault(); e.stopPropagation();
    const x0 = e.clientX, w0 = cols.find((c) => c.key === key)!.width;
    const win = (e.currentTarget as HTMLElement).ownerDocument.defaultView!;
    const move = (ev: PointerEvent) => setCols((cs) => cs.map((c) => (c.key === key ? { ...c, width: Math.max(70, w0 + ev.clientX - x0) } : c)));
    const up = () => { win.removeEventListener("pointermove", move); win.removeEventListener("pointerup", up); };
    win.addEventListener("pointermove", move); win.addEventListener("pointerup", up);
  };
  const drop = (target: string) => {
    if (!dragCol || dragCol === target) return;
    setCols((cs) => { const from = cs.findIndex((c) => c.key === dragCol), to = cs.findIndex((c) => c.key === target); const n = [...cs]; const [m] = n.splice(from, 1); n.splice(to, 0, m); return n; });
    setDragCol(null);
  };
  const exportCsv = () => {
    const src = selected.size ? visibleRows.filter((r) => selected.has(r.id)) : visibleRows;
    const esc = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [ordered.map((c) => esc(c.title)).join(","), ...src.map((r) => ordered.map((c) => esc(r[c.key])).join(","))].join("\n");
    const doc = body.current?.ownerDocument ?? document;
    const a = doc.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${exportName}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };

  const cellBase = "flex items-center overflow-hidden border-r border-[var(--ui-border-soft)] px-3 text-sm";
  const pinCls = (c: { pinned?: boolean }, i: number) => (c.pinned ? { position: "sticky" as const, left: left[i], zIndex: 2 } : undefined);
  const check = (on: boolean, onChange: () => void, label: string) => <input type="checkbox" checked={on} onChange={onChange} aria-label={label} className="size-4 accent-[var(--ui-primary)]" />;

  return (
    <div className={cn("overflow-hidden rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] font-sans text-[var(--ui-text)]", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--ui-border)] p-3">
        <label className="flex h-9 min-w-48 flex-1 items-center gap-2 rounded-[var(--ui-radius)] border border-[var(--ui-border)] px-3 focus-within:border-primary">
          <Icon name="search" size={15} className="text-[var(--ui-text-secondary)]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${rows.length.toLocaleString()} rows…`} aria-label="Search rows" className="w-full bg-transparent text-sm outline-none" />
        </label>
        <select value={groupBy} onChange={(e) => { setGroupBy(e.target.value); setCollapsed([]); }} aria-label="Group by" className="h-9 rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2 text-sm">
          <option value="">No grouping</option>
          {cols.map((c) => <option key={c.key} value={c.key}>Group by {c.title}</option>)}
        </select>
        {selected.size > 0 && <span className="flex items-center gap-2 rounded-[var(--ui-radius)] bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">{selected.size} selected<button type="button" onClick={() => { update(rows.filter((r) => !selected.has(r.id))); setSelected(new Set()); }} className="text-red-500 hover:underline">Delete</button></span>}
        <button type="button" onClick={exportCsv} className="inline-flex h-9 items-center gap-2 rounded-[var(--ui-radius)] border border-[var(--ui-border)] px-3 text-sm font-medium text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]"><Icon name="download" size={15} />CSV</button>
      </div>

      <div ref={body} role="grid" aria-rowcount={visibleRows.length + 1} className="overflow-auto" style={{ height: height + rowHeight }} onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
        <div style={{ width: total, minWidth: "100%" }}>
          {/* Header */}
          <div role="row" className="sticky top-0 z-10 flex border-b border-[var(--ui-border)] bg-[var(--ui-table-head-bg,var(--ui-surface-raised))]" style={{ height: rowHeight }}>
            {selectable && <div className={cn(cellBase, "sticky left-0 z-[3] w-10 justify-center bg-inherit px-0")}>{check(allOn, toggleAll, "Select all")}</div>}
            {ordered.map((c, i) => (
              <div key={c.key} role="columnheader" aria-sort={sort?.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"} draggable onDragStart={() => setDragCol(c.key)} onDragOver={(e) => e.preventDefault()} onDrop={() => drop(c.key)}
                className={cn(cellBase, "group relative shrink-0 cursor-grab bg-inherit font-semibold text-[var(--ui-heading)] select-none", dragCol === c.key && "opacity-40", c.align === "right" && "justify-end")} style={{ width: c.width, ...pinCls(c, i) }}>
                <button type="button" onClick={() => setSort((s) => (s?.key !== c.key ? { key: c.key, dir: 1 } : s.dir === 1 ? { key: c.key, dir: -1 } : null))} className="flex min-w-0 items-center gap-1 truncate">
                  {c.title}<Icon name={sort?.key === c.key && sort.dir === -1 ? "arrowDown" : "arrowUp"} size={12} className={sort?.key === c.key ? "text-primary" : "opacity-0 group-hover:opacity-40"} />
                </button>
                <button type="button" aria-label={c.pinned ? `Unpin ${c.title}` : `Pin ${c.title}`} onClick={() => setCols((cs) => cs.map((x) => (x.key === c.key ? { ...x, pinned: !x.pinned } : x)))} className={cn("ml-auto rounded p-0.5 text-[10px]", c.pinned ? "text-primary" : "opacity-0 group-hover:opacity-60")}>📌</button>
                <span onPointerDown={(e) => resize(c.key, e)} className="absolute top-0 right-0 h-full w-1.5 cursor-col-resize hover:bg-primary/40" aria-hidden />
              </div>
            ))}
          </div>

          {/* Virtualised body */}
          <div className="relative" style={{ height: view.length * rowHeight }}>
            {view.slice(start, end).map((item, n) => {
              const top = (start + n) * rowHeight;
              if (item.kind === "group") {
                const open = !collapsed.includes(item.key);
                return (
                  <button key={`g-${item.key}`} type="button" onClick={() => setCollapsed((c) => (open ? [...c, item.key] : c.filter((x) => x !== item.key)))} aria-expanded={open}
                    className="absolute inset-x-0 flex items-center gap-2 border-b border-[var(--ui-border)] bg-[var(--ui-surface-soft)] px-3 text-sm font-semibold text-[var(--ui-heading)]" style={{ top, height: rowHeight }}>
                    <Icon name="chevronRight" size={14} className={cn("transition-transform", open && "rotate-90")} />{item.key}<span className="rounded-full bg-primary/10 px-2 text-xs text-primary">{item.count}</span>
                  </button>
                );
              }
              const r = item.row, on = selected.has(r.id), idx = start + n;
              return (
                <div key={String(r.id)} role="row" aria-selected={on} className={cn("absolute inset-x-0 flex border-b border-[var(--ui-border-soft)] transition-colors hover:bg-[var(--ui-row-hover)]", on ? "bg-primary/5" : striped && idx % 2 ? "bg-[var(--ui-surface-soft)]" : "bg-[var(--ui-surface)]")} style={{ top, height: rowHeight }}>
                  {selectable && <div className={cn(cellBase, "sticky left-0 z-[2] w-10 justify-center bg-inherit px-0")}>{check(on, () => toggle(r.id), `Select row ${r.id}`)}</div>}
                  {ordered.map((c, i) => {
                    const isEdit = editing?.id === r.id && editing.key === c.key;
                    return (
                      <div key={c.key} role="gridcell" onDoubleClick={() => c.editable && setEditing({ id: r.id, key: c.key })} title={c.editable ? "Double-click to edit" : undefined}
                        className={cn(cellBase, "shrink-0 bg-inherit", c.align === "right" && "justify-end tabular-nums", c.align === "center" && "justify-center", c.editable && "cursor-text", c.pinned && "font-medium text-[var(--ui-heading)]")} style={{ width: c.width, ...pinCls(c, i) }}>
                        {isEdit ? (
                          <input autoFocus defaultValue={String(r[c.key] ?? "")} type={c.type === "number" ? "number" : "text"} aria-label={`Edit ${c.title}`}
                            onBlur={(e) => commit(r.id, c.key, e.target.value, c.type)} onKeyDown={(e) => { if (e.key === "Enter") commit(r.id, c.key, e.currentTarget.value, c.type); if (e.key === "Escape") setEditing(null); }}
                            className="h-[calc(100%-8px)] w-full rounded border border-primary bg-[var(--ui-surface)] px-2 text-sm outline-none ring-2 ring-primary/20" />
                        ) : <span className="truncate">{c.render ? c.render(r[c.key], r) : String(r[c.key] ?? "")}</span>}
                      </div>
                    );
                  })}
                </div>
              );
            })}
            {!view.length && <p className="py-16 text-center text-sm text-[var(--ui-text-secondary)]">No rows match “{query}”.</p>}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--ui-border)] px-4 py-2 text-xs text-[var(--ui-text-secondary)]">
        <span>{visibleRows.length.toLocaleString()} rows · rendering {Math.max(0, end - start)}</span>
        <span>Drag headers to reorder · edge to resize · 📌 to pin · double-click to edit</span>
      </div>
    </div>
  );
}
