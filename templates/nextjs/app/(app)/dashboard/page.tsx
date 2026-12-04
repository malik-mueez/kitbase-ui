"use client";

import { AreaChart, StatCard } from "kitebase";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const revenue = months.map((month, i) => ({ month, current: [18, 22, 21, 27, 25, 31, 34, 32, 38, 41, 39, 46][i] * 1000, previous: [15, 17, 19, 18, 22, 24, 23, 27, 26, 29, 31, 30][i] * 1000 }));

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={48250} prefix="$" delta={12.4} deltaLabel="vs last month" icon="dollar" trend={[22, 28, 25, 31, 29, 36, 41, 39, 46]} />
        <StatCard label="Orders" value={1284} delta={8.1} deltaLabel="vs last month" icon="bag" accent="#0ea5e9" trend={[12, 15, 13, 18, 17, 21, 19, 24, 26]} />
        <StatCard label="New customers" value={312} delta={-3.2} deltaLabel="vs last month" icon="users" accent="#f59e0b" trend={[30, 28, 31, 27, 26, 29, 25, 24, 23]} />
        <StatCard label="Open deals" value={86} delta={5.6} deltaLabel="vs last month" icon="briefcase" accent="#10b981" trend={[9, 10, 12, 11, 13, 14, 13, 15, 16]} />
      </div>
      <section className="rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-5">
        <h2 className="mb-4 font-display text-lg font-semibold text-[var(--ui-heading)]">Revenue</h2>
        <AreaChart data={revenue} xKey="month" series={[{ key: "current", label: "This year" }, { key: "previous", label: "Last year", color: "#94a3b8" }]} />
      </section>
    </div>
  );
}
