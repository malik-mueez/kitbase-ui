import type { ActivityItem, DashboardOrder, DonutDatum, NavGroup, PortalNavGroup, ProgressListItem, QuickAction, StatCardProps, StatusTab } from "../lib";

export const nav: NavGroup[] = [
  {
    label: "Main",
    items: [
      { id: "overview", label: "Overview", icon: "home" },
      { id: "analytics", label: "Analytics", icon: "chart" },
      { id: "orders", label: "Orders", icon: "bag", badge: 12 },
      {
        id: "deals", label: "Deals", icon: "briefcase", children: [
          { id: "deals-active", label: "Active deals" },
          { id: "deals-offers", label: "Offers" },
          { id: "deals-quotes", label: "Quotes" },
        ],
      },
      { id: "customers", label: "Customers", icon: "users" },
    ],
  },
  {
    label: "Finance",
    items: [
      { id: "invoices", label: "Invoices", icon: "receipt" },
      { id: "payments", label: "Payments", icon: "wallet", badge: "New" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "messages", label: "Messages", icon: "message", badge: 4 },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
];

/** Same shape as the sales portal menu: a standalone Dashboard, then collapsible sections */
export const portalNav: PortalNavGroup[] = [
  { items: [{ id: "dashboard", label: "Dashboard", icon: "home" }] },
  {
    label: "Listings", icon: "layers",
    items: [
      { id: "private-listings", label: "Private listings", icon: "shield", children: [{ id: "private-all", label: "All listings" }, { id: "private-create", label: "Create listing" }, { id: "private-drafts", label: "Drafts", badge: 3 }] },
      { id: "public-listings", label: "Public listings", icon: "globe", children: [{ id: "public-all", label: "All listings" }, { id: "public-create", label: "Create listing" }] },
      { id: "inventory", label: "Inventory calculator", icon: "grid" },
    ],
  },
  {
    label: "Sales", icon: "briefcase",
    items: [
      { id: "deals", label: "Active deals", icon: "briefcase", badge: 8 },
      { id: "offers", label: "Offers", icon: "tag", children: [{ id: "offers-received", label: "Received" }, { id: "offers-sent", label: "Sent" }] },
      { id: "quotes", label: "Quotations", icon: "file" },
      { id: "chat", label: "Deals chat", icon: "message", badge: 4 },
    ],
  },
  {
    label: "Payments", icon: "wallet",
    items: [
      { id: "invoices", label: "Invoices", icon: "receipt", children: [{ id: "invoices-all", label: "All invoices" }, { id: "invoices-create", label: "Create new invoice" }] },
      { id: "request-payment", label: "Request payment", icon: "send" },
      { id: "record-payment", label: "Record payment", icon: "card" },
    ],
  },
  {
    label: "Company", icon: "settings",
    items: [
      { id: "account", label: "Account", icon: "user" },
      { id: "integrations", label: "Integrations", icon: "link" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
  },
];

export const stats: StatCardProps[] = [
  { label: "Total revenue", value: 48250, prefix: "$", delta: 12.4, deltaLabel: "vs last month", icon: "dollar", trend: [22, 28, 25, 31, 29, 36, 41, 39, 46] },
  { label: "Orders", value: 1284, delta: 8.1, deltaLabel: "vs last month", icon: "bag", accent: "#0ea5e9", trend: [12, 15, 13, 18, 17, 21, 19, 24, 26] },
  { label: "New customers", value: 312, delta: -3.2, deltaLabel: "vs last month", icon: "users", accent: "#f59e0b", trend: [30, 28, 31, 27, 26, 29, 25, 24, 23] },
  { label: "Avg. response time", value: "1h 42m", delta: -18, invertDelta: true, deltaLabel: "faster than last month", icon: "clock", accent: "#10b981", trend: [9, 8, 8, 7, 6, 6, 5, 5, 4] },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const cur = [18, 22, 21, 27, 25, 31, 34, 32, 38, 41, 39, 46];
const prev = [15, 17, 19, 18, 22, 24, 23, 27, 26, 29, 31, 30];
const ord = [120, 140, 132, 170, 160, 190, 210, 198, 230, 248, 236, 270];
export const revenue = MONTHS.map((month, i) => ({ month, current: cur[i] * 1000, previous: prev[i] * 1000, orders: ord[i] }));

export const salesByRegion = [
  { region: "North", online: 4200, retail: 2400, partner: 1200 },
  { region: "South", online: 3100, retail: 2900, partner: 900 },
  { region: "East", online: 5200, retail: 1800, partner: 1600 },
  { region: "West", online: 2800, retail: 3200, partner: 700 },
  { region: "Central", online: 3900, retail: 2100, partner: 1300 },
];

export const channels: DonutDatum[] = [
  { label: "Website", value: 4820 },
  { label: "Mobile app", value: 3150 },
  { label: "Marketplace", value: 1740 },
  { label: "Retail", value: 920 },
];

const NAMES = ["Sara Ahmed", "Bilal Raza", "Hina Malik", "Omar Farooq", "Zara Sheikh", "Ali Hassan", "Maryam Iqbal", "Usman Tariq", "Fatima Noor", "Hamza Butt", "Ayesha Siddiqui", "Danish Ali"];
const STATUSES: DashboardOrder["status"][] = ["Paid", "Pending", "Paid", "Refunded", "Paid", "Failed", "Paid", "Pending"];
export const orders: DashboardOrder[] = NAMES.map((n, i) => ({
  id: `#ORD-${(4821 - i).toString()}`,
  customer: n,
  email: `${n.split(" ")[0].toLowerCase()}@mail.com`,
  amount: [1290, 340, 2150, 89, 760, 1540, 420, 3100, 215, 980, 640, 1875][i],
  status: STATUSES[i % STATUSES.length],
  date: `Dec ${12 - (i % 11)}, 2026`,
}));

export const activity: ActivityItem[] = [
  { id: 1, title: "Sara Ahmed paid invoice #INV-2041", time: "2m ago", icon: "checkCircle", tone: "success", unread: true },
  { id: 2, title: "Bilal Raza sent a new offer on Solar Panels 450W", description: "Counter offer: $0.28 / W for 120 units", time: "18m ago", icon: "send", tone: "primary", unread: true },
  { id: 3, title: "Shipment #SH-881 is delayed", time: "1h ago", icon: "alert", tone: "warning" },
  { id: 4, title: "Hina Malik joined the sales team", time: "3h ago", avatar: "HM" },
  { id: 5, title: "Refund issued for #ORD-4818", time: "Yesterday", icon: "refresh", tone: "info" },
];

export const topSellers: ProgressListItem[] = [
  { label: "Malik Mueez", value: 18400, avatar: "MM", sublabel: "42 deals" },
  { label: "Bilal Raza", value: 15200, avatar: "BR", sublabel: "36 deals" },
  { label: "Hina Malik", value: 11900, avatar: "HM", sublabel: "29 deals" },
  { label: "Omar Farooq", value: 8300, avatar: "OF", sublabel: "21 deals" },
];

export const quickActions: QuickAction[] = [
  { label: "Create deal", icon: "bag", color: "#3b82f6", description: "List a new product" },
  { label: "Send offer", icon: "send", color: "#eab308", description: "Make a private offer" },
  { label: "Sales quote", icon: "file", color: "#22c55e", description: "Quote a client" },
  { label: "Open chat", icon: "message", color: "#a855f7", description: "Talk to buyers" },
  { label: "New invoice", icon: "receipt", color: "#ef4444", description: "Bill a customer" },
  { label: "Record payment", icon: "wallet", color: "#0ea5e9", description: "Mark as paid" },
];

export const statusTabs: StatusTab[] = [
  { value: "all", label: "All", count: 128 },
  { value: "active", label: "Active", count: 84, color: "#10b981" },
  { value: "invited", label: "Invited", count: 23, color: "#0ea5e9" },
  { value: "pending", label: "Pending", count: 14, color: "#f59e0b" },
  { value: "inactive", label: "Inactive", count: 7, color: "#ef4444" },
];

export const funnel = [
  { label: "Visitors", value: 24800 },
  { label: "Leads", value: 9600 },
  { label: "Quotes sent", value: 4100 },
  { label: "Negotiation", value: 1900 },
  { label: "Won", value: 860 },
];

// Deterministic pseudo-random activity for the heatmap
export const heatmap = Array.from({ length: 7 * 26 }, (_, i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  const r = x - Math.floor(x);
  return r < 0.25 ? 0 : Math.round(r * 12 * (i % 7 === 0 || i % 7 === 6 ? 0.4 : 1));
});
