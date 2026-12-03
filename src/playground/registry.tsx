import type { ReactNode } from "react";
import { Alert, Avatar, Badge, Button, Card, ContactSection, ExperienceTimeline, GlowButton, Input, Magnetic, Marquee, PortfolioHero, PortfolioPage, ProjectGrid, ScrambleText, SkillsMarquee, SpotlightCard, Switch, Tabs } from "../lib";
import { experience, links, projects, skills, toJs } from "./portfolioData";
import { diff, el } from "./codegen";
import { dashboardEntries } from "./dashboardRegistry";

export type Values = Record<string, string | boolean>;

export type Control =
  | { type: "select"; name: string; label?: string; options: string[]; default: string }
  | { type: "boolean"; name: string; label?: string; default: boolean }
  | { type: "text"; name: string; label?: string; default: string };

export interface ComponentEntry {
  id: string;
  name: string;
  category: "Dashboard" | "Charts" | "Data" | "Filters" | "Loaders" | "Overlays" | "Actions" | "Forms" | "Display" | "Feedback" | "Navigation" | "Signature" | "Portfolio";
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
      { type: "text", name: "name", default: "Ayesha Khan" },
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
  // ───────────── Signature ─────────────
  {
    id: "spotlight-card",
    name: "Spotlight Card",
    category: "Signature",
    description: "A glow follows the cursor across the surface and lights the border beneath it. Optional 3D tilt.",
    typeName: "SpotlightCardProps",
    imports: ["SpotlightCard"],
    sourceFile: "components/SpotlightCard",
    controls: [
      { type: "text", name: "title", default: "Edge functions" },
      { type: "text", name: "body", default: "Run code close to your users in 30+ regions, with cold starts under 50ms." },
      { type: "select", name: "size", label: "glow size", options: ["240", "380", "520"], default: "380" },
      { type: "boolean", name: "tilt", default: true },
    ],
    render: (v, cls) => (
      <SpotlightCard size={Number(v.size)} tilt={b(v, "tilt")} className={["w-full max-w-sm", cls].filter(Boolean).join(" ")}>
        <div className="space-y-2 p-6">
          <h3 className="font-display text-lg font-semibold">{s(v, "title")}</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{s(v, "body")}</p>
        </div>
      </SpotlightCard>
    ),
    code: (v, cls) =>
      el(
        "SpotlightCard",
        { ...diff({ size: Number(v.size) }, { size: 380 }), tilt: b(v, "tilt"), className: ["max-w-sm", cls].filter(Boolean).join(" ") },
        `<div className="space-y-2 p-6">\n  <h3 className="text-lg font-semibold">${s(v, "title")}</h3>\n  <p className="text-sm text-zinc-600">${s(v, "body")}</p>\n</div>`,
      ),
  },
  {
    id: "glow-button",
    name: "Glow Button",
    category: "Signature",
    description: "A beam of light travels around the border — on hover, always, or parked as a static highlight.",
    typeName: "GlowButtonProps",
    imports: ["GlowButton"],
    sourceFile: "components/GlowButton",
    controls: [
      { type: "text", name: "children", label: "label", default: "Start free trial" },
      { type: "select", name: "animate", options: ["hover", "always", "never"], default: "hover" },
      { type: "select", name: "size", options: ["sm", "md", "lg"], default: "md" },
    ],
    render: (v, cls) => <GlowButton animate={s(v, "animate") as never} size={s(v, "size") as never} className={cls}>{s(v, "children")}</GlowButton>,
    code: (v, cls) => el("GlowButton", { ...diff({ animate: s(v, "animate"), size: s(v, "size") }, { animate: "hover", size: "md" }), className: cls }, s(v, "children")),
  },
  {
    id: "magnetic",
    name: "Magnetic",
    category: "Signature",
    description: "Wrap any element so it leans toward the cursor and springs back when the cursor leaves.",
    typeName: "MagneticProps",
    imports: ["Magnetic", "Button"],
    sourceFile: "components/Magnetic",
    controls: [
      { type: "select", name: "strength", options: ["0.2", "0.35", "0.6"], default: "0.35" },
      { type: "text", name: "label", default: "Hover near me" },
    ],
    render: (v, cls) => (
      <Magnetic strength={Number(v.strength)} className={cls}>
        <Button size="lg" className="rounded-full px-8">{s(v, "label")}</Button>
      </Magnetic>
    ),
    code: (v, cls) =>
      el("Magnetic", { ...diff({ strength: Number(v.strength) }, { strength: 0.35 }), className: cls }, `<Button size="lg" className="rounded-full px-8">${s(v, "label")}</Button>`),
  },
  {
    id: "marquee",
    name: "Marquee",
    category: "Signature",
    description: "Infinite scrolling row for logos, skills or testimonials. Turns into a scrollable list for reduced-motion users.",
    typeName: "MarqueeProps",
    imports: ["Marquee"],
    sourceFile: "components/Marquee",
    controls: [
      { type: "select", name: "speed", label: "seconds per loop", options: ["15", "30", "60"], default: "30" },
      { type: "boolean", name: "reverse", default: false },
      { type: "boolean", name: "pauseOnHover", default: true },
      { type: "boolean", name: "fade", label: "fade edges", default: true },
    ],
    render: (v, cls) => (
      <Marquee
        speed={Number(v.speed)} reverse={b(v, "reverse")} pauseOnHover={b(v, "pauseOnHover")} fade={b(v, "fade")} className={cls}
        items={["Vercel", "Linear", "Raycast", "Supabase", "Resend", "Clerk", "Neon"].map((n) => (
          <span className="font-display text-2xl font-semibold text-zinc-400">{n}</span>
        ))}
      />
    ),
    code: (v, cls) =>
      el("Marquee", {
        items: { expr: `["Vercel", "Linear", "Raycast", "Supabase"].map((name) => (\n    <span className="text-2xl font-semibold text-zinc-400">{name}</span>\n  ))` },
        ...diff({ speed: Number(v.speed) }, { speed: 30 }),
        reverse: b(v, "reverse"),
        pauseOnHover: b(v, "pauseOnHover") ? undefined : { expr: "false" },
        fade: b(v, "fade") ? undefined : { expr: "false" },
        className: cls,
      }),
  },
  {
    id: "scramble-text",
    name: "Scramble Text",
    category: "Signature",
    description: "Text decodes from random glyphs on load or hover. Screen readers get the real text immediately.",
    typeName: "ScrambleTextProps",
    imports: ["ScrambleText"],
    sourceFile: "components/ScrambleText",
    controls: [
      { type: "text", name: "text", default: "SHIP IT FRIDAY" },
      { type: "select", name: "trigger", options: ["both", "mount", "hover"], default: "both" },
      { type: "select", name: "duration", options: ["500", "900", "1600"], default: "900" },
    ],
    render: (v, cls) => (
      <ScrambleText key={s(v, "trigger") + s(v, "duration")} as="h2" text={s(v, "text")} trigger={s(v, "trigger") as never} duration={Number(v.duration)}
        className={["font-display text-4xl font-bold tracking-tight sm:text-6xl", cls].filter(Boolean).join(" ")} />
    ),
    code: (v, cls) =>
      el("ScrambleText", { as: "h2", text: s(v, "text"), ...diff({ trigger: s(v, "trigger"), duration: Number(v.duration) }, { trigger: "both", duration: 900 }), className: ["text-6xl font-bold", cls].filter(Boolean).join(" ") }),
  },
  // ───────────── Portfolio ─────────────
  {
    id: "portfolio-hero",
    name: "Hero",
    category: "Portfolio",
    description: "Your name is the visual: huge display type that decodes once on load, with live local time and availability.",
    typeName: "PortfolioHeroProps",
    imports: ["PortfolioHero"],
    sourceFile: "blocks/PortfolioHero",
    bare: true,
    previewHeight: 640,
    controls: [
      { type: "text", name: "name", default: "Ayesha Khan" },
      { type: "text", name: "role", default: "Frontend engineer and design-system builder" },
      { type: "text", name: "intro", default: "I build fast, accessible interfaces for startups — from the first Figma frame to production React." },
      { type: "text", name: "location", default: "Lahore" },
      { type: "text", name: "timeZone", default: "Asia/Karachi" },
      { type: "boolean", name: "available", default: true },
    ],
    render: (v, cls) => <PortfolioHero key={s(v, "name")} name={s(v, "name")} role={s(v, "role")} intro={s(v, "intro")} location={s(v, "location")} timeZone={s(v, "timeZone") || undefined} available={b(v, "available")} className={cls} />,
    code: (v, cls) =>
      el("PortfolioHero", { name: s(v, "name"), role: s(v, "role"), intro: s(v, "intro"), location: s(v, "location"), timeZone: s(v, "timeZone"), available: b(v, "available") ? undefined : { expr: "false" }, className: cls }),
  },
  {
    id: "project-grid",
    name: "Projects",
    category: "Portfolio",
    description: "Bento grid of mixed card sizes. Without an image, the project title becomes cropped cover art in its own accent.",
    typeName: "ProjectGridProps",
    imports: ["ProjectGrid"],
    typeImports: ["Project"],
    sourceFile: "blocks/ProjectGrid",
    bare: true,
    previewHeight: 820,
    controls: [
      { type: "text", name: "heading", default: "Selected work" },
      { type: "select", name: "layout", options: ["bento", "list"], default: "bento" },
      { type: "boolean", name: "tilt", default: false },
    ],
    render: (v, cls) => <ProjectGrid projects={projects} heading={s(v, "heading")} layout={s(v, "layout") as never} tilt={b(v, "tilt")} className={cls} />,
    preamble: (_v, ts) => `const projects${ts ? ": Project[]" : ""} = ${toJs(projects)};`,
    code: (v, cls) =>
      el("ProjectGrid", { projects: { expr: "projects" }, ...diff({ heading: s(v, "heading"), layout: s(v, "layout") }, { heading: "Selected work", layout: "bento" }), tilt: b(v, "tilt"), className: cls }),
  },
  {
    id: "experience",
    name: "Experience",
    category: "Portfolio",
    description: "Work history on a vertical line. Dates move into their own column from tablet width.",
    typeName: "ExperienceTimelineProps",
    imports: ["ExperienceTimeline"],
    typeImports: ["ExperienceItem"],
    sourceFile: "blocks/ExperienceTimeline",
    bare: true,
    previewHeight: 560,
    controls: [{ type: "text", name: "heading", default: "Experience" }],
    render: (v, cls) => <ExperienceTimeline items={experience} heading={s(v, "heading")} className={cls} />,
    preamble: (_v, ts) => `const experience${ts ? ": ExperienceItem[]" : ""} = ${toJs(experience)};`,
    code: (v, cls) => el("ExperienceTimeline", { items: { expr: "experience" }, ...diff({ heading: s(v, "heading") }, { heading: "Experience" }), className: cls }),
  },
  {
    id: "skills-marquee",
    name: "Skills strip",
    category: "Portfolio",
    description: "Your stack as large type drifting in two directions. Pauses on hover.",
    typeName: "SkillsMarqueeProps",
    imports: ["SkillsMarquee"],
    sourceFile: "blocks/SkillsMarquee",
    bare: true,
    previewHeight: 300,
    controls: [
      { type: "boolean", name: "secondRow", label: "second row", default: true },
      { type: "select", name: "speed", options: ["25", "40", "70"], default: "40" },
    ],
    render: (v, cls) => <SkillsMarquee skills={skills.slice(0, 5)} secondRow={b(v, "secondRow") ? skills.slice(5) : undefined} speed={Number(v.speed)} className={cls} />,
    code: (v, cls) =>
      el("SkillsMarquee", {
        skills: { expr: toJs(skills.slice(0, 5)) },
        secondRow: b(v, "secondRow") ? { expr: toJs(skills.slice(5)) } : undefined,
        ...diff({ speed: Number(v.speed) }, { speed: 40 }),
        className: cls,
      }),
  },
  {
    id: "contact",
    name: "Contact",
    category: "Portfolio",
    description: "The email address is the headline. Clicking copies it and confirms.",
    typeName: "ContactSectionProps",
    imports: ["ContactSection"],
    sourceFile: "blocks/ContactSection",
    bare: true,
    previewHeight: 520,
    controls: [
      { type: "text", name: "email", default: "hello@ayesha.dev" },
      { type: "text", name: "heading", default: "Got a project? Write to me." },
      { type: "text", name: "note", default: "I reply within two working days." },
      { type: "boolean", name: "links", label: "social links", default: true },
    ],
    render: (v, cls) => <ContactSection email={s(v, "email")} heading={s(v, "heading")} note={s(v, "note") || undefined} links={b(v, "links") ? links : []} className={cls} />,
    code: (v, cls) =>
      el("ContactSection", {
        email: s(v, "email"),
        ...diff({ heading: s(v, "heading") }, { heading: "Got a project? Write to me." }),
        note: s(v, "note"),
        links: b(v, "links") ? { expr: toJs(links.map(({ label, href }) => ({ label, href }))) } : undefined,
        className: cls,
      }),
  },
  {
    id: "portfolio-page",
    name: "Full portfolio page",
    category: "Portfolio",
    description: "Every block composed into one page. Edit the props, switch viewport, then copy the whole thing.",
    typeName: "PortfolioPageProps",
    imports: ["PortfolioPage"],
    typeImports: ["Project", "ExperienceItem"],
    sourceFile: "blocks/PortfolioPage",
    bare: true,
    previewHeight: 760,
    controls: [
      { type: "text", name: "name", default: "Ayesha Khan" },
      { type: "text", name: "role", default: "Frontend engineer and design-system builder" },
      { type: "text", name: "intro", default: "I build fast, accessible interfaces for startups — from the first Figma frame to production React." },
      { type: "text", name: "location", default: "Lahore" },
      { type: "text", name: "email", default: "hello@ayesha.dev" },
      { type: "boolean", name: "available", default: true },
    ],
    render: (v, cls) => (
      <PortfolioPage
        key={s(v, "name")}
        hero={{ name: s(v, "name"), role: s(v, "role"), intro: s(v, "intro"), location: s(v, "location"), timeZone: "Asia/Karachi", available: b(v, "available") }}
        projects={projects} experience={experience} skills={skills} email={s(v, "email")} links={links} className={cls}
      />
    ),
    preamble: (_v, ts) =>
      [
        `const projects${ts ? ": Project[]" : ""} = ${toJs(projects)};`,
        `const experience${ts ? ": ExperienceItem[]" : ""} = ${toJs(experience)};`,
        `const skills = ${toJs(skills)};`,
        `const links = ${toJs(links)};`,
      ].join("\n\n"),
    code: (v, cls) =>
      el("PortfolioPage", {
        hero: { expr: toJs({ name: s(v, "name"), role: s(v, "role"), intro: s(v, "intro"), location: s(v, "location"), timeZone: "Asia/Karachi", available: b(v, "available") }, 1) },
        projects: { expr: "projects" },
        experience: { expr: "experience" },
        skills: { expr: "skills" },
        email: s(v, "email"),
        links: { expr: "links" },
        className: cls,
      }),
  },
];

export const registry: ComponentEntry[] = [...dashboardEntries, ...baseEntries];

export const defaultsFor = (entry: ComponentEntry): Values =>
  Object.fromEntries(entry.controls.map((c) => [c.name, c.default]));
