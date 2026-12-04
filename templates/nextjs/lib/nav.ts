import type { PortalNavGroup } from "kitebase";

/** Sidebar menu. Each item id is also its route: /dashboard, /deals… */
export const nav: PortalNavGroup[] = [
  { items: [{ id: "dashboard", label: "Dashboard", icon: "home" }] },
  {
    label: "Work", icon: "briefcase",
    items: [
      { id: "deals", label: "Deals", icon: "briefcase", badge: "10k" },
      { id: "assistant", label: "AI assistant", icon: "zap", badge: "New" },
    ],
  },
  { label: "Account", icon: "settings", items: [{ id: "settings", label: "Settings", icon: "settings" }] },
];
