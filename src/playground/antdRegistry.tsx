import {
  Affix, Anchor, AutoComplete, Button, Calendar, Carousel, Cascader, ColorPicker, Countdown, FloatButton, Layout, Masonry, Mentions, Menu, notification, QRCode, Splitter,
  Statistic, Timeline, Transfer, Tree, TreeSelect, Watermark, type CascaderOption, type MenuNode, type TreeNode, type TimelineItem, type TransferItem,
} from "../lib";
import { diff, el, toJs } from "./codegen";
import type { ComponentEntry, Values } from "./registry";

/* antd parity: every component from ant.design/components/overview that the kit was missing. */

const s = (v: Values, k: string) => String(v[k] ?? "");
const b = (v: Values, k: string) => v[k] === true;
const n = (v: Values, k: string) => Number(v[k] ?? 0);
const decl = (name: string, type: string, value: unknown) => (ts: boolean) => `const ${name}${ts && type ? `: ${type}` : ""} = ${toJs(value)};`;

/* ── Sample data ── */
const cities = ["Lahore", "Karachi", "Islamabad", "London", "Dubai", "Istanbul", "Toronto", "Tokyo", "Berlin", "New York"];
const regions: CascaderOption[] = [
  { value: "pk", label: "Pakistan", children: [{ value: "pb", label: "Punjab", children: [{ value: "lhr", label: "Lahore" }, { value: "fsd", label: "Faisalabad" }] }, { value: "sd", label: "Sindh", children: [{ value: "khi", label: "Karachi" }] }] },
  { value: "ae", label: "UAE", children: [{ value: "dxb", label: "Dubai" }, { value: "auh", label: "Abu Dhabi" }] },
];
const people = [{ value: "malik", label: "Malik Mueez" }, { value: "mei", label: "Mei Lin" }, { value: "omar", label: "Omar Farooq" }, { value: "sara", label: "Sara Khan" }];
const permissions: TransferItem[] = ["View deals", "Edit deals", "Delete deals", "Export CSV", "Manage team", "Billing"].map((t, i) => ({ key: `p${i}`, title: t, disabled: i === 5 }));
const files: TreeNode[] = [
  { key: "src", title: "src", children: [{ key: "lib", title: "lib", children: [{ key: "btn", title: "Button.tsx" }, { key: "tbl", title: "Table.tsx" }] }, { key: "app", title: "App.tsx" }] },
  { key: "docs", title: "docs", children: [{ key: "readme", title: "README.md" }, { key: "log", title: "CHANGELOG.md" }] },
];
const events: TimelineItem[] = [
  { label: "09:12", children: "Deal created by Malik Mueez", color: "blue" },
  { label: "10:40", children: "Quote sent to Helio Energy", color: "orange" },
  { label: "14:05", children: "Contract signed", color: "green" },
  { label: "16:30", children: "Payment failed, retrying", color: "red" },
];
const navItems: MenuNode[] = [
  { key: "dash", label: "Dashboard", icon: "home" },
  { key: "sales", label: "Sales", icon: "chart", children: [{ key: "deals", label: "Deals" }, { key: "quotes", label: "Quotes" }, { key: "invoices", label: "Invoices" }] },
  { key: "team", label: "Team", icon: "users", children: [{ key: "members", label: "Members" }, { key: "roles", label: "Roles" }] },
  { key: "d1", type: "divider" },
  { key: "g", label: "Account", type: "group", children: [{ key: "settings", label: "Settings", icon: "settings" }, { key: "logout", label: "Log out", icon: "logout", danger: true }] },
];
const sections = [{ key: "intro", href: "#intro", title: "Introduction" }, { key: "usage", href: "#usage", title: "Usage", children: [{ key: "props", href: "#props", title: "Props" }] }, { key: "faq", href: "#faq", title: "FAQ" }];
const slideColors = ["#155dfc", "#fa8c15", "#10b981", "#a855f7"];
const heights = [120, 180, 90, 150, 200, 110, 160, 130, 95];

const field = (id: string, name: string, imp: string, description: string, controls: ComponentEntry["controls"], render: ComponentEntry["render"], code: ComponentEntry["code"], extra: Partial<ComponentEntry> = {}): ComponentEntry => ({
  id, name, category: "Forms", description, typeName: `${imp}Props`, imports: [imp], sourceFile: "components/DataEntry", controls, render, code, ...extra,
});
const disp = (id: string, name: string, category: ComponentEntry["category"], imp: string, description: string, controls: ComponentEntry["controls"], render: ComponentEntry["render"], code: ComponentEntry["code"], extra: Partial<ComponentEntry> = {}): ComponentEntry => ({
  id, name, category, description, typeName: `${imp}Props`, imports: [imp], sourceFile: "components/Display", controls, render, code, ...extra,
});
const w = (node: React.ReactNode, width = "max-w-sm") => <div className={`w-full ${width}`}>{node}</div>;

export const antdEntries: ComponentEntry[] = [
  /* ── Data entry ── */
  field("autocomplete", "AutoComplete", "AutoComplete", "Text input with suggestions; matches are highlighted and the keyboard moves through them.",
    [{ type: "text", name: "placeholder", default: "Search a city…" }, { type: "boolean", name: "highlight", default: true }],
    (v, cls) => w(<AutoComplete options={cities} placeholder={s(v, "placeholder")} highlight={b(v, "highlight")} className={cls} />),
    (v, cls) => el("AutoComplete", { options: { expr: "cities" }, placeholder: s(v, "placeholder"), highlight: b(v, "highlight") ? undefined : { expr: "false" }, className: cls }),
    { preamble: (_v, ts) => decl("cities", "string[]", cities)(ts) }),
  field("cascader", "Cascader", "Cascader", "Pick a value from nested levels, like country / province / city.",
    [{ type: "text", name: "placeholder", default: "Select a region" }, { type: "text", name: "separator", default: " / " }],
    (v, cls) => w(<Cascader options={regions} placeholder={s(v, "placeholder")} separator={s(v, "separator")} className={cls} />),
    (v, cls) => el("Cascader", { options: { expr: "regions" }, placeholder: s(v, "placeholder"), ...diff({ separator: s(v, "separator") }, { separator: " / " }), onChange: { expr: "(path, labels) => console.log(labels)" }, className: cls }),
    { preamble: (_v, ts) => decl("regions", "CascaderOption[]", regions)(ts), typeImports: ["CascaderOption"] }),
  field("color-picker", "ColorPicker", "ColorPicker", "Saturation panel, hue slider, hex input and presets. Opens as a popover or renders inline.",
    [{ type: "boolean", name: "inline", default: false }, { type: "boolean", name: "showText", default: true }, { type: "text", name: "defaultValue", default: "#155dfc" }],
    (v, cls) => <ColorPicker key={s(v, "defaultValue")} inline={b(v, "inline")} showText={b(v, "showText")} defaultValue={s(v, "defaultValue")} className={cls} />,
    (v, cls) => el("ColorPicker", { inline: b(v, "inline"), showText: b(v, "showText"), defaultValue: s(v, "defaultValue"), onChange: { expr: "(hex) => console.log(hex)" }, className: cls })),
  field("mentions", "Mentions", "Mentions", "Textarea that suggests people when you type @.",
    [{ type: "text", name: "prefix", default: "@" }, { type: "text", name: "rows", default: "3" }],
    (v, cls) => w(<Mentions options={people} prefix={s(v, "prefix") || "@"} rows={n(v, "rows")} className={cls} />, "max-w-md"),
    (v, cls) => el("Mentions", { options: { expr: "people" }, ...diff({ prefix: s(v, "prefix"), rows: n(v, "rows") }, { prefix: "@", rows: 3 }), className: cls }),
    { preamble: (_v, ts) => decl("people", "", people)(ts) }),
  field("transfer", "Transfer", "Transfer", "Move items between two searchable lists, e.g. granting permissions.",
    [{ type: "boolean", name: "showSearch", default: true }],
    (v, cls) => <Transfer dataSource={permissions} defaultTargetKeys={["p0"]} showSearch={b(v, "showSearch")} className={cls} />,
    (v, cls) => el("Transfer", { dataSource: { expr: "permissions" }, defaultTargetKeys: { expr: '["p0"]' }, showSearch: b(v, "showSearch") ? undefined : { expr: "false" }, className: cls }),
    { preamble: (_v, ts) => decl("permissions", "TransferItem[]", permissions)(ts), typeImports: ["TransferItem"] }),
  field("tree-select", "TreeSelect", "TreeSelect", "Select one or many values from a tree in a dropdown.",
    [{ type: "boolean", name: "multiple", default: true }, { type: "text", name: "placeholder", default: "Choose files" }],
    (v, cls) => w(<TreeSelect key={String(v.multiple)} data={files} multiple={b(v, "multiple")} placeholder={s(v, "placeholder")} className={cls} />),
    (v, cls) => el("TreeSelect", { data: { expr: "files" }, multiple: b(v, "multiple"), placeholder: s(v, "placeholder"), className: cls }),
    { preamble: (_v, ts) => decl("files", "TreeNode[]", files)(ts), typeImports: ["TreeNode"] }),

  /* ── Data display ── */
  field("tree", "Tree", "Tree", "Expandable hierarchy with optional checkboxes (parents check all children) and guide lines.",
    [{ type: "boolean", name: "checkable", default: true }, { type: "boolean", name: "showLine", default: false }, { type: "boolean", name: "defaultExpandAll", default: true }],
    (v, cls) => w(<Tree key={String(v.defaultExpandAll)} data={files} checkable={b(v, "checkable")} showLine={b(v, "showLine")} defaultExpandAll={b(v, "defaultExpandAll")} className={cls} />, "max-w-xs"),
    (v, cls) => el("Tree", { data: { expr: "files" }, checkable: b(v, "checkable"), showLine: b(v, "showLine"), defaultExpandAll: b(v, "defaultExpandAll"), className: cls }),
    { category: "Data", preamble: (_v, ts) => decl("files", "TreeNode[]", files)(ts), typeImports: ["TreeNode"] }),
  disp("calendar", "Calendar", "Display", "Calendar", "Month view to pick a day, with your own content in each cell (events, badges).",
    [{ type: "boolean", name: "fullscreen", default: false }, { type: "boolean", name: "events", default: true }],
    (v, cls) => w(<Calendar fullscreen={b(v, "fullscreen")} className={cls} cellRender={b(v, "events") ? (d) => (d.getDate() % 6 === 0 ? <span className="block truncate rounded bg-primary/10 px-1 text-primary">Demo call</span> : null) : undefined} />, b(v, "fullscreen") ? "max-w-4xl" : "max-w-xs"),
    (v, cls) => el("Calendar", { fullscreen: b(v, "fullscreen") ? undefined : { expr: "false" }, onSelect: { expr: "(date) => console.log(date)" }, cellRender: b(v, "events") ? { expr: "(d) => d.getDate() % 6 === 0 && <span>Demo call</span>" } : undefined, className: cls })),
  disp("carousel", "Carousel", "Display", "Carousel", "Rotating slides with dots, arrows, swipe and autoplay (pauses on hover).",
    [{ type: "select", name: "effect", options: ["slide", "fade"], default: "slide" }, { type: "boolean", name: "autoplay", default: true }, { type: "boolean", name: "arrows", default: true }, { type: "select", name: "dotPosition", options: ["bottom", "top"], default: "bottom" }],
    (v, cls) => w(<Carousel effect={s(v, "effect") as never} autoplay={b(v, "autoplay")} arrows={b(v, "arrows")} dotPosition={s(v, "dotPosition") as never} className={cls}>
      {slideColors.map((c, i) => <div key={c} className="flex h-full items-center justify-center text-2xl font-semibold text-white" style={{ background: c }}>Slide {i + 1}</div>)}
    </Carousel>, "max-w-xl"),
    (v, cls) => el("Carousel", { ...diff({ effect: s(v, "effect"), dotPosition: s(v, "dotPosition") }, { effect: "slide", dotPosition: "bottom" }), autoplay: b(v, "autoplay"), arrows: b(v, "arrows") ? undefined : { expr: "false" }, className: cls },
      `{${JSON.stringify(slideColors)}.map((c, i) => (\n  <div key={c} style={{ background: c, height: "100%", color: "#fff", display: "grid", placeItems: "center" }}>Slide {i + 1}</div>\n))}`)),
  disp("qrcode", "QRCode", "Display", "QRCode", "QR code drawn as SVG by a built-in encoder (no dependency), with icon, expired and loading states.",
    [{ type: "text", name: "value", default: "https://kitebase.dev" }, { type: "text", name: "size", default: "160" }, { type: "text", name: "color", default: "#111827" }, { type: "select", name: "status", options: ["active", "loading", "expired"], default: "active" }, { type: "boolean", name: "bordered", default: true }],
    (v, cls) => <QRCode value={s(v, "value") || " "} size={n(v, "size")} color={s(v, "color")} status={s(v, "status") as never} bordered={b(v, "bordered")} onRefresh={() => {}} className={cls} />,
    (v, cls) => el("QRCode", { value: s(v, "value"), ...diff({ size: n(v, "size"), status: s(v, "status") }, { size: 160, status: "active" }), color: s(v, "color"), bordered: b(v, "bordered") ? undefined : { expr: "false" }, className: cls })),
  disp("statistic", "Statistic", "Display", "Statistic", "A labelled number with prefix, suffix, precision and thousands separators; Countdown ticks to a deadline.",
    [{ type: "text", name: "title", default: "Revenue this month" }, { type: "text", name: "value", default: "48250.5" }, { type: "text", name: "precision", default: "2" }, { type: "text", name: "prefix", default: "$" }, { type: "boolean", name: "countdown", default: true }],
    (v, cls) => (
      <div className={`flex flex-wrap gap-12 ${cls}`}>
        <Statistic title={s(v, "title")} value={n(v, "value")} precision={n(v, "precision")} prefix={s(v, "prefix")} />
        <Statistic title="Win rate" value={68.2} precision={1} suffix="%" valueStyle={{ color: "#10b981" }} />
        {b(v, "countdown") && <Countdown title="Offer ends in" value={Date.now() + 2 * 3600_000} format="HH:mm:ss" />}
      </div>
    ),
    (v, cls) => {
      const st = el("Statistic", { title: s(v, "title"), value: n(v, "value"), precision: n(v, "precision"), prefix: s(v, "prefix") });
      const cd = b(v, "countdown") ? `\n${el("Countdown", { title: "Offer ends in", value: { expr: "Date.now() + 2 * 3600_000" }, format: "HH:mm:ss", onFinish: { expr: '() => console.log("done")' } })}` : "";
      return el("div", { className: cls || undefined, style: { expr: '{ display: "flex", gap: 48 }' } }, st + cd);
    },
    { imports: ["Statistic", "Countdown"] }),
  disp("timeline", "Timeline", "Display", "Timeline", "Events in order, on the left, right or alternating, with colored dots and a pending step.",
    [{ type: "select", name: "mode", options: ["left", "right", "alternate"], default: "left" }, { type: "boolean", name: "pending", default: true }, { type: "boolean", name: "reverse", default: false }],
    (v, cls) => w(<Timeline items={events} mode={s(v, "mode") as never} pending={b(v, "pending") ? "Waiting for payment…" : undefined} reverse={b(v, "reverse")} className={cls} />, "max-w-lg"),
    (v, cls) => el("Timeline", { items: { expr: "events" }, ...diff({ mode: s(v, "mode") }, { mode: "left" }), pending: b(v, "pending") ? "Waiting for payment…" : undefined, reverse: b(v, "reverse"), className: cls }),
    { preamble: (_v, ts) => decl("events", "TimelineItem[]", events)(ts), typeImports: ["TimelineItem"] }),
  disp("watermark", "Watermark", "Display", "Watermark", "Repeating text over content, e.g. \"Confidential\" or the viewer's name.",
    [{ type: "text", name: "content", default: "Kitebase · Malik Mueez" }, { type: "text", name: "rotate", default: "-22" }, { type: "text", name: "fontSize", default: "14" }],
    (v, cls) => w(<Watermark content={s(v, "content")} rotate={n(v, "rotate")} fontSize={n(v, "fontSize")} className={cls}>
      <div className="h-64 rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface)] p-6 text-sm leading-6 text-[var(--ui-text)]"><b className="text-[var(--ui-heading)]">Q3 pricing proposal</b><p className="mt-2">Internal draft. Discounts above 15% need approval from the sales lead before they are sent to the customer.</p></div>
    </Watermark>, "max-w-xl"),
    (v, cls) => el("Watermark", { content: s(v, "content"), ...diff({ rotate: n(v, "rotate"), fontSize: n(v, "fontSize") }, { rotate: -22, fontSize: 14 }), className: cls }, "<div style={{ height: 260 }}>Confidential report</div>")),
  disp("masonry", "Masonry", "Layout", "Masonry", "Columns of uneven items that pack tightly, like Pinterest.",
    [{ type: "text", name: "columns", default: "3" }, { type: "text", name: "gap", default: "12" }],
    (v, cls) => w(<Masonry columns={n(v, "columns")} gap={n(v, "gap")} className={cls}>
      {heights.map((h, i) => <div key={i} className="flex items-center justify-center rounded-lg text-sm font-medium text-white" style={{ height: h, background: slideColors[i % 4] }}>{i + 1}</div>)}
    </Masonry>, "max-w-2xl"),
    (v, cls) => el("Masonry", { ...diff({ columns: n(v, "columns"), gap: n(v, "gap") }, { columns: 3, gap: 12 }), className: cls }, `{${JSON.stringify(heights)}.map((h, i) => (\n  <div key={i} style={{ height: h, background: "#155dfc", borderRadius: 8 }} />\n))}`)),
  disp("splitter", "Splitter", "Layout", "Splitter", "Resizable panels: drag the divider or use the arrow keys.",
    [{ type: "select", name: "layout", options: ["horizontal", "vertical"], default: "horizontal" }, { type: "text", name: "min", default: "15" }],
    (v, cls) => w(<Splitter key={s(v, "layout")} layout={s(v, "layout") as never} min={n(v, "min")} defaultSizes={[35, 65]} className={cls}>
      <div className="p-4 text-sm">Deals list</div><div className="p-4 text-sm">Deal details</div>
    </Splitter>, "max-w-2xl"),
    (v, cls) => el("Splitter", { ...diff({ layout: s(v, "layout") }, { layout: "horizontal" }), min: n(v, "min"), defaultSizes: { expr: "[35, 65]" }, className: cls }, "<div>Deals list</div>\n<div>Deal details</div>")),
  disp("layout", "Layout", "Layout", "Layout", "Page frame: Layout, Layout.Header, Layout.Sider (collapsible), Layout.Content and Layout.Footer.",
    [{ type: "boolean", name: "sider", default: true }, { type: "boolean", name: "collapsible", default: true }, { type: "select", name: "theme", options: ["dark", "light"], default: "dark" }],
    (v, cls) => (
      <Layout className={`h-[420px] w-full overflow-hidden rounded-xl border border-[var(--ui-border)] ${cls}`}>
        {b(v, "sider") && <Layout.Sider collapsible={b(v, "collapsible")} theme={s(v, "theme") as never}><div className="p-4 font-semibold">Kitebase</div><Menu items={navItems.slice(0, 3)} theme={s(v, "theme") as never} defaultSelectedKeys={["dash"]} className="bg-transparent!" /></Layout.Sider>}
        <Layout><Layout.Header><b>Dashboard</b></Layout.Header><Layout.Content><div className="h-40 rounded-lg border border-dashed border-[var(--ui-border)] bg-[var(--ui-surface)]" /></Layout.Content><Layout.Footer>© 2026 Kitebase</Layout.Footer></Layout>
      </Layout>
    ),
    (v, cls) => {
      const inner = el("Layout", {}, `${el("Layout.Header", {}, "Dashboard")}\n${el("Layout.Content", {}, "Your content")}\n${el("Layout.Footer", {}, "© 2026 Kitebase")}`);
      const sider = b(v, "sider") ? el("Layout.Sider", { collapsible: b(v, "collapsible"), ...diff({ theme: s(v, "theme") }, { theme: "dark" }) }, "Menu") + "\n" : "";
      return el("Layout", { className: cls || undefined, style: { expr: "{ height: 420 }" } }, sider + inner);
    }),
  disp("affix", "Affix", "Layout", "Affix", "Keeps a toolbar or button pinned while the page scrolls past it.",
    [{ type: "text", name: "offsetTop", default: "0" }],
    (v, cls) => (
      <div className="h-64 w-full max-w-md overflow-auto rounded-xl border border-[var(--ui-border)]">
        <div className="p-4 text-sm text-[var(--ui-muted)]">Scroll down ↓</div>
        <Affix offsetTop={n(v, "offsetTop")} className={cls}><div className="mx-4 flex gap-2 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-surface)] p-2 shadow"><Button size="sm">Save</Button><Button size="sm" variant="secondary">Share</Button></div></Affix>
        {Array.from({ length: 12 }, (_, i) => <p key={i} className="px-4 py-2 text-sm">Line {i + 1} of the long document</p>)}
      </div>
    ),
    (v, cls) => el("Affix", { offsetTop: n(v, "offsetTop") || undefined, className: cls }, '<Button size="sm">Save</Button>'), { imports: ["Affix", "Button"] }),

  /* ── Navigation ── */
  disp("menu", "Menu", "Navigation", "Menu", "Sidebar, fly-out or top-bar navigation with sub-menus, groups, dividers, a dark theme and an icon-only rail.",
    [{ type: "select", name: "mode", options: ["inline", "vertical", "horizontal"], default: "inline" }, { type: "select", name: "theme", options: ["light", "dark"], default: "light" }, { type: "boolean", name: "inlineCollapsed", default: false }],
    (v, cls) => w(<Menu key={s(v, "mode")} items={navItems} mode={s(v, "mode") as never} theme={s(v, "theme") as never} inlineCollapsed={b(v, "inlineCollapsed")} defaultSelectedKeys={["deals"]} defaultOpenKeys={["sales"]} className={`rounded-xl border border-[var(--ui-border)] ${cls}`} />, s(v, "mode") === "horizontal" ? "max-w-2xl" : "max-w-60"),
    (v, cls) => el("Menu", { items: { expr: "items" }, ...diff({ mode: s(v, "mode"), theme: s(v, "theme") }, { mode: "inline", theme: "light" }), inlineCollapsed: b(v, "inlineCollapsed"), defaultSelectedKeys: { expr: '["deals"]' }, defaultOpenKeys: { expr: '["sales"]' }, onClick: { expr: "({ key }) => console.log(key)" }, className: cls }),
    { preamble: (_v, ts) => decl("items", "MenuNode[]", navItems)(ts), typeImports: ["MenuNode"] }),
  disp("anchor", "Anchor", "Navigation", "Anchor", "\"On this page\" links that scroll to sections and highlight the one in view.",
    [{ type: "select", name: "direction", options: ["vertical", "horizontal"], default: "vertical" }],
    (v, cls) => (
      <div className="flex w-full max-w-2xl gap-6">
        <Anchor items={sections} direction={s(v, "direction") as never} offset={120} className={`shrink-0 ${cls}`} />
        <div className="space-y-3 text-sm">{["intro", "usage", "props", "faq"].map((id) => <section key={id} id={id} className="rounded-lg border border-[var(--ui-border)] p-4"><b className="capitalize">{id}</b><p className="mt-1 text-[var(--ui-muted)]">Section content.</p></section>)}</div>
      </div>
    ),
    (v, cls) => el("Anchor", { items: { expr: "sections" }, ...diff({ direction: s(v, "direction") }, { direction: "vertical" }), className: cls }),
    { preamble: (_v, ts) => decl("sections", "AnchorItem[]", sections)(ts), typeImports: ["AnchorItem"] }),

  /* ── Actions & feedback ── */
  disp("float-button", "FloatButton", "Actions", "FloatButton", "Floating action buttons: single, with a badge, or a group that opens on click or hover. FloatButton.BackTop scrolls to top.",
    [{ type: "select", name: "trigger", options: ["click", "hover", "none"], default: "click" }, { type: "select", name: "shape", options: ["circle", "square"], default: "circle" }, { type: "select", name: "type", options: ["primary", "default"], default: "primary" }],
    (v, cls) => (
      <div className="relative h-64 w-full max-w-md rounded-xl border border-dashed border-[var(--ui-border)]">
        <FloatButton.Group key={s(v, "trigger")} trigger={s(v, "trigger") === "none" ? undefined : (s(v, "trigger") as never)} shape={s(v, "shape") as never} type={s(v, "type") as never} fixed={false} className={`absolute right-4 bottom-4 ${cls}`}>
          <FloatButton icon="message" tooltip="Chat" badge={3} />
          <FloatButton icon="edit" tooltip="New deal" />
          <FloatButton icon="info" tooltip="Help" />
        </FloatButton.Group>
      </div>
    ),
    (v, cls) => el("FloatButton.Group", { trigger: s(v, "trigger") === "none" ? undefined : s(v, "trigger"), ...diff({ shape: s(v, "shape"), type: s(v, "type") }, { shape: "circle", type: "primary" }), className: cls },
      '<FloatButton icon="message" tooltip="Chat" badge={3} />\n<FloatButton icon="edit" tooltip="New deal" />\n<FloatButton icon="info" tooltip="Help" />')),
  disp("notification", "notification", "Feedback", "Notification", "Corner notifications with a title, description and actions, called from anywhere: notification.success({ message }).",
    [{ type: "select", name: "kind", options: ["success", "info", "warning", "error", "open"], default: "success" }, { type: "select", name: "placement", options: ["topRight", "topLeft", "bottomRight", "bottomLeft"], default: "topRight" }, { type: "text", name: "message", default: "Deal won" }, { type: "text", name: "description", default: "Helio Energy signed the $48,250 contract." }],
    (v, cls) => <Button className={cls} onClick={() => notification[s(v, "kind") as "success"]({ message: s(v, "message"), description: s(v, "description"), placement: s(v, "placement") as never })}>Show notification</Button>,
    (v, cls) => el("Button", { className: cls, onClick: { expr: `() => notification.${s(v, "kind")}(${toJs({ message: s(v, "message"), description: s(v, "description"), placement: s(v, "placement") === "topRight" ? undefined : s(v, "placement") })})` } }, "Show notification"),
    { typeName: "NotificationArgs", imports: ["Button", "notification"] }),
];
