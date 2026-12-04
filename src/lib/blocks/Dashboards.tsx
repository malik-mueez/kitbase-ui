import { useState, type CSSProperties, type ReactNode } from "react";
import { adminPresets, ThemeCustomizer, type AdminPreset, type AdminPresetName, type AdminSettings } from "./Customizer";
import { cn } from "../utils/cn";
import { Icon, renderIcon } from "../dashboard/icons";
import { PortalSidebar, type PortalNavGroup, type PortalSidebarVariant } from "../dashboard/PortalSidebar";
import type { NavItem } from "../dashboard/Navigation";
import { StatCard, Widget, StatusTag, ActivityFeed, ProgressList, TrendBadge, AnimatedNumber, type StatCardProps, type StatusTone } from "../dashboard/Widgets";
import { AreaChart, BarChart, DonutChart, FunnelChart, Heatmap, LineChart, ProgressRing, Sparkline } from "../dashboard/Charts";
import { DataTable, type Column } from "../dashboard/DataTable";
import { DateRangePicker, SearchInput, SegmentedControl } from "../dashboard/Filters";
import { Checkbox } from "../dashboard/FormControls";
import { ThemeToggle } from "../dashboard/Theme";
import { StatSkeleton } from "../dashboard/Loaders";
import * as D from "./sampleData";

/* ───────────────────────────── Admin shell ───────────────────────────── */

/** floating = semi-box portal card; classic = vertical flush sidebar; rail = icon rail; horizontal = top menu; twoColumn = icon column + menu panel */
export type AdminLayout = "floating" | "classic" | "rail" | "horizontal" | "twoColumn";

export interface AdminShellProps {
  nav?: PortalNavGroup[];
  activeId?: string;
  onNavigate?: (item: NavItem) => void;
  layout?: AdminLayout;
  sidebarVariant?: PortalSidebarVariant;
  /** Theme preset: colours, radius and font (see adminPresets). Overrides sidebarVariant. */
  preset?: AdminPresetName;
  scheme?: "light" | "dark";
  /** boxed = page sits in a centred 1320px frame */
  width?: "fluid" | "boxed";
  topbar?: "light" | "dark" | "brand";
  sidebarSize?: "default" | "compact" | "icon";
  /** Show the user card in the sidebar footer */
  sidebarUser?: boolean;
  /** Extra buttons in the header (e.g. a settings / customizer toggle) */
  headerExtra?: ReactNode;
  brand?: string;
  user?: { name: string; email?: string };
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}

const shellBtn = "flex size-9 items-center justify-center rounded-[var(--ui-radius)] text-current opacity-75 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10";

/** Page frame: sidebar (or top menu), header and a scrolling content area. Drawer below 1200px. */
export function AdminShell({ nav = D.sampleNav, activeId, onNavigate, layout = "floating", sidebarVariant = "navy", preset, scheme, width = "fluid", topbar = "light", sidebarSize = "default", sidebarUser = true, headerExtra, brand = "Kitebase", user = { name: "Malik Mueez", email: "mueez@kitebase.com" }, title = "Dashboard", children, className }: AdminShellProps) {
  const [active, setActive] = useState(activeId ?? nav[0]?.items[0]?.id);
  const [menu, setMenu] = useState(false);
  const groupOf = (id?: string) => Math.max(0, nav.findIndex((g) => g.items.some((i) => i.id === id || i.children?.some((c) => c.id === id))));
  const [col, setCol] = useState(groupOf(active));
  const go = (i: NavItem) => { setActive(i.id); onNavigate?.(i); };
  const p: AdminPreset | undefined = preset ? adminPresets[preset] : undefined;
  const variant = p?.sidebar ?? sidebarVariant;
  const floating = layout === "floating";
  const vars = p ? ({ "--ui-primary": p.primary, "--ui-primary-hover": `color-mix(in oklab, ${p.primary} 85%, black)`, "--ui-radius": p.radius, "--ui-font-display": p.font, ...(scheme !== "dark" && p.bg ? { "--ui-bg-layout": p.bg } : {}) } as CSSProperties) : undefined;
  const sidebar = (
    <PortalSidebar key={layout + sidebarSize} groups={nav} activeId={active} onSelect={go} variant={variant} title={brand} subtitle="Admin" floating={floating}
      defaultCollapsed={layout === "rail" || sidebarSize === "icon"} defaultWidth={sidebarSize === "compact" ? 240 : 280} user={sidebarUser ? user : undefined} onLogout={() => {}} />
  );
  const bar = topbar === "dark" ? "bg-[#0f172a] text-white border-white/10" : topbar === "brand" ? "bg-primary text-white border-white/10" : "bg-[var(--ui-surface)] text-[var(--ui-heading)] border-[var(--ui-border)]";

  const header = (
    <header className={cn("flex h-16 shrink-0 items-center gap-3 border-b px-4 sm:px-6", floating && topbar === "light" ? "border-transparent bg-transparent text-[var(--ui-heading)]" : bar)}>
      <button type="button" aria-label="Open menu" onClick={() => setMenu(true)} className={cn(shellBtn, layout === "horizontal" ? "lg:hidden" : "min-[1200px]:hidden")}><Icon name="menu" size={20} /></button>
      {layout === "horizontal" && <span className="mr-4 hidden items-center gap-2 font-display text-lg font-bold lg:flex"><span className="flex size-8 items-center justify-center rounded-lg bg-[#fa8c15] text-xs text-white">{brand.slice(0, 2).toUpperCase()}</span>{brand}</span>}
      <h1 className="truncate font-display text-lg font-semibold">{title}</h1>
      <SearchInput placeholder="Search…" shortcut="⌘K" className="ml-auto hidden w-64 md:flex" />
      <div className="ml-auto flex items-center gap-1 md:ml-2">
        {headerExtra}
        <button type="button" aria-label="Notifications" className={cn(shellBtn, "relative")}><Icon name="bell" size={19} /><span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[var(--ui-danger)]" /></button>
        <span className="ml-1 flex size-9 items-center justify-center rounded-full bg-[#fa8c15] text-xs font-semibold text-white">{user.name.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span>
      </div>
    </header>
  );

  const topMenu = layout === "horizontal" && (
    <nav aria-label="Main navigation" className={cn("hidden shrink-0 gap-1 overflow-x-auto border-b px-4 lg:flex sm:px-6", bar)}>
      {nav.flatMap((g) => g.items).map((i) => {
        const on = i.id === active || i.children?.some((c) => c.id === active);
        return (
          <button key={i.id} type="button" onClick={() => go(i.children?.[0] ?? i)}
            className={cn("relative flex h-12 shrink-0 items-center gap-2 px-3 text-sm font-medium transition", on ? (topbar === "light" ? "text-primary" : "text-[#fa8c15]") : "opacity-75 hover:opacity-100")}>
            {i.icon && renderIcon(i.icon, 17)}{i.label}{i.children && <Icon name="chevronDown" size={14} className="opacity-60" />}
            {on && <span className={cn("absolute inset-x-3 bottom-0 h-0.5 rounded-full", topbar === "light" ? "bg-primary" : "bg-[#fa8c15]")} />}
          </button>
        );
      })}
    </nav>
  );

  const twoColumn = layout === "twoColumn" && (
    <div className="hidden h-full min-[1200px]:flex">
      <div className="flex w-[72px] flex-col items-center gap-2 bg-[var(--ui-sidebar-bg)] py-4" style={p ? { background: variant === "light" ? "#0f172a" : undefined } : undefined}>
        <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-[#fa8c15] text-sm font-bold text-white">{brand.slice(0, 2).toUpperCase()}</span>
        {nav.map((g, i) => (
          <button key={i} type="button" title={g.label ?? g.items[0]?.label} aria-label={g.label ?? g.items[0]?.label} aria-pressed={i === col} onClick={() => (g.label ? setCol(i) : go(g.items[0]))}
            className={cn("flex size-11 items-center justify-center rounded-xl transition", i === col ? "bg-white/15 text-[#fa8c15]" : "text-white/60 hover:bg-white/10 hover:text-white")}>
            {renderIcon(g.icon ?? g.items[0]?.icon ?? "grid", 20)}
          </button>
        ))}
      </div>
      <div className="w-60 overflow-y-auto border-r border-[var(--ui-border)] bg-[var(--ui-surface)] p-3">
        <p className="px-3 pt-2 pb-3 text-[11px] font-semibold tracking-wider text-[var(--ui-text-secondary)] uppercase">{nav[col]?.label ?? brand}</p>
        {nav[col]?.items.flatMap((i) => (i.children?.length ? [{ ...i, header: true }, ...i.children] : [i])).map((i) =>
          "header" in i ? <p key={i.id} className="mt-3 px-3 pb-1 text-xs font-semibold text-[var(--ui-heading)]">{i.label}</p> : (
            <button key={i.id} type="button" onClick={() => go(i)} aria-current={i.id === active ? "page" : undefined}
              className={cn("flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition", i.id === active ? "bg-primary/10 font-semibold text-primary" : "text-[var(--ui-text)] hover:bg-[var(--ui-surface-raised)]")}>
              {i.icon ? renderIcon(i.icon, 16) : <span className="size-1.5 rounded-full bg-current opacity-50" />}{i.label}
            </button>
          ))}
      </div>
    </div>
  );

  const frame = (
    <div className={cn("flex h-full min-h-0 w-full overflow-hidden", width === "boxed" && "mx-auto max-w-[1320px] shadow-[0_0_40px_rgba(0,0,0,.12)]", width === "boxed" && "bg-[var(--ui-bg-layout)]")}>
      {(layout === "floating" || layout === "classic" || layout === "rail") && <div className="hidden h-full min-[1200px]:flex">{sidebar}</div>}
      {twoColumn}
      <PortalSidebar drawer open={menu} onOpenChange={setMenu} groups={nav} activeId={active} onSelect={go} variant={variant} title={brand} subtitle="Admin" user={sidebarUser ? user : undefined} onLogout={() => {}} />
      <div className={cn("flex min-w-0 flex-1 flex-col", floating && "min-[1200px]:my-3 min-[1200px]:mr-3 min-[1200px]:ml-3 min-[1200px]:overflow-hidden min-[1200px]:rounded-[var(--ui-radius-card)] min-[1200px]:bg-[var(--ui-surface)]/60 min-[1200px]:ring-1 min-[1200px]:ring-[var(--ui-border)]")}>
        {header}
        {topMenu}
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto max-w-[1500px] space-y-5 p-4 sm:p-6">{children}</div>
        </main>
      </div>
    </div>
  );

  return (
    <div className={cn("flex h-[100dvh] min-h-[640px] overflow-hidden bg-[var(--ui-bg-layout)] font-sans text-[var(--ui-text)]", scheme === "dark" && "dark", width === "boxed" && "bg-zinc-200 dark:bg-black", className)} style={{ ...vars, colorScheme: scheme }}>
      {frame}
    </div>
  );
}
/* ───────────────────────────── Shared bits ───────────────────────────── */

const money = (v: number) => `$${v.toLocaleString()}`;
const k = (v: number) => (v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`);
const ORDER_TONE: Record<D.SampleOrder["status"], StatusTone> = { Paid: "success", Pending: "warning", Refunded: "info", Failed: "danger" };
const PROJECT_TONE: Record<D.SampleProject["status"], StatusTone> = { "On track": "success", "At risk": "danger", Done: "primary", Paused: "neutral" };
const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2);

const orderColumns: Column<D.SampleOrder>[] = [
  { key: "id", header: "Order", sortable: true, render: (r) => <span className="font-mono text-xs font-medium text-primary">{r.id}</span> },
  { key: "customer", header: "Customer", sortable: true, render: (r) => (
    <div className="flex items-center gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{initials(r.customer)}</span>
      <div className="min-w-0"><p className="truncate font-medium text-[var(--ui-heading)]">{r.customer}</p><p className="truncate text-xs text-[var(--ui-text-secondary)]">{r.email}</p></div></div>
  ) },
  { key: "product", header: "Product", hideBelow: "lg" },
  { key: "date", header: "Date", sortable: true, hideBelow: "md" },
  { key: "status", header: "Status", sortable: true, render: (r) => <StatusTag tone={ORDER_TONE[r.status]}>{r.status}</StatusTag> },
  { key: "amount", header: "Amount", sortable: true, align: "right", render: (r) => <span className="font-semibold tabular-nums">{money(r.amount)}</span> },
];

function Greeting({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="font-display text-xl font-semibold text-[var(--ui-heading)]">{title}</h2><p className="mt-1 text-sm text-[var(--ui-text-secondary)]">{text}</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <DateRangePicker />
        {action ?? <button type="button" className="inline-flex h-9 items-center gap-2 rounded-[var(--ui-radius)] bg-primary px-4 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--ui-primary-hover)]"><Icon name="plus" size={16} />Add new</button>}
      </div>
    </div>
  );
}

function Stats({ items, variant, loading, cols = 4 }: { items: StatCardProps[]; variant: StatCardProps["variant"]; loading?: boolean; cols?: 3 | 4 }) {
  if (loading) return <StatSkeleton count={items.length} />;
  return <div className={cn("grid gap-4 sm:grid-cols-2", cols === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>{items.map((s) => <StatCard key={s.label} variant={variant} {...s} />)}</div>;
}

const more = <button type="button" aria-label="More" className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"><Icon name="more" size={18} /></button>;

/* ───────────────────────────── Templates ───────────────────────────── */

export type DashboardTemplateName = "sales" | "analytics" | "crm" | "ecommerce" | "projects" | "crypto";

function SalesDashboard({ statVariant, loading }: TemplateBodyProps) {
  const [metric, setMetric] = useState("Revenue");
  return (
    <>
      <Greeting title="Good morning, Mueez" text="Here is what is happening with your deals today." />
      <Stats items={D.salesStats} variant={statVariant} loading={loading} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Widget title="Revenue" subtitle="Compared with last year" className="xl:col-span-2" extra={<SegmentedControl size="sm" options={["Revenue", "Orders"]} value={metric} onChange={setMetric} />}>
          <AreaChart data={D.revenueSeries} xKey="month" height={280} yFormat={metric === "Revenue" ? (v) => `$${v}k` : undefined}
            series={metric === "Revenue" ? [{ key: "current", label: "This year" }, { key: "previous", label: "Last year", color: "#94a3b8" }] : [{ key: "orders", label: "Orders", color: "#fa8c15" }]} />
        </Widget>
        <Widget title="Sales by channel" extra={more}><DonutChart data={D.channelSplit} size={190} label="Orders" className="flex-col" /></Widget>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <DataTable title="Recent orders" data={D.sampleOrders} columns={orderColumns} rowKey="id" pageSize={6} selectable loading={loading} className="xl:col-span-2" />
        <Widget title="Activity" extra={<a href="#" className="text-sm font-medium text-primary hover:underline">View all</a>}><ActivityFeed items={D.activityItems} /></Widget>
      </div>
    </>
  );
}

function AnalyticsDashboard({ statVariant, loading }: TemplateBodyProps) {
  return (
    <>
      <Greeting title="Analytics" text="Audience, traffic and engagement across the portal." action={<button type="button" className="inline-flex h-9 items-center gap-2 rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 text-sm font-medium"><Icon name="download" size={16} />Export</button>} />
      <Stats items={D.analyticsStats} variant={statVariant} loading={loading} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Widget title="Audience metrics" subtitle="Users, sessions and new visitors" className="xl:col-span-2">
          <LineChart data={D.audienceSeries} xKey="month" height={280} dots series={[{ key: "sessions", label: "Sessions" }, { key: "users", label: "Users", color: "#10b981" }, { key: "new", label: "New", color: "#f59e0b" }]} />
        </Widget>
        <Widget title="Devices"><DonutChart variant="semi" data={D.deviceSplit} size={220} label="Share %" valueFormat={(v) => `${v}%`} className="flex-col" /></Widget>
      </div>
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Widget title="Sessions by day" subtitle="Last 20 weeks" className="xl:col-span-2"><Heatmap data={D.heat} cellLabel={(v) => `${v * 120} sessions`} /></Widget>
        <Widget title="Top pages"><ProgressList items={D.topPages} ranked /></Widget>
        <Widget title="Users by country" className="xl:col-span-3 2xl:col-span-1"><ProgressList items={D.countries} valueFormat={(v) => `${v}%`} /></Widget>
      </div>
    </>
  );
}

function CrmDashboard({ statVariant, loading }: TemplateBodyProps) {
  const [done, setDone] = useState<number[]>([1]);
  const tasks = ["Call Brightline about the container offer", "Send quotation to Helio Traders", "Review Nova Solar contract", "Follow up on INV-2044", "Prepare Q1 pricing deck"];
  return (
    <>
      <Greeting title="CRM" text="Pipeline health, deals and your tasks for today." />
      <Stats items={D.crmStats} variant={statVariant} loading={loading} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Widget title="Sales pipeline"><FunnelChart stages={D.pipeline} /></Widget>
        <Widget title="Deals by stage" subtitle="Won vs lost, per month" className="xl:col-span-2">
          <BarChart data={D.revenueSeries.slice(0, 8)} xKey="month" height={270} stacked series={[{ key: "current", label: "Won" }, { key: "refunds", label: "Lost", color: "#f5222d" }]} />
        </Widget>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <Widget title="My tasks" subtitle={`${tasks.length - done.length} open`} extra={more}>
          <ul className="space-y-3">{tasks.map((t, i) => (
            <li key={t} className="flex items-start justify-between gap-3">
              <Checkbox checked={done.includes(i)} onChange={(c) => setDone((p) => (c ? [...p, i] : p.filter((x) => x !== i)))} label={<span className={cn(done.includes(i) && "text-[var(--ui-text-secondary)] line-through")}>{t}</span>} />
              <span className="shrink-0 text-xs text-[var(--ui-text-secondary)]">{["Today", "Today", "Tomorrow", "Dec 08", "Dec 12"][i]}</span>
            </li>))}
          </ul>
        </Widget>
        <DataTable title="Closing deals" data={D.sampleOrders.slice(0, 8)} columns={orderColumns.filter((c) => c.key !== "product")} rowKey="id" pageSize={5} loading={loading} className="xl:col-span-2" />
      </div>
    </>
  );
}

function EcommerceDashboard({ statVariant, loading }: TemplateBodyProps) {
  return (
    <>
      <div className="relative overflow-hidden rounded-[var(--ui-radius-card)] bg-linear-to-br from-primary to-[#003366] p-6 text-white sm:p-8">
        <div className="absolute -top-16 -right-10 size-56 rounded-full bg-white/10" /><div className="absolute -right-24 -bottom-24 size-64 rounded-full bg-[#fa8c15]/25" />
        <p className="relative text-sm text-white/70">Welcome back</p>
        <h2 className="relative mt-1 font-display text-2xl font-semibold">Your store made <AnimatedNumber value={12480} prefix="$" /> today</h2>
        <p className="relative mt-2 max-w-md text-sm text-white/75">38 new orders and 6 new reviews since yesterday. Two products are running low on stock.</p>
        <div className="relative mt-5 flex flex-wrap gap-2">
          <button type="button" className="h-9 rounded-[var(--ui-radius)] bg-white px-4 text-sm font-semibold text-[#003366]">Add product</button>
          <button type="button" className="h-9 rounded-[var(--ui-radius)] bg-white/15 px-4 text-sm font-medium">View orders</button>
        </div>
      </div>
      <Stats items={D.ecommerceStats} variant={statVariant} loading={loading} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Widget title="Revenue & orders" className="xl:col-span-2"><BarChart data={D.revenueSeries} xKey="month" height={280} series={[{ key: "current", label: "Revenue ($k)" }, { key: "previous", label: "Last year", color: "#cbd5e1" }]} /></Widget>
        <Widget title="Top sellers"><ProgressList items={D.sellers} ranked valueFormat={k} /></Widget>
      </div>
      <DataTable title="Recent orders" data={D.sampleOrders} columns={orderColumns} rowKey="id" pageSize={6} searchable columnToggle loading={loading} />
    </>
  );
}

function ProjectsDashboard({ statVariant, loading }: TemplateBodyProps) {
  const cols: Column<D.SampleProject>[] = [
    { key: "name", header: "Project", sortable: true, render: (r) => <span className="font-medium text-[var(--ui-heading)]">{r.name}</span> },
    { key: "lead", header: "Lead", hideBelow: "md", render: (r) => <span className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">{initials(r.lead)}</span>{r.lead}</span> },
    { key: "progress", header: "Progress", sortable: true, render: (r) => <span className="flex items-center gap-2"><span className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"><span className="block h-full rounded-full bg-primary" style={{ width: `${r.progress}%` }} /></span><span className="text-xs tabular-nums">{r.progress}%</span></span> },
    { key: "due", header: "Due", hideBelow: "lg" },
    { key: "status", header: "Status", render: (r) => <StatusTag tone={PROJECT_TONE[r.status]}>{r.status}</StatusTag> },
  ];
  return (
    <>
      <Greeting title="Projects" text="Delivery status across teams." />
      <Stats items={D.projectStats} variant={statVariant} loading={loading} cols={3} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Widget title="Projects overview" subtitle="Projects, revenue and active hours" className="xl:col-span-2">
          <BarChart data={D.revenueSeries} xKey="month" height={270} series={[{ key: "current", label: "Projects" }, { key: "refunds", label: "Hours (x10)", color: "#10b981" }]} />
        </Widget>
        <Widget title="Sprint progress" bodyClassName="flex flex-col items-center gap-4">
          <ProgressRing value={68} size={170} thickness={14} label="68%"><span className="text-xs text-[var(--ui-text-secondary)]">34 / 50 tasks</span></ProgressRing>
          <div className="grid w-full grid-cols-3 gap-2 text-center text-xs">
            {[["To do", 9, "bg-zinc-400"], ["In progress", 7, "bg-primary"], ["Done", 34, "bg-emerald-500"]].map(([l, v, c]) => (
              <div key={l as string} className="rounded-lg bg-[var(--ui-surface-soft)] p-2"><span className={cn("mx-auto mb-1 block size-2 rounded-full", c as string)} /><b className="text-sm text-[var(--ui-heading)]">{v}</b><p className="text-[var(--ui-text-secondary)]">{l}</p></div>
            ))}
          </div>
        </Widget>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <DataTable title="Active projects" data={D.sampleProjects} columns={cols} rowKey="id" pageSize={5} loading={loading} className="xl:col-span-2" />
        <Widget title="Team members">
          <ul className="space-y-3">{D.team.slice(0, 5).map((m) => (
            <li key={m.name} className="flex items-center gap-3">
              <span className="relative flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{initials(m.name)}<span className={cn("absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-[var(--ui-surface)]", m.status === "online" ? "bg-emerald-500" : m.status === "busy" ? "bg-amber-500" : "bg-zinc-400")} /></span>
              <span className="min-w-0 flex-1"><b className="block truncate text-sm text-[var(--ui-heading)]">{m.name}</b><span className="text-xs text-[var(--ui-text-secondary)]">{m.role}</span></span>
              <span className="text-xs text-[var(--ui-text-secondary)] tabular-nums">{m.tasks} tasks</span>
            </li>))}
          </ul>
        </Widget>
      </div>
    </>
  );
}

function CryptoDashboard({ statVariant, loading }: TemplateBodyProps) {
  const cols: Column<D.SampleCoin>[] = [
    { key: "name", header: "Coin", sortable: true, render: (r) => <span className="flex items-center gap-3"><span className="flex size-8 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: r.color }}>{r.symbol.slice(0, 1)}</span><span><b className="block text-[var(--ui-heading)]">{r.name}</b><span className="text-xs text-[var(--ui-text-secondary)]">{r.symbol}</span></span></span> },
    { key: "price", header: "Price", sortable: true, align: "right", render: (r) => <span className="font-semibold tabular-nums">${r.price.toLocaleString()}</span> },
    { key: "change", header: "24h", sortable: true, align: "right", render: (r) => <TrendBadge value={r.change} /> },
    { key: "cap", header: "Market cap", hideBelow: "md", align: "right" },
    { key: "trend", header: "7d", hideBelow: "lg", render: (r) => <Sparkline data={r.trend} color={r.change >= 0 ? "#10b981" : "#f5222d"} height={32} className="w-28" /> },
  ];
  return (
    <>
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="relative overflow-hidden rounded-[var(--ui-radius-card)] bg-[#0b1220] p-6 text-white">
          <div className="absolute -top-20 -right-16 size-60 rounded-full bg-primary/40 blur-3xl" />
          <p className="relative text-sm text-white/60">Total balance</p>
          <p className="relative mt-1 font-display text-3xl font-semibold"><AnimatedNumber value={124580} prefix="$" /></p>
          <p className="relative mt-1 text-sm text-emerald-400">+ $3,240 (2.7%) today</p>
          <div className="relative mt-6 grid grid-cols-3 gap-2">{["Buy", "Sell", "Send"].map((l, i) => <button key={l} type="button" className={cn("h-9 rounded-[var(--ui-radius)] text-sm font-medium", i === 0 ? "bg-primary" : "bg-white/10")}>{l}</button>)}</div>
        </div>
        <Widget title="Portfolio"><DonutChart data={D.portfolio} size={170} label="Allocation" valueFormat={(v) => `${v}%`} /></Widget>
        <Widget title="Recent transactions" flush><ActivityFeed variant="list" items={[
          { id: 1, title: "Bought 0.12 BTC", description: "$5,553.60", time: "10:24", icon: "arrowDown", tone: "success" },
          { id: 2, title: "Sold 1.4 ETH", description: "$4,776.80", time: "Yesterday", icon: "arrowUp", tone: "danger" },
          { id: 3, title: "Staked 40 SOL", description: "6.1% APY", time: "Dec 02", icon: "zap", tone: "info" },
        ]} /></Widget>
      </div>
      <Stats items={D.cryptoStats} variant={statVariant} loading={loading} />
      <Widget title="Market overview" subtitle="BTC vs ETH, indexed"><AreaChart data={D.audienceSeries} xKey="month" height={280} series={[{ key: "sessions", label: "BTC", color: "#f7931a" }, { key: "users", label: "ETH", color: "#627eea" }]} /></Widget>
      <DataTable title="Markets" data={D.sampleCoins} columns={cols} rowKey="id" pageSize={5} loading={loading} />
    </>
  );
}

interface TemplateBodyProps { statVariant: StatCardProps["variant"]; loading?: boolean }
const BODIES: Record<DashboardTemplateName, { title: string; Body: (p: TemplateBodyProps) => ReactNode }> = {
  sales: { title: "Sales", Body: SalesDashboard },
  analytics: { title: "Analytics", Body: AnalyticsDashboard },
  crm: { title: "CRM", Body: CrmDashboard },
  ecommerce: { title: "Ecommerce", Body: EcommerceDashboard },
  projects: { title: "Projects", Body: ProjectsDashboard },
  crypto: { title: "Crypto", Body: CryptoDashboard },
};
export const dashboardTemplates = Object.keys(BODIES) as DashboardTemplateName[];

export interface DashboardTemplateProps extends Omit<AdminShellProps, "children" | "title"> {
  template?: DashboardTemplateName;
  statVariant?: StatCardProps["variant"];
  loading?: boolean;
  /** Show the gear button + Theme Customizer drawer (layout, theme, scheme, width, topbar, sidebar) */
  customizer?: boolean;
  /** Start with the customizer open */
  customizerOpen?: boolean;
  /** Save customizer choices in localStorage under this key */
  storageKey?: string;
}

function loadSettings(key: string | undefined, base: AdminSettings): AdminSettings {
  if (!key) return base;
  try { return { ...base, ...JSON.parse(localStorage.getItem(key) || "{}") }; } catch { return base; }
}

/** Ready-made dashboards (sales, analytics, CRM, ecommerce, projects, crypto) inside the admin shell, with a live Theme Customizer. */
export function DashboardTemplate({ template = "sales", statVariant = "default", loading = false, customizer = true, customizerOpen = false, storageKey, ...shell }: DashboardTemplateProps) {
  const initial: AdminSettings = {
    layout: shell.layout ?? "floating", preset: shell.preset ?? "default", scheme: shell.scheme ?? "light", width: shell.width ?? "fluid",
    topbar: shell.topbar ?? "light", sidebarSize: shell.sidebarSize ?? "default", sidebarUser: shell.sidebarUser ?? true,
  };
  const [settings, setSettings] = useState(() => loadSettings(storageKey, initial));
  const [tpl, setTpl] = useState(template);
  const [open, setOpen] = useState(customizerOpen);
  const update = (s: AdminSettings) => { setSettings(s); if (storageKey) try { localStorage.setItem(storageKey, JSON.stringify(s)); } catch { /* storage unavailable */ } };
  const { title, Body } = BODIES[customizer ? tpl : template];
  const gear = customizer && <button type="button" aria-label="Open theme customizer" onClick={() => setOpen(true)} className={cn(shellBtn, "relative")}><Icon name="settings" size={19} className="animate-[spin_8s_linear_infinite]" /></button>;
  return (
    <>
      <AdminShell title={`${title} dashboard`} {...shell} {...(customizer ? { ...settings, preset: settings.preset } : {})} sidebarVariant={shell.sidebarVariant} headerExtra={<>{shell.headerExtra}{gear}</>}>
        <Body statVariant={statVariant} loading={loading} />
      </AdminShell>
      {customizer && (
        <ThemeCustomizer open={open} onClose={() => setOpen(false)} value={settings} onChange={update}
          extra={
            <section className="border-b border-zinc-100 px-5 py-5 dark:border-zinc-800">
              <h3 className="text-xs font-bold tracking-wide text-zinc-900 uppercase dark:text-white">Dashboard</h3>
              <p className="mt-0.5 mb-3 text-xs text-zinc-500">Pick a dashboard template</p>
              <div className="grid grid-cols-3 gap-2">{dashboardTemplates.map((t) => (
                <button key={t} type="button" onClick={() => setTpl(t)} aria-pressed={tpl === t} className={cn("rounded-lg border px-2 py-2 text-xs font-medium capitalize transition", tpl === t ? "border-primary bg-primary/10 text-primary" : "border-zinc-200 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300")}>{t}</button>
              ))}</div>
            </section>
          } />
      )}
    </>
  );
}