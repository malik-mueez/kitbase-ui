import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "../dashboard/icons";
import { useScrollProgress, useScrollRootRef, useScrollVar } from "../fx/motion";
import { HorizontalScroll, Marquee, Parallax, Reveal, ScrollTextReveal, StickyStack } from "../fx/Scroll";
import { CountUp, FxText } from "../fx/Text";
import { FxBackground, FxCard } from "../fx/Cards";
import { FxButton } from "../fx/Buttons";

/* Landing page sections. Each works alone; wrap them in <LandingTheme> for colours and <ScrollRoot> (or the
   window) for scroll effects. <LandingPage> puts them all together. */

export type LandingThemeName = "noir" | "light" | "portal";
const THEMES: Record<LandingThemeName, Record<string, string>> = {
  noir: { "--lp-bg": "#0a0a0b", "--lp-fg": "#f4f4f5", "--lp-muted": "#a1a1aa", "--lp-card": "#141416", "--lp-line": "rgba(255,255,255,.1)", "--lp-accent": "#fa8c15", "--lp-accent-2": "#155dfc" },
  light: { "--lp-bg": "#fafaf9", "--lp-fg": "#0c0a09", "--lp-muted": "#57534e", "--lp-card": "#ffffff", "--lp-line": "rgba(12,10,9,.1)", "--lp-accent": "#155dfc", "--lp-accent-2": "#fa8c15" },
  portal: { "--lp-bg": "#001a33", "--lp-fg": "#f0f6ff", "--lp-muted": "#9fb3d1", "--lp-card": "#062649", "--lp-line": "rgba(255,255,255,.12)", "--lp-accent": "#fa8c15", "--lp-accent-2": "#2b7fff" },
};

export function LandingTheme({ theme = "noir", children, className, style }: { theme?: LandingThemeName; children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={cn("bg-[var(--lp-bg)] font-sans text-[var(--lp-fg)] antialiased", className)} style={{ ...(THEMES[theme] as CSSProperties), ...style }}>{children}</div>;
}

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const eyebrow = "text-xs font-semibold tracking-[.22em] text-[var(--lp-accent)] uppercase";
const h2 = "font-display text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl";

/* ── Nav: transparent at the top, glass once you scroll, hides while scrolling down ── */
export function LandingNav({ brand = "Northwind", links = ["Product", "Features", "Pricing", "Stories"], cta = "Get started" }: { brand?: string; links?: string[]; cta?: string }) {
  const root = useScrollRootRef();
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState({ solid: false, hidden: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const win = el.ownerDocument.defaultView ?? window;
    const scroller = root?.current ?? null;
    const target: HTMLElement | Window = scroller ?? win;
    let last = 0;
    const on = () => {
      const y = scroller ? scroller.scrollTop : win.scrollY;
      setState({ solid: y > 24, hidden: y > 320 && y > last });
      last = y;
    };
    target.addEventListener("scroll", on, { passive: true });
    return () => target.removeEventListener("scroll", on);
  }, [root]);
  return (
    <header ref={ref} className={cn("sticky top-0 z-40 transition-all duration-500", state.hidden && "-translate-y-full", state.solid ? "border-b border-[var(--lp-line)] bg-[var(--lp-bg)]/70 backdrop-blur-xl" : "border-b border-transparent")}>
      <div className={cn(container, "flex h-16 items-center gap-6")}>
        <span className="flex items-center gap-2 font-display text-lg font-bold"><span className="size-6 rounded-md bg-[linear-gradient(135deg,var(--lp-accent),var(--lp-accent-2))]" />{brand}</span>
        <nav className="ml-6 hidden gap-6 text-sm text-[var(--lp-muted)] md:flex">{links.map((l) => <a key={l} href="#" className="transition-colors hover:text-[var(--lp-fg)]">{l}</a>)}</nav>
        <div className="ml-auto flex items-center gap-3"><a href="#" className="hidden text-sm text-[var(--lp-muted)] hover:text-[var(--lp-fg)] sm:block">Sign in</a>
          <a href="#" className="rounded-full bg-[var(--lp-fg)] px-4 py-2 text-sm font-semibold text-[var(--lp-bg)] transition hover:opacity-85">{cta}</a></div>
      </div>
    </header>
  );
}

/* ── Hero ── */
export type HeroVariant = "parallax" | "zoom" | "split";

export function LandingHero({ variant = "parallax", title = "Sell more solar with less effort", subtitle = "Listings, offers, invoices and payments in one calm workspace. Built for teams who move containers, not spreadsheets." }: { variant?: HeroVariant; title?: string; subtitle?: string }) {
  if (variant === "zoom") return <ZoomHero title={title} subtitle={subtitle} />;
  if (variant === "split") return <SplitHero title={title} subtitle={subtitle} />;
  return (
    <section className="relative flex min-h-[100dvh] items-center overflow-hidden">
      <FxBackground variant="grid" className="text-[var(--lp-fg)]" />
      <Parallax speed={-0.5} className="absolute inset-0"><FxBackground variant="aurora" className="opacity-70" /></Parallax>
      {/* floating UI cards at different depths */}
      <Parallax speed={0.9} rotate={-8} className="absolute top-[18%] left-[4%] hidden lg:block"><MiniCard icon="dollar" label="Revenue" value="$48.2k" tone="#10b981" /></Parallax>
      <Parallax speed={0.55} rotate={6} className="absolute top-[62%] left-[10%] hidden lg:block"><MiniCard icon="tag" label="New offers" value="+128" tone="var(--lp-accent)" /></Parallax>
      <Parallax speed={1.2} rotate={10} className="absolute top-[22%] right-[5%] hidden lg:block"><MiniCard icon="users" label="Buyers online" value="1,284" tone="var(--lp-accent-2)" /></Parallax>
      <Parallax speed={0.35} rotate={-4} className="absolute top-[66%] right-[9%] hidden lg:block"><MiniCard icon="checkCircle" label="Invoice paid" value="INV-2044" tone="#a855f7" /></Parallax>
      <div className={cn(container, "relative text-center")}>
        <Reveal effect="blur"><span className="inline-flex items-center gap-2 rounded-full border border-[var(--lp-line)] bg-[var(--lp-card)]/60 px-3 py-1 text-xs text-[var(--lp-muted)] backdrop-blur"><span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />New: instant payouts</span></Reveal>
        <Parallax speed={-0.25} fade><h1 className="mx-auto mt-6 max-w-4xl font-display text-5xl leading-[0.98] font-semibold tracking-tight sm:text-7xl lg:text-8xl"><FxText effect="blurIn" text={title} trigger="mount" /></h1></Parallax>
        <Reveal effect="fadeUp" delay={500}><p className="mx-auto mt-6 max-w-xl text-lg text-[var(--lp-muted)]">{subtitle}</p></Reveal>
        <Reveal effect="fadeUp" delay={700} className="mt-9 flex flex-wrap justify-center gap-3">
          <div className="flex flex-wrap justify-center gap-3"><FxButton effect="slideFill" tone="light">Start free</FxButton><FxButton effect="borderChase" tone="dark">Book a demo</FxButton></div>
        </Reveal>
      </div>
      <ScrollCue />
    </section>
  );
}

function MiniCard({ icon, label, value, tone }: { icon: IconName; label: string; value: string; tone: string }) {
  return (
    <div className="flex w-52 items-center gap-3 rounded-2xl border border-[var(--lp-line)] bg-[var(--lp-card)]/80 p-3.5 shadow-2xl backdrop-blur-xl">
      <span className="flex size-10 items-center justify-center rounded-xl text-white" style={{ background: tone }}><Icon name={icon} size={18} /></span>
      <span><span className="block text-xs text-[var(--lp-muted)]">{label}</span><b className="font-display text-lg">{value}</b></span>
    </div>
  );
}

function ScrollCue() {
  return <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[.3em] text-[var(--lp-muted)] uppercase">Scroll<span className="flex h-9 w-5 justify-center rounded-full border border-[var(--lp-line)] pt-1.5"><span className="size-1 animate-[fx-float_1.6s_ease-in-out_infinite] rounded-full bg-[var(--lp-fg)]" /></span></div>;
}

/** Giant headline shrinks and fades while a product window scales up from behind it */
function ZoomHero({ title, subtitle }: { title: string; subtitle: string }) {
  const ref = useScrollVar<HTMLElement>("pin");
  return (
    <section ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-[100dvh] flex-col items-center justify-center overflow-hidden">
        <FxBackground variant="mesh" className="opacity-60" />
        <div className="relative text-center will-change-transform" style={{ transform: "scale(calc(1 - var(--p,0) * .5))", opacity: "calc(1 - var(--p,0) * 1.6)" }}>
          <h1 className="font-display text-6xl leading-[0.95] font-semibold tracking-tighter sm:text-8xl lg:text-[9rem]">{title.split(" ").slice(0, 3).join(" ")}<br /><span className="bg-[linear-gradient(90deg,var(--lp-accent),var(--lp-accent-2))] bg-clip-text text-transparent">{title.split(" ").slice(3).join(" ")}</span></h1>
          <p className="mx-auto mt-6 max-w-lg text-lg text-[var(--lp-muted)]">{subtitle}</p>
        </div>
        <div className="absolute top-1/2 left-1/2 w-[86%] max-w-5xl -translate-x-1/2 will-change-transform" style={{ transform: "translate(-50%, calc(40% - var(--p,0) * 85%)) scale(calc(.55 + var(--p,0) * .45))", opacity: "min(1, calc(var(--p,0) * 3))" }}>
          <AppWindow />
        </div>
      </div>
    </section>
  );
}

function SplitHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <FxBackground variant="dots" className="text-[var(--lp-fg)]" />
      <div className={cn(container, "relative grid items-center gap-14 lg:grid-cols-2")}>
        <div>
          <Reveal effect="fadeUp"><p className={eyebrow}>Sales workspace</p></Reveal>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] font-semibold tracking-tight sm:text-6xl"><FxText effect="rotate" text={`${title.split(" ").slice(0, 2).join(" ")}`} words={["faster", "smarter", "together", "globally"]} trigger="mount" /></h1>
          <Reveal effect="fadeUp" delay={200}><p className="mt-6 max-w-md text-lg text-[var(--lp-muted)]">{subtitle}</p></Reveal>
          <Reveal effect="fadeUp" delay={350}><div className="mt-8 flex flex-wrap gap-3"><FxButton effect="magnetic" tone="light">Start free</FxButton><FxButton effect="underline" tone="dark" className="text-[var(--lp-fg)]">Watch the tour</FxButton></div></Reveal>
        </div>
        <Reveal effect="zoom" delay={200}>
          <FxCard effect="tilt" className="[&>div]:p-2"><AppWindow /></FxCard>
        </Reveal>
      </div>
    </section>
  );
}

function AppWindow() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--lp-line)] bg-[var(--lp-card)] shadow-[0_40px_120px_-30px_rgba(0,0,0,.6)]">
      <div className="flex items-center gap-1.5 border-b border-[var(--lp-line)] px-4 py-3">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}<span className="ml-3 text-xs text-[var(--lp-muted)]">portal.northwind.io</span></div>
      <div className="grid grid-cols-[120px_1fr] gap-4 p-4 sm:grid-cols-[160px_1fr]">
        <div className="space-y-2 rounded-xl bg-[#003366] p-3">{["Dashboard", "Listings", "Offers", "Invoices", "Payments"].map((l, i) => <div key={l} className={cn("rounded-md px-2 py-1.5 text-[11px]", i === 2 ? "font-semibold text-[#fa8c15]" : "text-white/70")}>{l}</div>)}</div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">{[["Revenue", "$48.2k"], ["Deals", "128"], ["Offers", "312"]].map(([l, v]) => <div key={l} className="rounded-xl border border-[var(--lp-line)] p-3"><p className="text-[10px] text-[var(--lp-muted)]">{l}</p><p className="font-display text-base font-semibold">{v}</p></div>)}</div>
          <div className="flex h-28 items-end gap-1.5 rounded-xl border border-[var(--lp-line)] p-3">{[40, 62, 48, 75, 58, 82, 70, 92, 66, 88, 78, 96].map((h, i) => <span key={i} className="flex-1 rounded-t bg-[linear-gradient(to_top,var(--lp-accent-2),var(--lp-accent))]" style={{ height: `${h}%`, opacity: 0.45 + i * 0.045 }} />)}</div>
        </div>
      </div>
    </div>
  );
}

/* ── Logos ── */
export function LogoCloud({ label = "Trusted by fast-moving teams", logos = ["Helio", "Brightline", "Sunpeak", "Volt&Co", "GreenGrid", "Nova", "Atlas", "Lumen"] }: { label?: string; logos?: string[] }) {
  return (
    <section className="border-y border-[var(--lp-line)] py-10">
      <p className="mb-6 text-center text-xs tracking-[.2em] text-[var(--lp-muted)] uppercase">{label}</p>
      <Marquee speed={28} gap={64}>{logos.map((l) => <span key={l} className="font-display text-2xl font-semibold whitespace-nowrap text-[var(--lp-muted)] opacity-70 transition hover:text-[var(--lp-fg)] hover:opacity-100">{l}</span>)}</Marquee>
    </section>
  );
}

/* ── Scroll-linked statement ── */
export function StatementSection({ text = "We believe selling energy should feel as clean as the energy itself. Fewer tabs, fewer emails, fewer surprises. Just deals that move." }: { text?: string }) {
  return (
    <section className={cn(container, "py-32 sm:py-44")}>
      <p className={eyebrow}>Our belief</p>
      <ScrollTextReveal text={text} className="mt-6 font-display text-3xl leading-[1.2] font-medium tracking-tight sm:text-5xl" />
    </section>
  );
}

/* ── Bento features ── */
export function FeatureBento() {
  const items: { title: string; text: string; icon: IconName; span?: string; effect: "spotlight" | "glowBorder" | "tilt" | "borderBeam" | "lift" }[] = [
    { title: "Listings in minutes", text: "Panels, inverters, batteries. Templates fill specs for you.", icon: "layers", span: "md:col-span-2", effect: "spotlight" },
    { title: "Live offers", text: "Counter, accept or decline right in chat.", icon: "message", effect: "glowBorder" },
    { title: "Invoices that chase themselves", text: "Automatic reminders and card payments.", icon: "receipt", effect: "tilt" },
    { title: "Analytics", text: "See what sells, where and to whom.", icon: "chart", span: "md:col-span-2", effect: "borderBeam" },
  ];
  return (
    <section className={cn(container, "py-24")}>
      <Reveal effect="fadeUp"><p className={eyebrow}>Features</p><h2 className={cn(h2, "mt-4 max-w-2xl")}>Everything a sales team needs. Nothing it doesn't.</h2></Reveal>
      <Reveal effect="fadeUp" stagger={120} className="mt-12 grid gap-4 md:grid-cols-3">
        {items.map((it) => (
          <div key={it.title} className={cn("h-full", it.span)}>
            <FxCard effect={it.effect} className="h-full [&>div]:h-full" dark>
              <span className="flex size-11 items-center justify-center rounded-2xl bg-[var(--lp-accent)]/15 text-[var(--lp-accent)]"><Icon name={it.icon} size={20} /></span>
              <h3 className="mt-6 font-display text-xl font-semibold">{it.title}</h3>
              <p className="mt-2 text-sm text-zinc-400">{it.text}</p>
            </FxCard>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* ── Sticky features: left text pinned, the step follows the scroll ── */
export function StickyFeatures({ steps = [
  { title: "List", text: "Create a public or private listing with photos, specs and price tiers.", icon: "layers" as IconName, color: "#155dfc" },
  { title: "Negotiate", text: "Buyers send offers; you counter in a chat that keeps every number.", icon: "message" as IconName, color: "#fa8c15" },
  { title: "Invoice", text: "One click turns the accepted offer into a branded invoice.", icon: "receipt" as IconName, color: "#10b981" },
  { title: "Get paid", text: "Card or bank transfer, with payouts in two days.", icon: "wallet" as IconName, color: "#a855f7" },
] }: { steps?: { title: string; text: string; icon: IconName; color: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useScrollProgress(ref, (p) => setActive(Math.min(steps.length - 1, Math.floor(p * steps.length))), "pin");
  return (
    <section ref={ref} className="relative" style={{ height: `${steps.length * 70 + 30}vh` }}>
      <div className={cn(container, "sticky top-0 grid h-[100dvh] items-center gap-12 lg:grid-cols-2")}>
        <div>
          <p className={eyebrow}>How it works</p>
          <h2 className={cn(h2, "mt-4")}>From listing to payout in four steps</h2>
          <ol className="mt-10 space-y-2">
            {steps.map((s, i) => (
              <li key={s.title} className={cn("rounded-2xl border p-5 transition-all duration-500", i === active ? "border-[var(--lp-line)] bg-[var(--lp-card)]" : "border-transparent opacity-40")}>
                <div className="flex items-center gap-3"><span className="font-mono text-xs text-[var(--lp-muted)]">0{i + 1}</span><b className="font-display text-lg">{s.title}</b></div>
                <div className={cn("grid transition-all duration-500", i === active ? "mt-2 grid-rows-[1fr]" : "grid-rows-[0fr]")}><p className="overflow-hidden text-sm text-[var(--lp-muted)]">{s.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="relative hidden aspect-square lg:block">
          {steps.map((s, i) => (
            <div key={s.title} className={cn("absolute inset-0 flex items-center justify-center rounded-[32px] border border-[var(--lp-line)] transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]", i === active ? "scale-100 opacity-100" : i < active ? "-translate-y-8 scale-95 opacity-0" : "translate-y-8 scale-95 opacity-0")}
              style={{ background: `radial-gradient(circle at 30% 20%, ${s.color}55, transparent 60%), var(--lp-card)` }}>
              <span className="flex size-32 items-center justify-center rounded-[36px] text-white shadow-2xl" style={{ background: s.color, boxShadow: `0 30px 80px -20px ${s.color}` }}><Icon name={s.icon} size={56} /></span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Horizontal gallery ── */
export function HorizontalShowcase({ items = ["Marketplace", "Deal chat", "Invoices", "Analytics", "Payouts", "Team"] }: { items?: string[] }) {
  const colors = ["#155dfc", "#fa8c15", "#10b981", "#a855f7", "#0ea5e9", "#f43f5e"];
  return (
    <HorizontalScroll height={320} header={<div className={container}><p className={eyebrow}>Showcase</p><h2 className={cn(h2, "mt-4")}>Scroll sideways through the product</h2></div>}>
      {items.map((it, i) => (
        <div key={it} className="relative flex h-[52vh] w-[70vw] shrink-0 flex-col justify-end overflow-hidden rounded-[28px] border border-[var(--lp-line)] p-8 sm:w-[44vw] lg:w-[34vw]" style={{ background: `linear-gradient(160deg, ${colors[i % 6]}, #050505 85%)` }}>
          <span className="absolute top-6 right-7 font-display text-7xl font-bold text-white/15">0{i + 1}</span>
          <h3 className="font-display text-3xl font-semibold text-white">{it}</h3>
          <p className="mt-2 max-w-xs text-sm text-white/70">A pinned section moves this row sideways as you scroll down.</p>
        </div>
      ))}
    </HorizontalScroll>
  );
}

/* ── Stacking cards ── */
export function StackedCards() {
  const cards = [
    { k: "01", t: "Built for distributors", d: "Bulk pricing, container quantities and warehouse locations out of the box.", c: "#155dfc" },
    { k: "02", t: "Made for teams", d: "Roles, shared inboxes and handover notes so no deal falls through.", c: "#fa8c15" },
    { k: "03", t: "Ready for scale", d: "APIs, webhooks and SSO when you outgrow spreadsheets for good.", c: "#10b981" },
  ];
  return (
    <section className={cn(container, "py-24")}>
      <Reveal effect="fadeUp"><p className={eyebrow}>Why us</p><h2 className={cn(h2, "mt-4 mb-10")}>Cards that stack as you scroll</h2></Reveal>
      <StickyStack top={90}>
        {cards.map((c) => (
          <div key={c.k} className="grid min-h-[60vh] overflow-hidden rounded-[32px] border border-[var(--lp-line)] bg-[var(--lp-card)] md:grid-cols-2">
            <div className="flex flex-col justify-between p-10"><span className="font-mono text-sm" style={{ color: c.c }}>{c.k}</span><div><h3 className="font-display text-4xl font-semibold">{c.t}</h3><p className="mt-4 max-w-sm text-[var(--lp-muted)]">{c.d}</p></div></div>
            <div className="relative hidden md:block" style={{ background: `radial-gradient(circle at 50% 50%, ${c.c}, transparent 70%)` }}><FxBackground variant="rings" className="text-white" /></div>
          </div>
        ))}
      </StickyStack>
    </section>
  );
}

/* ── Stats ── */
export function StatsBand({ stats = [{ v: 12840, s: "+", l: "Deals closed" }, { v: 98, s: "%", l: "On-time payouts" }, { v: 42, s: "", l: "Countries" }, { v: 3.2, s: "x", l: "Faster invoicing", d: 1 }] }: { stats?: { v: number; s: string; l: string; d?: number }[] }) {
  return (
    <section className="border-y border-[var(--lp-line)]">
      <div className={cn(container, "grid grid-cols-2 divide-[var(--lp-line)] lg:grid-cols-4 lg:divide-x")}>
        {stats.map((s, i) => (
          <Reveal key={s.l} effect="fadeUp" delay={i * 100} className="px-4 py-12 text-center">
            <p className="font-display text-5xl font-semibold tracking-tight"><StatNumber {...s} /></p>
            <p className="mt-2 text-sm text-[var(--lp-muted)]">{s.l}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
function StatNumber({ v, s, d }: { v: number; s: string; d?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [go, setGo] = useState(false);
  useScrollProgress(ref, (p) => { if (p > 0.15) setGo(true); });
  return <span ref={ref}><CountUp to={v} run={go} suffix={s} decimals={d ?? 0} /></span>;
}

/* ── Testimonials: two rows drifting in opposite directions ── */
const QUOTES = [
  ["Closed our biggest container deal in a week.", "Daniel Ortiz", "Helio Traders"], ["Invoices finally chase themselves.", "Mei Lin", "Nova Solar"], ["Our team stopped living in email.", "Omar Farooq", "Volt & Co"],
  ["The cleanest B2B tool we use.", "Sara Malik", "GreenGrid"], ["Offers in chat changed everything.", "Leo Brandt", "Atlas Power"], ["Payouts in two days, every time.", "Malik Mueez", "Sunpeak"],
];
export function TestimonialWall() {
  const card = ([q, n, c]: string[]) => (
    <figure key={q} className="w-80 shrink-0 rounded-3xl border border-[var(--lp-line)] bg-[var(--lp-card)] p-6">
      <div className="flex gap-0.5 text-[var(--lp-accent)]">{Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" size={14} />)}</div>
      <blockquote className="mt-3 text-[15px] leading-relaxed">“{q}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--lp-accent),var(--lp-accent-2))] text-xs font-bold text-white">{n.split(" ").map((p) => p[0]).join("")}</span><span className="text-sm"><b className="block">{n}</b><span className="text-[var(--lp-muted)]">{c}</span></span></figcaption>
    </figure>
  );
  return (
    <section className="py-24">
      <Reveal effect="fadeUp" className={cn(container, "mb-12 text-center")}><p className={eyebrow}>Loved by sellers</p><h2 className={cn(h2, "mt-4")}>Don't take our word for it</h2></Reveal>
      <div className="space-y-5"><Marquee speed={45} gap={20}>{QUOTES.map(card)}</Marquee><Marquee speed={50} gap={20} reverse>{[...QUOTES].reverse().map(card)}</Marquee></div>
    </section>
  );
}

/* ── CTA: a circle grows to fill the section as it scrolls in ── */
export function CtaReveal({ title = "Ready to sell smarter?", cta = "Start free trial" }: { title?: string; cta?: string }) {
  const ref = useScrollVar<HTMLElement>("through");
  return (
    <section ref={ref} className="relative flex min-h-[90vh] items-center justify-center overflow-hidden">
      <div className="absolute top-1/2 left-1/2 aspect-square w-[160vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(135deg,var(--lp-accent),var(--lp-accent-2))] will-change-transform" style={{ transform: "translate(-50%,-50%) scale(calc(min(1, var(--p,0) * 1.9)))" }} />
      <div className="relative px-5 text-center text-white">
        <h2 className="font-display text-5xl font-semibold tracking-tight sm:text-7xl">{title}</h2>
        <p className="mx-auto mt-5 max-w-md text-lg text-white/80">14 days free. No card needed. Cancel anytime.</p>
        <div className="mt-9 flex justify-center"><FxButton effect="liquid" tone="light">{cta}</FxButton></div>
      </div>
    </section>
  );
}

/* ── Footer with a giant parallax wordmark ── */
export function LandingFooter({ brand = "Northwind" }: { brand?: string }) {
  const cols = { Product: ["Features", "Pricing", "Changelog", "Roadmap"], Company: ["About", "Careers", "Press", "Contact"], Resources: ["Docs", "Guides", "API", "Status"] };
  return (
    <footer className="overflow-hidden border-t border-[var(--lp-line)] pt-16">
      <div className={cn(container, "grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]")}>
        <div><span className="flex items-center gap-2 font-display text-lg font-bold"><span className="size-6 rounded-md bg-[linear-gradient(135deg,var(--lp-accent),var(--lp-accent-2))]" />{brand}</span><p className="mt-3 max-w-xs text-sm text-[var(--lp-muted)]">The sales workspace for solar distributors.</p></div>
        {Object.entries(cols).map(([h, ls]) => <div key={h}><p className="text-sm font-semibold">{h}</p><ul className="mt-3 space-y-2 text-sm text-[var(--lp-muted)]">{ls.map((l) => <li key={l}><a href="#" className="hover:text-[var(--lp-fg)]">{l}</a></li>)}</ul></div>)}
      </div>
      <Parallax speed={-0.3}><p className="mt-14 text-center font-display text-[19vw] leading-[0.8] font-bold tracking-tighter text-[var(--lp-fg)]/[0.07] select-none">{brand}</p></Parallax>
    </footer>
  );
}

export type LandingNavProps = Parameters<typeof LandingNav>[0];
export type LandingHeroProps = Parameters<typeof LandingHero>[0];
export type LogoCloudProps = Parameters<typeof LogoCloud>[0];
export type StatementSectionProps = Parameters<typeof StatementSection>[0];
export type FeatureBentoProps = Record<string, never>;
export type StickyFeaturesProps = Parameters<typeof StickyFeatures>[0];
export type HorizontalShowcaseProps = Parameters<typeof HorizontalShowcase>[0];
export type StackedCardsProps = Record<string, never>;
export type StatsBandProps = Parameters<typeof StatsBand>[0];
export type TestimonialWallProps = Record<string, never>;
export type CtaRevealProps = Parameters<typeof CtaReveal>[0];
export type LandingFooterProps = Parameters<typeof LandingFooter>[0];
