import { useState } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../dashboard/icons";
import { Sidebar, Topbar, Breadcrumbs, UserCard, type NavGroup, type SidebarVariant } from "../dashboard/Navigation";
import { StatCard, Widget, PageHeader, StatusTag, ActivityFeed, ProgressList, type ActivityItem, type StatCardProps, type ProgressListItem, type StatusTone } from "../dashboard/Widgets";
import { AreaChart, DonutChart, type Datum, type DonutDatum } from "../dashboard/Charts";
import { DataTable, type Column } from "../dashboard/DataTable";
import { DateRangePicker, SegmentedControl, SearchInput } from "../dashboard/Filters";
import { Drawer } from "../dashboard/Overlays";
import { ThemeToggle } from "../dashboard/Theme";
import { StatSkeleton, ChartSkeleton } from "../dashboard/Loaders";

export interface DashboardOrder {
  id: string;
  customer: string;
  email: string;
  amount: number;
  status: "Paid" | "Pending" | "Refunded" | "Failed";
  date: string;
}

export interface DashboardPageProps {
  brand?: string;
  title?: string;
  user?: { name: string; email?: string; role?: string };
  nav: NavGroup[];
  stats: StatCardProps[];
  revenue: Datum[];
  channels: DonutDatum[];
  orders: DashboardOrder[];
  activity: ActivityItem[];
  topSellers?: ProgressListItem[];
  sidebarVariant?: SidebarVariant;
  defaultCollapsed?: boolean;
  statVariant?: StatCardProps["variant"];
  /** Show skeletons instead of data */
  loading?: boolean;
  currency?: string;
  className?: string;
}

const STATUS_TONE: Record<DashboardOrder["status"], StatusTone> = { Paid: "success", Pending: "warning", Refunded: "info", Failed: "danger" };

/** A complete admin dashboard: sidebar, topbar, KPIs, charts, a data table and an activity feed. */
export function DashboardPage({ brand = "Acme", title = "Overview", user = { name: "Ayesha Khan", email: "ayesha@acme.io", role: "Admin" }, nav, stats, revenue, channels, orders, activity, topSellers, sidebarVariant = "light", defaultCollapsed = false, statVariant = "default", loading = false, currency = "$", className }: DashboardPageProps) {
  const [active, setActive] = useState(nav[0]?.items[0]?.id);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [drawer, setDrawer] = useState(false);
  const [range, setRange] = useState("Revenue");
  const money = (v: number) => `${currency}${v.toLocaleString()}`;

  const columns: Column<DashboardOrder>[] = [
    { key: "customer", header: "Customer", sortable: true, render: (r) => (
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{r.customer.split(" ").map((p) => p[0]).join("")}</span>
        <div className="min-w-0"><p className="truncate font-medium text-zinc-900 dark:text-white">{r.customer}</p><p className="truncate text-xs text-zinc-500">{r.email}</p></div>
      </div>
    ) },
    { key: "id", header: "Order", sortable: true, hideBelow: "md", render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: "date", header: "Date", sortable: true, hideBelow: "lg" },
    { key: "status", header: "Status", sortable: true, render: (r) => <StatusTag tone={STATUS_TONE[r.status]}>{r.status}</StatusTag> },
    { key: "amount", header: "Amount", sortable: true, align: "right", render: (r) => <span className="font-medium tabular-nums">{money(r.amount)}</span> },
  ];

  const sidebar = (mobile: boolean) => (
    <Sidebar groups={nav} activeId={active} onSelect={(i) => { setActive(i.id); setDrawer(false); }} variant={sidebarVariant} title={brand}
      collapsed={!mobile && collapsed} onCollapsedChange={setCollapsed} collapsible={!mobile}
      className={cn(mobile && "w-full border-0", !mobile && sidebarVariant === "floating" && "h-[calc(100%-1.5rem)]")}
      footer={<UserCard name={user.name} email={user.email} collapsed={!mobile && collapsed} menu={[{ label: "Profile", icon: "user" }, { label: "Settings", icon: "settings" }, { type: "divider" }, { label: "Log out", icon: "logout", danger: true }]} />} />
  );

  return (
    <div className={cn("@container flex h-[100dvh] min-h-[640px] overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100", className)}>
      <div className="hidden @4xl:flex">{sidebar(false)}</div>
      <Drawer open={drawer} onClose={() => setDrawer(false)} side="left" width="17rem" className="[&>div:nth-child(2)]:p-0">{sidebar(true)}</Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar variant="blur" notifications={3} actions={<ThemeToggle />}
          breadcrumbs={<div className="flex items-center gap-2">
            <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="-ml-1 rounded-md p-2 text-zinc-600 hover:bg-zinc-100 @4xl:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"><Icon name="menu" size={20} /></button>
            <Breadcrumbs items={[{ label: brand, icon: "home" }, { label: title }]} className="hidden sm:block" />
          </div>}
          search={<SearchInput placeholder="Search orders, customers…" shortcut="⌘K" className="max-w-md sm:w-full" />}
          user={{ name: user.name, role: user.role }}
          userMenu={[{ type: "label", label: user.email ?? user.name }, { label: "Profile", icon: "user" }, { label: "Billing", icon: "card" }, { label: "Settings", icon: "settings", shortcut: "⌘," }, { type: "divider" }, { label: "Log out", icon: "logout", danger: true }]} />

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
            <PageHeader title={`Good morning, ${user.name.split(" ")[0]}`} description="Here is what is happening with your store today."
              actions={<>
                <DateRangePicker />
                <button type="button" className="inline-flex h-10 items-center gap-2 rounded-[var(--ui-radius)] bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"><Icon name="download" size={16} /> Export</button>
              </>} />

            {loading ? <StatSkeleton count={stats.length} /> : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((s) => <StatCard key={s.label} variant={statVariant} {...s} />)}
              </div>
            )}

            <div className="grid gap-6 xl:grid-cols-3">
              <Widget title="Revenue" subtitle="Compared with the previous period" className="xl:col-span-2"
                extra={<SegmentedControl size="sm" options={["Revenue", "Orders"]} value={range} onChange={setRange} />}>
                {loading ? <ChartSkeleton type="line" height={260} /> : (
                  <AreaChart data={revenue} xKey="month" height={260}
                    series={range === "Revenue" ? [{ key: "current", label: "This year" }, { key: "previous", label: "Last year", color: "#94a3b8" }] : [{ key: "orders", label: "Orders", color: "#0ea5e9" }]}
                    yFormat={range === "Revenue" ? (v) => `${currency}${v >= 1000 ? `${v / 1000}k` : v}` : undefined} />
                )}
              </Widget>
              <Widget title="Sales by channel" extra={<button type="button" aria-label="More" className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"><Icon name="more" size={18} /></button>}>
                {loading ? <ChartSkeleton type="donut" height={180} /> : <DonutChart data={channels} size={180} label="Orders" className="flex-col" />}
              </Widget>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <DataTable title="Recent orders" description={`${orders.length} orders this period`} data={orders} columns={columns} rowKey="id" pageSize={5} selectable loading={loading} className="xl:col-span-2"
                bulkActions={(rows, clear) => <button type="button" onClick={clear} className="h-8 rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium dark:border-zinc-700 dark:bg-zinc-900">Mark {rows.length} as shipped</button>} />
              <div className="space-y-6">
                {topSellers && <Widget title="Top sellers"><ProgressList items={topSellers} ranked valueFormat={money} /></Widget>}
                <Widget title="Activity" extra={<a href="#" className="text-sm font-medium text-primary hover:underline">View all</a>}>
                  <ActivityFeed items={activity} />
                </Widget>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
