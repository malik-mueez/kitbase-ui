import { useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";

/* ─────────────────────────── Shared helpers ─────────────────────────── */

/** Default series colors: theme primary first, then hues that stay distinct in light and dark. */
export const CHART_COLORS = ["var(--ui-primary)", "#0ea5e9", "#f59e0b", "#10b981", "#ec4899", "#8b5cf6", "#64748b"];

export type Datum = Record<string, string | number>;
export interface ChartSeries {
  key: string;
  label?: string;
  color?: string;
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
export const formatCompact = (n: number) => compact.format(n);

/** Measures an element's width (uses the element's own window, so it works inside iframes). */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const RO = el.ownerDocument.defaultView?.ResizeObserver ?? ResizeObserver;
    const ro = new RO((entries) => setWidth(entries[0].contentRect.width));
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function niceTicks(min: number, max: number, count = 4) {
  if (max === min) max = min + 1;
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  const out: number[] = [];
  for (let v = Math.floor(min / step) * step; v <= Math.ceil(max / step) * step + step / 2; v += step) out.push(+v.toFixed(10));
  return out;
}

function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const t = 1 / 6;
    d += `C${p1[0] + (p2[0] - p0[0]) * t},${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t},${p2[1] - (p3[1] - p1[1]) * t} ${p2[0]},${p2[1]}`;
  }
  return d;
}

const colorOf = (s: ChartSeries, i: number) => s.color ?? CHART_COLORS[i % CHART_COLORS.length];

function Legend({ series, hidden, onToggle, className }: { series: ChartSeries[]; hidden: Set<string>; onToggle?: (k: string) => void; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-xs", className)}>
      {series.map((s, i) => {
        const off = hidden.has(s.key);
        return (
          <button key={s.key} type="button" onClick={() => onToggle?.(s.key)} aria-pressed={!off}
            className={cn("inline-flex items-center gap-1.5 text-zinc-600 transition dark:text-zinc-400", off && "opacity-40", onToggle ? "cursor-pointer hover:text-zinc-900 dark:hover:text-white" : "cursor-default")}>
            <span className="size-2.5 rounded-[3px]" style={{ background: colorOf(s, i) }} />
            {s.label ?? s.key}
          </button>
        );
      })}
    </div>
  );
}

function Tooltip({ x, width, title, rows }: { x: number; width: number; title: ReactNode; rows: { label: string; value: string; color: string }[] }) {
  const left = Math.min(Math.max(x, 70), width - 70);
  return (
    <div className="pointer-events-none absolute top-1 z-10 min-w-32 -translate-x-1/2 rounded-lg border border-zinc-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95" style={{ left }}>
      <p className="mb-1 font-semibold text-zinc-900 dark:text-white">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center justify-between gap-4 text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: r.color }} />{r.label}</span>
          <span className="font-medium text-zinc-900 tabular-nums dark:text-white">{r.value}</span>
        </p>
      ))}
    </div>
  );
}

function useHidden() {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const toggle = (k: string) => setHidden((p) => { const n = new Set(p); n.has(k) ? n.delete(k) : n.add(k); return n; });
  return [hidden, toggle] as const;
}

/* ─────────────────────────── Line / Area ─────────────────────────── */

export interface LineChartProps {
  data: Datum[];
  xKey: string;
  series: ChartSeries[];
  height?: number;
  /** Fill under each line with a fading gradient */
  area?: boolean;
  curved?: boolean;
  grid?: boolean;
  dots?: boolean;
  legend?: boolean;
  animate?: boolean;
  yFormat?: (v: number) => string;
  className?: string;
}

const PAD = { top: 12, right: 12, bottom: 26, left: 44 };

export function LineChart({ data, xKey, series, height = 260, area = false, curved = true, grid = true, dots = false, legend = true, animate = true, yFormat = formatCompact, className }: LineChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [hidden, toggle] = useHidden();
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const visible = series.filter((s) => !hidden.has(s.key));

  const { ticks, y, x, plotW, plotH } = useMemo(() => {
    const vals = visible.flatMap((s) => data.map((d) => Number(d[s.key]) || 0));
    const ticks = niceTicks(Math.min(0, ...vals), Math.max(1, ...vals));
    const plotW = Math.max(0, width - PAD.left - PAD.right), plotH = height - PAD.top - PAD.bottom;
    const lo = ticks[0], hi = ticks[ticks.length - 1];
    return {
      ticks, plotW, plotH,
      y: (v: number) => PAD.top + plotH - ((v - lo) / (hi - lo)) * plotH,
      x: (i: number) => PAD.left + (data.length < 2 ? plotW / 2 : (i / (data.length - 1)) * plotW),
    };
  }, [data, visible, width, height]);

  const every = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(plotW / 60))));
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left - PAD.left) / plotW) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  return (
    <div className={cn("w-full", className)}>
      {legend && <Legend series={series} hidden={hidden} onToggle={toggle} className="mb-3" />}
      <div ref={ref} className="relative w-full" style={{ height }}>
        {width > 0 && (
          <svg width={width} height={height} className="block overflow-visible" onPointerMove={move} onPointerLeave={() => setHover(null)} role="img" aria-label={`Line chart of ${series.map((s) => s.label ?? s.key).join(", ")}`}>
            <defs>
              {series.map((s, i) => (
                <linearGradient key={s.key} id={`${gid}-${i}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={colorOf(s, i)} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={colorOf(s, i)} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            {ticks.map((t) => (
              <g key={t}>
                {grid && <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeDasharray={t === 0 ? undefined : "3 4"} />}
                <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-zinc-400 text-[11px] tabular-nums">{yFormat(t)}</text>
              </g>
            ))}
            {data.map((d, i) => i % every === 0 && (
              <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-zinc-400 text-[11px]">{String(d[xKey])}</text>
            ))}
            {series.map((s, si) => {
              if (hidden.has(s.key)) return null;
              const pts = data.map((d, i) => [x(i), y(Number(d[s.key]) || 0)] as [number, number]);
              const line = curved ? smoothPath(pts) : "M" + pts.map((p) => p.join(",")).join("L");
              const base = y(Math.max(ticks[0], 0));
              return (
                <g key={s.key}>
                  {area && <path d={`${line}L${pts[pts.length - 1][0]},${base}L${pts[0][0]},${base}Z`} fill={`url(#${gid}-${si})`} className={cn(animate && "ui-anim")} style={animate ? { animation: "ui-fade-in 1s ease-out" } : undefined} />}
                  <path d={line} fill="none" stroke={colorOf(s, si)} strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
                    className={cn(animate && "ui-anim")} style={animate ? { strokeDasharray: 1, animation: `ui-draw 1.1s ${si * 0.12}s ease-out both` } : undefined} />
                  {(dots || hover !== null) && pts.map((p, i) => (dots || i === hover) && (
                    <circle key={i} cx={p[0]} cy={p[1]} r={i === hover ? 4.5 : 3} fill={colorOf(s, si)} className="stroke-white dark:stroke-zinc-950" strokeWidth={2} />
                  ))}
                </g>
              );
            })}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + plotH} className="stroke-zinc-300 dark:stroke-zinc-700" strokeDasharray="3 3" />}
          </svg>
        )}
        {hover !== null && width > 0 && (
          <Tooltip x={x(hover)} width={width} title={String(data[hover][xKey])}
            rows={visible.map((s) => ({ label: s.label ?? s.key, value: yFormat(Number(data[hover][s.key]) || 0), color: colorOf(s, series.indexOf(s)) }))} />
        )}
      </div>
    </div>
  );
}

/** Line chart with filled areas. */
export function AreaChart(props: Omit<LineChartProps, "area">) {
  return <LineChart {...props} area />;
}

/* ─────────────────────────── Bar ─────────────────────────── */

export interface BarChartProps {
  data: Datum[];
  xKey: string;
  series: ChartSeries[];
  height?: number;
  stacked?: boolean;
  /** Bars grow left-to-right with category labels on the left */
  horizontal?: boolean;
  grid?: boolean;
  legend?: boolean;
  animate?: boolean;
  radius?: number;
  yFormat?: (v: number) => string;
  className?: string;
}

export function BarChart({ data, xKey, series, height = 260, stacked = false, horizontal = false, grid = true, legend = true, animate = true, radius = 4, yFormat = formatCompact, className }: BarChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [hidden, toggle] = useHidden();
  const visible = series.filter((s) => !hidden.has(s.key));
  const h = horizontal ? Math.max(height, data.length * 34 + 30) : height;
  const pad = horizontal ? { top: 4, right: 16, bottom: 22, left: 84 } : PAD;

  const totals = data.map((d) => (stacked ? visible.reduce((a, s) => a + (Number(d[s.key]) || 0), 0) : Math.max(0, ...visible.map((s) => Number(d[s.key]) || 0))));
  const ticks = niceTicks(0, Math.max(1, ...totals));
  const hi = ticks[ticks.length - 1];
  const valueLen = horizontal ? width - pad.left - pad.right : h - pad.top - pad.bottom;
  const catLen = horizontal ? h - pad.top - pad.bottom : width - pad.left - pad.right;
  const band = catLen / Math.max(1, data.length);
  const scale = (v: number) => (v / hi) * valueLen;
  const groupW = Math.min(band * (stacked ? 0.55 : 0.72), stacked ? 48 : 22 * Math.max(1, visible.length));
  const barW = stacked ? groupW : groupW / Math.max(1, visible.length);
  const every = horizontal ? 1 : Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(catLen / 48))));

  return (
    <div className={cn("w-full", className)}>
      {legend && series.length > 1 && <Legend series={series} hidden={hidden} onToggle={toggle} className="mb-3" />}
      <div ref={ref} className="relative w-full" style={{ height: h }} onPointerLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={h} className="block overflow-visible" role="img" aria-label="Bar chart">
            {ticks.map((t) => {
              const p = horizontal ? pad.left + scale(t) : pad.top + valueLen - scale(t);
              return horizontal ? (
                <g key={t}>
                  {grid && <line x1={p} x2={p} y1={pad.top} y2={h - pad.bottom} className="stroke-zinc-200 dark:stroke-zinc-800" strokeDasharray={t ? "3 4" : undefined} />}
                  <text x={p} y={h - 6} textAnchor="middle" className="fill-zinc-400 text-[11px] tabular-nums">{yFormat(t)}</text>
                </g>
              ) : (
                <g key={t}>
                  {grid && <line x1={pad.left} x2={width - pad.right} y1={p} y2={p} className="stroke-zinc-200 dark:stroke-zinc-800" strokeDasharray={t ? "3 4" : undefined} />}
                  <text x={pad.left - 8} y={p} dy="0.32em" textAnchor="end" className="fill-zinc-400 text-[11px] tabular-nums">{yFormat(t)}</text>
                </g>
              );
            })}
            {data.map((d, i) => {
              const c0 = (horizontal ? pad.top : pad.left) + i * band;
              let acc = 0;
              return (
                <g key={i} onPointerEnter={() => setHover(i)}>
                  <rect x={horizontal ? pad.left : c0} y={horizontal ? c0 : pad.top} width={horizontal ? valueLen : band} height={horizontal ? band : valueLen}
                    className={cn("fill-zinc-500 transition-opacity", hover === i ? "opacity-[0.06]" : "opacity-0")} />
                  {(horizontal || i % every === 0) && (
                    horizontal
                      ? <text x={pad.left - 10} y={c0 + band / 2} dy="0.32em" textAnchor="end" className="fill-zinc-500 text-[11px]">{String(d[xKey])}</text>
                      : <text x={c0 + band / 2} y={h - 6} textAnchor="middle" className="fill-zinc-400 text-[11px]">{String(d[xKey])}</text>
                  )}
                  {visible.map((s, vi) => {
                    const v = Number(d[s.key]) || 0;
                    const len = scale(v);
                    const off = stacked ? scale(acc) : 0;
                    acc += v;
                    const cat = c0 + (band - groupW) / 2 + (stacked ? 0 : vi * barW);
                    const thick = stacked ? barW : Math.max(2, barW - 3);
                    const rx = stacked ? 2 : Math.min(radius, thick / 2);
                    const rect = horizontal
                      ? { x: pad.left + off, y: cat, width: len, height: thick }
                      : { x: cat, y: pad.top + valueLen - off - len, width: thick, height: len };
                    return (
                      <rect key={s.key} {...rect} rx={rx} fill={colorOf(s, series.indexOf(s))}
                        className={cn(animate && "ui-anim")}
                        style={animate ? { transformBox: "fill-box", transformOrigin: horizontal ? "left" : "bottom", animation: `${horizontal ? "ui-grow-x" : "ui-grow-y"} .7s ${i * 0.03}s cubic-bezier(.2,.8,.2,1) both` } : undefined} />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        )}
        {hover !== null && width > 0 && (
          <Tooltip x={horizontal ? width / 2 : pad.left + hover * band + band / 2} width={width} title={String(data[hover][xKey])}
            rows={visible.map((s) => ({ label: s.label ?? s.key, value: yFormat(Number(data[hover][s.key]) || 0), color: colorOf(s, series.indexOf(s)) }))} />
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── Donut / Pie / Semi ─────────────────────────── */

export interface DonutDatum {
  label: string;
  value: number;
  color?: string;
}
export interface DonutChartProps {
  data: DonutDatum[];
  variant?: "donut" | "pie" | "semi";
  size?: number;
  thickness?: number;
  /** Caption shown in the middle (donut/semi) */
  label?: string;
  legend?: boolean;
  animate?: boolean;
  valueFormat?: (v: number) => string;
  className?: string;
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const span = Math.min(a1 - a0, Math.PI * 2 - 1e-4);
  const end = a0 + span;
  const [x0, y0] = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
  const [x1, y1] = [cx + r * Math.cos(end), cy + r * Math.sin(end)];
  return `M${x0},${y0}A${r},${r} 0 ${span > Math.PI ? 1 : 0} 1 ${x1},${y1}`;
}

export function DonutChart({ data, variant = "donut", size = 200, thickness = 22, label = "Total", legend = true, animate = true, valueFormat = (v) => v.toLocaleString(), className }: DonutChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  const semi = variant === "semi";
  const pie = variant === "pie";
  const stroke = pie ? size / 2 : thickness;
  const r = pie ? size / 4 : (size - thickness) / 2 - 4;
  const cx = size / 2, cy = size / 2;
  const startA = semi ? Math.PI : -Math.PI / 2;
  const sweep = semi ? Math.PI : Math.PI * 2;
  const gap = pie || data.length < 2 ? 0 : 0.025;
  let a = startA;
  const shown = hover !== null ? data[hover] : null;

  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-6", className)}>
      <div className="relative" style={{ width: size, height: semi ? size / 2 + stroke / 2 + 4 : size }}>
        <svg width={size} height={semi ? size / 2 + stroke / 2 + 4 : size} className="block overflow-visible" role="img" aria-label={data.map((d) => `${d.label} ${d.value}`).join(", ")}>
          {!pie && <path d={arcPath(cx, cy, r, startA, startA + sweep)} fill="none" strokeWidth={stroke} className="stroke-zinc-100 dark:stroke-zinc-800" strokeLinecap={semi ? "round" : "butt"} />}
          {data.map((d, i) => {
            const span = (d.value / total) * sweep;
            const a0 = a + gap / 2, a1 = a + span - gap / 2;
            a += span;
            if (a1 <= a0) return null;
            return (
              <path key={d.label} d={arcPath(cx, cy, r, a0, a1)} fill="none" stroke={d.color ?? CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={hover === i ? stroke + 5 : stroke}
                pathLength={1} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}
                className={cn("cursor-pointer transition-[stroke-width,opacity] duration-200", hover !== null && hover !== i && "opacity-50", animate && "ui-anim")}
                style={animate ? { strokeDasharray: 1, animation: `ui-draw .9s ${i * 0.1}s ease-out both` } : undefined} />
            );
          })}
        </svg>
        {!pie && (
          <div className={cn("pointer-events-none absolute inset-x-0 flex flex-col items-center", semi ? "bottom-0" : "inset-y-0 justify-center")}>
            <span className="text-xs text-zinc-500">{shown ? shown.label : label}</span>
            <span className="font-display text-2xl font-bold tracking-tight tabular-nums">{valueFormat(shown ? shown.value : total)}</span>
            {shown && <span className="text-xs text-zinc-500 tabular-nums">{((shown.value / total) * 100).toFixed(1)}%</span>}
          </div>
        )}
      </div>
      {legend && (
        <ul className="min-w-36 space-y-2 text-sm">
          {data.map((d, i) => (
            <li key={d.label} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} className={cn("flex cursor-default items-center justify-between gap-4 transition", hover !== null && hover !== i && "opacity-50")}>
              <span className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400"><span className="size-2.5 rounded-full" style={{ background: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }} />{d.label}</span>
              <span className="font-medium tabular-nums">{((d.value / total) * 100).toFixed(0)}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ─────────────────────────── Sparkline ─────────────────────────── */

export interface SparklineProps {
  data: number[];
  color?: string;
  height?: number;
  area?: boolean;
  /** "line" or tiny "bar" columns */
  type?: "line" | "bar";
  className?: string;
}

export function Sparkline({ data, color = "var(--ui-primary)", height = 36, area = true, type = "line", className }: SparklineProps) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!data.length) return null;
  const lo = Math.min(...data), hi = Math.max(...data);
  const ny = (v: number) => 28 - ((v - lo) / (hi - lo || 1)) * 26;
  if (type === "bar") {
    const w = 100 / data.length;
    return (
      <svg viewBox="0 0 100 30" preserveAspectRatio="none" className={cn("block w-full", className)} style={{ height }} aria-hidden="true">
        {data.map((v, i) => <rect key={i} x={i * w + w * 0.15} width={w * 0.7} y={ny(v)} height={30 - ny(v)} rx={0.8} fill={color} opacity={i === data.length - 1 ? 1 : 0.45} />)}
      </svg>
    );
  }
  const pts = data.map((v, i) => [(i / Math.max(1, data.length - 1)) * 100, ny(v)] as [number, number]);
  const line = smoothPath(pts);
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className={cn("ui-anim block w-full overflow-visible", className)} style={{ height, animation: "ui-fade-up .6s ease-out both" }} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.3} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
      </defs>
      {area && <path d={`${line}L100,30L0,30Z`} fill={`url(#${gid})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}

/* ─────────────────────────── Progress ring / gauge ─────────────────────────── */

export interface ProgressRingProps {
  /** 0–100 */
  value: number;
  size?: number;
  thickness?: number;
  color?: string;
  /** Half circle gauge instead of a full ring */
  semi?: boolean;
  label?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function ProgressRing({ value, size = 120, thickness = 10, color = "var(--ui-primary)", semi = false, label, children, className }: ProgressRingProps) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - thickness) / 2;
  const c = size / 2;
  const d = semi ? arcPath(c, c, r, Math.PI, Math.PI * 2) : arcPath(c, c, r, -Math.PI / 2, Math.PI * 1.5);
  const h = semi ? size / 2 + thickness / 2 : size;
  return (
    <div className={cn("relative inline-flex", className)} style={{ width: size, height: h }} role="meter" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={h} className="block overflow-visible">
        <path d={d} fill="none" strokeWidth={thickness} strokeLinecap="round" className="stroke-zinc-100 dark:stroke-zinc-800" />
        <path d={d} fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" pathLength={100} strokeDasharray={`${v} 100`}
          className="ui-anim transition-[stroke-dasharray] duration-700" style={{ animation: "ui-dash 1s ease-out" }} />
      </svg>
      <div className={cn("absolute inset-x-0 flex flex-col items-center", semi ? "bottom-0" : "inset-y-0 justify-center")}>
        {children ?? (
          <>
            <span className="font-display text-xl font-bold tabular-nums">{Math.round(v)}%</span>
            {label && <span className="text-xs text-zinc-500">{label}</span>}
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── Heatmap ─────────────────────────── */

export interface HeatmapProps {
  /** One value per day, oldest first; laid out as weeks (columns) × 7 days */
  data: number[];
  color?: string;
  cellSize?: number;
  legend?: boolean;
  /** Text for a cell's tooltip */
  cellLabel?: (value: number, index: number) => string;
  className?: string;
}

export function Heatmap({ data, color = "var(--ui-primary)", cellSize = 13, legend = true, cellLabel = (v) => `${v} activities`, className }: HeatmapProps) {
  const max = Math.max(1, ...data);
  const level = (v: number) => (v <= 0 ? 0 : Math.ceil((v / max) * 4));
  const fill = (l: number) => (l === 0 ? undefined : `color-mix(in oklab, ${color} ${l * 25}%, transparent)`);
  return (
    <div className={cn("w-full", className)}>
      <div className="overflow-x-auto pb-1">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
          {data.map((v, i) => (
            <span key={i} title={cellLabel(v, i)} className={cn("rounded-[3px]", level(v) === 0 && "bg-zinc-100 dark:bg-zinc-800")} style={{ width: cellSize, height: cellSize, background: fill(level(v)) }} />
          ))}
        </div>
      </div>
      {legend && (
        <div className="mt-2 flex items-center justify-end gap-1 text-[11px] text-zinc-500">
          Less {[0, 1, 2, 3, 4].map((l) => <span key={l} className={cn("size-2.5 rounded-[2px]", l === 0 && "bg-zinc-100 dark:bg-zinc-800")} style={{ background: fill(l) }} />)} More
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── Funnel ─────────────────────────── */

export interface FunnelStage {
  label: string;
  value: number;
}
export interface FunnelChartProps {
  stages: FunnelStage[];
  color?: string;
  valueFormat?: (v: number) => string;
  className?: string;
}

/** Pipeline / conversion funnel: each bar shows its share of the first stage and the step conversion. */
export function FunnelChart({ stages, color = "var(--ui-primary)", valueFormat = (v) => v.toLocaleString(), className }: FunnelChartProps) {
  const first = stages[0]?.value || 1;
  return (
    <ol className={cn("space-y-2.5", className)}>
      {stages.map((s, i) => {
        const pct = (s.value / first) * 100;
        const step = i ? (s.value / (stages[i - 1].value || 1)) * 100 : 100;
        return (
          <li key={s.label} className="grid grid-cols-[minmax(80px,140px)_1fr_auto] items-center gap-3 text-sm">
            <span className="truncate text-zinc-600 dark:text-zinc-400">{s.label}</span>
            <div className="h-8 overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-800">
              <div className="ui-anim flex h-full items-center rounded-md px-2 text-xs font-semibold text-white"
                style={{ width: `${Math.max(pct, 4)}%`, background: `color-mix(in oklab, ${color} ${100 - i * 14}%, #64748b)`, transformOrigin: "left", animation: `ui-grow-x .8s ${i * 0.08}s cubic-bezier(.2,.8,.2,1) both` }}>
                {pct >= 14 && valueFormat(s.value)}
              </div>
            </div>
            <span className="w-14 text-right text-xs text-zinc-500 tabular-nums">{i ? `${step.toFixed(0)}%` : "—"}</span>
          </li>
        );
      })}
    </ol>
  );
}
