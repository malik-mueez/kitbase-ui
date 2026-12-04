import { useState } from "react";
import {
  Avatar, Button, Col, DatePicker, Divider, Flex, Form, FormItem, Image, Input, Link, List, ListItem, message, Paragraph, Popconfirm, Row, Select, Space, Tag, Text, TimePicker, Title, useForm,
} from "../lib";
import { diff, el } from "./codegen";
import type { ComponentEntry, Values } from "./registry";

const s = (v: Values, k: string) => String(v[k] ?? "");
const b = (v: Values, k: string) => Boolean(v[k]);

/* ───────────── Foundations: colour & type ───────────── */

const SEMANTIC = [
  { name: "Primary", token: "--ui-primary", cls: "bg-primary", use: "Buttons, links, focus, selection" },
  { name: "Success", token: "emerald-600", cls: "bg-emerald-600", use: "Paid, approved, completed" },
  { name: "Warning", token: "amber-500", cls: "bg-amber-500", use: "Pending, expiring, needs review" },
  { name: "Danger", token: "red-600", cls: "bg-red-600", use: "Errors, rejected, destructive" },
  { name: "Info", token: "sky-600", cls: "bg-sky-600", use: "Neutral notices, drafts" },
];
const NEUTRALS = ["bg-zinc-50", "bg-zinc-100", "bg-zinc-200", "bg-zinc-300", "bg-zinc-400", "bg-zinc-500", "bg-zinc-600", "bg-zinc-700", "bg-zinc-800", "bg-zinc-900", "bg-zinc-950"];

function Foundations() {
  return (
    <div className="w-full space-y-8 p-6">
      <section>
        <Title level={4}>Colour</Title>
        <Paragraph className="mb-4">The brand colour comes from <Text code>--ui-primary</Text>; change it in the Theme panel. Status colours stay fixed so meaning never changes between brands.</Paragraph>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SEMANTIC.map((c) => (
            <div key={c.name} className="overflow-hidden rounded-[var(--ui-radius)] border border-zinc-200 dark:border-zinc-800">
              <div className={`h-16 ${c.cls}`} />
              <div className="p-3">
                <p className="text-sm font-semibold">{c.name}</p>
                <p className="font-mono text-[11px] text-zinc-500">{c.token}</p>
                <p className="mt-1 text-xs text-zinc-500">{c.use}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex overflow-hidden rounded-[var(--ui-radius)] border border-zinc-200 dark:border-zinc-800">
          {NEUTRALS.map((n) => <div key={n} title={n.replace("bg-", "")} className={`h-10 flex-1 ${n}`} />)}
        </div>
        <p className="mt-1 text-xs text-zinc-500">Neutrals: zinc 50 → 950. Text, borders and surfaces.</p>
      </section>
      <section>
        <Title level={4}>Typography</Title>
        <div className="mt-3 divide-y divide-zinc-200 rounded-[var(--ui-radius)] border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {([1, 2, 3, 4, 5] as const).map((l) => (
            <div key={l} className="flex items-baseline gap-4 px-4 py-3">
              <span className="w-16 shrink-0 font-mono text-xs text-zinc-400">Title {l}</span>
              <Title level={l}>Buyer offers this week</Title>
            </div>
          ))}
          <div className="flex items-baseline gap-4 px-4 py-3"><span className="w-16 shrink-0 font-mono text-xs text-zinc-400">Body</span><Paragraph tone="default">Offers expire 48 hours after they are sent unless the seller extends them.</Paragraph></div>
          <div className="flex items-baseline gap-4 px-4 py-3"><span className="w-16 shrink-0 font-mono text-xs text-zinc-400">Small</span><Text size="xs" tone="secondary">Updated 5 minutes ago</Text></div>
        </div>
      </section>
      <section>
        <Title level={4}>Spacing & radius</Title>
        <Flex gap="md" align="end" wrap className="mt-3">
          {[4, 8, 12, 16, 24, 32, 48].map((n) => (
            <div key={n} className="text-center">
              <div className="bg-primary/20" style={{ width: n, height: n }} />
              <p className="mt-1 font-mono text-[11px] text-zinc-500">{n}</p>
            </div>
          ))}
          <Divider vertical className="h-10" />
          {["0.25", "0.5", "1"].map((r) => (
            <div key={r} className="text-center">
              <div className="size-12 border-2 border-primary" style={{ borderRadius: `${r}rem` }} />
              <p className="mt-1 font-mono text-[11px] text-zinc-500">{r}rem</p>
            </div>
          ))}
        </Flex>
      </section>
    </div>
  );
}

/* ───────────── stateful demos ───────────── */

function FormDemo({ layout, disabled }: { layout: string; disabled: boolean }) {
  const form = useForm<{ name: string; email: string; region: string; price: string }>({ region: "" });
  return (
    <Form form={form} layout={layout as never} disabled={disabled} className="w-full max-w-lg"
      onFinish={async (values) => { await new Promise((r) => setTimeout(r, 800)); message.success(`Saved deal for ${values.name}`); form.reset(); }}
      onFinishFailed={() => message.error("Please fix the highlighted fields")}>
      <FormItem name="name" label="Buyer name" rules={[{ required: true }, { min: 2 }]}>
        {(f) => <Input id={f.id} disabled={f.disabled} value={String(f.value)} onChange={(e) => f.onChange(e.target.value)} placeholder="Malik Mueez" />}
      </FormItem>
      <FormItem name="email" label="Email" rules={[{ required: true }, { type: "email" }]} help="We send the offer here.">
        {(f) => <Input id={f.id} disabled={f.disabled} value={String(f.value)} onChange={(e) => f.onChange(e.target.value)} placeholder="name@company.com" />}
      </FormItem>
      <FormItem name="region" label="Region" rules={[{ required: true, message: "Pick a region" }]}>
        {(f) => <Select value={String(f.value)} onChange={(v) => f.onChange(v)} placeholder="Select region" options={[{ value: "north", label: "North" }, { value: "south", label: "South" }, { value: "central", label: "Central" }]} />}
      </FormItem>
      <FormItem name="price" label="Offer price" extra="(USD)" rules={[{ required: true }, { type: "number" }, { validator: (v) => (Number(v) <= 0 ? "Price must be above 0" : undefined) }]}>
        {(f) => <Input id={f.id} disabled={f.disabled} inputMode="decimal" value={String(f.value)} onChange={(e) => f.onChange(e.target.value)} placeholder="1200" />}
      </FormItem>
      <FormItem>
        <Space>
          <Button type="submit" disabled={disabled}>Save deal</Button>
          <Button type="button" variant="outline" onClick={() => form.reset()}>Reset</Button>
        </Space>
      </FormItem>
    </Form>
  );
}

function TagsDemo({ variant, size, closable }: { variant: string; size: string; closable: boolean }) {
  const all = ["default", "primary", "success", "warning", "danger", "info", "purple", "pink"] as const;
  const [shown, setShown] = useState<string[]>([...all]);
  return (
    <Space>
      {all.filter((c) => shown.includes(c)).map((c) => (
        <Tag key={c} color={c} variant={variant as never} size={size as never} closable={closable} onClose={() => setShown((p) => p.filter((x) => x !== c))}>{c}</Tag>
      ))}
      {shown.length < all.length && <Button size="sm" variant="ghost" onClick={() => setShown([...all])}>Reset</Button>}
    </Space>
  );
}

const people = [
  { name: "Malik Mueez", email: "mueez@kitebase.io", deals: 14, status: "success" as const, label: "Active" },
  { name: "Bilal Ahmed", email: "bilal@kitebase.io", deals: 9, status: "warning" as const, label: "Away" },
  { name: "Sara Malik", email: "sara@kitebase.io", deals: 21, status: "success" as const, label: "Active" },
  { name: "Omar Farooq", email: "omar@kitebase.io", deals: 3, status: "default" as const, label: "Invited" },
];

/* ───────────── entries ───────────── */

export const kitEntries: ComponentEntry[] = [
  {
    id: "foundations", name: "Colours, type & spacing", category: "Foundations",
    description: "The style guide: brand and status colours, the type scale, spacing steps and corner radius. Every component is built from these.",
    typeName: "TitleProps", imports: ["Title", "Paragraph", "Text"], sourceFile: "components/Typography", bare: true, previewHeight: 820,
    controls: [],
    render: () => <Foundations />,
    code: () => `<Title level={4}>Colour</Title>\n<Paragraph>Brand colour comes from --ui-primary.</Paragraph>`,
  },
  {
    id: "typography", name: "Typography", category: "Foundations",
    description: "Title, Text, Paragraph and Link. Tones carry meaning (success, danger); Text also does code, marks, truncation and copy.",
    typeName: "TextProps", imports: ["Title", "Text", "Paragraph", "Link"], sourceFile: "components/Typography",
    controls: [
      { type: "select", name: "level", label: "title level", options: ["1", "2", "3", "4", "5"], default: "3" },
      { type: "select", name: "tone", label: "text tone", options: ["default", "secondary", "muted", "primary", "success", "warning", "danger"], default: "default" },
      { type: "boolean", name: "strong", default: false },
      { type: "boolean", name: "copyable", default: true },
      { type: "select", name: "lines", label: "paragraph lines", options: ["0", "1", "2"], default: "0" },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-lg space-y-2">
        <Title level={Number(v.level) as never}>Deal #SP-1042</Title>
        <div><Text tone={s(v, "tone") as never} strong={b(v, "strong")} copyable={b(v, "copyable")} className={cls}>SP-1042-NORTH</Text></div>
        <Paragraph lines={Number(v.lines) || undefined}>The buyer accepted the revised terms. Payment is due in 14 days and the contract has been sent for signature. Reminders go out automatically three days before the due date.</Paragraph>
        <Space split={<Divider vertical />}><Link href="#">View contract</Link><Link href="#" external>Open in DocuSign</Link></Space>
        <div><Text code>status: accepted</Text> <Text mark>needs signature</Text> <Text deleted tone="muted">$1,400</Text> <Text strong>$1,250</Text></div>
      </div>
    ),
    code: (v, cls) => [
      el("Title", { level: Number(v.level) }, "Deal #SP-1042"),
      el("Text", { ...diff({ tone: s(v, "tone") }, { tone: "default" }), strong: b(v, "strong"), copyable: b(v, "copyable"), className: cls }, "SP-1042-NORTH"),
      el("Paragraph", { lines: Number(v.lines) || undefined }, "The buyer accepted the revised terms…"),
      el("Link", { href: "#", external: true }, "Open in DocuSign"),
    ].join("\n"),
  },
  {
    id: "flex-space", name: "Flex & Space", category: "Layout",
    description: "Flex lays out children in a row or column with a gap. Space spaces inline items like buttons and tags, with an optional separator.",
    typeName: "FlexProps", imports: ["Flex", "Space", "Button", "Divider"], sourceFile: "components/Layout",
    controls: [
      { type: "boolean", name: "vertical", default: false },
      { type: "select", name: "gap", options: ["xs", "sm", "md", "lg", "xl"], default: "sm" },
      { type: "select", name: "justify", options: ["start", "center", "end", "between"], default: "start" },
      { type: "boolean", name: "split", label: "Space split", default: false },
    ],
    render: (v, cls) => (
      <div className="w-full max-w-xl space-y-6">
        <Flex vertical={b(v, "vertical")} gap={s(v, "gap") as never} justify={s(v, "justify") as never} className={`rounded-[var(--ui-radius)] border border-dashed border-zinc-300 p-3 dark:border-zinc-700 ${cls}`}>
          <Button>Approve</Button><Button variant="outline">Counter offer</Button><Button variant="ghost">Decline</Button>
        </Flex>
        <Space split={b(v, "split") ? <Divider vertical /> : undefined}>
          <Link href="#">Edit</Link><Link href="#">Duplicate</Link><Link href="#">Archive</Link>
        </Space>
      </div>
    ),
    code: (v, cls) => el("Flex", { vertical: b(v, "vertical"), ...diff({ gap: s(v, "gap"), justify: s(v, "justify") }, { gap: "sm", justify: "start" }), className: cls },
      `<Button>Approve</Button>\n<Button variant="outline">Counter offer</Button>\n<Button variant="ghost">Decline</Button>`)
      + "\n\n" + el("Space", { split: b(v, "split") ? { expr: "<Divider vertical />" } : undefined }, `<Link href="#">Edit</Link>\n<Link href="#">Duplicate</Link>\n<Link href="#">Archive</Link>`),
  },
  {
    id: "grid", name: "Grid (Row & Col)", category: "Layout",
    description: "24-column responsive grid. Give each Col a span, plus sm/md/lg/xl spans for wider screens.",
    typeName: "ColProps", imports: ["Row", "Col"], sourceFile: "components/Layout",
    controls: [
      { type: "select", name: "gutter", options: ["8", "16", "24"], default: "16" },
      { type: "select", name: "layout", options: ["24 → 12 → 6", "24 → 8 / 16", "equal thirds"], default: "24 → 12 → 6" },
    ],
    render: (v) => {
      const cols = s(v, "layout") === "24 → 8 / 16" ? [{ span: 24, md: 8 }, { span: 24, md: 16 }] : s(v, "layout") === "equal thirds" ? [{ span: 8 }, { span: 8 }, { span: 8 }] : [0, 1, 2, 3].map(() => ({ span: 24, sm: 12, lg: 6 }));
      return (
        <Row gutter={[Number(v.gutter), Number(v.gutter)]} className="w-full">
          {cols.map((c, i) => <Col key={i} {...c}><div className="rounded-[var(--ui-radius)] bg-primary/10 py-6 text-center text-xs font-medium text-primary">{Object.entries(c).map(([k, n]) => `${k} ${n}`).join(" · ")}</div></Col>)}
        </Row>
      );
    },
    code: (v) => el("Row", { gutter: { expr: `[${v.gutter}, ${v.gutter}]` } }, s(v, "layout") === "24 → 8 / 16" ? `<Col span={24} md={8}>Filters</Col>\n<Col span={24} md={16}>Results</Col>` : s(v, "layout") === "equal thirds" ? `<Col span={8}>…</Col>\n<Col span={8}>…</Col>\n<Col span={8}>…</Col>` : `<Col span={24} sm={12} lg={6}>…</Col>\n<Col span={24} sm={12} lg={6}>…</Col>\n<Col span={24} sm={12} lg={6}>…</Col>\n<Col span={24} sm={12} lg={6}>…</Col>`),
  },
  {
    id: "divider", name: "Divider", category: "Layout",
    description: "Separates sections. Can hold a label or sit vertically between inline items.",
    typeName: "DividerProps", imports: ["Divider"], sourceFile: "components/Layout",
    controls: [
      { type: "text", name: "label", default: "Payment details" },
      { type: "select", name: "labelAlign", options: ["left", "center", "right"], default: "left" },
      { type: "boolean", name: "dashed", default: false },
    ],
    render: (v, cls) => <div className="w-full max-w-lg"><Paragraph>Buyer: Malik Mueez</Paragraph><Divider label={s(v, "label") || undefined} labelAlign={s(v, "labelAlign") as never} dashed={b(v, "dashed")} className={cls} /><Paragraph>Card ending 4242</Paragraph></div>,
    code: (v, cls) => el("Divider", { label: s(v, "label"), ...diff({ labelAlign: s(v, "labelAlign") }, { labelAlign: "center" }), dashed: b(v, "dashed"), className: cls }),
  },
  {
    id: "form", name: "Form & validation", category: "Forms",
    description: "Form keeps the values, runs rules (required, email, min/max, pattern, custom) and shows errors under each field. Submit with empty fields to see them.",
    typeName: "FormProps", imports: ["Form", "FormItem", "Input", "Button", "useForm", "message"], typeImports: ["Rule"], sourceFile: "components/Form", previewHeight: 520,
    controls: [
      { type: "select", name: "layout", options: ["vertical", "horizontal"], default: "vertical" },
      { type: "boolean", name: "disabled", default: false },
    ],
    render: (v) => <FormDemo key={s(v, "layout")} layout={s(v, "layout")} disabled={b(v, "disabled")} />,
    preamble: () => "// inside your component:\n// const form = useForm({ name: \"\", email: \"\" });",
    code: (v) => el("Form", { form: { expr: "form" }, ...diff({ layout: s(v, "layout") }, { layout: "vertical" }), disabled: b(v, "disabled"), onFinish: { expr: '(values) => message.success("Saved")' } },
      `<FormItem name="name" label="Buyer name" rules={[{ required: true }, { min: 2 }]}>
  {(f) => <Input id={f.id} value={f.value} onChange={(e) => f.onChange(e.target.value)} />}
</FormItem>
<FormItem name="email" label="Email" rules={[{ required: true }, { type: "email" }]}>
  {(f) => <Input id={f.id} value={f.value} onChange={(e) => f.onChange(e.target.value)} />}
</FormItem>
<Button type="submit">Save deal</Button>`),
  },
  {
    id: "date-picker", name: "Date & time picker", category: "Forms",
    description: "Pick a single date from a month grid (click the month to jump), or a time from hour and minute columns.",
    typeName: "DatePickerProps", imports: ["DatePicker", "TimePicker"], sourceFile: "components/DatePicker", previewHeight: 460,
    controls: [
      { type: "boolean", name: "noWeekends", label: "block weekends", default: false },
      { type: "boolean", name: "noPast", label: "no past dates", default: true },
      { type: "select", name: "minuteStep", options: ["5", "15", "30"], default: "15" },
      { type: "boolean", name: "use12Hours", default: true },
    ],
    render: (v, cls) => (
      <Flex gap="md" className="w-full max-w-lg items-start pb-72" wrap>
        <div className="min-w-56 flex-1"><DatePicker placeholder="Delivery date" minDate={b(v, "noPast") ? new Date() : undefined} disabledDate={b(v, "noWeekends") ? (d) => d.getDay() === 0 || d.getDay() === 6 : undefined} className={cls} /></div>
        <div className="w-44"><TimePicker placeholder="Time" minuteStep={Number(v.minuteStep) as never} use12Hours={b(v, "use12Hours")} /></div>
      </Flex>
    ),
    code: (v, cls) => el("DatePicker", { placeholder: "Delivery date", minDate: b(v, "noPast") ? { expr: "new Date()" } : undefined, disabledDate: b(v, "noWeekends") ? { expr: "(d) => d.getDay() === 0 || d.getDay() === 6" } : undefined, onChange: { expr: "setDate" }, className: cls })
      + "\n" + el("TimePicker", { ...diff({ minuteStep: Number(v.minuteStep) }, { minuteStep: 5 }), use12Hours: b(v, "use12Hours"), onChange: { expr: "setTime" } }),
  },
  {
    id: "tag", name: "Tag", category: "Display",
    description: "Labels for categories and filters, in eight colours and three styles. Closable tags remove themselves.",
    typeName: "TagProps", imports: ["Tag"], sourceFile: "components/Tag",
    controls: [
      { type: "select", name: "variant", options: ["soft", "outline", "solid"], default: "soft" },
      { type: "select", name: "size", options: ["sm", "md"], default: "md" },
      { type: "boolean", name: "closable", default: false },
    ],
    render: (v) => <TagsDemo key={String(v.closable)} variant={s(v, "variant")} size={s(v, "size")} closable={b(v, "closable")} />,
    code: (v, cls) => el("Tag", { color: "success", ...diff({ variant: s(v, "variant"), size: s(v, "size") }, { variant: "soft", size: "md" }), closable: b(v, "closable"), onClose: b(v, "closable") ? { expr: "() => remove(tag)" } : undefined, className: cls }, "Paid"),
  },
  {
    id: "list", name: "List", category: "Data",
    description: "Rows of people, files or activity. ListItem gives the usual avatar, title, description and actions layout.",
    typeName: "ListProps", imports: ["List", "ListItem", "Avatar", "Tag", "Button"], sourceFile: "components/List", previewHeight: 420,
    controls: [
      { type: "boolean", name: "bordered", default: true },
      { type: "select", name: "size", options: ["sm", "md", "lg"], default: "md" },
      { type: "boolean", name: "header", default: true },
      { type: "boolean", name: "loading", default: false },
      { type: "boolean", name: "empty", default: false },
    ],
    render: (v, cls) => (
      <List className={`w-full max-w-lg ${cls}`} items={b(v, "empty") ? [] : people} bordered={b(v, "bordered")} size={s(v, "size") as never} loading={b(v, "loading")} header={b(v, "header") ? "Sales team" : undefined} rowKey={(p) => p.email}
        renderItem={(p) => <ListItem avatar={<Avatar name={p.name} size="sm" />} title={p.name} description={`${p.email} · ${p.deals} deals`} actions={<Tag color={p.status}>{p.label}</Tag>} />} />
    ),
    preamble: () => `const people = [\n  { name: "Malik Mueez", email: "mueez@kitebase.io", deals: 14 },\n  // …\n];`,
    code: (v, cls) => el("List", { items: { expr: "people" }, bordered: b(v, "bordered"), ...diff({ size: s(v, "size") }, { size: "md" }), loading: b(v, "loading"), header: b(v, "header") ? "Sales team" : undefined, rowKey: { expr: "(p) => p.email" }, className: cls,
      renderItem: { expr: "(p) => (\n    <ListItem avatar={<Avatar name={p.name} size=\"sm\" />} title={p.name} description={p.email} />\n  )" } }),
  },
  {
    id: "image", name: "Image", category: "Display",
    description: "Image with a loading shimmer, a fallback when it fails, and a click-to-preview lightbox with zoom.",
    typeName: "ImageProps", imports: ["Image"], sourceFile: "components/Image",
    controls: [
      { type: "boolean", name: "preview", default: true },
      { type: "select", name: "fit", options: ["cover", "contain"], default: "cover" },
      { type: "boolean", name: "broken", label: "broken src", default: false },
    ],
    render: (v, cls) => (
      <Space gap="md">
        <Image src={b(v, "broken") ? "https://example.invalid/x.jpg" : "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600"} alt="Solar panels on a roof" width={220} height={150} preview={b(v, "preview")} fit={s(v, "fit") as never} className={cls} />
        <Image src={b(v, "broken") ? "https://example.invalid/y.jpg" : "https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?w=600"} alt="Inverter installation" width={150} height={150} preview={b(v, "preview")} fit={s(v, "fit") as never} />
      </Space>
    ),
    code: (v, cls) => el("Image", { src: "/products/panel.jpg", alt: "Solar panel", width: 220, height: 150, preview: b(v, "preview") ? undefined : { expr: "false" }, ...diff({ fit: s(v, "fit") }, { fit: "cover" }), className: cls }),
  },
  {
    id: "popconfirm", name: "Popconfirm", category: "Feedback",
    description: "A small confirm beside the button for quick, reversible-ish actions. onConfirm can be async; the button waits for it.",
    typeName: "PopconfirmProps", imports: ["Popconfirm", "Button", "message"], sourceFile: "components/Popconfirm", previewHeight: 300,
    controls: [
      { type: "text", name: "title", default: "Delete this offer?" },
      { type: "text", name: "description", default: "The buyer will be notified." },
      { type: "boolean", name: "danger", default: true },
      { type: "text", name: "okText", default: "Delete" },
    ],
    render: (v) => (
      <div className="pb-40">
        <Popconfirm title={s(v, "title")} description={s(v, "description") || undefined} danger={b(v, "danger")} okText={s(v, "okText")} cancelText="Cancel"
          onConfirm={() => new Promise<void>((r) => setTimeout(() => { message.success("Offer deleted"); r(); }, 700))}>
          <Button variant={b(v, "danger") ? "danger" : "primary"}>{b(v, "danger") ? "Delete offer" : "Send offer"}</Button>
        </Popconfirm>
      </div>
    ),
    code: (v) => el("Popconfirm", { title: s(v, "title"), description: s(v, "description"), danger: b(v, "danger"), okText: s(v, "okText"), cancelText: "Cancel", onConfirm: { expr: "deleteOffer" } }, `<Button variant="danger">Delete offer</Button>`),
  },
  {
    id: "message", name: "Message", category: "Feedback",
    description: "Short top-centre feedback you can call from anywhere, with no provider: message.success(\"Saved\"). loading() returns a function that closes it.",
    typeName: "PopconfirmProps", imports: ["message", "Button"], sourceFile: "components/message",
    controls: [{ type: "text", name: "content", default: "Deal saved" }],
    render: (v) => (
      <Space>
        <Button onClick={() => message.success(s(v, "content"))}>Success</Button>
        <Button variant="danger" onClick={() => message.error("Could not save the deal")}>Error</Button>
        <Button variant="outline" onClick={() => message.warning("Offer expires in 2 hours")}>Warning</Button>
        <Button variant="secondary" onClick={() => { const hide = message.loading("Saving…"); setTimeout(() => { hide(); message.success("Saved"); }, 1500); }}>Loading</Button>
      </Space>
    ),
    code: (v) => `<Button onClick={() => message.success("${s(v, "content")}")}>Save</Button>\n\n// loading, then done:\n// const hide = message.loading("Saving…");\n// await save(); hide(); message.success("Saved");`,
  },
];
