/* Sample data for the page templates, so every template renders out of the box. Swap it for your API data. */
import type { ActivityItem, ProgressListItem, StatCardProps } from "../dashboard/Widgets";
import type { DonutDatum, Datum, FunnelStage } from "../dashboard/Charts";
import type { PortalNavGroup } from "../dashboard/PortalSidebar";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const wave = (base: number, amp: number, n = 12, seed = 1) => Array.from({ length: n }, (_, i) => Math.round(base + amp * Math.sin(i * 0.7 + seed) + i * amp * 0.18));
export const monthly = (keys: Record<string, [number, number, number?]>): Datum[] =>
  MONTHS.map((month, i) => ({ month, ...Object.fromEntries(Object.entries(keys).map(([k, [b, a, s]]) => [k, wave(b, a, 12, s ?? 1)[i]])) }));

export const sampleNav: PortalNavGroup[] = [
  { items: [{ id: "dashboard", label: "Dashboard", icon: "home" }] },
  { label: "Apps", icon: "grid", items: [
    { id: "calendar", label: "Calendar", icon: "calendar" },
    { id: "chat", label: "Chat", icon: "message", badge: 4 },
    { id: "ecommerce", label: "Ecommerce", icon: "bag", children: [{ id: "products", label: "Products" }, { id: "orders", label: "Orders" }, { id: "customers", label: "Customers" }] },
    { id: "projects", label: "Projects", icon: "briefcase", children: [{ id: "project-list", label: "List" }, { id: "project-board", label: "Board" }] },
    { id: "invoices", label: "Invoices", icon: "receipt" },
  ] },
  { label: "Pages", icon: "file", items: [
    { id: "auth", label: "Authentication", icon: "shield", children: [{ id: "signin", label: "Sign in" }, { id: "signup", label: "Sign up" }, { id: "reset", label: "Reset password" }, { id: "lock", label: "Lock screen" }, { id: "two-step", label: "Two-step verification" }, { id: "errors", label: "Errors" }] },
    { id: "pages", label: "Pages", icon: "file", children: ["Starter", "Profile", "Team", "Timeline", "FAQs", "Pricing", "Gallery", "Maintenance", "Coming soon", "Sitemap", "Search results", "Privacy policy", "Terms & conditions", "Blogs"].map((l) => ({ id: `page-${l}`, label: l, badge: l === "Blogs" ? "New" : undefined })) },
    { id: "landing", label: "Landing", icon: "zap", children: [{ id: "landing-saas", label: "SaaS" }, { id: "landing-portfolio", label: "Portfolio" }, { id: "landing-agency", label: "Agency" }, { id: "landing-shop", label: "Ecommerce" }, { id: "landing-market", label: "Marketplace" }] },
  ] },
  { label: "Components", icon: "grid", items: [
    { id: "base-ui", label: "Base UI", icon: "layers", children: [{ id: "buttons", label: "Buttons" }, { id: "cards", label: "Cards" }, { id: "badges", label: "Badges" }] },
    { id: "widgets", label: "Widgets", icon: "grid" },
    { id: "forms", label: "Forms", icon: "edit" },
    { id: "tables", label: "Tables", icon: "columns" },
    { id: "charts", label: "Charts", icon: "pie" },
  ] },
  { label: "Settings", items: [{ id: "settings", label: "Settings", icon: "settings" }] },
];

export const salesStats: StatCardProps[] = [
  { label: "Total revenue", value: 48250, prefix: "$", delta: 12.4, deltaLabel: "vs last month", icon: "dollar", trend: wave(30, 8, 9) },
  { label: "Active deals", value: 128, delta: 8.1, deltaLabel: "vs last month", icon: "briefcase", accent: "#0ea5e9", trend: wave(18, 5, 9, 2) },
  { label: "Offers received", value: 312, delta: -3.2, deltaLabel: "vs last month", icon: "tag", accent: "#fa8c15", trend: wave(28, 4, 9, 3) },
  { label: "Avg. response", value: "1h 42m", delta: -18, invertDelta: true, deltaLabel: "faster", icon: "clock", accent: "#10b981", trend: wave(8, 2, 9, 4) },
];
export const analyticsStats: StatCardProps[] = [
  { label: "Users", value: 28050, delta: 18.2, icon: "users", trend: wave(40, 10, 12), trendType: "bar" },
  { label: "Sessions", value: 97500, delta: 6.4, icon: "monitor", accent: "#8b5cf6", trend: wave(60, 12, 12, 2) },
  { label: "Bounce rate", value: "33.5", suffix: "%", delta: -2.1, invertDelta: true, icon: "trendDown", accent: "#f59e0b", trend: wave(30, 5, 12, 3) },
  { label: "Avg. visit", value: "3m 40s", delta: 4.3, icon: "clock", accent: "#10b981", trend: wave(20, 4, 12, 4) },
];
export const crmStats: StatCardProps[] = [
  { label: "Campaign sent", value: 197, delta: 3.1, icon: "send", progress: 72 },
  { label: "Annual profit", value: 489400, prefix: "$", delta: 9.7, icon: "dollar", accent: "#10b981", progress: 64 },
  { label: "Lead conversion", value: "32.9", suffix: "%", delta: -1.4, icon: "zap", accent: "#f59e0b", progress: 33 },
  { label: "Daily average", value: 1596, prefix: "$", delta: 4.8, icon: "chart", accent: "#8b5cf6", progress: 48 },
];
export const ecommerceStats: StatCardProps[] = [
  { label: "Total earnings", value: 559250, prefix: "$", delta: 16.2, icon: "dollar", footer: "View net earnings" },
  { label: "Orders", value: 36894, delta: -3.6, icon: "bag", accent: "#0ea5e9", footer: "View all orders" },
  { label: "Customers", value: 183350, delta: 29.1, icon: "users", accent: "#10b981", footer: "See details" },
  { label: "My balance", value: 165890, prefix: "$", delta: 2.4, icon: "wallet", accent: "#fa8c15", footer: "Withdraw money" },
];
export const projectStats: StatCardProps[] = [
  { label: "Active projects", value: 825, delta: 5.0, icon: "briefcase", trend: wave(20, 5, 10), trendType: "bar" },
  { label: "New leads", value: 7522, delta: 3.6, icon: "users", accent: "#10b981", trend: wave(30, 6, 10, 2), trendType: "bar" },
  { label: "Total hours", value: "168h 40m", delta: -10.3, icon: "clock", accent: "#f59e0b", trend: wave(25, 7, 10, 3), trendType: "bar" },
];
export const cryptoStats: StatCardProps[] = [
  { label: "Bitcoin", value: 46280, prefix: "$", delta: 2.7, icon: "dollar", accent: "#f7931a", trend: wave(40, 9, 14) },
  { label: "Ethereum", value: 3412, prefix: "$", delta: -1.8, icon: "layers", accent: "#627eea", trend: wave(30, 6, 14, 2) },
  { label: "Solana", value: 148, prefix: "$", delta: 6.3, icon: "zap", accent: "#14f195", trend: wave(20, 6, 14, 3) },
  { label: "Cardano", value: "0.62", prefix: "$", delta: 0.9, icon: "globe", accent: "#0033ad", trend: wave(12, 2, 14, 4) },
];

export const revenueSeries = monthly({ current: [32, 9, 1], previous: [26, 7, 2], orders: [120, 30, 3], refunds: [9, 3, 4] });
export const audienceSeries = monthly({ users: [40, 12, 1], sessions: [62, 16, 2], new: [18, 6, 3] });
export const channelSplit: DonutDatum[] = [{ label: "Direct", value: 4820 }, { label: "Marketplace", value: 3100 }, { label: "Referral", value: 1860 }, { label: "Social", value: 940 }];
export const deviceSplit: DonutDatum[] = [{ label: "Desktop", value: 62 }, { label: "Mobile", value: 31 }, { label: "Tablet", value: 7 }];
export const portfolio: DonutDatum[] = [{ label: "Bitcoin", value: 52, color: "#f7931a" }, { label: "Ethereum", value: 28, color: "#627eea" }, { label: "Solana", value: 12, color: "#14f195" }, { label: "Other", value: 8, color: "#94a3b8" }];
export const pipeline: FunnelStage[] = [{ label: "Leads", value: 4820 }, { label: "Qualified", value: 2460 }, { label: "Proposal", value: 1180 }, { label: "Negotiation", value: 540 }, { label: "Won", value: 312 }];
export const heat = Array.from({ length: 7 * 20 }, (_, i) => Math.max(0, Math.round(6 + 5 * Math.sin(i * 0.35) + ((i * 7) % 5) - 2)));

export const topPages: ProgressListItem[] = [{ label: "/dashboard", value: 8420 }, { label: "/listings", value: 6210 }, { label: "/offers", value: 4380 }, { label: "/invoices", value: 2950 }, { label: "/settings", value: 1240 }];
export const countries: ProgressListItem[] = [{ label: "United States", value: 38, max: 100, sublabel: "12,480 users" }, { label: "Germany", value: 21, max: 100, sublabel: "6,890 users" }, { label: "Pakistan", value: 17, max: 100, sublabel: "5,560 users" }, { label: "Canada", value: 12, max: 100, sublabel: "3,920 users" }];
export const sellers: ProgressListItem[] = [{ label: "Malik Mueez", value: 32480, max: 40000, sublabel: "Solar panels" }, { label: "Daniel Ortiz", value: 27120, max: 40000, sublabel: "Inverters" }, { label: "Mei Lin", value: 19840, max: 40000, sublabel: "Batteries" }, { label: "Omar Farooq", value: 14260, max: 40000, sublabel: "Mounting" }];

export const activityItems: ActivityItem[] = [
  { id: 1, title: "New offer on Mono 450W panels", description: "Daniel Ortiz offered $0.21/W for 2 containers", time: "2m ago", icon: "tag", tone: "primary", unread: true },
  { id: 2, title: "Invoice INV-2044 paid", description: "$12,480 received from Brightline Energy", time: "1h ago", icon: "checkCircle", tone: "success" },
  { id: 3, title: "Listing expires tomorrow", description: "Hybrid inverters 10kW — 40 units left", time: "3h ago", icon: "alert", tone: "warning" },
  { id: 4, title: "Mei Lin joined the team", description: "Sales · Batteries", time: "Yesterday", icon: "user", tone: "info" },
];

export interface SampleOrder { id: string; customer: string; email: string; product: string; amount: number; status: "Paid" | "Pending" | "Refunded" | "Failed"; date: string }
const NAMES = ["Brightline Energy", "Helio Traders", "Sunpeak LLC", "Volt & Co", "GreenGrid", "Nova Solar", "Atlas Power", "Lumen Supply"];
const PRODUCTS = ["Mono 450W panel", "Hybrid inverter 10kW", "LFP battery 5kWh", "Mounting kit", "Micro inverter", "Bifacial 540W"];
const STATUS: SampleOrder["status"][] = ["Paid", "Pending", "Paid", "Refunded", "Paid", "Failed", "Pending", "Paid"];
export const sampleOrders: SampleOrder[] = Array.from({ length: 16 }, (_, i) => ({
  id: `#SP-${2040 + i}`, customer: NAMES[i % 8], email: `${NAMES[i % 8].toLowerCase().replace(/[^a-z]+/g, "")}@mail.com`, product: PRODUCTS[i % 6],
  amount: 1200 + ((i * 2731) % 18000), status: STATUS[i % 8], date: `Dec ${String(1 + (i % 28)).padStart(2, "0")}, 2026`,
}));

export interface SampleProject { id: string; name: string; lead: string; progress: number; due: string; status: "On track" | "At risk" | "Done" | "Paused" }
export const sampleProjects: SampleProject[] = [
  { id: "p1", name: "Marketplace redesign", lead: "Malik Mueez", progress: 72, due: "Dec 18", status: "On track" },
  { id: "p2", name: "Invoice automation", lead: "Omar Farooq", progress: 45, due: "Dec 22", status: "At risk" },
  { id: "p3", name: "Stripe payouts", lead: "Mei Lin", progress: 100, due: "Nov 30", status: "Done" },
  { id: "p4", name: "Mobile listing flow", lead: "Daniel Ortiz", progress: 28, due: "Jan 09", status: "On track" },
  { id: "p5", name: "Analytics v2", lead: "Sara Malik", progress: 12, due: "Jan 20", status: "Paused" },
];

export interface SampleCoin { id: string; name: string; symbol: string; price: number; change: number; cap: string; color: string; trend: number[] }
export const sampleCoins: SampleCoin[] = [
  { id: "btc", name: "Bitcoin", symbol: "BTC", price: 46280, change: 2.7, cap: "$905B", color: "#f7931a", trend: wave(40, 9, 14) },
  { id: "eth", name: "Ethereum", symbol: "ETH", price: 3412, change: -1.8, cap: "$410B", color: "#627eea", trend: wave(30, 6, 14, 2) },
  { id: "sol", name: "Solana", symbol: "SOL", price: 148.2, change: 6.3, cap: "$66B", color: "#14f195", trend: wave(20, 6, 14, 3) },
  { id: "ada", name: "Cardano", symbol: "ADA", price: 0.62, change: 0.9, cap: "$22B", color: "#0033ad", trend: wave(12, 2, 14, 4) },
  { id: "dot", name: "Polkadot", symbol: "DOT", price: 7.4, change: -3.2, cap: "$10B", color: "#e6007a", trend: wave(10, 3, 14, 5) },
];

export const team = [
  { name: "Malik Mueez", role: "Head of Sales", email: "mueez@kitebase.com", status: "online" as const, projects: 12, tasks: 48 },
  { name: "Daniel Ortiz", role: "Account Executive", email: "daniel@kitebase.com", status: "busy" as const, projects: 8, tasks: 31 },
  { name: "Mei Lin", role: "Product Designer", email: "mei@kitebase.com", status: "online" as const, projects: 6, tasks: 22 },
  { name: "Omar Farooq", role: "Backend Engineer", email: "omar@kitebase.com", status: "offline" as const, projects: 9, tasks: 40 },
  { name: "Sara Malik", role: "Marketing Lead", email: "sara@kitebase.com", status: "online" as const, projects: 5, tasks: 17 },
  { name: "Leo Brandt", role: "Support", email: "leo@kitebase.com", status: "offline" as const, projects: 3, tasks: 64 },
];
