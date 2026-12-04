import { useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "../dashboard/icons";
import { ScrollRoot } from "../fx/motion";
import { Marquee, Parallax, Reveal, ScrollProgressBar } from "../fx/Scroll";
import { FxText } from "../fx/Text";
import { FxBackground, FxCard } from "../fx/Cards";
import { FxButton } from "../fx/Buttons";
import {
  CtaReveal, FeatureBento, HorizontalShowcase, LandingFooter, LandingHero, LandingNav, LandingTheme, LogoCloud, StackedCards, StatementSection, StatsBand,
  StickyFeatures, TestimonialWall, type HeroVariant, type LandingThemeName,
} from "./Sections";

/* Landing page types (SaaS, portfolio, agency, ecommerce, marketplace, dashboard product) and the sections only they use. */

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const eyebrow = "text-xs font-semibold tracking-[.22em] text-[var(--lp-accent)] uppercase";
const h2 = "font-display text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl";
const GRADS = ["#155dfc,#7c3aed", "#fa8c15,#e11d48", "#10b981,#0ea5e9", "#a855f7,#ec4899", "#f59e0b,#84cc16", "#0ea5e9,#155dfc"];
const grad = (i: number, deg = 135) => `linear-gradient(${deg}deg, ${GRADS[i % GRADS.length].split(",")[0]}, ${GRADS[i % GRADS.length].split(",")[1]})`;

/* ── Portfolio ── */
export function PortfolioHero({ name = "Malik Mueez", role = "Product designer & front-end developer" }: { name?: string; role?: string }) {
  return (
    <section className="relative flex min-h-[100dvh] flex-col justify-end overflow-hidden pb-16">
      <FxBackground variant="noise" />
      <div className={cn(container, "relative")}>
        <Reveal effect="fadeUp"><p className="flex items-center gap-2 text-sm text-[var(--lp-muted)]"><span className="size-2 animate-pulse rounded-full bg-emerald-400" />Available for freelance · Karachi / Remote</p></Reveal>
        <h1 className="mt-6 font-display text-[clamp(3.5rem,13vw,11rem)] leading-[0.85] font-bold tracking-tighter"><FxText effect="letters" text={name.split(" ")[0]} trigger="mount" /><br /><span className="text-[var(--lp-fg)]/25 [-webkit-text-stroke:2px_var(--lp-fg)] [-webkit-text-fill-color:transparent]">{name.split(" ").slice(1).join(" ")}</span></h1>
        <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
          <Reveal effect="fadeUp" delay={400}><p className="max-w-sm text-lg text-[var(--lp-muted)]">{role}. I design calm interfaces and build them with care.</p></Reveal>
          <Reveal effect="fadeUp" delay={550}><FxButton effect="magnetic" tone="light">Let's talk</FxButton></Reveal>
        </div>
      </div>
    </section>
  );
}

export function ProjectGrid({ projects = ["Kitebase marketplace", "Ledger banking app", "Atlas travel", "Nova design system", "Pulse fitness", "Orbit analytics"] }: { projects?: string[] }) {
  return (
    <section className={cn(container, "py-24")}>
      <div className="flex items-end justify-between gap-4"><div><p className={eyebrow}>Selected work</p><h2 className={cn(h2, "mt-4")}>Projects</h2></div><span className="font-mono text-sm text-[var(--lp-muted)]">({String(projects.length).padStart(2, "0")})</span></div>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p} effect={i % 2 ? "fadeLeft" : "fadeRight"} className={cn(i % 2 === 1 && "md:mt-24")}>
            <a href="#" className="group block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
                <Parallax speed={0.15} className="absolute -inset-10"><div className="h-[calc(100%+80px)] transition-transform duration-700 group-hover:scale-105" style={{ background: grad(i) }} /></Parallax>
                <div className="absolute inset-6 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-sm transition-transform duration-700 group-hover:scale-95" />
                <span className="absolute right-5 bottom-5 flex size-12 scale-0 items-center justify-center rounded-full bg-white text-zinc-900 transition-transform duration-500 group-hover:scale-100"><Icon name="arrowUp" size={18} className="rotate-45" /></span>
              </div>
              <div className="mt-4 flex justify-between"><b className="font-display text-xl">{p}</b><span className="text-sm text-[var(--lp-muted)]">{["Product", "Fintech", "Web", "System", "Mobile", "SaaS"][i % 6]} · 202{6 - (i % 3)}</span></div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── Agency / company ── */
export function ServicesList({ services = ["Brand strategy", "Product design", "Web development", "Mobile apps", "Growth marketing"] }: { services?: string[] }) {
  return (
    <section className={cn(container, "py-24")}>
      <p className={eyebrow}>What we do</p>
      <ul className="mt-8 border-t border-[var(--lp-line)]">
        {services.map((s, i) => (
          <li key={s} className="group relative overflow-hidden border-b border-[var(--lp-line)]">
            <span className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-y-100" style={{ background: grad(i, 90) }} />
            <a href="#" className="relative flex items-center gap-6 py-8 transition-[padding] duration-500 group-hover:px-6 group-hover:text-white">
              <span className="font-mono text-sm opacity-60">0{i + 1}</span>
              <span className="flex-1 font-display text-3xl font-semibold tracking-tight sm:text-5xl">{s}</span>
              <Icon name="arrowRight" size={28} className="-translate-x-4 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Ecommerce ── */
export function ProductGrid({ products = [["Aero runner", 129], ["Cloud hoodie", 89], ["Field watch", 249], ["Trail pack", 159], ["Studio buds", 199], ["Linen shirt", 69], ["Desk lamp", 119], ["Ceramic mug", 29]] as [string, number][] }: { products?: [string, number][] }) {
  const [cart, setCart] = useState<string[]>([]);
  const [cat, setCat] = useState("All");
  return (
    <section className={cn(container, "py-24")}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className={eyebrow}>New arrivals</p><h2 className={cn(h2, "mt-4")}>Shop the drop</h2></div>
        <div className="flex gap-2">{["All", "Wear", "Gear", "Home"].map((c) => <button key={c} type="button" onClick={() => setCat(c)} className={cn("rounded-full border px-4 py-1.5 text-sm transition", c === cat ? "border-[var(--lp-fg)] bg-[var(--lp-fg)] text-[var(--lp-bg)]" : "border-[var(--lp-line)] text-[var(--lp-muted)] hover:text-[var(--lp-fg)]")}>{c}</button>)}</div>
      </div>
      <Reveal effect="fadeUp" stagger={70} className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map(([name, price], i) => {
          const added = cart.includes(name);
          return (
            <div key={name} className="group">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-[var(--lp-card)]">
                <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110" style={{ background: `radial-gradient(circle at 50% 40%, ${GRADS[i % 6].split(",")[0]}cc, transparent 60%)` }} />
                <div className="absolute top-1/2 left-1/2 size-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[40%] shadow-2xl transition-transform duration-700 group-hover:-translate-y-[55%] group-hover:rotate-6" style={{ background: grad(i) }} />
                {i % 3 === 0 && <span className="absolute top-3 left-3 rounded-full bg-[var(--lp-accent)] px-2.5 py-0.5 text-[11px] font-bold text-white">NEW</span>}
                <button type="button" aria-label={`Add ${name} to cart`} onClick={() => setCart((c) => (added ? c.filter((x) => x !== name) : [...c, name]))}
                  className={cn("absolute inset-x-3 bottom-3 flex h-10 translate-y-14 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all duration-500 group-hover:translate-y-0", added ? "translate-y-0 bg-emerald-500 text-white" : "bg-white text-zinc-900")}>
                  <Icon name={added ? "check" : "bag"} size={15} />{added ? "Added" : "Add to cart"}
                </button>
              </div>
              <div className="mt-3 flex justify-between text-sm"><span>{name}</span><b>${price}</b></div>
            </div>
          );
        })}
      </Reveal>
      {cart.length > 0 && <div className="fixed right-6 bottom-6 z-50 flex animate-[fx-pop_.35s_ease-out] items-center gap-2 rounded-full bg-[var(--lp-fg)] px-5 py-3 text-sm font-semibold text-[var(--lp-bg)] shadow-2xl"><Icon name="bag" size={16} />{cart.length} in cart</div>}
    </section>
  );
}

/* ── Marketplace ── */
export function MarketHero({ title = "Buy and sell solar hardware, globally", subtitle = "12,000+ verified listings from distributors in 42 countries." }: { title?: string; subtitle?: string }) {
  const [q, setQ] = useState("");
  return (
    <section className="relative overflow-hidden pt-20 pb-24">
      <FxBackground variant="mesh" className="opacity-50" />
      <div className={cn(container, "relative text-center")}>
        <h1 className="mx-auto max-w-3xl font-display text-5xl leading-[1.02] font-semibold tracking-tight sm:text-7xl"><FxText effect="blurIn" text={title} trigger="mount" /></h1>
        <p className="mx-auto mt-5 max-w-lg text-lg text-[var(--lp-muted)]">{subtitle}</p>
        <form onSubmit={(e) => e.preventDefault()} className="mx-auto mt-9 flex max-w-2xl items-center gap-2 rounded-full border border-[var(--lp-line)] bg-[var(--lp-card)] p-2 shadow-2xl">
          <Icon name="search" size={18} className="ml-3 text-[var(--lp-muted)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search panels, inverters, batteries…" aria-label="Search listings" className="min-w-0 flex-1 bg-transparent text-sm text-[var(--lp-fg)] outline-none placeholder:text-[var(--lp-muted)]" />
          <select aria-label="Location" className="hidden rounded-full bg-transparent px-2 text-sm text-[var(--lp-muted)] outline-none sm:block"><option>Anywhere</option><option>Europe</option><option>USA</option></select>
          <button type="submit" className="rounded-full bg-[var(--lp-accent)] px-6 py-2.5 text-sm font-semibold text-white">Search</button>
        </form>
        <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs text-[var(--lp-muted)]">Popular: {["Mono 450W", "Hybrid 10kW", "LFP 5kWh", "Mounting"].map((t) => <button key={t} type="button" onClick={() => setQ(t)} className="rounded-full border border-[var(--lp-line)] px-3 py-1 hover:text-[var(--lp-fg)]">{t}</button>)}</div>
      </div>
    </section>
  );
}

export function CategoryGrid({ categories = [["Solar panels", "layers", 4820], ["Inverters", "zap", 2140], ["Batteries", "box", 1630], ["Mounting", "grid", 980], ["Cables", "link", 760], ["Tools", "settings", 410]] as [string, IconName, number][] }: { categories?: [string, IconName, number][] }) {
  return (
    <section className={cn(container, "py-16")}>
      <Reveal effect="zoom" stagger={60} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map(([c, icon, n], i) => (
          <a key={c} href="#" className="group flex flex-col items-center gap-3 rounded-3xl border border-[var(--lp-line)] bg-[var(--lp-card)] p-5 text-center transition hover:-translate-y-1 hover:border-[var(--lp-accent)]">
            <span className="flex size-14 items-center justify-center rounded-2xl text-white transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" style={{ background: grad(i) }}><Icon name={icon} size={24} /></span>
            <span className="text-sm font-semibold">{c}</span><span className="text-xs text-[var(--lp-muted)]">{n.toLocaleString()} listings</span>
          </a>
        ))}
      </Reveal>
    </section>
  );
}

export function ListingGrid() {
  const items = ["Mono 450W · 2 containers", "Hybrid inverter 10kW", "LFP battery 5kWh ×40", "Bifacial 540W panels", "Roof mounting kit", "Micro inverter 800W"];
  return (
    <section className={cn(container, "py-16")}>
      <div className="flex items-end justify-between"><div><p className={eyebrow}>Featured</p><h2 className={cn(h2, "mt-4")}>Hot listings</h2></div><a href="#" className="text-sm text-[var(--lp-muted)] hover:text-[var(--lp-fg)]">View all →</a></div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t, i) => (
          <Reveal key={t} effect="fadeUp" delay={i * 60}>
            <FxCard effect="lift" dark className="[&]:p-0">
              <div className="relative h-40" style={{ background: grad(i, 160) }}><span className="absolute top-3 left-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{["Rotterdam", "Austin", "Dubai", "Hamburg", "Karachi", "Lyon"][i]}</span>{i % 2 === 0 && <span className="absolute top-3 right-3 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white">Verified</span>}</div>
              <div className="p-5"><b className="font-display text-lg">{t}</b><div className="mt-3 flex items-center justify-between text-sm"><span className="text-zinc-400">From</span><b className="text-xl">${(0.18 + i * 0.03).toFixed(2)}<span className="text-xs text-zinc-400">/W</span></b></div>
                <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-zinc-400"><span className="flex size-6 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold">{["HT", "BE", "SP", "VC", "GG", "NS"][i]}</span>{["Helio Traders", "Brightline", "Sunpeak", "Volt & Co", "GreenGrid", "Nova Solar"][i]}<span className="ml-auto flex items-center gap-1 text-amber-400"><Icon name="star" size={12} />4.{9 - (i % 3)}</span></div>
              </div>
            </FxCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────────── Page types ───────────────────────────── */

export const landingKinds = ["saas", "portfolio", "agency", "ecommerce", "marketplace", "dashboard"] as const;
export type LandingKind = (typeof landingKinds)[number];

interface KindConfig { brand: string; links: string[]; cta: string; hero: (v?: HeroVariant) => ReactNode; body: ReactNode; stats?: { v: number; s: string; l: string; d?: number }[]; ctaTitle: string; statement?: string }
const KINDS: Record<LandingKind, KindConfig> = {
  saas: {
    brand: "Northwind", links: ["Product", "Features", "Pricing", "Stories"], cta: "Get started", ctaTitle: "Ready to sell smarter?",
    hero: (v) => <LandingHero variant={v} />,
    body: <><LogoCloud /><StatementSection /><FeatureBento /><StickyFeatures /><HorizontalShowcase /><StackedCards /></>,
  },
  portfolio: {
    brand: "Mueez.", links: ["Work", "About", "Services", "Contact"], cta: "Hire me", ctaTitle: "Have a project in mind?",
    hero: () => <PortfolioHero />,
    body: <><ProjectGrid /><div className="py-10"><Marquee speed={24}>{["Figma", "React", "Next.js", "Tailwind", "Motion", "Design systems", "Prototyping"].map((s) => <span key={s} className="font-display text-6xl font-bold whitespace-nowrap text-[var(--lp-fg)]/15">{s} ✦</span>)}</Marquee></div><StatementSection text="I believe good design is invisible. It removes friction, earns trust and quietly makes people's work a little easier every day." /><HorizontalShowcase items={["Research", "Wireframes", "Visual design", "Prototype", "Build", "Ship"]} /></>,
    stats: [{ v: 8, s: "+", l: "Years of experience" }, { v: 64, s: "", l: "Projects shipped" }, { v: 31, s: "", l: "Happy clients" }, { v: 12, s: "", l: "Awards" }],
  },
  agency: {
    brand: "Studio Kite", links: ["Work", "Services", "Studio", "Journal"], cta: "Start a project", ctaTitle: "Let's build what's next.",
    hero: () => <LandingHero variant="zoom" title="We design brands people remember" subtitle="An independent studio for strategy, design and technology." />,
    body: <><LogoCloud label="Brands we've partnered with" /><ServicesList /><StatementSection text="Great work happens at the intersection of strategy, craft and courage. We bring all three to every project, no matter its size." /><StackedCards /></>,
    stats: [{ v: 140, s: "+", l: "Projects" }, { v: 18, s: "", l: "Awards" }, { v: 9, s: "", l: "Countries" }, { v: 96, s: "%", l: "Return clients" }],
  },
  ecommerce: {
    brand: "Kinfolk", links: ["Shop", "Collections", "Journal", "About"], cta: "Cart (0)", ctaTitle: "Free shipping on your first order",
    hero: () => <LandingHero variant="split" title="Everyday goods, made better" subtitle="Thoughtfully designed essentials, shipped carbon-neutral in 2 days." />,
    body: <><LogoCloud label="As seen in" logos={["Vogue", "Wired", "Monocle", "Kinfolk", "Dezeen", "GQ", "Elle", "Hypebeast"]} /><ProductGrid /><StatementSection text="We make fewer, better things. Every product is tested for a year before it reaches your door." /></>,
    stats: [{ v: 250, s: "k+", l: "Happy customers" }, { v: 4.9, s: "★", l: "Average rating", d: 1 }, { v: 2, s: " days", l: "Delivery" }, { v: 100, s: "%", l: "Carbon neutral" }],
  },
  marketplace: {
    brand: "Solmarket", links: ["Browse", "Sell", "Pricing", "Help"], cta: "Post a listing", ctaTitle: "Start selling in minutes",
    hero: () => <MarketHero />,
    body: <><CategoryGrid /><ListingGrid /><StickyFeatures /><LogoCloud label="Trusted by 3,000+ distributors" /></>,
  },
  dashboard: {
    brand: "Metricly", links: ["Product", "Integrations", "Pricing", "Docs"], cta: "Try free", ctaTitle: "See your numbers clearly",
    hero: () => <LandingHero variant="zoom" title="All your metrics in one dashboard" subtitle="Connect your tools in a minute and watch revenue, users and churn update live." />,
    body: <><LogoCloud label="Connects with your stack" logos={["Stripe", "Shopify", "HubSpot", "Slack", "Postgres", "Segment", "Notion", "Zapier"]} /><FeatureBento /><StickyFeatures /><HorizontalShowcase items={["Revenue", "Cohorts", "Funnels", "Alerts", "Reports", "Goals"]} /></>,
  },
};

export interface LandingPageProps {
  kind?: LandingKind;
  theme?: LandingThemeName;
  /** Hero style for the SaaS page */
  hero?: HeroVariant;
  brand?: string;
  /** Own scroll container (previews, modals). false = the window scrolls. */
  contained?: boolean;
  className?: string;
}

/** A complete scroll-story landing page. `kind` picks the content and sections: SaaS, portfolio, agency, ecommerce, marketplace or dashboard product. */
export function LandingPage({ kind = "saas", theme = "noir", hero = "parallax", brand, contained = true, className }: LandingPageProps) {
  const k = KINDS[kind];
  const name = brand ?? k.brand;
  const body = (
    <>
      <ScrollProgressBar color="linear-gradient(90deg,var(--lp-accent),var(--lp-accent-2))" />
      <LandingNav brand={name} links={k.links} cta={k.cta} />
      {k.hero(hero)}
      {k.body}
      <StatsBand stats={k.stats} />
      <TestimonialWall />
      <CtaReveal title={k.ctaTitle} />
      <LandingFooter brand={name} />
    </>
  );
  return (
    <LandingTheme theme={theme} className={cn(contained && "h-[100dvh]", className)}>
      {contained ? <ScrollRoot>{body}</ScrollRoot> : body}
    </LandingTheme>
  );
}

export type ProjectGridProps = Parameters<typeof ProjectGrid>[0];
export type ServicesListProps = Parameters<typeof ServicesList>[0];
export type ProductGridProps = Parameters<typeof ProductGrid>[0];
export type MarketHeroProps = Parameters<typeof MarketHero>[0];
export type CategoryGridProps = Parameters<typeof CategoryGrid>[0];
export type ListingGridProps = Record<string, never>;
export type PortfolioHeroProps = Parameters<typeof PortfolioHero>[0];
