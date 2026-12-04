import { adminPresets, AuthPage, DashboardTemplate, dashboardTemplates, FaqPage, InvoicePage, PricingPage, ProfilePage, StatusPage, TeamPage, TimelinePage } from "../lib";
import { diff, el } from "./codegen";
import type { ComponentEntry, Values } from "./registry";

const s = (v: Values, k: string) => String(v[k] ?? "");
const b = (v: Values, k: string) => Boolean(v[k]);

/** One entry per page template: a `variant` select plus whatever else the page offers */
function simplePage(id: string, name: string, comp: string, Comp: (p: { variant?: never; className?: string }) => React.ReactNode, variants: string[], description: string): ComponentEntry {
  return {
    id, name, category: "Pages", description, typeName: `${comp}Props`, imports: [comp], sourceFile: "blocks/Pages", bare: true, previewHeight: 820,
    controls: [{ type: "select", name: "variant", options: variants, default: variants[0] }],
    render: (v, cls) => <Comp variant={s(v, "variant") as never} className={cls} />,
    code: (v, cls) => el(comp, { ...diff({ variant: s(v, "variant") }, { variant: variants[0] }), className: cls }),
  };
}

export const pagesEntries: ComponentEntry[] = [
  {
    id: "dashboard-templates", name: "Dashboards", category: "Dashboard",
    description: "Six ready dashboards with a live Theme Customizer (gear icon in the header): 5 layouts (vertical, horizontal, two column, semi box, icon rail), 11 theme presets, light / dark scheme, fluid / boxed width, topbar colour, sidebar size and the sidebar user card. Choices can be saved to localStorage.",
    typeName: "DashboardTemplateProps", imports: ["DashboardTemplate"], sourceFile: "blocks/Dashboards", bare: true, previewHeight: 900,
    controls: [
      { type: "select", name: "template", options: dashboardTemplates, default: "sales" },
      { type: "select", name: "layout", options: ["floating", "classic", "rail", "horizontal", "twoColumn"], default: "floating" },
      { type: "select", name: "preset", label: "theme", options: Object.keys(adminPresets), default: "default" },
      { type: "boolean", name: "customizerOpen", label: "open customizer", default: true },
      { type: "select", name: "statVariant", label: "KPI cards", options: ["default", "filled", "gradient", "outline", "compact"], default: "default" },
      { type: "boolean", name: "loading", default: false },
    ],
    render: (v, cls) => <DashboardTemplate key={s(v, "layout") + s(v, "preset") + b(v, "customizerOpen")} template={s(v, "template") as never} layout={s(v, "layout") as never} preset={s(v, "preset") as never} customizerOpen={b(v, "customizerOpen")} statVariant={s(v, "statVariant") as never} loading={b(v, "loading")} className={cls} />,
    code: (v, cls) => el("DashboardTemplate", {
      ...diff({ template: s(v, "template"), layout: s(v, "layout"), preset: s(v, "preset"), statVariant: s(v, "statVariant") }, { template: "sales", layout: "floating", preset: "default", statVariant: "default" }), storageKey: "admin.theme",
      loading: b(v, "loading") || undefined, className: cls,
    }),
  },
  {
    id: "auth-page", name: "Authentication", category: "Pages",
    description: "Sign in, sign up, forgot password, lock screen and two-step verification, each in four layouts: split with a brand panel, centered card, cover hero and minimal.",
    typeName: "AuthPageProps", imports: ["AuthPage"], sourceFile: "blocks/Pages", bare: true, previewHeight: 820,
    controls: [
      { type: "select", name: "mode", options: ["signin", "signup", "forgot", "lock", "twoStep"], default: "signin" },
      { type: "select", name: "layout", options: ["split", "centered", "cover", "minimal"], default: "split" },
    ],
    render: (v, cls) => <AuthPage mode={s(v, "mode") as never} layout={s(v, "layout") as never} className={cls} />,
    code: (v, cls) => el("AuthPage", { ...diff({ mode: s(v, "mode"), layout: s(v, "layout") }, { mode: "signin", layout: "split" }), onSubmit: { expr: "(values) => login(values)" }, className: cls }),
  },
  {
    id: "status-page", name: "Error & status", category: "Pages",
    description: "404, 500, offline, maintenance and coming soon (with countdown and email capture), as big-number art, a minimal icon or a full navy brand page.",
    typeName: "StatusPageProps", imports: ["StatusPage"], sourceFile: "blocks/Pages", bare: true, previewHeight: 700,
    controls: [
      { type: "select", name: "kind", options: ["404", "500", "offline", "maintenance", "comingSoon"], default: "404" },
      { type: "select", name: "variant", options: ["illustrated", "minimal", "brand"], default: "illustrated" },
    ],
    render: (v, cls) => <StatusPage kind={s(v, "kind") as never} variant={s(v, "variant") as never} className={cls} />,
    code: (v, cls) => el("StatusPage", { ...diff({ kind: s(v, "kind"), variant: s(v, "variant") }, { kind: "404", variant: "illustrated" }), className: cls }),
  },
  simplePage("pricing-page", "Pricing", "PricingPage", PricingPage as never, ["cards", "highlight", "compare"], "Plans with a monthly / yearly switch: plain cards, a raised navy “most popular” card, or a feature comparison table."),
  simplePage("profile-page", "Profile", "ProfilePage", ProfilePage as never, ["cover", "sidebar"], "User profile with tabs, about, completion and projects: a cover-banner header or a sticky profile card on the side."),
  simplePage("invoice-page", "Invoice", "InvoicePage", InvoicePage as never, ["classic", "modern"], "Printable invoice with line items, tax, discount and total: a light classic sheet or a navy header with orange total."),
  simplePage("faq-page", "FAQs", "FaqPage", FaqPage as never, ["accordion", "grid", "split"], "Searchable FAQs as a separated accordion, an icon card grid, or a split heading + list layout."),
  simplePage("team-page", "Team", "TeamPage", TeamPage as never, ["grid", "cards", "list"], "Team members with presence dots, project / task counts and actions: avatar grid, banner cards or a dense list."),
  simplePage("timeline-page", "Timeline", "TimelinePage", TimelinePage as never, ["center", "left", "cards"], "Activity timeline: alternating centre line, single left rail, or colour-edged cards."),
];
