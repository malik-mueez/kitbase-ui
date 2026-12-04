import { useRef, useState } from "react";
import {
  adminPresets, AdminShell, AiChat, DataGrid, PromptInput, StatusTag, CalendarApp, ChatApp, CommandPalette, CookieBanner, defaultAdminSettings, EmailApp, FileManager, InvoiceBuilder, KanbanApp, Lightbox,
  MegaMenu, NotificationsCenter, RichTextEditor, SettingsPage, ThemeCustomizer, Tour, type AdminSettings, type CommandItem, type GridColumn, type MegaMenuItem,
} from "../lib";
import { diff, el } from "./codegen";
import type { ComponentEntry, Values } from "./registry";

const s = (v: Values, k: string) => String(v[k] ?? "");

/* ── Apps ── */
const app = (id: string, name: string, comp: string, Comp: () => React.ReactNode, description: string, previewHeight = 760): ComponentEntry => ({
  id, name, category: "Apps", description, typeName: id === "app-calendar" ? "CalendarAppProps" : "AppScreenProps", imports: [comp], sourceFile: "blocks/Apps", bare: true, previewHeight,
  controls: [], render: () => <Comp />, code: () => el(comp, {}),
});

/* ── Sample data for advanced components ── */
const commands: CommandItem[] = [
  { id: "new-deal", label: "Create deal", group: "Actions", icon: "plus", shortcut: "N" },
  { id: "new-invoice", label: "New invoice", group: "Actions", icon: "receipt", shortcut: "I" },
  { id: "send-offer", label: "Send offer", group: "Actions", icon: "send" },
  { id: "go-dash", label: "Dashboard", group: "Navigate", icon: "home", shortcut: "G D" },
  { id: "go-listings", label: "Listings", group: "Navigate", icon: "layers", shortcut: "G L" },
  { id: "go-chat", label: "Deals chat", group: "Navigate", icon: "message" },
  { id: "theme", label: "Toggle dark mode", group: "Settings", icon: "moon", shortcut: "⌘⇧L" },
  { id: "logout", label: "Log out", group: "Settings", icon: "logout" },
];
const HUES = [[210, 260], [20, 340], [150, 190], [40, 10], [270, 300], [190, 220], [330, 20], [90, 150]];
const images = HUES.map(([a, b], i) => ({
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${a} 80% 60%)"/><stop offset="1" stop-color="hsl(${b} 70% 35%)"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="${560 - i * 30}" cy="${180 + i * 20}" r="${90 + i * 8}" fill="white" opacity=".18"/></svg>`)}`,
  alt: `Artwork ${i + 1}`, caption: ["Rotterdam warehouse", "Solar farm, Sindh", "Mono 450W close-up", "Sunset install", "Inverter room", "Rooftop array", "Night storage", "Team offsite"][i],
}));
const megaItems: MegaMenuItem[] = [
  { label: "Products", columns: [
    { title: "Platform", links: [{ label: "Dashboards", description: "Six ready templates", icon: "chart" }, { label: "Landing pages", description: "Scroll stories", icon: "layers", badge: "New" }, { label: "Apps", description: "Chat, mail, kanban", icon: "grid" }] },
    { title: "Build", links: [{ label: "Components", description: "100+ primitives", icon: "box" }, { label: "Motion", description: "FX & scroll", icon: "zap" }, { label: "Theming", description: "Tokens & presets", icon: "sliders" }] },
  ], feature: { title: "Kitebase Pro", text: "Every template, Figma-ready tokens and lifetime updates.", cta: "See pricing" } },
  { label: "Resources", columns: [{ title: "Learn", links: [{ label: "Docs", icon: "file" }, { label: "Changelog", icon: "refresh" }, { label: "Showcase", icon: "star" }] }, { title: "Community", links: [{ label: "Discord", icon: "message" }, { label: "GitHub", icon: "globe" }] }] },
  { label: "Pricing", href: "#" },
];

function TourDemo({ variant }: { variant: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} className="w-full max-w-2xl space-y-4 font-sans">
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4">
        <b className="font-display text-[var(--ui-heading)]" data-tour="brand">Kitebase</b>
        <input data-tour="search" placeholder="Search…" aria-label="Search" className="h-9 flex-1 rounded-md border border-[var(--ui-border)] px-3 text-sm" />
        <button type="button" data-tour="create" className="rounded-md bg-primary px-3 py-2 text-sm text-white">Create deal</button>
      </div>
      <div data-tour="stats" className="grid grid-cols-3 gap-3">{["Revenue", "Deals", "Offers"].map((k) => <div key={k} className="rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] p-4"><p className="text-xs text-[var(--ui-text-secondary)]">{k}</p><b className="text-xl text-[var(--ui-heading)]">{k === "Revenue" ? "$48k" : 128}</b></div>)}</div>
      <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-[var(--ui-accent)] px-5 py-2.5 text-sm font-semibold text-white">Start tour</button>
      <Tour open={open} onClose={() => setOpen(false)} root={root.current} variant={variant as never} steps={[
        { target: "[data-tour=brand]", title: "Welcome to Kitebase 👋", content: "A 30-second tour of your workspace." },
        { target: "[data-tour=search]", title: "Search anything", content: "Find deals, invoices and people. Press ⌘K from anywhere." },
        { target: "[data-tour=create]", title: "Create a deal", content: "List a product and start receiving offers." },
        { target: "[data-tour=stats]", title: "Your numbers", content: "Live KPIs update as deals close." },
      ]} />
    </div>
  );
}

function PaletteDemo({ variant, inline }: { variant: string; inline: boolean }) {
  const [last, setLast] = useState<string>();
  const items = commands.map((c) => ({ ...c, onSelect: () => setLast(c.label) }));
  return (
    <div className="flex w-full flex-col items-center gap-4 font-sans">
      {!inline && <p className="text-sm text-[var(--ui-text-secondary)]">Click inside the preview, then press <kbd className="rounded border border-[var(--ui-border)] px-1.5">Ctrl / ⌘ + K</kbd></p>}
      <CommandPalette items={items} variant={variant as never} inline={inline} />
      {last && <p className="text-sm">Selected: <b>{last}</b></p>}
    </div>
  );
}

function CustomizerDemo({ preset }: { preset: string }) {
  const [settings, setSettings] = useState<AdminSettings>({ ...defaultAdminSettings, preset: preset as AdminSettings["preset"] });
  const [open, setOpen] = useState(true);
  return (
    <div className="relative">
      <AdminShell {...settings} title="Theme customizer" headerExtra={<button type="button" onClick={() => setOpen(true)} className="rounded-md bg-primary px-3 py-1.5 text-sm text-white">Customize</button>}>
        <div className="grid gap-4 sm:grid-cols-3">{["Layout", "Theme", "Scheme"].map((k, i) => <div key={k} className="rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-5"><p className="text-xs text-[var(--ui-text-secondary)]">{k}</p><b className="font-display text-lg text-[var(--ui-heading)]">{[settings.layout, adminPresets[settings.preset].label, settings.scheme][i]}</b></div>)}</div>
        <p className="mt-6 text-sm text-[var(--ui-text-secondary)]">Every change in the drawer updates this shell live. Wire <code>value</code> / <code>onChange</code> to your own state or storage.</p>
      </AdminShell>
      <ThemeCustomizer open={open} onClose={() => setOpen(false)} value={settings} onChange={setSettings} />
    </div>
  );
}

/* ── Data grid sample: 10,000 rows ── */
type Deal = { id: number; company: string; owner: string; region: string; stage: string; amount: number; units: number };
const OWNERS = ["Malik Mueez", "Daniel Ortiz", "Mei Lin", "Omar Farooq", "Leo Brandt"];
const STAGES = ["Lead", "Quoted", "Negotiation", "Won", "Lost"];
const STAGE_TONE = { Lead: "neutral", Quoted: "info", Negotiation: "warning", Won: "success", Lost: "danger" } as const;
const deals: Deal[] = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1, company: `${["Helio", "Brightline", "Nova", "Sunpeak", "Volt", "GreenGrid"][i % 6]} ${["Energy", "Traders", "Solar", "Power"][i % 4]} #${1000 + i}`,
  owner: OWNERS[(i * 7) % 5], region: ["North", "South", "East", "West", "Central"][(i * 3) % 5], stage: STAGES[(i * 11) % 5], amount: 500 + ((i * 7919) % 49500), units: 10 + ((i * 131) % 990),
}));
const dealCols: GridColumn<Deal>[] = [
  { key: "company", title: "Company", width: 220, pinned: true, editable: true },
  { key: "owner", title: "Owner", width: 150 },
  { key: "region", title: "Region", width: 120 },
  { key: "stage", title: "Stage", width: 140, render: (v) => <StatusTag tone={STAGE_TONE[v as keyof typeof STAGE_TONE]}>{String(v)}</StatusTag> },
  { key: "units", title: "Units", width: 110, align: "right", type: "number", editable: true },
  { key: "amount", title: "Amount", width: 130, align: "right", type: "number", editable: true, render: (v) => `$${Number(v).toLocaleString()}` },
];

export const appsEntries: ComponentEntry[] = [
  {
    id: "data-grid", name: "Data grid", category: "Data",
    description: "10,000 rows, rendering only what's visible. Sort, search, group with collapsible groups, drag headers to reorder, drag edges to resize, pin columns, double-click to edit, select rows, bulk delete and export to CSV.",
    typeName: "DataGridProps", imports: ["DataGrid"], sourceFile: "components/DataGrid", bare: true, previewHeight: 640,
    controls: [{ type: "select", name: "density", options: ["compact", "default", "comfortable"], default: "default" }, { type: "select", name: "groupBy", label: "group by", options: ["none", "stage", "owner", "region"], default: "none" }, { type: "boolean", name: "striped", default: false }],
    render: (v) => <div className="p-4"><DataGrid key={s(v, "groupBy") + s(v, "density")} rows={deals} columns={dealCols} density={s(v, "density") as never} groupBy={s(v, "groupBy") === "none" ? undefined : (s(v, "groupBy") as never)} striped={Boolean(v.striped)} height={460} exportName="deals" /></div>,
    code: (v) => el("DataGrid", { rows: { expr: "deals" }, columns: { expr: "columns" }, ...diff({ density: s(v, "density") }, { density: "default" }), groupBy: s(v, "groupBy") === "none" ? undefined : s(v, "groupBy"), striped: Boolean(v.striped) || undefined, onRowsChange: { expr: "(rows) => save(rows)" } }),
  },
  {
    id: "ai-chat", name: "AI chat", category: "AI",
    description: "A complete assistant screen: suggestions, streaming Markdown (code blocks with copy, lists, quotes), tool-call cards, thinking steps, stop and regenerate, file attachments, a model picker and chat history. Pass onAsk to connect your own model.",
    typeName: "AiChatProps", imports: ["AiChat"], sourceFile: "blocks/AiChat", bare: true, previewHeight: 760,
    controls: [{ type: "select", name: "variant", label: "messages", options: ["bubbles", "flat"], default: "bubbles" }, { type: "select", name: "inputVariant", label: "input", options: ["card", "pill"], default: "card" }, { type: "select", name: "thinking", options: ["steps", "dots", "shimmer"], default: "steps" }, { type: "boolean", name: "sidebar", default: true }],
    render: (v) => <AiChat variant={s(v, "variant") as never} inputVariant={s(v, "inputVariant") as never} thinking={s(v, "thinking") as never} sidebar={Boolean(v.sidebar)} />,
    code: (v) => el("AiChat", { ...diff({ variant: s(v, "variant"), inputVariant: s(v, "inputVariant"), thinking: s(v, "thinking") }, { variant: "bubbles", inputVariant: "card", thinking: "steps" }), sidebar: v.sidebar ? undefined : false, onAsk: { expr: 'async (prompt, history) => (await fetch("/api/chat", { method: "POST", body: JSON.stringify({ history }) })).text()' } }),
  },
  {
    id: "prompt-input", name: "Prompt input", category: "AI",
    description: "Auto-growing prompt box: Enter to send, Shift+Enter for a new line, file chips, model picker, and a send button that becomes stop while busy.",
    typeName: "PromptInputProps", imports: ["PromptInput"], sourceFile: "blocks/AiChat", previewHeight: 320,
    controls: [{ type: "select", name: "variant", options: ["card", "pill"], default: "card" }, { type: "boolean", name: "busy", default: false }],
    render: (v) => <div className="w-full max-w-2xl"><PromptInput onSend={() => {}} busy={Boolean(v.busy)} variant={s(v, "variant") as never} models={["Claude Opus 5.5", "Claude Sonnet 5.5"]} model="Claude Opus 5.5" /></div>,
    code: (v) => el("PromptInput", { onSend: { expr: "(text, files) => send(text, files)" }, ...diff({ variant: s(v, "variant") }, { variant: "card" }), busy: Boolean(v.busy) || undefined }),
  },

  {
    id: "theme-customizer", name: "Theme customizer", category: "Customizer",
    description: "The customizer on its own: a right-side drawer with wireframe previews for layout (vertical, horizontal, two column, semi box, icon rail), 11 theme presets, light / dark scheme, fluid / boxed width, topbar colour, sidebar size and the sidebar user card. Controlled with value / onChange, so it works with any AdminShell.",
    typeName: "ThemeCustomizerProps", imports: ["AdminShell", "ThemeCustomizer", "defaultAdminSettings"], sourceFile: "blocks/Customizer", bare: true, previewHeight: 860,
    controls: [{ type: "select", name: "preset", label: "start preset", options: Object.keys(adminPresets), default: "default" }],
    render: (v) => <CustomizerDemo key={s(v, "preset")} preset={s(v, "preset")} />,
    preamble: () => `const [settings, setSettings] = useState({ ...defaultAdminSettings, preset: "${"default"}" });\nconst [open, setOpen] = useState(false);`,
    code: () => `<>\n  <AdminShell {...settings} headerExtra={<button onClick={() => setOpen(true)}>Customize</button>}>…</AdminShell>\n  <ThemeCustomizer open={open} onClose={() => setOpen(false)} value={settings} onChange={setSettings} />\n</>`,
  },
  app("app-calendar", "Calendar", "CalendarApp", () => <CalendarApp />, "Month / week calendar with drag-and-drop events, double-click to add, today highlight and a side list."),
  app("app-chat", "Chat", "ChatApp", ChatApp, "Messenger with contact list, presence dots, unread badges, typing indicator, read ticks and an auto reply."),
  app("app-kanban", "Kanban", "KanbanApp", KanbanApp, "Sprint board: drag cards between columns, add tasks, tags, due dates and assignees."),
  app("app-email", "Email", "EmailApp", EmailApp, "Three-pane inbox: folders, message list with unread state, reading pane with attachments, star and reply."),
  app("app-files", "File manager", "FileManager", FileManager, "Folders, grid / list views with multi-select and a storage donut."),
  app("app-settings", "Settings", "SettingsPage", SettingsPage, "Settings with six tabs: profile, account, notification switches, billing, team roles and security."),
  app("app-notifications", "Notifications", "NotificationsCenter", NotificationsCenter, "Notification centre with tabs, unread dots, mark all read and dismiss on hover.", 620),
  app("app-invoice-builder", "Invoice builder", "InvoiceBuilder", InvoiceBuilder, "Editable line items with live subtotal, tax, discount and total."),

  /* ── Advanced components ── */
  {
    id: "command-palette", name: "Command palette", category: "Advanced",
    description: "⌘K / Ctrl+K launcher with grouped results, fuzzy filter, keyboard navigation (↑ ↓ ↵ Esc), shortcuts and ARIA combobox roles. Three looks.",
    typeName: "CommandPaletteProps", imports: ["CommandPalette"], sourceFile: "components/Advanced", previewHeight: 560,
    controls: [{ type: "select", name: "variant", options: ["default", "spotlight", "minimal"], default: "default" }, { type: "boolean", name: "inline", label: "show inline", default: true }],
    render: (v) => <PaletteDemo key={String(v.inline)} variant={s(v, "variant")} inline={Boolean(v.inline)} />,
    code: (v) => el("CommandPalette", { items: { expr: "commands" }, ...diff({ variant: s(v, "variant") }, { variant: "default" }) }),
  },
  {
    id: "lightbox", name: "Lightbox gallery", category: "Advanced",
    description: "Image gallery with a full-screen viewer: arrows and keyboard, click to zoom, thumbnail strip and captions. Grid, masonry or carousel.",
    typeName: "LightboxProps", imports: ["Lightbox"], sourceFile: "components/Advanced", previewHeight: 620,
    controls: [{ type: "select", name: "layout", options: ["grid", "masonry", "carousel"], default: "grid" }, { type: "select", name: "columns", options: ["2", "3", "4"], default: "3" }],
    render: (v) => <div className="w-full max-w-4xl"><Lightbox images={images} layout={s(v, "layout") as never} columns={Number(s(v, "columns")) as never} /></div>,
    code: (v) => el("Lightbox", { images: { expr: "images" }, ...diff({ layout: s(v, "layout") }, { layout: "grid" }), columns: s(v, "columns") === "3" ? undefined : { expr: s(v, "columns") } }),
  },
  {
    id: "tour", name: "Onboarding tour", category: "Advanced",
    description: "Step-by-step product tour that highlights elements by CSS selector: a spotlight cut-out or a pulsing beacon, with progress dots and back / next.",
    typeName: "TourProps", imports: ["Tour"], sourceFile: "components/Advanced", previewHeight: 480,
    controls: [{ type: "select", name: "variant", options: ["spotlight", "card"], default: "spotlight" }],
    render: (v) => <TourDemo variant={s(v, "variant")} />,
    code: (v) => el("Tour", { open: { expr: "open" }, onClose: { expr: "() => setOpen(false)" }, steps: { expr: '[{ target: "#search", title: "Search", content: "Find anything" }]' }, ...diff({ variant: s(v, "variant") }, { variant: "spotlight" }) }),
  },
  {
    id: "cookie-banner", name: "Cookie banner", category: "Advanced",
    description: "GDPR-style consent with accept, reject and per-category choices; remembers the decision in localStorage. Corner card, full-width bar or modal.",
    typeName: "CookieBannerProps", imports: ["CookieBanner"], sourceFile: "components/Advanced", bare: true, previewHeight: 520,
    controls: [{ type: "select", name: "variant", options: ["card", "bar", "modal"], default: "card" }],
    render: (v) => <div className="relative h-[520px] bg-[var(--ui-bg-layout)]"><CookieBanner key={s(v, "variant")} variant={s(v, "variant") as never} forceShow /></div>,
    code: (v) => el("CookieBanner", { ...diff({ variant: s(v, "variant") }, { variant: "card" }), onDecision: { expr: "(choice) => saveConsent(choice)" } }),
  },
  {
    id: "rich-text", name: "Rich text editor", category: "Advanced",
    description: "Dependency-free editor: bold, italic, underline, strike, heading, quote, lists, links, active-state toolbar and word count. Classic toolbar, a floating bubble on selection, or minimal.",
    typeName: "RichTextEditorProps", imports: ["RichTextEditor"], sourceFile: "components/Advanced", previewHeight: 420,
    controls: [{ type: "select", name: "variant", options: ["classic", "bubble", "minimal"], default: "classic" }],
    render: (v) => <div className="w-full max-w-2xl"><RichTextEditor key={s(v, "variant")} variant={s(v, "variant") as never} /></div>,
    code: (v) => el("RichTextEditor", { ...diff({ variant: s(v, "variant") }, { variant: "classic" }), onChange: { expr: "(html) => setBody(html)" } }),
  },
  {
    id: "mega-menu", name: "Mega menu", category: "Advanced",
    description: "Marketing nav with multi-column dropdown panels, icon links, badges and a featured promo card. Opens on hover (with a grace delay) or click; Esc closes.",
    typeName: "MegaMenuProps", imports: ["MegaMenu"], sourceFile: "components/Advanced", bare: true, previewHeight: 460,
    controls: [{ type: "select", name: "variant", options: ["light", "dark", "glass"], default: "light" }, { type: "select", name: "trigger", options: ["hover", "click"], default: "hover" }],
    render: (v) => <div className="min-h-[460px] bg-[var(--ui-bg-layout)]"><MegaMenu items={megaItems} variant={s(v, "variant") as never} trigger={s(v, "trigger") as never} /></div>,
    code: (v) => el("MegaMenu", { items: { expr: "menu" }, ...diff({ variant: s(v, "variant"), trigger: s(v, "trigger") }, { variant: "light", trigger: "hover" }) }),
  },
];
