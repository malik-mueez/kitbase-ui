import type { ReactNode } from "react";
import {
  AuthShowcase, backgroundVariants, buttonEffects, cardEffects, CtaReveal, FeatureBento, FxBackground, FxButton, FxCard, FxShowcaseGrid, FxText, FxToggle,
  HorizontalShowcase, LandingFooter, LandingHero, LandingNav, LandingPage, LandingTheme, LogoCloud, Marquee, Parallax, Reveal, revealEffects, ScrollProgressBar,
  ScrollRoot, StackedCards, landingKinds, PortfolioHero, ProjectGrid, ServicesList, ProductGrid, MarketHero, CategoryGrid, ListingGrid, StatementSection, StatsBand, StickyFeatures, TestimonialWall, textEffects, toggleEffects,
} from "../lib";
import { diff, el } from "./codegen";
import type { ComponentEntry, Values } from "./registry";

const s = (v: Values, k: string) => String(v[k] ?? "");
const b = (v: Values, k: string) => Boolean(v[k]);
const THEMES = ["noir", "light", "portal"];
const nice = (e: string) => e.replace(/([A-Z0-9])/g, " $1").replace(/^./, (c) => c.toUpperCase()).replace("3d", "3D");

const BUTTON_GROUPS: Record<string, string> = {
  magnetic: "Hover", liquid: "Hover", press3d: "Hover", spotlight: "Hover", shine: "Hover", slideFill: "Hover",
  morph: "Motion", elastic: "Motion", borderChase: "Motion", gradient: "Motion", pulse: "Motion", neon: "Motion",
  textRoll: "Reveal", ripple: "Reveal", splitReveal: "Reveal", glitch: "Reveal", underline: "Reveal",
  progress: "Feedback", success: "Feedback", hold: "Feedback",
};
const BUTTON_LABEL: Partial<Record<string, string>> = { magnetic: "Explore", liquid: "Get started", press3d: "Press", borderChase: "Learn more", textRoll: "Discover", splitReveal: "View Details", spotlight: "Explore", shine: "Upgrade", glitch: "Glitch", neon: "Neon", gradient: "Generate", pulse: "Live now", slideFill: "Continue", underline: "Read more" };
const TOGGLE_GROUPS: Record<string, string> = { elastic: "Motion", liquid: "Motion", neon: "Motion", dayNight: "State", rocker: "State", emoji: "State", view: "Preferences", lock: "Preferences", label: "Preferences", sound: "Controls", dial: "Controls", checkbox: "Controls" };

/** Gives section previews room to scroll: the effects need it */
function SectionStage({ theme, children, pad = true }: { theme: string; children: ReactNode; pad?: boolean }) {
  return (
    <LandingTheme theme={theme as never} className="h-[100dvh]">
      <ScrollRoot>
        {pad && <div className="flex h-[45vh] items-end justify-center pb-6 text-xs tracking-[.3em] text-[var(--lp-muted)] uppercase">Scroll ↓</div>}
        {children}
        {pad && <div className="h-[60vh]" />}
      </ScrollRoot>
    </LandingTheme>
  );
}

const section = (id: string, name: string, comp: string, node: (v: Values) => ReactNode, description: string, pad = true): ComponentEntry => ({
  id, name, category: "Sections", description, typeName: `${comp}Props`, imports: [comp, "LandingTheme"], sourceFile: ["PortfolioHero", "ProjectGrid", "ServicesList", "ProductGrid", "MarketHero", "CategoryGrid", "ListingGrid"].includes(comp) ? "landing/Kinds" : "landing/Sections", bare: true, previewHeight: 760,
  controls: [{ type: "select", name: "theme", options: THEMES, default: "noir" }],
  render: (v) => <SectionStage theme={s(v, "theme")} pad={pad}>{node(v)}</SectionStage>,
  code: (v, cls) => `<LandingTheme theme="${s(v, "theme")}">\n  ${el(comp, { className: cls })}\n</LandingTheme>`,
});

const LANDING_NAMES: Record<string, [string, string]> = {
  saas: ["SaaS", "Product launch page: glass nav, parallax / zoom / split hero, logo marquee, word-by-word statement, bento, pinned steps, horizontal gallery, stacking cards, stats, testimonials and a circle-reveal CTA."],
  portfolio: ["Portfolio", "Personal portfolio: giant letter-by-letter name hero, staggered project grid with parallax and hover reveals, stats, testimonials and contact CTA."],
  agency: ["Agency", "Studio site: zoom hero, client logos, hover-reveal services list, statement, stacking case cards, stats and CTA."],
  ecommerce: ["Ecommerce", "Store front: split hero, press logos, product grid with add-to-cart and a floating cart pill, brand statement and CTA."],
  marketplace: ["Marketplace", "Two-sided marketplace: search hero over a mesh background, category tiles, verified listing cards, pinned how-it-works steps and CTA."],
  dashboard: ["Dashboard product", "Analytics product page: zoom hero, integrations marquee, feature bento, pinned steps, horizontal module gallery, stats and CTA."],
};

export const fxEntries: ComponentEntry[] = [
  /* ── Unique ── */
  {
    id: "fx-button-gallery", name: "Button gallery", category: "Buttons FX",
    description: `${buttonEffects.length} creative button interactions grouped by hover, motion, reveal and feedback. Hover, click and hold them.`,
    typeName: "FxButtonProps", imports: ["FxButton"], sourceFile: "fx/Buttons", bare: true, previewHeight: 1100,
    controls: [{ type: "select", name: "tone", options: ["dark", "light", "brand"], default: "dark" }],
    render: (v) => <FxShowcaseGrid title={<>{buttonEffects.length} Creative Button<br />Interactions.</>} items={buttonEffects.map((e) => ({ label: nice(e), group: BUTTON_GROUPS[e], node: <FxButton effect={e} tone={s(v, "tone") as never}>{BUTTON_LABEL[e] ?? "Explore"}</FxButton> }))} />,
    code: (v) => buttonEffects.slice(0, 4).map((e) => el("FxButton", { effect: e, tone: s(v, "tone") === "dark" ? undefined : s(v, "tone"), children: BUTTON_LABEL[e] ?? "Explore" })).join("\n"),
  },
  {
    id: "fx-button", name: "FxButton", category: "Buttons FX",
    description: "One creative button with any of the effects. Progress, success, morph and hold run their own little state machine.",
    typeName: "FxButtonProps", imports: ["FxButton"], sourceFile: "fx/Buttons",
    controls: [
      { type: "select", name: "effect", options: [...buttonEffects], default: "magnetic" },
      { type: "select", name: "tone", options: ["dark", "light", "brand"], default: "dark" },
      { type: "text", name: "children", label: "label", default: "Explore" },
    ],
    render: (v, cls) => <div className="flex min-h-48 w-full items-center justify-center rounded-2xl bg-[#0c0c0e] p-10"><FxButton effect={s(v, "effect") as never} tone={s(v, "tone") as never} className={cls}>{s(v, "children")}</FxButton></div>,
    code: (v, cls) => el("FxButton", { ...diff({ effect: s(v, "effect"), tone: s(v, "tone") }, { effect: "magnetic", tone: "dark" }), className: cls, children: s(v, "children") }),
  },
  {
    id: "fx-toggle-gallery", name: "Toggle gallery", category: "Toggles FX",
    description: `${toggleEffects.length} creative toggles: elastic, liquid, day / night, 3D rocker, view switch, lock, sound, power dial and more. All are real switches.`,
    typeName: "FxToggleProps", imports: ["FxToggle"], sourceFile: "fx/Toggles", bare: true, previewHeight: 1000, controls: [],
    render: () => <FxShowcaseGrid title={<>{toggleEffects.length} Creative Toggle<br />Interactions.</>} items={toggleEffects.map((e, i) => ({ label: nice(e).replace("Day Night", "Day / Night"), group: TOGGLE_GROUPS[e], node: <FxToggle effect={e} defaultChecked={i % 2 === 0} /> }))} />,
    code: () => toggleEffects.slice(0, 4).map((e) => el("FxToggle", { effect: e, checked: { expr: "on" }, onChange: { expr: "setOn" } })).join("\n"),
  },
  {
    id: "fx-toggle", name: "FxToggle", category: "Toggles FX",
    description: "A single creative switch. Controlled or uncontrolled, with an optional caption.",
    typeName: "FxToggleProps", imports: ["FxToggle"], sourceFile: "fx/Toggles",
    controls: [{ type: "select", name: "effect", options: [...toggleEffects], default: "dayNight" }, { type: "boolean", name: "defaultChecked", default: false }, { type: "boolean", name: "disabled", default: false }],
    render: (v, cls) => <div className="flex min-h-48 w-full items-center justify-center rounded-2xl bg-[#0c0c0e] p-10"><FxToggle key={String(b(v, "defaultChecked"))} effect={s(v, "effect") as never} defaultChecked={b(v, "defaultChecked")} disabled={b(v, "disabled")} className={cls} /></div>,
    code: (v, cls) => el("FxToggle", { ...diff({ effect: s(v, "effect") }, { effect: "elastic" }), checked: { expr: "on" }, onChange: { expr: "setOn" }, disabled: b(v, "disabled") || undefined, className: cls }),
  },
  {
    id: "fx-text", name: "Animated text", category: "Text FX",
    description: "Typewriter, scramble, rotating words, gradient, shimmer, wave, blur-in, letter fly-in, marker highlight, glitch, hover outline fill and count-up. Starts when scrolled into view.",
    typeName: "FxTextProps", imports: ["FxText"], sourceFile: "fx/Text",
    controls: [{ type: "select", name: "effect", options: [...textEffects], default: "rotate" }, { type: "text", name: "text", default: "Build something people love" }],
    render: (v, cls) => <FxText key={s(v, "effect") + s(v, "text")} as="h2" effect={s(v, "effect") as never} text={s(v, "effect") === "countUp" ? "$12,840+" : s(v, "text")} className={cls || "text-center font-display text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white"} />,
    code: (v, cls) => el("FxText", { as: "h2", effect: s(v, "effect"), text: s(v, "text"), words: s(v, "effect") === "rotate" || s(v, "effect") === "typewriter" ? { expr: '["faster", "smarter", "together"]' } : undefined, className: cls || "text-4xl font-semibold" }),
  },
  {
    id: "fx-card", name: "Effect cards", category: "Cards FX",
    description: "3D tilt, pointer spotlight, glowing border, rotating border beam, flip, glass, lift and corner reveal.",
    typeName: "FxCardProps", imports: ["FxCard"], sourceFile: "fx/Cards",
    controls: [{ type: "select", name: "effect", options: [...cardEffects], default: "tilt" }, { type: "boolean", name: "dark", default: true }],
    render: (v, cls) => <div className="w-full max-w-sm"><FxCard effect={s(v, "effect") as never} dark={b(v, "dark")} className={cls} /></div>,
    code: (v, cls) => el("FxCard", { effect: s(v, "effect"), dark: b(v, "dark") ? undefined : false, className: cls, children: { expr: "<YourContent />" } }),
  },
  {
    id: "fx-background", name: "Backgrounds", category: "Backgrounds",
    description: "Decorative layers: aurora blobs, fading grid, dots, meteors, light beams, gradient mesh, orbit rings and film grain. Drop one inside any relative container.",
    typeName: "FxBackgroundProps", imports: ["FxBackground"], sourceFile: "fx/Cards", bare: true, previewHeight: 520,
    controls: [{ type: "select", name: "variant", options: [...backgroundVariants], default: "aurora" }],
    render: (v, cls) => (
      <div className="relative flex h-[520px] items-center justify-center overflow-hidden bg-[#07080c] text-white">
        <FxBackground variant={s(v, "variant") as never} className={cls} />
        <div className="relative text-center"><p className="text-xs tracking-[.3em] text-white/50 uppercase">{s(v, "variant")}</p><h2 className="mt-3 font-display text-5xl font-semibold tracking-tight">Backgrounds that move</h2></div>
      </div>
    ),
    code: (v, cls) => `<section className="relative overflow-hidden">\n  ${el("FxBackground", { variant: s(v, "variant"), className: cls })}\n  {/* content */}\n</section>`,
  },
  {
    id: "fx-reveal", name: "Scroll reveal & parallax", category: "Scroll FX",
    description: "Reveal on enter (fade, zoom, blur, flip, clip, skew, with stagger), parallax layers at different speeds, a progress bar and marquees. Scroll inside the preview.",
    typeName: "RevealProps", imports: ["Reveal", "Parallax", "ScrollRoot"], sourceFile: "fx/Scroll", bare: true, previewHeight: 720,
    controls: [{ type: "select", name: "effect", options: [...revealEffects], default: "fadeUp" }, { type: "boolean", name: "repeat", label: "replay on re-enter", default: true }],
    render: (v) => (
      <div className="h-[100dvh] bg-[#0c0c0e] text-white">
        <ScrollRoot key={s(v, "effect") + b(v, "repeat")}>
          <ScrollProgressBar />
          <div className="flex h-[70vh] flex-col items-center justify-center gap-3 text-center"><p className="text-xs tracking-[.3em] text-zinc-500 uppercase">Scroll down</p><h2 className="font-display text-5xl font-semibold">Reveal · {s(v, "effect")}</h2></div>
          <Reveal effect={s(v, "effect") as never} repeat={b(v, "repeat")} stagger={120} className="mx-auto grid max-w-4xl gap-4 px-6 sm:grid-cols-3">
            {["Fast", "Smooth", "Accessible", "Tiny", "Themeable", "No deps"].map((t) => <div key={t} className="rounded-2xl border border-white/10 bg-[#141416] p-6"><b className="font-display text-xl">{t}</b><p className="mt-1 text-sm text-zinc-400">Staggered 120ms apart.</p></div>)}
          </Reveal>
          <div className="relative mt-32 h-[90vh] overflow-hidden">
            <p className="absolute inset-x-0 top-10 text-center text-xs tracking-[.3em] text-zinc-500 uppercase">Parallax layers</p>
            <Parallax speed={-0.6} className="absolute top-[20%] left-[10%]"><div className="size-40 rounded-full bg-primary/60 blur-2xl" /></Parallax>
            <Parallax speed={0.3} className="absolute top-[30%] left-1/2 -translate-x-1/2"><h3 className="font-display text-7xl font-bold tracking-tighter">Depth</h3></Parallax>
            <Parallax speed={1.1} rotate={20} className="absolute top-[55%] right-[12%]"><div className="size-24 rounded-3xl bg-[#fa8c15]" /></Parallax>
            <Parallax speed={0.7} rotate={-30} className="absolute top-[60%] left-[18%]"><div className="size-16 rounded-full border-4 border-white/70" /></Parallax>
          </div>
          <div className="py-16"><Marquee speed={20}>{["Reveal", "Parallax", "Marquee", "Sticky", "Pinned", "Stacked"].map((w) => <span key={w} className="font-display text-6xl font-bold text-white/20">{w} ✦</span>)}</Marquee></div>
          <div className="h-[40vh]" />
        </ScrollRoot>
      </div>
    ),
    code: (v) => `<ScrollRoot>  {/* or let the window scroll */}\n  <Reveal effect="${s(v, "effect")}"${b(v, "repeat") ? " repeat" : ""} stagger={120}>\n    <Card /><Card /><Card />\n  </Reveal>\n  <Parallax speed={0.3} rotate={10}>\n    <img src="/shape.png" alt="" />\n  </Parallax>\n  <Marquee speed={20}>{logos}</Marquee>\n</ScrollRoot>`,
  },
  {
    id: "auth-showcase", name: "Auth showcase", category: "Auth FX",
    description: "Statement sign-in cards. Diagonal: a serif, two-tone card whose colour panel slides across when you switch to Sign Up. Also glass over aurora, neon with a spinning border, and neo-brutalist.",
    typeName: "AuthShowcaseProps", imports: ["AuthShowcase"], sourceFile: "fx/AuthCards", bare: true, previewHeight: 700,
    controls: [{ type: "select", name: "design", options: ["diagonal", "glass", "neon", "brutal"], default: "diagonal" }, { type: "select", name: "palette", options: ["emerald", "navy", "wine", "noir"], default: "emerald" }],
    render: (v, cls) => <div className="flex min-h-[700px] items-center justify-center bg-[#efeee9] p-6 dark:bg-[#0c0c0e]"><AuthShowcase design={s(v, "design") as never} palette={s(v, "palette") as never} className={cls} /></div>,
    code: (v, cls) => el("AuthShowcase", { ...diff({ design: s(v, "design"), palette: s(v, "palette") }, { design: "diagonal", palette: "emerald" }), onSubmit: { expr: "(mode, values) => auth(mode, values)" }, className: cls }),
  },

  /* ── Sections ── */
  section("section-nav", "Navbar", "LandingNav", () => <><LandingNav /><div className="h-[150vh] p-10 text-[var(--lp-muted)]">Scroll: the bar turns to glass, hides while you scroll down and comes back when you scroll up.</div></>, "Sticky nav that turns to glass after scrolling and hides while scrolling down.", false),
  { ...section("section-hero", "Hero", "LandingHero", (v) => <LandingHero variant={s(v, "hero") as never} />, "Three heroes: parallax (floating cards at different depths), zoom (headline shrinks as a product window scales up, pinned) and split (rotating words + tilt card).", false),
    controls: [{ type: "select", name: "hero", options: ["parallax", "zoom", "split"], default: "parallax" }, { type: "select", name: "theme", options: THEMES, default: "noir" }],
    code: (v) => `<LandingTheme theme="${s(v, "theme")}">\n  ${el("LandingHero", { variant: s(v, "hero") })}\n</LandingTheme>` },
  section("section-logos", "Logo marquee", "LogoCloud", () => <LogoCloud />, "Infinite logo strip with faded edges; pauses on hover."),
  section("section-statement", "Scroll text reveal", "StatementSection", () => <StatementSection />, "A big statement whose words light up one by one as it scrolls past."),
  section("section-bento", "Feature bento", "FeatureBento", () => <FeatureBento />, "Bento grid of feature cards using spotlight, glow border, tilt and border-beam effects, revealed with a stagger."),
  section("section-sticky", "Sticky steps", "StickyFeatures", () => <StickyFeatures />, "Pinned section: the active step follows the scroll while the visual cross-fades."),
  section("section-horizontal", "Horizontal scroll", "HorizontalShowcase", () => <HorizontalShowcase />, "A pinned section whose row of panels slides sideways as you scroll down."),
  section("section-stack", "Stacking cards", "StackedCards", () => <StackedCards />, "Cards that stick and stack, shrinking and dimming the ones behind."),
  section("section-stats", "Stats band", "StatsBand", () => <StatsBand />, "Numbers that count up when they scroll into view."),
  section("section-testimonials", "Testimonial wall", "TestimonialWall", () => <TestimonialWall />, "Two rows of quotes drifting in opposite directions."),
  section("section-cta", "Circle reveal CTA", "CtaReveal", () => <CtaReveal />, "A gradient circle grows to fill the section as it scrolls in."),
  section("section-portfolio-hero", "Portfolio hero", "PortfolioHero", () => <PortfolioHero />, "Giant name with letter fly-in and an outlined surname, availability badge and magnetic button.", false),
  section("section-projects", "Project grid", "ProjectGrid", () => <ProjectGrid />, "Staggered two-column case studies with parallax covers and a hover arrow."),
  section("section-services", "Services list", "ServicesList", () => <ServicesList />, "Big service rows that fill with a gradient wipe on hover."),
  section("section-products", "Product grid", "ProductGrid", () => <ProductGrid />, "Shop grid with category chips, hover lift and slide-up add-to-cart with a floating cart counter."),
  section("section-market-hero", "Marketplace hero", "MarketHero", () => <MarketHero />, "Search-first hero with location filter and popular tags.", false),
  section("section-categories", "Category grid", "CategoryGrid", () => <CategoryGrid />, "Colourful category tiles with counts that zoom in with a stagger."),
  section("section-listings", "Listing cards", "ListingGrid", () => <ListingGrid />, "Marketplace listing cards: location, verified badge, price per unit, seller and rating."),
  section("section-footer", "Footer", "LandingFooter", () => <LandingFooter />, "Link columns over a giant parallax wordmark."),

  /* ── Landing ── */
  ...landingKinds.map((kind): ComponentEntry => ({
    id: `landing-${kind}`, name: LANDING_NAMES[kind][0], category: "Landing",
    description: LANDING_NAMES[kind][1] + " Scroll inside the preview to see the effects.",
    typeName: "LandingPageProps", imports: ["LandingPage"], sourceFile: "landing/Kinds", bare: true, previewHeight: 820,
    controls: [{ type: "select", name: "theme", options: THEMES, default: "noir" }, ...(kind === "saas" ? [{ type: "select" as const, name: "hero", options: ["parallax", "zoom", "split"], default: "parallax" }] : []), { type: "text", name: "brand", default: "" }],
    render: (v, cls) => <LandingPage key={s(v, "theme") + s(v, "hero")} kind={kind} theme={s(v, "theme") as never} hero={(s(v, "hero") || undefined) as never} brand={s(v, "brand") || undefined} className={cls} />,
    code: (v, cls) => el("LandingPage", { kind, ...diff({ theme: s(v, "theme"), hero: s(v, "hero") }, { theme: "noir", hero: "parallax" }), brand: s(v, "brand") || undefined, className: cls }),
  })),
];
