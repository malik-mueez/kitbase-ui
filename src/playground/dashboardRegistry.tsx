import { useState } from "react";
import {
  Accordion, ActivityFeed, AreaChart, BarChart, Breadcrumbs, Button, CardGridSkeleton, ChartSkeleton, Checkbox, DashboardPage, DataTable, DateRangePicker, Descriptions, DonutChart,
  Drawer, DropdownMenu, EmptyState, FileDropzone, FilterBar, FilterChips, FunnelChart, Heatmap, Icon, iconNames, LineChart, ListSkeleton, LoadingOverlay, Modal, MultiSelect,
  NumberInput, PageHeader, Pagination, PinInput, PortalSidebar, Popover, ProgressBar, ProgressList, ProgressRing, QuickActions, RadioGroup, Rating, Result, SearchInput, SectionHeader,
  SegmentedControl, Select, Sidebar, Slider, Sparkline, Spinner, StatCard, StatSkeleton, StatusTabs, StatusTag, Stepper, TableSkeleton, TagInput, Textarea, TextSkeleton,
  ThemeToggle, ToastProvider, Tooltip, Topbar, UserCard, useToast, Widget, type Column, type DashboardOrder,
} from "../lib";
import { activity, channels, funnel, heatmap, nav, orders, portalNav, quickActions, revenue, salesByRegion, stats, statusTabs, topSellers } from "./dashboardData";
import { toJs } from "./codegen";
import { diff, el } from "./codegen";
import type { ComponentEntry, Values } from "./registry";

const s = (v: Values, k: string) => String(v[k] ?? "");
const b = (v: Values, k: string) => Boolean(v[k]);
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ───────────── small stateful demos ───────────── */

function SidebarDemo({ variant, collapsed, indicator, footer, className }: { variant: string; collapsed: boolean; indicator: string; footer: boolean; className: string }) {
  const [active, setActive] = useState("deals-offers");
  const [c, setC] = useState(collapsed);
  return (
    <div className={cx("flex h-[600px]", variant === "glass" && "bg-linear-to-br from-indigo-200 via-sky-100 to-pink-200 dark:from-indigo-950 dark:via-zinc-900 dark:to-pink-950")}>
      <Sidebar key={String(collapsed)} groups={nav} activeId={active} onSelect={(i) => setActive(i.id)} variant={variant as never} collapsed={c} onCollapsedChange={setC} indicator={indicator as never} title="Kitebase" className={cx(variant === "floating" && "h-[calc(100%-1.5rem)]", className)}
        footer={footer ? <UserCard name="Malik Mueez" email="mueez@kitebase.io" collapsed={c} menu={[{ label: "Profile", icon: "user" }, { type: "divider" }, { label: "Log out", icon: "logout", danger: true }]} /> : undefined} />
      <div className="flex-1 p-8 text-sm text-zinc-500">Active: <b className="text-zinc-900 dark:text-white">{active}</b></div>
    </div>
  );
}

function PortalSidebarDemo({ variant, activeStyle, collapsed, floating, drawer, className }: { variant: string; activeStyle: string; collapsed: boolean; floating: boolean; drawer: boolean; className: string }) {
  const [active, setActive] = useState("offers-received");
  const [c, setC] = useState(collapsed);
  const [open, setOpen] = useState(true);
  return (
    <div className="flex h-[640px] bg-[var(--ui-bg-layout)]">
      <PortalSidebar key={String(collapsed) + drawer} groups={portalNav} activeId={active} onSelect={(i) => setActive(i.id)} variant={variant as never} activeStyle={activeStyle as never}
        collapsed={c} onCollapsedChange={setC} floating={floating} drawer={drawer} open={open} onOpenChange={setOpen} subtitle="Powered by Kitebase"
        user={{ name: "Malik Mueez", email: "mueez@kitebase.com" }} onLogout={() => {}} storageKey="pg:portal-sidebar" className={className} />
      <div className="m-3 flex-1 rounded-[20px] bg-[var(--ui-surface)] p-8 text-sm text-[var(--ui-text)] shadow-[var(--ui-shadow-card)]">
        {drawer && <button type="button" onClick={() => setOpen(true)} className="mb-4 rounded-md bg-primary px-3 py-1.5 text-white">Open menu</button>}
        <p>Active: <b className="text-[var(--ui-heading)]">{active}</b></p>
        <p className="mt-2 text-[var(--ui-text-secondary)]">Drag the right edge to resize (below 180px it collapses), double-click it to reset. Hover the edge for the collapse toggle. Collapsed: hover icons for tooltips and flyout menus.</p>
      </div>
    </div>
  );
}

function ModalDemo({ size, tone, icon, footer, className }: { size: string; tone: string; icon: boolean; footer: boolean; className: string }) {
  const [open, setOpen] = useState(true);
  const danger = tone === "danger";
  return (
    <>
      <Button variant={danger ? "danger" : "primary"} onClick={() => setOpen(true)}>Open dialog</Button>
      <Modal open={open} onClose={() => setOpen(false)} size={size as never} tone={tone as never} icon={icon ? (danger ? "trash" : "info") : undefined} className={className}
        title={danger ? "Delete this deal?" : "Invite teammate"}
        description={danger ? "The deal and its offers will be removed for everyone. This can't be undone." : "They'll get an email with a link to join your workspace."}
        footer={footer ? <><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant={danger ? "danger" : "primary"} onClick={() => setOpen(false)}>{danger ? "Delete deal" : "Send invite"}</Button></> : undefined}>
        {!danger && <input placeholder="name@company.com" className="h-10 w-full rounded-[var(--ui-radius)] border border-zinc-300 bg-transparent px-3 text-sm outline-none focus:border-primary dark:border-zinc-700" />}
      </Modal>
    </>
  );
}

function DrawerDemo({ side, className }: { side: string; className: string }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}><Icon name="sliders" size={16} /> Filters</Button>
      <Drawer open={open} onClose={() => setOpen(false)} side={side as never} title="Filters" description="Narrow down the orders list" className={className}
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>Reset</Button><Button onClick={() => setOpen(false)}>Apply</Button></>}>
        <div className="space-y-5">
          <RadioGroup label="Status" defaultValue="all" options={[{ value: "all", label: "All" }, { value: "paid", label: "Paid" }, { value: "pending", label: "Pending" }]} />
          <Slider label="Minimum amount" defaultValue={250} max={2000} step={50} format={(v) => `$${v}`} />
          <Checkbox label="Only show flagged orders" />
        </div>
      </Drawer>
    </>
  );
}

function ToastButtons() {
  const { toast } = useToast();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button onClick={() => toast({ title: "Deal saved", description: "Your changes are live.", variant: "success" })}>Success</Button>
      <Button variant="danger" onClick={() => toast({ title: "Payment failed", description: "The card was declined.", variant: "error" })}>Error</Button>
      <Button variant="outline" onClick={() => toast({ title: "Offer archived", variant: "info", action: { label: "Undo", onClick: () => toast({ title: "Restored", variant: "success" }) } })}>With action</Button>
      <Button variant="secondary" onClick={() => toast({ title: "Uploading invoice…", variant: "loading", duration: 3000 })}>Loading</Button>
    </div>
  );
}

function StepperDemo({ variant, className }: { variant: string; className: string }) {
  const [cur, setCur] = useState(1);
  const steps = [{ title: "Product", description: "What you sell" }, { title: "Pricing", description: "Price and terms" }, { title: "Buyers", description: "Who sees it" }, { title: "Review", description: "Check and publish" }];
  return (
    <div className="w-full max-w-2xl space-y-6">
      <Stepper steps={steps} current={cur} onChange={setCur} variant={variant as never} className={className} />
      <div className="flex justify-between">
        <Button variant="outline" disabled={cur === 0} onClick={() => setCur(cur - 1)}>Back</Button>
        <Button disabled={cur === steps.length - 1} onClick={() => setCur(cur + 1)}>Continue</Button>
      </div>
    </div>
  );
}

function PaginationDemo({ variant, pages, className }: { variant: string; pages: number; className: string }) {
  const [p, setP] = useState(4);
  return <Pagination page={Math.min(p, pages)} pageCount={pages} onChange={setP} variant={variant as never} className={className} />;
}

function FilterBarDemo({ className }: { className: string }) {
  const [status, setStatus] = useState<string[]>(["Paid"]);
  const [owner, setOwner] = useState("");
  const chips = [...status.map((x) => ({ key: `s-${x}`, label: "Status", value: x })), ...(owner ? [{ key: "owner", label: "Owner", value: owner }] : [])];
  return (
    <div className="w-full max-w-4xl rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <FilterBar className={className} activeCount={chips.length}
        search={<SearchInput placeholder="Search orders…" />}
        filters={<>
          <MultiSelect label="Status" options={["Paid", "Pending", "Refunded", "Failed"]} value={status} onChange={setStatus} />
          <Select placeholder="Owner" prefix="Owner:" options={["Mueez", "Bilal", "Hina"]} value={owner} onChange={setOwner} />
          <DateRangePicker />
        </>}
        actions={<>
          <Button variant="outline"><Icon name="download" size={16} /><span className="hidden sm:inline">Export</span></Button>
          <Button><Icon name="plus" size={16} /><span className="hidden sm:inline">New order</span></Button>
        </>}
        chips={<FilterChips chips={chips} onRemove={(k) => (k === "owner" ? setOwner("") : setStatus(status.filter((x) => `s-${x}` !== k)))} onClear={() => { setStatus([]); setOwner(""); }} />} />
    </div>
  );
}

function OverlayDemo({ loading, variant }: { loading: boolean; variant: string }) {
  return (
    <LoadingOverlay loading={loading} variant={variant as never} label="Refreshing" className="w-full max-w-md">
      <StatCard label="Total revenue" value={48250} prefix="$" delta={12.4} deltaLabel="vs last month" icon="dollar" trend={[22, 28, 25, 31, 29, 36, 41]} animate={false} />
    </LoadingOverlay>
  );
}

const orderColumns: Column<DashboardOrder>[] = [
  { key: "customer", header: "Customer", sortable: true, render: (r) => <div><p className="font-medium text-zinc-900 dark:text-white">{r.customer}</p><p className="text-xs text-zinc-500">{r.email}</p></div> },
  { key: "id", header: "Order", sortable: true, hideBelow: "md" },
  { key: "date", header: "Date", sortable: true, hideBelow: "lg" },
  { key: "status", header: "Status", sortable: true, render: (r) => <StatusTag tone={({ Paid: "success", Pending: "warning", Refunded: "info", Failed: "danger" } as const)[r.status]}>{r.status}</StatusTag> },
  { key: "amount", header: "Amount", sortable: true, align: "right", render: (r) => `$${r.amount.toLocaleString()}` },
];
const columnsCode = `const columns${"$TS"} = [
  { key: "customer", header: "Customer", sortable: true },
  { key: "id", header: "Order", sortable: true, hideBelow: "md" },
  { key: "date", header: "Date", sortable: true, hideBelow: "lg" },
  {
    key: "status",
    header: "Status",
    sortable: true,
    render: (row) => <StatusTag tone={row.status === "Paid" ? "success" : "warning"}>{row.status}</StatusTag>,
  },
  { key: "amount", header: "Amount", sortable: true, align: "right", render: (row) => \`$\${row.amount}\` },
];`;

const revenueSeries = [{ key: "current", label: "This year" }, { key: "previous", label: "Last year", color: "#94a3b8" }];
const regionSeries = [{ key: "online", label: "Online" }, { key: "retail", label: "Retail" }, { key: "partner", label: "Partner" }];
const descItems = [
  { label: "Deal", value: "Solar Panels 450W — Mono PERC" },
  { label: "Buyer", value: "Greenfield Energy LLC" },
  { label: "Quantity", value: "1,200 units" },
  { label: "Price", value: "$0.28 / W" },
  { label: "Status", value: <StatusTag tone="warning">Pending approval</StatusTag> },
  { label: "Notes", value: "Delivery to Houston, TX within 3 weeks of signing.", span: true },
];
const faq = [
  { value: "a", title: "How are offers sent to buyers?", content: "Offers are emailed to the buyer and appear in their portal. They can accept, decline or counter.", icon: "send" as const },
  { value: "b", title: "Can I edit a deal after publishing?", content: "Yes. Price and quantity changes notify everyone who has an open offer on it.", icon: "edit" as const },
  { value: "c", title: "Who can see private listings?", content: "Only the buyers you invite. Public listings are visible to every approved buyer.", icon: "shield" as const },
];

export const dashboardEntries: ComponentEntry[] = [
  // ───────────── Dashboard ─────────────
  {
    id: "dashboard-page", name: "Full dashboard", category: "Dashboard",
    description: "Sidebar, topbar, KPI cards, area + donut charts, a selectable data table and an activity feed. Switch sidebar variants, collapse it, toggle loading, try mobile.",
    typeName: "DashboardPageProps", imports: ["DashboardPage"], typeImports: ["NavGroup", "StatCardProps", "DashboardOrder", "ActivityItem"], sourceFile: "blocks/DashboardPage", bare: true, previewHeight: 820,
    controls: [
      { type: "select", name: "sidebarVariant", label: "sidebar", options: ["light", "dark", "navy", "brand", "floating", "glass"], default: "light" },
      { type: "select", name: "statVariant", label: "stat cards", options: ["default", "filled", "gradient", "outline", "compact"], default: "default" },
      { type: "text", name: "brand", default: "Kitebase" },
      { type: "boolean", name: "defaultCollapsed", label: "collapsed sidebar", default: false },
      { type: "boolean", name: "loading", default: false },
    ],
    render: (v, cls) => (
      <DashboardPage key={s(v, "sidebarVariant") + b(v, "defaultCollapsed")} brand={s(v, "brand")} sidebarVariant={s(v, "sidebarVariant") as never} statVariant={s(v, "statVariant") as never}
        defaultCollapsed={b(v, "defaultCollapsed")} loading={b(v, "loading")} nav={nav} stats={stats} revenue={revenue} channels={channels} orders={orders} activity={activity} topSellers={topSellers} className={cls} />
    ),
    preamble: (_v, ts) => [
      `const nav${ts ? ": NavGroup[]" : ""} = ${toJs(nav)};`,
      `const stats${ts ? ": StatCardProps[]" : ""} = ${toJs(stats)};`,
      `const revenue = ${toJs(revenue.slice(0, 3))}; // …one row per month`,
      `const channels = ${toJs(channels)};`,
      `const orders${ts ? ": DashboardOrder[]" : ""} = ${toJs(orders.slice(0, 2))}; // …`,
      `const activity${ts ? ": ActivityItem[]" : ""} = ${toJs(activity.slice(0, 2))}; // …`,
    ].join("\n\n"),
    code: (v, cls) => el("DashboardPage", {
      brand: s(v, "brand"), ...diff({ sidebarVariant: s(v, "sidebarVariant"), statVariant: s(v, "statVariant") }, { sidebarVariant: "light", statVariant: "default" }),
      defaultCollapsed: b(v, "defaultCollapsed"), loading: b(v, "loading"),
      nav: { expr: "nav" }, stats: { expr: "stats" }, revenue: { expr: "revenue" }, channels: { expr: "channels" }, orders: { expr: "orders" }, activity: { expr: "activity" }, className: cls,
    }),
  },
  {
    id: "sidebar", name: "Sidebar", category: "Dashboard",
    description: "Six looks (light, dark, navy, brand, floating, glass), collapsible icon rail with tooltips, nested groups that animate open, badges and a user menu.",
    typeName: "SidebarProps", imports: ["Sidebar", "UserCard"], typeImports: ["NavGroup"], sourceFile: "dashboard/Navigation", bare: true, previewHeight: 600,
    controls: [
      { type: "select", name: "variant", options: ["light", "dark", "navy", "brand", "floating", "glass"], default: "light" },
      { type: "select", name: "indicator", label: "active style", options: ["fill", "bar", "pill"], default: "fill" },
      { type: "boolean", name: "collapsed", default: false },
      { type: "boolean", name: "footer", label: "user footer", default: true },
    ],
    render: (v, cls) => <SidebarDemo variant={s(v, "variant")} collapsed={b(v, "collapsed")} indicator={s(v, "indicator")} footer={b(v, "footer")} className={cls} />,
    preamble: (_v, ts) => `const nav${ts ? ": NavGroup[]" : ""} = ${toJs(nav)};\n\n// inside your component:\n// const [active, setActive] = useState("overview");\n// const [collapsed, setCollapsed] = useState(false);`,
    code: (v, cls) => el("Sidebar", {
      groups: { expr: "nav" }, activeId: { expr: "active" }, onSelect: { expr: "(item) => setActive(item.id)" },
      ...diff({ variant: s(v, "variant"), indicator: s(v, "indicator") }, { variant: "light", indicator: "fill" }),
      collapsed: { expr: "collapsed" }, onCollapsedChange: { expr: "setCollapsed" }, title: "Kitebase",
      footer: b(v, "footer") ? { expr: '<UserCard name="Malik Mueez" email="mueez@kitebase.io" collapsed={collapsed} />' } : undefined, className: cls,
    }),
  },
  {
    id: "portal-sidebar", name: "Portal sidebar", category: "Dashboard",
    description: "The sales portal sidebar: floating navy card, menu search, accordion sections, sub-menus with a guide line, smooth collapse to an icon rail with tooltips and flyouts, drag-to-resize edge (240–360px), edge toggle, saved width and a drawer mode for tablets and phones.",
    typeName: "PortalSidebarProps", imports: ["PortalSidebar"], typeImports: ["PortalNavGroup"], sourceFile: "dashboard/PortalSidebar", bare: true, previewHeight: 640,
    controls: [
      { type: "select", name: "variant", options: ["navy", "midnight", "light", "brand", "aurora"], default: "navy" },
      { type: "select", name: "activeStyle", label: "active style", options: ["text", "fill", "bar"], default: "text" },
      { type: "boolean", name: "collapsed", default: false },
      { type: "boolean", name: "floating", default: true },
      { type: "boolean", name: "drawer", label: "drawer (mobile)", default: false },
    ],
    render: (v, cls) => <PortalSidebarDemo variant={s(v, "variant")} activeStyle={s(v, "activeStyle")} collapsed={b(v, "collapsed")} floating={b(v, "floating")} drawer={b(v, "drawer")} className={cls} />,
    preamble: (_v, ts) => `const menu${ts ? ": PortalNavGroup[]" : ""} = ${toJs(portalNav)};\n\n// inside your component:\n// const [active, setActive] = useState("dashboard");\n// const [collapsed, setCollapsed] = useState(false);\n// const isTablet = useMediaQuery("(max-width: 1199px)"); // drawer below 1200px, like the portal`,
    code: (v, cls) => el("PortalSidebar", {
      groups: { expr: "menu" }, activeId: { expr: "active" }, onSelect: { expr: "(item) => setActive(item.id)" },
      ...diff({ variant: s(v, "variant"), activeStyle: s(v, "activeStyle"), floating: b(v, "floating") }, { variant: "navy", activeStyle: "text", floating: true }),
      collapsed: { expr: "collapsed" }, onCollapsedChange: { expr: "setCollapsed" },
      ...(b(v, "drawer") ? { drawer: true, open: { expr: "menuOpen" }, onOpenChange: { expr: "setMenuOpen" } } : {}),
      user: { expr: '{ name: "Malik Mueez", email: "mueez@kitebase.com" }' }, onLogout: { expr: "logout" }, storageKey: "app.sidebar", className: cls,
    }),
  },
  {
    id: "topbar", name: "Topbar", category: "Dashboard",
    description: "Header with breadcrumbs, centered search (⌘K), notifications count and a user menu. The hamburger opens your sidebar drawer below desktop width.",
    typeName: "TopbarProps", imports: ["Topbar", "Breadcrumbs", "SearchInput"], sourceFile: "dashboard/Navigation", bare: true, previewHeight: 360,
    controls: [
      { type: "select", name: "variant", options: ["default", "blur", "transparent"], default: "default" },
      { type: "boolean", name: "search", default: true },
      { type: "select", name: "notifications", options: ["0", "3", "128"], default: "3" },
      { type: "boolean", name: "menu", label: "hamburger", default: true },
    ],
    render: (v, cls) => (
      <Topbar variant={s(v, "variant") as never} notifications={Number(v.notifications)} onMenuClick={b(v, "menu") ? () => {} : undefined} className={cls}
        breadcrumbs={<Breadcrumbs items={[{ label: "Sales", icon: "home" }, { label: "Deals" }, { label: "Active deals" }]} />}
        search={b(v, "search") ? <SearchInput placeholder="Search deals, buyers…" shortcut="⌘K" /> : undefined}
        user={{ name: "Malik Mueez", role: "Sales manager" }}
        userMenu={[{ type: "label", label: "mueez@kitebase.io" }, { label: "Profile", icon: "user" }, { label: "Settings", icon: "settings", shortcut: "⌘," }, { type: "divider" }, { label: "Log out", icon: "logout", danger: true }]} />
    ),
    code: (v, cls) => el("Topbar", {
      ...diff({ variant: s(v, "variant") }, { variant: "default" }),
      breadcrumbs: { expr: '<Breadcrumbs items={[{ label: "Sales", icon: "home" }, { label: "Deals" }]} />' },
      search: b(v, "search") ? { expr: '<SearchInput placeholder="Search…" shortcut="⌘K" />' } : undefined,
      notifications: Number(v.notifications), onMenuClick: b(v, "menu") ? { expr: "() => setDrawerOpen(true)" } : undefined,
      user: { expr: '{ name: "Malik Mueez", role: "Sales manager" }' },
      userMenu: { expr: '[\n    { label: "Profile", icon: "user" },\n    { type: "divider" },\n    { label: "Log out", icon: "logout", danger: true },\n  ]' }, className: cls,
    }),
  },
  {
    id: "stat-card", name: "Stat card (KPI)", category: "Dashboard",
    description: "Number that counts up, honest comparison (say what it's compared with), optional sparkline or goal bar. Set invertDelta when a drop is good.",
    typeName: "StatCardProps", imports: ["StatCard"], sourceFile: "dashboard/Widgets",
    controls: [
      { type: "select", name: "variant", options: ["default", "filled", "gradient", "outline", "compact"], default: "default" },
      { type: "text", name: "label", default: "Total revenue" },
      { type: "text", name: "value", default: "48250" },
      { type: "text", name: "prefix", default: "$" },
      { type: "select", name: "delta", options: ["12.4", "0", "-3.2"], default: "12.4" },
      { type: "text", name: "deltaLabel", default: "vs last month" },
      { type: "select", name: "icon", options: ["dollar", "bag", "users", "chart", "clock", "none"], default: "dollar" },
      { type: "select", name: "extra", label: "bottom", options: ["sparkline", "bars", "progress", "none"], default: "sparkline" },
      { type: "select", name: "accent", options: ["theme", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"], default: "theme" },
      { type: "boolean", name: "invertDelta", default: false },
      { type: "boolean", name: "loading", default: false },
    ],
    render: (v, cls) => (
      <StatCard key={s(v, "value")} variant={s(v, "variant") as never} label={s(v, "label")} value={Number.isNaN(Number(v.value)) ? s(v, "value") : Number(v.value)} prefix={s(v, "prefix")}
        delta={Number(v.delta)} deltaLabel={s(v, "deltaLabel")} invertDelta={b(v, "invertDelta")} icon={s(v, "icon") === "none" ? undefined : (s(v, "icon") as never)}
        trend={["sparkline", "bars"].includes(s(v, "extra")) ? [22, 28, 25, 31, 29, 36, 41, 39, 46] : undefined} trendType={s(v, "extra") === "bars" ? "bar" : "line"}
        progress={s(v, "extra") === "progress" ? 72 : undefined} accent={s(v, "accent") === "theme" ? undefined : s(v, "accent")} loading={b(v, "loading")} className={cx("w-full max-w-xs", cls)} />
    ),
    code: (v, cls) => el("StatCard", {
      ...diff({ variant: s(v, "variant") }, { variant: "default" }), label: s(v, "label"), value: Number.isNaN(Number(v.value)) ? s(v, "value") : Number(v.value), prefix: s(v, "prefix"),
      delta: Number(v.delta), deltaLabel: s(v, "deltaLabel"), invertDelta: b(v, "invertDelta"), icon: s(v, "icon") === "none" ? undefined : s(v, "icon"),
      trend: ["sparkline", "bars"].includes(s(v, "extra")) ? { expr: "[22, 28, 25, 31, 29, 36, 41, 39, 46]" } : undefined, trendType: s(v, "extra") === "bars" ? "bar" : undefined,
      progress: s(v, "extra") === "progress" ? 72 : undefined, accent: s(v, "accent") === "theme" ? undefined : s(v, "accent"), loading: b(v, "loading"), className: cls,
    }),
  },
  {
    id: "widget", name: "Widget card", category: "Dashboard",
    description: "The base dashboard card: title, subtitle, actions on the right, body and footer. Loading shows a thin bar on top.",
    typeName: "WidgetProps", imports: ["Widget", "SegmentedControl", "BarChart"], sourceFile: "dashboard/Widgets", previewHeight: 460,
    controls: [
      { type: "text", name: "title", default: "Sales by region" },
      { type: "text", name: "subtitle", default: "Last 30 days" },
      { type: "boolean", name: "extra", label: "header actions", default: true },
      { type: "boolean", name: "footer", default: true },
      { type: "boolean", name: "loading", default: false },
    ],
    render: (v, cls) => (
      <Widget title={s(v, "title")} subtitle={s(v, "subtitle")} loading={b(v, "loading")} className={cx("w-full max-w-2xl", cls)}
        extra={b(v, "extra") ? <SegmentedControl size="sm" options={["Week", "Month", "Year"]} defaultValue="Month" /> : undefined}
        footer={b(v, "footer") ? <a href="#" className="font-medium text-primary hover:underline">View full report →</a> : undefined}>
        <BarChart data={salesByRegion} xKey="region" series={regionSeries} stacked height={220} />
      </Widget>
    ),
    code: (v, cls) => el("Widget", {
      title: s(v, "title"), subtitle: s(v, "subtitle"), extra: b(v, "extra") ? { expr: '<SegmentedControl size="sm" options={["Week", "Month", "Year"]} />' } : undefined,
      footer: b(v, "footer") ? { expr: '<a href="/reports">View full report →</a>' } : undefined, loading: b(v, "loading"), className: cls,
    }, '<BarChart data={data} xKey="region" series={series} stacked />'),
  },
  {
    id: "quick-actions", name: "Quick actions", category: "Dashboard",
    description: "Shortcut tiles to the most common tasks, each in its own color. Tiles, outlined tiles or a list.",
    typeName: "QuickActionsProps", imports: ["QuickActions"], typeImports: ["QuickAction"], sourceFile: "dashboard/Widgets", previewHeight: 420,
    controls: [
      { type: "select", name: "variant", options: ["tiles", "outline", "list"], default: "tiles" },
      { type: "select", name: "columns", options: ["2", "3", "4", "6"], default: "3" },
    ],
    render: (v, cls) => <QuickActions actions={quickActions} variant={s(v, "variant") as never} columns={Number(v.columns) as never} className={cx("w-full max-w-3xl", cls)} />,
    preamble: (_v, ts) => `const actions${ts ? ": QuickAction[]" : ""} = ${toJs(quickActions.slice(0, 3))};`,
    code: (v, cls) => el("QuickActions", { actions: { expr: "actions" }, ...diff({ variant: s(v, "variant"), columns: Number(v.columns) }, { variant: "tiles", columns: 3 }), className: cls }),
  },
  {
    id: "activity-feed", name: "Activity / notifications", category: "Dashboard",
    description: "Recent events as a connected timeline, a plain list, or a notifications list with unread highlights.",
    typeName: "ActivityFeedProps", imports: ["ActivityFeed"], typeImports: ["ActivityItem"], sourceFile: "dashboard/Widgets", previewHeight: 460,
    controls: [{ type: "select", name: "variant", options: ["timeline", "list", "notifications"], default: "timeline" }],
    render: (v, cls) => <div className="w-full max-w-md"><ActivityFeed key={s(v, "variant")} items={activity} variant={s(v, "variant") as never} className={cls} /></div>,
    preamble: (_v, ts) => `const items${ts ? ": ActivityItem[]" : ""} = ${toJs(activity.slice(0, 3))};`,
    code: (v, cls) => el("ActivityFeed", { items: { expr: "items" }, ...diff({ variant: s(v, "variant") }, { variant: "timeline" }), className: cls }),
  },
  {
    id: "progress-list", name: "Leaderboard / progress list", category: "Dashboard",
    description: "Ranked bars for top sellers, products or goals. Bars grow in on mount.",
    typeName: "ProgressListItem", imports: ["ProgressList"], sourceFile: "dashboard/Widgets",
    controls: [{ type: "boolean", name: "ranked", default: true }],
    render: (v, cls) => <div className="w-full max-w-md"><ProgressList items={topSellers} ranked={b(v, "ranked")} valueFormat={(n) => `$${n.toLocaleString()}`} className={cls} /></div>,
    preamble: () => `const sellers = ${toJs(topSellers)};`,
    code: (v, cls) => el("ProgressList", { items: { expr: "sellers" }, ranked: b(v, "ranked"), valueFormat: { expr: "(n) => `$${n.toLocaleString()}`" }, className: cls }),
  },
  {
    id: "status-tag", name: "Status tag", category: "Dashboard",
    description: "Pill with a status dot. Green active, blue invited, gold pending, red inactive. Pulse for live states.",
    typeName: "StatusTagProps", imports: ["StatusTag"], sourceFile: "dashboard/Widgets",
    controls: [
      { type: "select", name: "variant", options: ["soft", "outline", "solid"], default: "soft" },
      { type: "boolean", name: "dot", default: true },
      { type: "boolean", name: "pulse", default: false },
    ],
    render: (v, cls) => (
      <div className="flex flex-wrap justify-center gap-2">
        {([["success", "Active"], ["info", "Invited"], ["warning", "Pending"], ["danger", "Inactive"], ["neutral", "Draft"], ["primary", "New"]] as const).map(([t, l]) => (
          <StatusTag key={t} tone={t} variant={s(v, "variant") as never} dot={b(v, "dot")} pulse={b(v, "pulse")} className={cls}>{l}</StatusTag>
        ))}
      </div>
    ),
    code: (v, cls) => el("StatusTag", { tone: "success", ...diff({ variant: s(v, "variant") }, { variant: "soft" }), dot: b(v, "dot") ? undefined : { expr: "false" }, pulse: b(v, "pulse"), className: cls }, "Active"),
  },
  {
    id: "page-header", name: "Page & section header", category: "Dashboard",
    description: "Page title with breadcrumbs and actions, and section headers with the accent underline.",
    typeName: "SectionHeaderProps", imports: ["PageHeader", "SectionHeader", "Breadcrumbs", "Button"], sourceFile: "dashboard/Widgets",
    controls: [
      { type: "text", name: "title", default: "Active deals" },
      { type: "text", name: "description", default: "Deals buyers can make offers on right now." },
      { type: "select", name: "variant", label: "section style", options: ["accent", "divider", "plain"], default: "accent" },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-3xl space-y-10">
        <PageHeader title={s(v, "title")} description={s(v, "description")} className={cls} breadcrumbs={<Breadcrumbs items={[{ label: "Sales", href: "#" }, { label: "Deals", href: "#" }, { label: s(v, "title") }]} />}
          actions={<><Button variant="outline">Import</Button><Button>New deal</Button></>} />
        <SectionHeader title="Pricing" description="Set the price per watt and minimum order." variant={s(v, "variant") as never} actions={<Button size="sm" variant="ghost">Edit</Button>} />
      </div>
    ),
    code: (v, cls) => [
      el("PageHeader", { title: s(v, "title"), description: s(v, "description"), breadcrumbs: { expr: '<Breadcrumbs items={[{ label: "Sales", href: "/" }, { label: "Deals" }]} />' }, actions: { expr: "<Button>New deal</Button>" }, className: cls }),
      el("SectionHeader", { title: "Pricing", ...diff({ variant: s(v, "variant") }, { variant: "accent" }) }),
    ].join("\n"),
  },

  // ───────────── Charts ─────────────
  {
    id: "line-chart", name: "Line / area chart", category: "Charts",
    description: "Multi-series line or area chart. Lines draw in, hover shows a crosshair tooltip, click legend items to hide a series. Pure SVG, resizes with its container.",
    typeName: "LineChartProps", imports: ["LineChart"], sourceFile: "dashboard/Charts", previewHeight: 420,
    controls: [
      { type: "boolean", name: "area", default: true },
      { type: "boolean", name: "curved", default: true },
      { type: "boolean", name: "dots", default: false },
      { type: "boolean", name: "grid", default: true },
      { type: "boolean", name: "legend", default: true },
      { type: "boolean", name: "compare", label: "2 series", default: true },
      { type: "select", name: "height", options: ["200", "260", "320"], default: "260" },
    ],
    render: (v, cls) => {
      const C = b(v, "area") ? AreaChart : LineChart;
      return <div className="w-full max-w-3xl"><C key={JSON.stringify(v)} data={revenue} xKey="month" series={b(v, "compare") ? revenueSeries : revenueSeries.slice(0, 1)} curved={b(v, "curved")} dots={b(v, "dots")} grid={b(v, "grid")} legend={b(v, "legend")} height={Number(v.height)} yFormat={(n) => `$${n / 1000}k`} className={cls} /></div>;
    },
    preamble: () => `const data = ${toJs(revenue.slice(0, 4).map(({ month, current, previous }) => ({ month, current, previous })))}; // …`,
    code: (v, cls) => el(b(v, "area") ? "AreaChart" : "LineChart", {
      data: { expr: "data" }, xKey: "month", series: { expr: b(v, "compare") ? '[\n    { key: "current", label: "This year" },\n    { key: "previous", label: "Last year", color: "#94a3b8" },\n  ]' : '[{ key: "current", label: "This year" }]' },
      curved: b(v, "curved") ? undefined : { expr: "false" }, dots: b(v, "dots"), grid: b(v, "grid") ? undefined : { expr: "false" }, legend: b(v, "legend") ? undefined : { expr: "false" },
      ...diff({ height: Number(v.height) }, { height: 260 }), yFormat: { expr: "(n) => `$${n / 1000}k`" }, className: cls,
    }),
  },
  {
    id: "bar-chart", name: "Bar chart", category: "Charts",
    description: "Grouped, stacked or horizontal bars that grow in. Hover a category for the tooltip; legend toggles series.",
    typeName: "BarChartProps", imports: ["BarChart"], sourceFile: "dashboard/Charts", previewHeight: 420,
    controls: [
      { type: "boolean", name: "stacked", default: false },
      { type: "boolean", name: "horizontal", default: false },
      { type: "select", name: "series", options: ["1", "2", "3"], default: "3" },
      { type: "select", name: "radius", options: ["0", "4", "8"], default: "4" },
    ],
    render: (v, cls) => <div className="w-full max-w-3xl"><BarChart key={JSON.stringify(v)} data={salesByRegion} xKey="region" series={regionSeries.slice(0, Number(v.series))} stacked={b(v, "stacked")} horizontal={b(v, "horizontal")} radius={Number(v.radius)} className={cls} /></div>,
    preamble: () => `const data = ${toJs(salesByRegion.slice(0, 3))}; // …`,
    code: (v, cls) => el("BarChart", { data: { expr: "data" }, xKey: "region", series: { expr: toJs(regionSeries.slice(0, Number(v.series)).map(({ key, label }) => ({ key, label })), 1) }, stacked: b(v, "stacked"), horizontal: b(v, "horizontal"), ...diff({ radius: Number(v.radius) }, { radius: 4 }), className: cls }),
  },
  {
    id: "donut-chart", name: "Donut / pie / gauge", category: "Charts",
    description: "Share of a whole. Segments draw in; hover one to see its value and percent in the middle.",
    typeName: "DonutChartProps", imports: ["DonutChart"], typeImports: ["DonutDatum"], sourceFile: "dashboard/Charts", previewHeight: 380,
    controls: [
      { type: "select", name: "variant", options: ["donut", "pie", "semi"], default: "donut" },
      { type: "select", name: "thickness", options: ["14", "22", "34"], default: "22" },
      { type: "select", name: "size", options: ["160", "200", "240"], default: "200" },
      { type: "text", name: "label", default: "Orders" },
      { type: "boolean", name: "legend", default: true },
    ],
    render: (v, cls) => <DonutChart key={JSON.stringify(v)} data={channels} variant={s(v, "variant") as never} thickness={Number(v.thickness)} size={Number(v.size)} label={s(v, "label")} legend={b(v, "legend")} className={cls} />,
    preamble: (_v, ts) => `const data${ts ? ": DonutDatum[]" : ""} = ${toJs(channels)};`,
    code: (v, cls) => el("DonutChart", { data: { expr: "data" }, ...diff({ variant: s(v, "variant"), thickness: Number(v.thickness), size: Number(v.size), label: s(v, "label") }, { variant: "donut", thickness: 22, size: 200, label: "Total" }), legend: b(v, "legend") ? undefined : { expr: "false" }, className: cls }),
  },
  {
    id: "sparkline", name: "Sparkline", category: "Charts",
    description: "Tiny trend line or columns for cards and table cells. Stretches to its container.",
    typeName: "SparklineProps", imports: ["Sparkline"], sourceFile: "dashboard/Charts",
    controls: [
      { type: "select", name: "type", options: ["line", "bar"], default: "line" },
      { type: "boolean", name: "area", default: true },
      { type: "select", name: "color", options: ["var(--ui-primary)", "#10b981", "#ef4444", "#f59e0b"], default: "var(--ui-primary)" },
      { type: "select", name: "height", options: ["24", "36", "60"], default: "60" },
    ],
    render: (v, cls) => <div className="w-full max-w-sm"><Sparkline key={JSON.stringify(v)} data={[12, 18, 14, 22, 19, 27, 24, 31, 29, 36]} type={s(v, "type") as never} area={b(v, "area")} color={s(v, "color")} height={Number(v.height)} className={cls} /></div>,
    code: (v, cls) => el("Sparkline", { data: { expr: "[12, 18, 14, 22, 19, 27, 24, 31]" }, ...diff({ type: s(v, "type"), color: s(v, "color"), height: Number(v.height) }, { type: "line", color: "var(--ui-primary)", height: 36 }), area: b(v, "area") ? undefined : { expr: "false" }, className: cls }),
  },
  {
    id: "progress-ring", name: "Progress ring / gauge", category: "Charts",
    description: "Single value against a goal, as a full ring or half gauge.",
    typeName: "ProgressRingProps", imports: ["ProgressRing"], sourceFile: "dashboard/Charts",
    controls: [
      { type: "select", name: "value", options: ["24", "68", "92"], default: "68" },
      { type: "boolean", name: "semi", label: "gauge", default: false },
      { type: "select", name: "size", options: ["96", "140", "180"], default: "140" },
      { type: "select", name: "thickness", options: ["6", "12", "18"], default: "12" },
      { type: "text", name: "label", default: "of target" },
    ],
    render: (v, cls) => <ProgressRing value={Number(v.value)} semi={b(v, "semi")} size={Number(v.size)} thickness={Number(v.thickness)} label={s(v, "label")} className={cls} />,
    code: (v, cls) => el("ProgressRing", { value: Number(v.value), semi: b(v, "semi"), ...diff({ size: Number(v.size), thickness: Number(v.thickness) }, { size: 120, thickness: 10 }), label: s(v, "label"), className: cls }),
  },
  {
    id: "heatmap", name: "Activity heatmap", category: "Charts",
    description: "Daily activity as weeks × days, shaded in the theme color. Hover a cell for its value.",
    typeName: "HeatmapProps", imports: ["Heatmap"], sourceFile: "dashboard/Charts",
    controls: [
      { type: "select", name: "color", options: ["var(--ui-primary)", "#10b981", "#f59e0b"], default: "var(--ui-primary)" },
      { type: "select", name: "cellSize", options: ["10", "13", "16"], default: "13" },
      { type: "boolean", name: "legend", default: true },
    ],
    render: (v, cls) => <div className="max-w-full"><Heatmap data={heatmap} color={s(v, "color")} cellSize={Number(v.cellSize)} legend={b(v, "legend")} className={cls} /></div>,
    code: (v, cls) => el("Heatmap", { data: { expr: "dailyCounts /* number[], oldest first */" }, ...diff({ color: s(v, "color"), cellSize: Number(v.cellSize) }, { color: "var(--ui-primary)", cellSize: 13 }), legend: b(v, "legend") ? undefined : { expr: "false" }, className: cls }),
  },
  {
    id: "funnel", name: "Funnel", category: "Charts",
    description: "Sales pipeline: each stage's share of the first, and the conversion from the step before.",
    typeName: "FunnelChartProps", imports: ["FunnelChart"], typeImports: ["FunnelStage"], sourceFile: "dashboard/Charts",
    controls: [{ type: "select", name: "color", options: ["var(--ui-primary)", "#0ea5e9", "#10b981"], default: "var(--ui-primary)" }],
    render: (v, cls) => <div className="w-full max-w-xl"><FunnelChart key={s(v, "color")} stages={funnel} color={s(v, "color")} className={cls} /></div>,
    preamble: (_v, ts) => `const stages${ts ? ": FunnelStage[]" : ""} = ${toJs(funnel)};`,
    code: (v, cls) => el("FunnelChart", { stages: { expr: "stages" }, ...diff({ color: s(v, "color") }, { color: "var(--ui-primary)" }), className: cls }),
  },

  // ───────────── Data ─────────────
  {
    id: "data-table", name: "Data table", category: "Data",
    description: "Search, sort, paginate, select rows with bulk actions, show/hide columns, sticky header. In narrow containers rows turn into cards (or scroll sideways).",
    typeName: "DataTableProps", imports: ["DataTable", "StatusTag", "Button"], typeImports: ["Column"], sourceFile: "dashboard/DataTable", previewHeight: 640,
    controls: [
      { type: "text", name: "title", default: "Recent orders" },
      { type: "select", name: "pageSize", options: ["5", "10", "0"], default: "5" },
      { type: "select", name: "density", options: ["compact", "normal", "comfortable"], default: "normal" },
      { type: "select", name: "mobile", label: "narrow layout", options: ["cards", "scroll"], default: "cards" },
      { type: "boolean", name: "selectable", default: true },
      { type: "boolean", name: "searchable", default: true },
      { type: "boolean", name: "columnToggle", default: true },
      { type: "boolean", name: "striped", default: false },
      { type: "boolean", name: "loading", default: false },
      { type: "boolean", name: "empty", label: "no data", default: false },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-5xl">
        <DataTable title={s(v, "title")} description="Click a header to sort" data={b(v, "empty") ? [] : orders} columns={orderColumns} rowKey="id" pageSize={Number(v.pageSize)} density={s(v, "density") as never}
          mobile={s(v, "mobile") as never} selectable={b(v, "selectable")} searchable={b(v, "searchable")} columnToggle={b(v, "columnToggle")} striped={b(v, "striped")} loading={b(v, "loading")} className={cls}
          bulkActions={(rows, clear) => <><Button size="sm" variant="outline" onClick={clear}>Export {rows.length}</Button><Button size="sm" variant="danger" onClick={clear}>Delete</Button></>} />
      </div>
    ),
    preamble: (_v, ts) => `${columnsCode.replace("$TS", ts ? ": Column<Order>[]" : "")}\n\nconst orders = ${toJs(orders.slice(0, 2))}; // …`,
    code: (v, cls) => el("DataTable", {
      title: s(v, "title"), data: { expr: "orders" }, columns: { expr: "columns" }, rowKey: "id", ...diff({ pageSize: Number(v.pageSize), density: s(v, "density"), mobile: s(v, "mobile") }, { pageSize: 10, density: "normal", mobile: "cards" }),
      selectable: b(v, "selectable"), searchable: b(v, "searchable") ? undefined : { expr: "false" }, columnToggle: b(v, "columnToggle"), striped: b(v, "striped"), loading: b(v, "loading"),
      bulkActions: b(v, "selectable") ? { expr: "(rows, clear) => <Button size=\"sm\" onClick={clear}>Export {rows.length}</Button>" } : undefined, className: cls,
    }),
  },
  {
    id: "pagination", name: "Pagination", category: "Data",
    description: "Numbered pages with ellipsis, or a compact “Page 4 of 20”.",
    typeName: "PaginationProps", imports: ["Pagination"], sourceFile: "dashboard/DataTable",
    controls: [
      { type: "select", name: "variant", options: ["numbers", "simple"], default: "numbers" },
      { type: "select", name: "pages", options: ["5", "20", "120"], default: "20" },
    ],
    render: (v, cls) => <PaginationDemo variant={s(v, "variant")} pages={Number(v.pages)} className={cls} />,
    code: (v, cls) => el("Pagination", { page: { expr: "page" }, pageCount: Number(v.pages), onChange: { expr: "setPage" }, ...diff({ variant: s(v, "variant") }, { variant: "numbers" }), className: cls }),
  },
  {
    id: "descriptions", name: "Descriptions", category: "Data",
    description: "Label / value pairs for detail pages, in 1–3 columns, plain or bordered.",
    typeName: "DescriptionItem", imports: ["Descriptions"], sourceFile: "dashboard/Widgets",
    controls: [
      { type: "select", name: "columns", options: ["1", "2", "3"], default: "2" },
      { type: "boolean", name: "bordered", default: true },
      { type: "text", name: "title", default: "Deal details" },
    ],
    render: (v, cls) => <div className="w-full max-w-3xl"><Descriptions items={descItems} columns={Number(v.columns) as never} bordered={b(v, "bordered")} title={s(v, "title")} className={cls} /></div>,
    code: (v, cls) => el("Descriptions", { title: s(v, "title"), items: { expr: '[\n    { label: "Buyer", value: "Greenfield Energy" },\n    { label: "Quantity", value: "1,200 units" },\n    { label: "Notes", value: "Deliver to Houston", span: true },\n  ]' }, ...diff({ columns: Number(v.columns) }, { columns: 2 }), bordered: b(v, "bordered"), className: cls }),
  },
  {
    id: "accordion", name: "Accordion", category: "Data",
    description: "Collapsible panels that animate their height. One at a time or several.",
    typeName: "AccordionProps", imports: ["Accordion"], sourceFile: "dashboard/Widgets",
    controls: [
      { type: "select", name: "variant", options: ["bordered", "separated", "ghost"], default: "bordered" },
      { type: "boolean", name: "multiple", default: false },
    ],
    render: (v, cls) => <div className="w-full max-w-xl"><Accordion items={faq} variant={s(v, "variant") as never} multiple={b(v, "multiple")} defaultOpen={["a"]} className={cls} /></div>,
    code: (v, cls) => el("Accordion", { items: { expr: '[\n    { value: "a", title: "How are offers sent?", content: "…" },\n    { value: "b", title: "Can I edit a deal?", content: "…" },\n  ]' }, ...diff({ variant: s(v, "variant") }, { variant: "bordered" }), multiple: b(v, "multiple"), defaultOpen: { expr: '["a"]' }, className: cls }),
  },
  {
    id: "empty-state", name: "Empty state", category: "Data",
    description: "What to show when a list has nothing yet, with the next step as a button.",
    typeName: "EmptyStateProps", imports: ["EmptyState", "Button"], sourceFile: "dashboard/Widgets",
    controls: [
      { type: "select", name: "icon", options: ["inbox", "search", "bag", "users", "file"], default: "inbox" },
      { type: "text", name: "title", default: "No deals yet" },
      { type: "text", name: "description", default: "Create your first deal to start receiving offers from buyers." },
      { type: "select", name: "size", options: ["sm", "md", "lg"], default: "md" },
      { type: "boolean", name: "bordered", default: true },
      { type: "boolean", name: "action", default: true },
    ],
    render: (v, cls) => <div className="w-full max-w-xl"><EmptyState icon={s(v, "icon") as never} title={s(v, "title")} description={s(v, "description")} size={s(v, "size") as never} bordered={b(v, "bordered")} action={b(v, "action") ? <Button><Icon name="plus" size={16} /> Create deal</Button> : undefined} className={cls} /></div>,
    code: (v, cls) => el("EmptyState", { icon: s(v, "icon"), title: s(v, "title"), description: s(v, "description"), ...diff({ size: s(v, "size") }, { size: "md" }), bordered: b(v, "bordered"), action: b(v, "action") ? { expr: "<Button>Create deal</Button>" } : undefined, className: cls }),
  },
  {
    id: "result", name: "Result page", category: "Data",
    description: "Success / error after an action, and 404 / 403 pages.",
    typeName: "ResultProps", imports: ["Result", "Button"], sourceFile: "dashboard/Widgets", previewHeight: 420,
    controls: [
      { type: "select", name: "status", options: ["success", "error", "warning", "info", "404", "403"], default: "success" },
      { type: "text", name: "title", default: "Payment received" },
      { type: "text", name: "description", default: "Invoice #INV-2041 is marked as paid and a receipt was emailed to the buyer." },
    ],
    render: (v, cls) => <Result key={s(v, "status")} status={s(v, "status") as never} title={s(v, "title")} description={s(v, "description")} className={cls} action={<><Button variant="outline">View invoice</Button><Button>Back to dashboard</Button></>} />,
    code: (v, cls) => el("Result", { status: s(v, "status"), title: s(v, "title"), description: s(v, "description"), action: { expr: "<Button>Back to dashboard</Button>" }, className: cls }),
  },

  // ───────────── Filters ─────────────
  {
    id: "filter-bar", name: "Filter bar", category: "Filters",
    description: "Search, filters and actions on one line, with removable filter chips. When the bar gets narrow (phone or a small card) filters fold into a Filters button with a count.",
    typeName: "FilterBarProps", imports: ["FilterBar", "SearchInput", "MultiSelect", "Select", "DateRangePicker", "FilterChips", "Button"], sourceFile: "dashboard/Filters", previewHeight: 460,
    controls: [],
    render: (_v, cls) => <FilterBarDemo className={cls} />,
    code: (_v, cls) => el("FilterBar", {
      search: { expr: "<SearchInput placeholder=\"Search orders…\" />" },
      filters: { expr: '<>\n    <MultiSelect label="Status" options={["Paid", "Pending"]} value={status} onChange={setStatus} />\n    <Select prefix="Owner:" options={["Mueez", "Bilal"]} />\n    <DateRangePicker />\n  </>' },
      actions: { expr: "<Button>New order</Button>" }, activeCount: { expr: "status.length" },
      chips: { expr: "<FilterChips chips={chips} onRemove={removeChip} onClear={clearAll} />" }, className: cls,
    }),
  },
  {
    id: "search-input", name: "Search input", category: "Filters",
    description: "Search field with clear button, optional ⌘K shortcut that focuses it, and debounce.",
    typeName: "SearchInputProps", imports: ["SearchInput"], sourceFile: "dashboard/Filters",
    controls: [
      { type: "text", name: "placeholder", default: "Search deals…" },
      { type: "text", name: "shortcut", default: "⌘K" },
      { type: "select", name: "size", options: ["sm", "md"], default: "md" },
      { type: "select", name: "debounce", options: ["0", "300"], default: "300" },
    ],
    render: (v, cls) => <SearchInput placeholder={s(v, "placeholder")} shortcut={s(v, "shortcut") || undefined} size={s(v, "size") as never} debounce={Number(v.debounce)} className={cls} />,
    code: (v, cls) => el("SearchInput", { placeholder: s(v, "placeholder"), shortcut: s(v, "shortcut"), ...diff({ size: s(v, "size"), debounce: Number(v.debounce) }, { size: "md", debounce: 0 }), onChange: { expr: "setQuery" }, className: cls }),
  },
  {
    id: "select", name: "Select & multi-select", category: "Filters",
    description: "Custom dropdowns with search, icons, counts and keyboard support. Multi-select uses checkboxes and shows “Paid +2”.",
    typeName: "SelectProps", imports: ["Select", "MultiSelect"], sourceFile: "dashboard/Filters", previewHeight: 420,
    controls: [
      { type: "text", name: "prefix", default: "Status:" },
      { type: "boolean", name: "searchable", default: true },
      { type: "select", name: "size", options: ["sm", "md"], default: "md" },
    ],
    render: (v, cls) => (
      <div className="flex flex-wrap items-start justify-center gap-3 pb-48">
        <Select prefix={s(v, "prefix")} searchable={b(v, "searchable")} size={s(v, "size") as never} defaultValue="active" className={cls}
          options={[{ value: "all", label: "All", hint: 128 }, { value: "active", label: "Active", hint: 84 }, { value: "invited", label: "Invited", hint: 23 }, { value: "inactive", label: "Inactive", hint: 7 }]} />
        <MultiSelect label="Category" searchable={b(v, "searchable")} size={s(v, "size") as never} defaultValue={["Panels", "Inverters"]} options={["Panels", "Inverters", "Batteries", "Mounting", "Cables"]} className={cls} />
      </div>
    ),
    code: (v, cls) => [
      el("Select", { prefix: s(v, "prefix"), options: { expr: '[\n    { value: "active", label: "Active", hint: 84 },\n    { value: "inactive", label: "Inactive", hint: 7 },\n  ]' }, searchable: b(v, "searchable"), ...diff({ size: s(v, "size") }, { size: "md" }), onChange: { expr: "setStatus" }, className: cls }),
      el("MultiSelect", { label: "Category", options: { expr: '["Panels", "Inverters", "Batteries"]' }, searchable: b(v, "searchable") ? undefined : { expr: "false" }, onChange: { expr: "setCategories" } }),
    ].join("\n"),
  },
  {
    id: "segmented", name: "Segmented control", category: "Filters",
    description: "Switch views or ranges. The pill slides to the chosen option.",
    typeName: "SegmentedControlProps", imports: ["SegmentedControl"], sourceFile: "dashboard/Filters",
    controls: [
      { type: "select", name: "size", options: ["sm", "md"], default: "md" },
      { type: "boolean", name: "icons", default: false },
      { type: "boolean", name: "fullWidth", default: false },
    ],
    render: (v, cls) => (
      <div className={b(v, "fullWidth") ? "w-full max-w-md" : ""}>
        <SegmentedControl size={s(v, "size") as never} fullWidth={b(v, "fullWidth")} className={cls}
          options={b(v, "icons") ? [{ value: "grid", label: "Grid", icon: "grid" }, { value: "list", label: "List", icon: "list" }, { value: "chart", label: "Chart", icon: "chart" }] : ["Day", "Week", "Month", "Year"]} />
      </div>
    ),
    code: (v, cls) => el("SegmentedControl", { options: { expr: b(v, "icons") ? '[\n    { value: "grid", label: "Grid", icon: "grid" },\n    { value: "list", label: "List", icon: "list" },\n  ]' : '["Day", "Week", "Month", "Year"]' }, ...diff({ size: s(v, "size") }, { size: "md" }), fullWidth: b(v, "fullWidth"), onChange: { expr: "setRange" }, className: cls }),
  },
  {
    id: "status-tabs", name: "Status tabs", category: "Filters",
    description: "Filter a list by status with counts per tab. Underline, pills or count cards.",
    typeName: "StatusTabsProps", imports: ["StatusTabs"], typeImports: ["StatusTab"], sourceFile: "dashboard/Filters",
    controls: [{ type: "select", name: "variant", options: ["underline", "pills", "cards"], default: "underline" }],
    render: (v, cls) => <div className="w-full max-w-3xl"><StatusTabs tabs={statusTabs} variant={s(v, "variant") as never} className={cls} /></div>,
    preamble: (_v, ts) => `const tabs${ts ? ": StatusTab[]" : ""} = ${toJs(statusTabs)};`,
    code: (v, cls) => el("StatusTabs", { tabs: { expr: "tabs" }, ...diff({ variant: s(v, "variant") }, { variant: "underline" }), onChange: { expr: "setStatus" }, className: cls }),
  },
  {
    id: "date-range", name: "Date range picker", category: "Filters",
    description: "Preset ranges (Today, Last 7 days, This month…) plus a custom from / to.",
    typeName: "DateRangePickerProps", imports: ["DateRangePicker"], sourceFile: "dashboard/Filters", previewHeight: 440,
    controls: [
      { type: "select", name: "defaultPreset", options: ["Today", "Last 7 days", "Last 30 days", "This month", "This year"], default: "Last 30 days" },
      { type: "select", name: "size", options: ["sm", "md"], default: "md" },
    ],
    render: (v, cls) => <div className="pb-64"><DateRangePicker key={s(v, "defaultPreset")} defaultPreset={s(v, "defaultPreset")} size={s(v, "size") as never} className={cls} /></div>,
    code: (v, cls) => el("DateRangePicker", { ...diff({ defaultPreset: s(v, "defaultPreset"), size: s(v, "size") }, { defaultPreset: "Last 30 days", size: "md" }), onChange: { expr: "(range, preset) => setRange(range)" }, className: cls }),
  },

  // ───────────── Loaders ─────────────
  {
    id: "skeletons", name: "Skeletons", category: "Loaders",
    description: "Shape-matched placeholders instead of a page spinner: stats, table, cards, list, chart and text. Shimmer or pulse.",
    typeName: "SkeletonProps", imports: ["StatSkeleton", "TableSkeleton", "CardGridSkeleton", "ListSkeleton", "ChartSkeleton", "TextSkeleton"], sourceFile: "dashboard/Loaders", previewHeight: 520,
    controls: [
      { type: "select", name: "kind", options: ["stats", "table", "cards", "list", "chart-bar", "chart-line", "chart-donut", "text"], default: "table" },
      { type: "select", name: "animation", options: ["shimmer", "pulse", "none"], default: "shimmer" },
    ],
    render: (v, cls) => {
      const a = s(v, "animation") as never;
      const k = s(v, "kind");
      return (
        <div className="w-full max-w-4xl">
          {k === "stats" && <StatSkeleton animation={a} className={cls} />}
          {k === "table" && <TableSkeleton animation={a} rows={5} className={cls} />}
          {k === "cards" && <CardGridSkeleton animation={a} count={3} className={cls} />}
          {k === "list" && <ListSkeleton animation={a} className={cls} />}
          {k.startsWith("chart") && <ChartSkeleton animation={a} type={k.split("-")[1] as never} className={cls} />}
          {k === "text" && <TextSkeleton animation={a} lines={5} className={cls} />}
        </div>
      );
    },
    code: (v, cls) => {
      const k = s(v, "kind");
      const tag = { stats: "StatSkeleton", table: "TableSkeleton", cards: "CardGridSkeleton", list: "ListSkeleton", text: "TextSkeleton" }[k] ?? "ChartSkeleton";
      return `{loading ? (\n${"  " + el(tag, { type: k.startsWith("chart") ? k.split("-")[1] : undefined, ...diff({ animation: s(v, "animation") }, { animation: "shimmer" }), className: cls })}\n) : (\n  <YourContent />\n)}`;
    },
  },
  {
    id: "spinner", name: "Spinner", category: "Loaders",
    description: "Five loader styles for buttons, inline states and overlays. Always announced to screen readers.",
    typeName: "SpinnerProps", imports: ["Spinner"], sourceFile: "dashboard/Loaders",
    controls: [
      { type: "select", name: "variant", options: ["ring", "dots", "bars", "pulse", "orbit"], default: "ring" },
      { type: "select", name: "size", options: ["sm", "md", "lg"], default: "lg" },
      { type: "boolean", name: "showLabel", default: false },
      { type: "text", name: "label", default: "Loading deals" },
    ],
    render: (v, cls) => <Spinner variant={s(v, "variant") as never} size={s(v, "size") as never} showLabel={b(v, "showLabel")} label={s(v, "label")} className={cls} />,
    code: (v, cls) => el("Spinner", { ...diff({ variant: s(v, "variant"), size: s(v, "size") }, { variant: "ring", size: "md" }), label: s(v, "label"), showLabel: b(v, "showLabel"), className: cls }),
  },
  {
    id: "progress-bar", name: "Progress bar", category: "Loaders",
    description: "Determinate or indeterminate bar, colored by meaning, optionally striped. TopLoader pins one to the top edge.",
    typeName: "ProgressBarProps", imports: ["ProgressBar"], sourceFile: "dashboard/Loaders",
    controls: [
      { type: "select", name: "value", options: ["indeterminate", "25", "64", "100"], default: "64" },
      { type: "select", name: "tone", options: ["primary", "success", "warning", "danger"], default: "primary" },
      { type: "select", name: "size", options: ["xs", "sm", "md", "lg"], default: "md" },
      { type: "text", name: "label", default: "Uploading invoices" },
      { type: "boolean", name: "striped", default: false },
    ],
    render: (v, cls) => <div className="w-full max-w-md"><ProgressBar value={s(v, "value") === "indeterminate" ? undefined : Number(v.value)} tone={s(v, "tone") as never} size={s(v, "size") as never} label={s(v, "label")} striped={b(v, "striped")} className={cls} /></div>,
    code: (v, cls) => el("ProgressBar", { value: s(v, "value") === "indeterminate" ? undefined : Number(v.value), label: s(v, "label"), ...diff({ tone: s(v, "tone"), size: s(v, "size") }, { tone: "primary", size: "sm" }), striped: b(v, "striped"), className: cls }),
  },
  {
    id: "loading-overlay", name: "Loading overlay", category: "Loaders",
    description: "Keeps content in place, dims it and shows a spinner while it refreshes.",
    typeName: "SpinnerProps", imports: ["LoadingOverlay"], sourceFile: "dashboard/Loaders",
    controls: [
      { type: "boolean", name: "loading", default: true },
      { type: "select", name: "variant", options: ["ring", "dots", "bars", "pulse", "orbit"], default: "dots" },
    ],
    render: (v) => <OverlayDemo loading={b(v, "loading")} variant={s(v, "variant")} />,
    code: (v) => el("LoadingOverlay", { loading: { expr: "isRefreshing" }, ...diff({ variant: s(v, "variant") }, { variant: "ring" }), label: "Refreshing" }, "<RevenueCard />"),
  },

  // ───────────── Overlays ─────────────
  {
    id: "modal", name: "Modal / confirm dialog", category: "Overlays",
    description: "Centered dialog (bottom sheet on phones) that closes on Escape or overlay click. Danger tone for confirmations.",
    typeName: "ModalProps", imports: ["Modal", "Button"], sourceFile: "dashboard/Overlays", previewHeight: 460,
    controls: [
      { type: "select", name: "tone", options: ["default", "danger"], default: "danger" },
      { type: "select", name: "size", options: ["sm", "md", "lg"], default: "md" },
      { type: "boolean", name: "icon", default: true },
      { type: "boolean", name: "footer", default: true },
    ],
    render: (v, cls) => <ModalDemo key={JSON.stringify(v)} size={s(v, "size")} tone={s(v, "tone")} icon={b(v, "icon")} footer={b(v, "footer")} className={cls} />,
    code: (v, cls) => el("Modal", {
      open: { expr: "open" }, onClose: { expr: "() => setOpen(false)" }, ...diff({ size: s(v, "size"), tone: s(v, "tone") }, { size: "md", tone: "default" }), icon: b(v, "icon") ? (s(v, "tone") === "danger" ? "trash" : "info") : undefined,
      title: "Delete this deal?", description: "This can't be undone.",
      footer: b(v, "footer") ? { expr: '<>\n    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>\n    <Button variant="danger">Delete</Button>\n  </>' } : undefined, className: cls,
    }),
  },
  {
    id: "drawer", name: "Drawer", category: "Overlays",
    description: "Side sheet for filters, details and forms. Bottom drawer works as a phone sheet.",
    typeName: "DrawerProps", imports: ["Drawer", "Button"], sourceFile: "dashboard/Overlays", previewHeight: 560,
    controls: [{ type: "select", name: "side", options: ["right", "left", "bottom"], default: "right" }],
    render: (v, cls) => <DrawerDemo key={s(v, "side")} side={s(v, "side")} className={cls} />,
    code: (v, cls) => el("Drawer", { open: { expr: "open" }, onClose: { expr: "() => setOpen(false)" }, ...diff({ side: s(v, "side") }, { side: "right" }), title: "Filters", footer: { expr: "<Button onClick={apply}>Apply</Button>" }, className: cls }, "{/* filter fields */}"),
  },
  {
    id: "dropdown-menu", name: "Dropdown menu", category: "Overlays",
    description: "Action menu with icons, shortcuts, labels, dividers and a danger item. Arrow keys move, Escape closes.",
    typeName: "DropdownMenuProps", imports: ["DropdownMenu", "Button"], typeImports: ["MenuItem"], sourceFile: "dashboard/Overlays", previewHeight: 400,
    controls: [{ type: "select", name: "align", options: ["end", "start"], default: "start" }],
    render: (v, cls) => (
      <div className="pb-56">
        <DropdownMenu align={s(v, "align") as never} className={cls} trigger={<Button variant="outline">Actions <Icon name="chevronDown" size={15} /></Button>}
          items={[{ type: "label", label: "Deal" }, { label: "View", icon: "eye", shortcut: "↵" }, { label: "Edit", icon: "edit", shortcut: "⌘E" }, { label: "Duplicate", icon: "layers" }, { label: "Send offer", icon: "send" }, { type: "divider" }, { label: "Delete", icon: "trash", danger: true, shortcut: "⌫" }]} />
      </div>
    ),
    code: (v, cls) => el("DropdownMenu", {
      trigger: { expr: "<Button variant=\"outline\">Actions</Button>" }, ...diff({ align: s(v, "align") }, { align: "end" }),
      items: { expr: '[\n    { label: "Edit", icon: "edit", shortcut: "⌘E", onSelect: edit },\n    { label: "Duplicate", icon: "layers" },\n    { type: "divider" },\n    { label: "Delete", icon: "trash", danger: true },\n  ]' }, className: cls,
    }),
  },
  {
    id: "tooltip-popover", name: "Tooltip & popover", category: "Overlays",
    description: "Tooltip on hover and keyboard focus (pure CSS). Popover holds any content and closes on outside click.",
    typeName: "TooltipProps", imports: ["Tooltip", "Popover", "Button"], sourceFile: "dashboard/Overlays", previewHeight: 380,
    controls: [
      { type: "select", name: "side", label: "tooltip side", options: ["top", "bottom", "left", "right"], default: "top" },
      { type: "text", name: "content", default: "Copy deal link" },
    ],
    render: (v, cls) => (
      <div className="flex flex-wrap items-start justify-center gap-6 pb-40">
        <Tooltip content={s(v, "content")} side={s(v, "side") as never} className={cls}><Button variant="outline" aria-label="Copy link"><Icon name="link" size={16} /></Button></Tooltip>
        <Popover trigger={<Button variant="secondary">Share deal</Button>} className="w-72 p-4">
          {(close) => (
            <div className="space-y-3">
              <p className="text-sm font-semibold">Share with a buyer</p>
              <input placeholder="buyer@company.com" className="h-9 w-full rounded-[var(--ui-radius)] border border-zinc-300 bg-transparent px-3 text-sm outline-none focus:border-primary dark:border-zinc-700" />
              <Button size="sm" fullWidth onClick={close}>Send</Button>
            </div>
          )}
        </Popover>
      </div>
    ),
    code: (v, cls) => [
      el("Tooltip", { content: s(v, "content"), ...diff({ side: s(v, "side") }, { side: "top" }), className: cls }, '<Button aria-label="Copy link">…</Button>'),
      el("Popover", { trigger: { expr: "<Button>Share deal</Button>" }, className: "w-72 p-4" }, "{(close) => <ShareForm onDone={close} />}"),
    ].join("\n"),
  },
  {
    id: "toast", name: "Toast notifications", category: "Overlays",
    description: "Wrap the app in ToastProvider and call useToast().toast(). Success, error, info, loading, with action buttons; pauses on hover.",
    typeName: "ToastProviderProps", imports: ["ToastProvider", "useToast", "Button"], sourceFile: "dashboard/Overlays", previewHeight: 420,
    controls: [{ type: "select", name: "position", options: ["bottom-right", "bottom-center", "bottom-left", "top-right", "top-center"], default: "bottom-right" }],
    render: (v) => <ToastProvider key={s(v, "position")} position={s(v, "position") as never}><ToastButtons /></ToastProvider>,
    code: (v) => `// 1. once, around your app\n${el("ToastProvider", { ...diff({ position: s(v, "position") }, { position: "bottom-right" }) }, "<App />")}\n\n// 2. anywhere inside\n// const { toast } = useToast();\n// toast({ title: "Deal saved", variant: "success" });`,
  },

  {
    id: "theme-toggle", name: "Theme toggle", category: "Actions",
    description: "Light / dark / system switch. Saves the choice, follows the OS on “system”, and sets color-scheme so native inputs match. Click it — it themes this preview.",
    typeName: "ThemeToggleProps", imports: ["ThemeToggle"], sourceFile: "dashboard/Theme",
    controls: [{ type: "select", name: "variant", options: ["icon", "segmented"], default: "segmented" }],
    render: (v, cls) => <ThemeToggle key={s(v, "variant")} variant={s(v, "variant") as never} className={cls} />,
    code: (v, cls) => `// Anywhere in your header:
${el("ThemeToggle", { ...diff({ variant: s(v, "variant") }, { variant: "icon" }), className: cls })}

// Or drive your own UI:
// const { mode, resolved, setMode, toggle } = useTheme();`,
  },

  // ───────────── Navigation ─────────────
  {
    id: "breadcrumbs", name: "Breadcrumbs", category: "Navigation",
    description: "Where you are, with links back up. Chevron, slash or dot separators.",
    typeName: "Crumb", imports: ["Breadcrumbs"], sourceFile: "dashboard/Navigation",
    controls: [{ type: "select", name: "separator", options: ["chevron", "slash", "dot"], default: "chevron" }],
    render: (v, cls) => <Breadcrumbs separator={s(v, "separator") as never} className={cls} items={[{ label: "Home", href: "#", icon: "home" }, { label: "Sales", href: "#" }, { label: "Deals", href: "#" }, { label: "Solar Panels 450W" }]} />,
    code: (v, cls) => el("Breadcrumbs", { items: { expr: '[\n    { label: "Home", href: "/", icon: "home" },\n    { label: "Deals", href: "/deals" },\n    { label: "Solar Panels 450W" },\n  ]' }, ...diff({ separator: s(v, "separator") }, { separator: "chevron" }), className: cls }),
  },
  {
    id: "stepper", name: "Stepper / wizard", category: "Navigation",
    description: "Multi-step form progress. Horizontal, vertical, a compact phone version (“Step 2 of 4”) or dots.",
    typeName: "StepperProps", imports: ["Stepper"], typeImports: ["Step"], sourceFile: "dashboard/Navigation", previewHeight: 400,
    controls: [{ type: "select", name: "variant", options: ["horizontal", "vertical", "compact", "dots"], default: "horizontal" }],
    render: (v, cls) => <StepperDemo key={s(v, "variant")} variant={s(v, "variant")} className={cls} />,
    code: (v, cls) => el("Stepper", { steps: { expr: '[\n    { title: "Product" },\n    { title: "Pricing" },\n    { title: "Review" },\n  ]' }, current: { expr: "step" }, onChange: { expr: "setStep" }, ...diff({ variant: s(v, "variant") }, { variant: "horizontal" }), className: cls }),
  },

  // ───────────── Forms ─────────────
  {
    id: "checkbox-radio", name: "Checkbox & radio", category: "Forms",
    description: "Checkbox with description and indeterminate state; radio group as a list, buttons or selectable cards.",
    typeName: "RadioGroupProps", imports: ["Checkbox", "RadioGroup"], sourceFile: "dashboard/FormControls", previewHeight: 420,
    controls: [
      { type: "select", name: "variant", label: "radio style", options: ["default", "buttons", "cards"], default: "cards" },
      { type: "select", name: "orientation", options: ["vertical", "horizontal"], default: "vertical" },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-2xl space-y-6">
        <div className="space-y-3">
          <Checkbox label="Email me when a buyer sends an offer" description="At most one email per hour." defaultChecked />
          <Checkbox label="Select all deals" indeterminate />
        </div>
        <RadioGroup label="Plan" variant={s(v, "variant") as never} orientation={s(v, "orientation") as never} defaultValue="pro" className={cls}
          options={[{ value: "starter", label: "Starter", description: "Up to 10 deals", icon: "box" }, { value: "pro", label: "Pro", description: "Unlimited deals", icon: "zap" }, { value: "team", label: "Team", description: "5 seats included", icon: "users" }]} />
      </div>
    ),
    code: (v, cls) => [
      el("Checkbox", { label: "Email me on new offers", description: "At most one email per hour.", defaultChecked: true }),
      el("RadioGroup", { label: "Plan", ...diff({ variant: s(v, "variant"), orientation: s(v, "orientation") }, { variant: "default", orientation: "vertical" }), options: { expr: '[\n    { value: "starter", label: "Starter", description: "Up to 10 deals", icon: "box" },\n    { value: "pro", label: "Pro", description: "Unlimited", icon: "zap" },\n  ]' }, onChange: { expr: "setPlan" }, className: cls }),
    ].join("\n"),
  },
  {
    id: "textarea", name: "Textarea", category: "Forms",
    description: "Multi-line field with label, character counter and optional auto-grow.",
    typeName: "TextareaProps", imports: ["Textarea"], sourceFile: "dashboard/FormControls",
    controls: [
      { type: "text", name: "label", default: "Message to buyer" },
      { type: "text", name: "placeholder", default: "Add delivery terms, warranty notes…" },
      { type: "select", name: "maxLength", options: ["0", "200", "500"], default: "200" },
      { type: "text", name: "error", default: "" },
      { type: "boolean", name: "autoResize", default: true },
    ],
    render: (v, cls) => <div className="w-full max-w-md"><Textarea key={s(v, "maxLength")} label={s(v, "label")} placeholder={s(v, "placeholder")} maxLength={Number(v.maxLength) || undefined} error={s(v, "error") || undefined} autoResize={b(v, "autoResize")} rows={3} className={cls} /></div>,
    code: (v, cls) => el("Textarea", { label: s(v, "label"), placeholder: s(v, "placeholder"), maxLength: Number(v.maxLength) || undefined, error: s(v, "error"), autoResize: b(v, "autoResize"), className: cls }),
  },
  {
    id: "number-slider", name: "Number input & slider", category: "Forms",
    description: "Stepper field with prefix/suffix and limits; slider with value bubble and marks.",
    typeName: "SliderProps", imports: ["NumberInput", "Slider"], sourceFile: "dashboard/FormControls",
    controls: [
      { type: "text", name: "prefix", default: "$" },
      { type: "select", name: "step", options: ["1", "5", "0.01"], default: "5" },
      { type: "boolean", name: "marks", default: true },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-md space-y-8">
        <NumberInput label="Price per unit" prefix={s(v, "prefix")} defaultValue={120} min={0} step={Number(v.step)} hint="Buyers see this before tax" className={cls} />
        <Slider label="Discount" defaultValue={15} max={50} step={5} marks={b(v, "marks") ? [0, 10, 20, 30, 40, 50] : undefined} format={(n) => `${n}%`} className={cls} />
      </div>
    ),
    code: (v, cls) => [
      el("NumberInput", { label: "Price per unit", prefix: s(v, "prefix"), defaultValue: 120, min: 0, step: Number(v.step), className: cls }),
      el("Slider", { label: "Discount", defaultValue: 15, max: 50, step: 5, marks: b(v, "marks") ? { expr: "[0, 10, 20, 30, 40, 50]" } : undefined, format: { expr: "(n) => `${n}%`" } }),
    ].join("\n"),
  },
  {
    id: "rating", name: "Rating", category: "Forms",
    description: "Star rating input with hover preview, or read-only with fractional stars.",
    typeName: "RatingProps", imports: ["Rating"], sourceFile: "dashboard/FormControls",
    controls: [
      { type: "select", name: "value", options: ["2", "3.5", "4"], default: "3.5" },
      { type: "select", name: "size", options: ["16", "22", "32"], default: "32" },
      { type: "boolean", name: "readOnly", default: false },
      { type: "select", name: "color", options: ["#f59e0b", "var(--ui-primary)", "#ef4444"], default: "#f59e0b" },
    ],
    render: (v, cls) => <Rating key={s(v, "value")} defaultValue={Number(v.value)} size={Number(v.size)} readOnly={b(v, "readOnly")} color={s(v, "color")} className={cls} />,
    code: (v, cls) => el("Rating", { defaultValue: Number(v.value), ...diff({ size: Number(v.size), color: s(v, "color") }, { size: 22, color: "#f59e0b" }), readOnly: b(v, "readOnly"), onChange: { expr: "setRating" }, className: cls }),
  },
  {
    id: "file-dropzone", name: "File upload", category: "Forms",
    description: "Drag-and-drop or click to upload, size check and a file list with progress.",
    typeName: "FileDropzoneProps", imports: ["FileDropzone"], sourceFile: "dashboard/FormControls", previewHeight: 420,
    controls: [
      { type: "text", name: "title", default: "Drop spec sheets here or click to upload" },
      { type: "text", name: "hint", default: "PDF or PNG, up to 5 MB each" },
      { type: "boolean", name: "multiple", default: true },
    ],
    render: (v, cls) => <div className="w-full max-w-lg"><FileDropzone title={s(v, "title")} hint={s(v, "hint")} multiple={b(v, "multiple")} maxSize={5 * 1024 * 1024} className={cls} /></div>,
    code: (v, cls) => el("FileDropzone", { title: s(v, "title"), hint: s(v, "hint"), accept: ".pdf,.png", maxSize: { expr: "5 * 1024 * 1024" }, multiple: b(v, "multiple") ? undefined : { expr: "false" }, onFiles: { expr: "(files) => upload(files)" }, className: cls }),
  },
  {
    id: "tag-pin", name: "Tag & PIN input", category: "Forms",
    description: "Tags added with Enter or comma (Backspace removes), and a one-time-code input that supports paste.",
    typeName: "TagInputProps", imports: ["TagInput", "PinInput"], sourceFile: "dashboard/FormControls",
    controls: [
      { type: "select", name: "max", label: "max tags", options: ["0", "5"], default: "5" },
      { type: "select", name: "length", label: "PIN length", options: ["4", "6"], default: "6" },
      { type: "boolean", name: "mask", default: false },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-md space-y-8">
        <TagInput label="Product tags" defaultValue={["Mono PERC", "450W"]} max={Number(v.max) || undefined} className={cls} />
        <div><p className="mb-2 text-sm font-medium">Verification code</p><PinInput key={s(v, "length")} length={Number(v.length)} mask={b(v, "mask")} /></div>
      </div>
    ),
    code: (v, cls) => [
      el("TagInput", { label: "Product tags", defaultValue: { expr: '["Mono PERC", "450W"]' }, max: Number(v.max) || undefined, onChange: { expr: "setTags" }, className: cls }),
      el("PinInput", { ...diff({ length: Number(v.length) }, { length: 6 }), mask: b(v, "mask"), onComplete: { expr: "(code) => verify(code)" } }),
    ].join("\n"),
  },

  // ───────────── Display ─────────────
  {
    id: "icons", name: "Icons", category: "Display",
    description: "The built-in stroke icon set used across the kit. Pass any name to Icon, or your own SVG node wherever an icon prop is accepted.",
    typeName: "IconProps", imports: ["Icon"], sourceFile: "dashboard/icons", previewHeight: 520,
    controls: [
      { type: "select", name: "size", options: ["16", "20", "24"], default: "20" },
      { type: "select", name: "strokeWidth", options: ["1.5", "1.8", "2.2"], default: "1.8" },
    ],
    render: (v, cls) => (
      <div className="grid w-full grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8">
        {iconNames.map((n) => (
          <Tooltip key={n} content={n}>
            <span className="flex w-full flex-col items-center gap-1.5 rounded-lg border border-zinc-200 p-3 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              <Icon name={n} size={Number(v.size)} strokeWidth={Number(v.strokeWidth)} className={cls} />
              <span className="w-full truncate text-center text-[10px] text-zinc-400">{n}</span>
            </span>
          </Tooltip>
        ))}
      </div>
    ),
    code: (v, cls) => el("Icon", { name: "chart", ...diff({ size: Number(v.size), strokeWidth: Number(v.strokeWidth) }, { size: 18, strokeWidth: 1.8 }), className: cls }),
  },
];
