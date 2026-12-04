import type { ReactNode } from "react";
import { Alert, Avatar, Badge, Button, Card, Input, Switch, Tabs } from "../lib";
import { diff, el } from "./codegen";
import { dashboardEntries } from "./dashboardRegistry";
import { kitEntries } from "./kitRegistry";
import { pagesEntries } from "./pagesRegistry";
import { appsEntries } from "./appsRegistry";
import { fxEntries } from "./fxRegistry";

export type Values = Record<string, string | boolean>;

export type Control =
  | { type: "select"; name: string; label?: string; options: string[]; default: string }
  | { type: "boolean"; name: string; label?: string; default: boolean }
  | { type: "text"; name: string; label?: string; default: string };

export interface ComponentEntry {
  id: string;
  name: string;
  category: "Dashboard" | "Charts" | "Data" | "Filters" | "Loaders" | "Overlays" | "Actions" | "Forms" | "Display" | "Feedback" | "Navigation" | "Foundations" | "Layout" | "Pages" | "Buttons FX" | "Toggles FX" | "Text FX" | "Cards FX" | "Backgrounds" | "Scroll FX" | "Auth FX" | "Sections" | "Landing" | "Apps" | "Advanced" | "Customizer";
  description: string;
  typeName: string;
  imports: string[];
  sourceFile: string;
  controls: Control[];
  render: (v: Values, className: string) => ReactNode;
  code: (v: Values, className: string) => string;
  /** Data declarations placed above the example component; `ts` adds type annotations */
  preamble?: (v: Values, ts: boolean) => string;
  /** Extra types imported in the TSX example */
  typeImports?: string[];
  /** Full-width block: rendered edge to edge, top-aligned */
  bare?: boolean;
  previewHeight?: number;
}

const s = (v: Values, k: string) => String(v[k] ?? "");
const b = (v: Values, k: string) => Boolean(v[k]);

const tabItems = [
  { value: "account", label: "Account", content: "Manage your account details and preferences." },
  { value: "billing", label: "Billing", content: "View invoices and update your payment method." },
  { value: "team", label: "Team", content: "Invite teammates and manage roles." },
];

const baseEntries: ComponentEntry[] = [
  {
    id: "button",
    name: "Button",
    category: "Actions",
    description: "Triggers an action. Supports variants, sizes, loading and full-width states.",
    typeName: "ButtonProps",
    imports: ["Button"],
    sourceFile: "components/Button",
    controls: [
      { type: "select", name: "variant", options: ["primary", "secondary", "outline", "ghost", "danger"], default: "primary" },
      { type: "select", name: "size", options: ["sm", "md", "lg"], default: "md" },
      { type: "text", name: "children", label: "label", default: "Click me" },
      { type: "boolean", name: "loading", default: false },
      { type: "boolean", name: "disabled", default: false },
      { type: "boolean", name: "fullWidth", default: false },
    ],
    render: (v, cls) => (
      <Button variant={s(v, "variant") as never} size={s(v, "size") as never} loading={b(v, "loading")} disabled={b(v, "disabled")} fullWidth={b(v, "fullWidth")} className={cls}>
        {s(v, "children")}
      </Button>
    ),
    code: (v, cls) =>
      el("Button", { ...diff({ variant: s(v, "variant"), size: s(v, "size") }, { variant: "primary", size: "md" }), loading: b(v, "loading"), disabled: b(v, "disabled"), fullWidth: b(v, "fullWidth"), className: cls }, s(v, "children")),
  },
  {
    id: "badge",
    name: "Badge",
    category: "Display",
    description: "Small status label for tags, counts and states.",
    typeName: "BadgeProps",
    imports: ["Badge"],
    sourceFile: "components/Badge",
    controls: [
      { type: "select", name: "variant", options: ["default", "success", "warning", "danger", "outline"], default: "default" },
      { type: "text", name: "children", label: "label", default: "New" },
      { type: "boolean", name: "dot", default: false },
    ],
    render: (v, cls) => <Badge variant={s(v, "variant") as never} dot={b(v, "dot")} className={cls}>{s(v, "children")}</Badge>,
    code: (v, cls) => el("Badge", { ...diff({ variant: s(v, "variant") }, { variant: "default" }), dot: b(v, "dot"), className: cls }, s(v, "children")),
  },
  {
    id: "card",
    name: "Card",
    category: "Display",
    description: "Container with optional title, description and footer actions. Footer stacks on mobile.",
    typeName: "CardProps",
    imports: ["Card", "Button"],
    sourceFile: "components/Card",
    controls: [
      { type: "text", name: "title", default: "Upgrade to Pro" },
      { type: "text", name: "description", default: "Unlock unlimited projects and priority support." },
      { type: "text", name: "children", label: "body", default: "Billed yearly. Cancel anytime." },
      { type: "boolean", name: "elevated", default: true },
      { type: "boolean", name: "footer", label: "show footer", default: true },
    ],
    render: (v, cls) => (
      <Card
        className={["max-w-md", cls].filter(Boolean).join(" ")}
        title={s(v, "title")}
        description={s(v, "description")}
        elevated={b(v, "elevated")}
        footer={b(v, "footer") ? (<><Button variant="ghost">Maybe later</Button><Button>Upgrade</Button></>) : undefined}
      >
        {s(v, "children") && <p className="text-sm text-zinc-600 dark:text-zinc-400">{s(v, "children")}</p>}
      </Card>
    ),
    code: (v, cls) =>
      el(
        "Card",
        {
          title: s(v, "title"),
          description: s(v, "description"),
          elevated: b(v, "elevated"),
          footer: b(v, "footer") ? { expr: '<>\n    <Button variant="ghost">Maybe later</Button>\n    <Button>Upgrade</Button>\n  </>' } : undefined,
          className: ["max-w-md", cls].filter(Boolean).join(" "),
        },
        s(v, "children") ? `<p className="text-sm text-zinc-600">${s(v, "children")}</p>` : undefined,
      ),
  },
  {
    id: "input",
    name: "Input",
    category: "Forms",
    description: "Text field with label, hint and error message. Accessible by default.",
    typeName: "InputProps",
    imports: ["Input"],
    sourceFile: "components/Input",
    controls: [
      { type: "text", name: "label", default: "Email" },
      { type: "text", name: "placeholder", default: "you@example.com" },
      { type: "text", name: "hint", default: "We'll never share your email." },
      { type: "text", name: "error", default: "" },
      { type: "select", name: "size", options: ["sm", "md", "lg"], default: "md" },
      { type: "boolean", name: "disabled", default: false },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-sm">
        <Input label={s(v, "label")} placeholder={s(v, "placeholder")} hint={s(v, "hint")} error={s(v, "error") || undefined} size={s(v, "size") as never} disabled={b(v, "disabled")} className={cls} />
      </div>
    ),
    code: (v, cls) =>
      el("Input", { label: s(v, "label"), placeholder: s(v, "placeholder"), hint: s(v, "hint"), error: s(v, "error"), ...diff({ size: s(v, "size") }, { size: "md" }), disabled: b(v, "disabled"), className: cls }),
  },
  {
    id: "alert",
    name: "Alert",
    category: "Feedback",
    description: "Inline message for important information, success or errors.",
    typeName: "AlertProps",
    imports: ["Alert"],
    sourceFile: "components/Alert",
    controls: [
      { type: "select", name: "variant", options: ["info", "success", "warning", "danger"], default: "info" },
      { type: "text", name: "title", default: "Heads up!" },
      { type: "text", name: "children", label: "message", default: "Your trial ends in 3 days. Add a payment method to keep access." },
      { type: "boolean", name: "dismissible", default: true },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-lg">
        <Alert variant={s(v, "variant") as never} title={s(v, "title")} onDismiss={b(v, "dismissible") ? () => {} : undefined} className={cls}>{s(v, "children")}</Alert>
      </div>
    ),
    code: (v, cls) =>
      el("Alert", { ...diff({ variant: s(v, "variant") }, { variant: "info" }), title: s(v, "title"), onDismiss: b(v, "dismissible") ? { expr: '() => console.log("dismissed")' } : undefined, className: cls }, s(v, "children")),
  },
  {
    id: "avatar",
    name: "Avatar",
    category: "Display",
    description: "User image with automatic initials fallback and presence status.",
    typeName: "AvatarProps",
    imports: ["Avatar"],
    sourceFile: "components/Avatar",
    controls: [
      { type: "text", name: "name", default: "Malik Mueez" },
      { type: "select", name: "size", options: ["sm", "md", "lg", "xl"], default: "lg" },
      { type: "select", name: "status", options: ["none", "online", "offline", "busy"], default: "online" },
      { type: "text", name: "src", label: "image url", default: "" },
    ],
    render: (v, cls) => <Avatar key={s(v, "src")} name={s(v, "name")} size={s(v, "size") as never} status={s(v, "status") as never} src={s(v, "src") || undefined} className={cls} />,
    code: (v, cls) =>
      el("Avatar", { name: s(v, "name"), src: s(v, "src"), ...diff({ size: s(v, "size"), status: s(v, "status") }, { size: "md", status: "none" }), className: cls }),
  },
  {
    id: "switch",
    name: "Switch",
    category: "Forms",
    description: "Toggle between on and off. Works controlled or uncontrolled.",
    typeName: "SwitchProps",
    imports: ["Switch"],
    sourceFile: "components/Switch",
    controls: [
      { type: "text", name: "label", default: "Email notifications" },
      { type: "select", name: "size", options: ["sm", "md"], default: "md" },
      { type: "boolean", name: "defaultChecked", default: true },
      { type: "boolean", name: "disabled", default: false },
    ],
    render: (v, cls) => <Switch key={String(v.defaultChecked)} label={s(v, "label")} size={s(v, "size") as never} defaultChecked={b(v, "defaultChecked")} disabled={b(v, "disabled")} className={cls} />,
    code: (v, cls) =>
      el("Switch", { label: s(v, "label"), ...diff({ size: s(v, "size") }, { size: "md" }), defaultChecked: b(v, "defaultChecked"), disabled: b(v, "disabled"), className: cls }),
  },
  {
    id: "tabs",
    name: "Tabs",
    category: "Navigation",
    description: "Switch between related views. Scrolls horizontally on small screens.",
    typeName: "TabsProps",
    imports: ["Tabs"],
    sourceFile: "components/Tabs",
    controls: [
      { type: "select", name: "variant", options: ["underline", "pills"], default: "underline" },
      { type: "boolean", name: "fullWidth", default: false },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-lg">
        <Tabs items={tabItems} variant={s(v, "variant") as never} fullWidth={b(v, "fullWidth")} className={cls} />
      </div>
    ),
    code: (v, cls) =>
      el("Tabs", {
        items: { expr: `[\n    { value: "account", label: "Account", content: "Manage your account." },\n    { value: "billing", label: "Billing", content: "View invoices." },\n    { value: "team", label: "Team", content: "Invite teammates." },\n  ]` },
        ...diff({ variant: s(v, "variant") }, { variant: "underline" }),
        fullWidth: b(v, "fullWidth"),
        className: cls,
      }),
  },
];

export const registry: ComponentEntry[] = [...kitEntries, ...baseEntries, ...dashboardEntries, ...pagesEntries, ...fxEntries, ...appsEntries];

export const defaultsFor = (entry: ComponentEntry): Values =>
  Object.fromEntries(entry.controls.map((c) => [c.name, c.default]));
