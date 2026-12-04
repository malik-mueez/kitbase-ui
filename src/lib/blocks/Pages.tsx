import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "../dashboard/icons";
import { Input } from "../components/Input";
import { Checkbox, PinInput } from "../dashboard/FormControls";
import { SegmentedControl } from "../dashboard/Filters";
import { Accordion, StatusTag } from "../dashboard/Widgets";
import { team } from "./sampleData";

/* Full-page templates: auth, status / error, pricing, profile, invoice, FAQ, team and timeline.
   Each takes a `variant` so the same page comes in several looks. */

const primaryBtn = "inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--ui-radius)] bg-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--ui-primary-hover)]";
const ghostBtn = "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-4 text-sm font-medium text-[var(--ui-heading)] transition hover:bg-[var(--ui-surface-raised)]";
const page = "min-h-[100dvh] bg-[var(--ui-bg-layout)] font-sans text-[var(--ui-text)]";
const heading = "font-display font-semibold text-[var(--ui-heading)]";
const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2);

function Logo({ light, name = "Kitebase" }: { light?: boolean; name?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-lg font-bold", light ? "text-white" : "text-[var(--ui-heading)]")}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-[#fa8c15] text-sm text-white">{name.slice(0, 2).toUpperCase()}</span>{name}
    </span>
  );
}

/* ───────────────────────────── Auth ───────────────────────────── */

export type AuthMode = "signin" | "signup" | "forgot" | "lock" | "twoStep";
export type AuthLayout = "split" | "centered" | "cover" | "minimal";

export interface AuthPageProps {
  mode?: AuthMode;
  /** split = form + brand panel; centered = card on soft background; cover = card over a navy hero; minimal = bare form */
  layout?: AuthLayout;
  brand?: string;
  onSubmit?: (values: Record<string, string>) => void;
  className?: string;
}

const AUTH_COPY: Record<AuthMode, { title: string; text: string; cta: string }> = {
  signin: { title: "Welcome back", text: "Sign in to continue to your portal.", cta: "Sign in" },
  signup: { title: "Create your account", text: "Start selling in minutes. No card needed.", cta: "Create account" },
  forgot: { title: "Forgot password?", text: "Enter your email and we'll send you a reset link.", cta: "Send reset link" },
  lock: { title: "Hi Mueez, welcome back", text: "Your session is locked. Enter your password to unlock.", cta: "Unlock" },
  twoStep: { title: "Verify it's you", text: "Enter the 6-digit code we sent to ay••••@kitebase.com.", cta: "Verify" },
};

export function AuthPage({ mode = "signin", layout = "split", brand = "Kitebase", onSubmit, className }: AuthPageProps) {
  const [show, setShow] = useState(false);
  const c = AUTH_COPY[mode];
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); onSubmit?.(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>); };
  const password = (label = "Password") => (
    <div className="relative">
      <Input name="password" label={label} type={show ? "text" : "password"} placeholder="••••••••" required />
      <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-2 bottom-2 rounded p-1 text-zinc-400 hover:text-zinc-700"><Icon name="eye" size={17} /></button>
    </div>
  );

  const form = (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4">
      {layout !== "split" && <div className="mb-6 flex justify-center"><Logo name={brand} /></div>}
      {mode === "lock" && <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">MM</span>}
      {mode === "twoStep" && <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Icon name="shield" size={26} /></span>}
      <div className={cn((mode === "lock" || mode === "twoStep" || layout !== "split") && "text-center")}>
        <h1 className={cn(heading, "text-2xl")}>{c.title}</h1>
        <p className="mt-1.5 text-sm text-[var(--ui-text-secondary)]">{c.text}</p>
      </div>
      {(mode === "signin" || mode === "signup") && (
        <>
          <div className="grid grid-cols-2 gap-2">{["Google", "Microsoft"].map((p) => <button key={p} type="button" className={ghostBtn}><Icon name="globe" size={16} />{p}</button>)}</div>
          <div className="flex items-center gap-3 text-xs text-[var(--ui-text-secondary)]"><span className="h-px flex-1 bg-[var(--ui-border)]" />or with email<span className="h-px flex-1 bg-[var(--ui-border)]" /></div>
        </>
      )}
      {mode === "signup" && <Input name="name" label="Full name" placeholder="Malik Mueez" required />}
      {(mode === "signin" || mode === "signup" || mode === "forgot") && <Input name="email" type="email" label="Email" placeholder="you@company.com" required />}
      {(mode === "signin" || mode === "signup" || mode === "lock") && password()}
      {mode === "twoStep" && <div className="flex justify-center"><PinInput length={6} /></div>}
      {mode === "signin" && <div className="flex items-center justify-between text-sm"><Checkbox label="Remember me" defaultChecked /><a href="#" className="font-medium text-primary hover:underline">Forgot password?</a></div>}
      {mode === "signup" && <Checkbox label={<span>I agree to the <a href="#" className="text-primary">terms</a> and <a href="#" className="text-primary">privacy policy</a></span>} />}
      <button type="submit" className={primaryBtn}>{c.cta}</button>
      <p className="text-center text-sm text-[var(--ui-text-secondary)]">
        {mode === "signin" ? <>New here? <a href="#" className="font-medium text-primary">Create an account</a></>
          : mode === "twoStep" ? <>Didn't get it? <a href="#" className="font-medium text-primary">Resend code</a></>
          : mode === "lock" ? <>Not you? <a href="#" className="font-medium text-primary">Sign in as someone else</a></>
          : <>Remembered it? <a href="#" className="font-medium text-primary">Back to sign in</a></>}
      </p>
    </form>
  );

  if (layout === "split")
    return (
      <div className={cn(page, "grid lg:grid-cols-2", className)}>
        <div className="flex flex-col bg-[var(--ui-surface)] p-6 sm:p-10">
          <Logo name={brand} />
          <div className="flex flex-1 items-center justify-center py-10">{form}</div>
          <p className="text-xs text-[var(--ui-text-secondary)]">© 2026 {brand}</p>
        </div>
        <div className="relative hidden overflow-hidden bg-[#003366] p-12 text-white lg:flex lg:flex-col lg:justify-end">
          <div className="absolute -top-24 -right-24 size-96 rounded-full bg-primary/50 blur-3xl" /><div className="absolute bottom-10 -left-20 size-72 rounded-full bg-[#fa8c15]/30 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:40px_40px]" />
          <div className="relative max-w-md">
            <div className="mb-6 flex gap-1 text-[#fa8c15]">{Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" size={18} />)}</div>
            <p className="font-display text-2xl leading-snug font-medium">“We closed 40% more container deals in our first quarter on the portal.”</p>
            <p className="mt-4 text-sm text-white/70">Daniel Ortiz · Helio Traders</p>
          </div>
        </div>
      </div>
    );
  if (layout === "cover")
    return (
      <div className={cn(page, "relative flex items-center justify-center p-4", className)}>
        <div className="absolute inset-x-0 top-0 h-[55%] overflow-hidden bg-linear-to-br from-[#003366] to-primary"><div className="absolute -bottom-24 left-1/2 h-48 w-[140%] -translate-x-1/2 rounded-[50%] bg-[var(--ui-bg-layout)]" /></div>
        <div className="relative w-full max-w-md rounded-[var(--ui-radius-card)] bg-[var(--ui-surface)] p-8 shadow-2xl shadow-zinc-950/15 [&>form]:mx-auto">{form}</div>
      </div>
    );
  if (layout === "centered")
    return (
      <div className={cn(page, "flex items-center justify-center bg-[radial-gradient(circle_at_20%_20%,var(--ui-primary-soft),transparent_45%),radial-gradient(circle_at_80%_80%,#fff3e6,transparent_40%)] p-4 dark:bg-none", className)}>
        <div className="w-full max-w-md rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-8 shadow-[var(--ui-shadow-card)] [&>form]:mx-auto">{form}</div>
      </div>
    );
  return <div className={cn(page, "flex items-center justify-center bg-[var(--ui-surface)] p-4", className)}>{form}</div>;
}

/* ───────────────────────────── Status / error ───────────────────────────── */

export type StatusKind = "404" | "500" | "offline" | "maintenance" | "comingSoon";
export interface StatusPageProps {
  kind?: StatusKind;
  /** illustrated = big number art; minimal = icon + text; brand = navy full-bleed */
  variant?: "illustrated" | "minimal" | "brand";
  action?: ReactNode;
  className?: string;
}
const STATUS: Record<StatusKind, { code: string; icon: IconName; title: string; text: string; cta: string }> = {
  "404": { code: "404", icon: "search", title: "Page not found", text: "The page you're looking for was moved, removed or never existed.", cta: "Back to dashboard" },
  "500": { code: "500", icon: "alert", title: "Something went wrong", text: "Our server hit a snag. We've been notified and are on it.", cta: "Try again" },
  offline: { code: "Offline", icon: "globe", title: "You're offline", text: "Check your connection. We'll reconnect automatically.", cta: "Retry" },
  maintenance: { code: "Soon", icon: "settings", title: "Down for maintenance", text: "We're upgrading the portal. Expected back at 14:00 UTC.", cta: "Status page" },
  comingSoon: { code: "Soon", icon: "zap", title: "Something new is coming", text: "Leave your email and we'll tell you the moment it launches.", cta: "Notify me" },
};

export function StatusPage({ kind = "404", variant = "illustrated", action, className }: StatusPageProps) {
  const s = STATUS[kind];
  const brand = variant === "brand";
  const [eta] = useState({ d: 2, h: 14, m: 36 });
  return (
    <div className={cn(page, "relative flex items-center justify-center overflow-hidden p-6 text-center", brand && "bg-[#003366] text-white", className)}>
      {brand && <><div className="absolute -top-32 -left-24 size-96 rounded-full bg-primary/40 blur-3xl" /><div className="absolute -right-20 -bottom-32 size-96 rounded-full bg-[#fa8c15]/25 blur-3xl" /></>}
      <div className="relative max-w-lg">
        {variant === "illustrated" ? (
          <p className="bg-linear-to-b from-primary to-primary/20 bg-clip-text font-display text-[clamp(5rem,18vw,9rem)] leading-none font-bold text-transparent">{s.code}</p>
        ) : (
          <span className={cn("mx-auto flex size-20 items-center justify-center rounded-3xl", brand ? "bg-white/10 text-[#fa8c15]" : "bg-primary/10 text-primary")}><Icon name={s.icon} size={36} /></span>
        )}
        <h1 className={cn("mt-6 font-display text-3xl font-semibold", brand ? "text-white" : "text-[var(--ui-heading)]")}>{s.title}</h1>
        <p className={cn("mt-3", brand ? "text-white/70" : "text-[var(--ui-text-secondary)]")}>{s.text}</p>
        {(kind === "comingSoon" || kind === "maintenance") && (
          <div className="mt-6 flex justify-center gap-3">{Object.entries(eta).map(([u, v]) => (
            <div key={u} className={cn("w-20 rounded-xl p-3", brand ? "bg-white/10" : "bg-[var(--ui-surface)] ring-1 ring-[var(--ui-border)]")}><b className="block font-display text-2xl">{v}</b><span className="text-xs uppercase opacity-60">{{ d: "days", h: "hours", m: "mins" }[u]}</span></div>
          ))}</div>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {action ?? (kind === "comingSoon"
            ? <form onSubmit={(e) => e.preventDefault()} className="flex w-full max-w-sm gap-2"><input type="email" required placeholder="you@company.com" className="h-10 min-w-0 flex-1 rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 text-sm text-[var(--ui-heading)] outline-none focus:border-primary" /><button className={cn(primaryBtn, "w-auto")}>{s.cta}</button></form>
            : <><a href="#" className={cn(primaryBtn, "w-auto")}><Icon name={kind === "404" ? "home" : "refresh"} size={16} />{s.cta}</a>{!brand && <a href="#" className={ghostBtn}>Contact support</a>}</>)}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Pricing ───────────────────────────── */

export interface Plan { name: string; monthly: number; description: string; features: string[]; popular?: boolean }
const PLANS: Plan[] = [
  { name: "Starter", monthly: 0, description: "For new sellers trying the portal.", features: ["5 active listings", "Deals chat", "Basic analytics", "Email support"] },
  { name: "Growth", monthly: 49, description: "For teams closing deals every week.", features: ["Unlimited listings", "Invoices & payments", "Team seats (5)", "Advanced analytics", "Priority support"], popular: true },
  { name: "Enterprise", monthly: 199, description: "For distributors at scale.", features: ["Everything in Growth", "Unlimited seats", "Custom landing page", "API & integrations", "Dedicated manager"] },
];

export function PricingPage({ variant = "cards", plans = PLANS, className }: { variant?: "cards" | "highlight" | "compare"; plans?: Plan[]; className?: string }) {
  const [cycle, setCycle] = useState("Monthly");
  const price = (p: Plan) => (cycle === "Yearly" ? Math.round(p.monthly * 0.8) : p.monthly);
  const features = Array.from(new Set(plans.flatMap((p) => p.features)));
  return (
    <div className={cn(page, "px-4 py-14 sm:px-8", className)}>
      <div className="mx-auto max-w-2xl text-center">
        <StatusTag tone="primary" dot={false}>Pricing</StatusTag>
        <h1 className={cn(heading, "mt-4 text-3xl sm:text-4xl")}>Plans that grow with your sales</h1>
        <p className="mt-3 text-[var(--ui-text-secondary)]">Simple pricing. Switch or cancel anytime.</p>
        <div className="mt-6 inline-flex items-center gap-3"><SegmentedControl options={["Monthly", "Yearly"]} value={cycle} onChange={setCycle} /><span className="text-xs font-semibold text-emerald-600">Save 20%</span></div>
      </div>
      {variant === "compare" ? (
        <div className="mx-auto mt-10 max-w-5xl overflow-x-auto rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)]">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="bg-[var(--ui-surface-soft)]"><th className="p-5 text-left font-medium text-[var(--ui-table-head)]">Features</th>{plans.map((p) => (
              <th key={p.name} className="p-5 text-center"><span className={cn(heading, "block text-base")}>{p.name}</span><span className="mt-1 block text-2xl font-bold text-[var(--ui-heading)]">${price(p)}<span className="text-xs font-normal text-[var(--ui-text-secondary)]">/mo</span></span></th>))}</tr></thead>
            <tbody>{features.map((f) => (
              <tr key={f} className="border-t border-[var(--ui-border-soft)]"><td className="px-5 py-3.5">{f}</td>{plans.map((p) => <td key={p.name} className="px-5 py-3.5 text-center">{p.features.includes(f) || (p.name === "Enterprise" && f !== "5 active listings" && f !== "Team seats (5)") ? <Icon name="check" size={17} className="mx-auto text-emerald-500" /> : <span className="text-zinc-300">—</span>}</td>)}</tr>))}
              <tr className="border-t border-[var(--ui-border-soft)]"><td />{plans.map((p) => <td key={p.name} className="p-5"><button type="button" className={p.popular ? primaryBtn : cn(ghostBtn, "w-full")}>Choose {p.name}</button></td>)}</tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mx-auto mt-10 grid max-w-5xl items-stretch gap-5 md:grid-cols-3">
          {plans.map((p) => {
            const hot = p.popular && variant === "highlight";
            return (
              <div key={p.name} className={cn("relative flex flex-col rounded-[var(--ui-radius-card)] border p-7", hot ? "border-transparent bg-[#003366] text-white shadow-2xl shadow-[#003366]/30 md:-my-4 md:py-11" : "border-[var(--ui-border)] bg-[var(--ui-surface)]", p.popular && !hot && "border-primary ring-4 ring-primary/10")}>
                {p.popular && <span className={cn("absolute -top-3 left-7 rounded-full px-3 py-1 text-xs font-semibold", hot ? "bg-[#fa8c15] text-white" : "bg-primary text-white")}>Most popular</span>}
                <h3 className={cn("font-display text-lg font-semibold", hot ? "text-white" : "text-[var(--ui-heading)]")}>{p.name}</h3>
                <p className={cn("mt-1 text-sm", hot ? "text-white/70" : "text-[var(--ui-text-secondary)]")}>{p.description}</p>
                <p className="mt-6 flex items-baseline gap-1"><span className={cn("font-display text-4xl font-bold", !hot && "text-[var(--ui-heading)]")}>${price(p)}</span><span className="text-sm opacity-60">/month</span></p>
                <ul className="mt-6 flex-1 space-y-3 text-sm">{p.features.map((f) => <li key={f} className="flex items-center gap-2.5"><span className={cn("flex size-5 items-center justify-center rounded-full", hot ? "bg-[#fa8c15]/20 text-[#fa8c15]" : "bg-emerald-500/10 text-emerald-600")}><Icon name="check" size={12} strokeWidth={3} /></span>{f}</li>)}</ul>
                <button type="button" className={cn("mt-8", hot ? cn(primaryBtn, "bg-[#fa8c15] hover:bg-[#e67e0f]") : p.popular ? primaryBtn : cn(ghostBtn, "w-full"))}>{p.monthly ? "Get started" : "Start free"}</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────────── Profile ───────────────────────────── */

export function ProfilePage({ variant = "cover", className }: { variant?: "cover" | "sidebar"; className?: string }) {
  const [tab, setTab] = useState("Overview");
  const me = team[0];
  const statsRow = [["Deals", 128], ["Followers", "2.4k"], ["Rating", "4.9"]] as const;
  const about = (
    <div className="space-y-5">
      <div className="rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-6">
        <h3 className={cn(heading, "text-base")}>About</h3>
        <p className="mt-2 text-sm leading-relaxed">Leads the solar hardware sales team. Ten years in renewable energy distribution across the US and Europe; focused on panels, inverters and storage.</p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">{[["Email", me.email], ["Phone", "+1 415 555 0142"], ["Location", "San Francisco, CA"], ["Joined", "March 2021"]].map(([l, v]) => <div key={l}><dt className="text-xs text-[var(--ui-text-secondary)]">{l}</dt><dd className="font-medium text-[var(--ui-heading)]">{v}</dd></div>)}</dl>
      </div>
      <div className="rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-6">
        <div className="flex items-center justify-between"><h3 className={cn(heading, "text-base")}>Profile completion</h3><span className="text-sm font-semibold text-primary">82%</span></div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--ui-surface-raised)]"><div className="h-full w-[82%] rounded-full bg-linear-to-r from-primary to-[#fa8c15]" /></div>
      </div>
    </div>
  );
  const tabs = (
    <div className="flex gap-1 overflow-x-auto border-b border-[var(--ui-border)]">{["Overview", "Activity", "Projects", "Documents"].map((t) => (
      <button key={t} type="button" onClick={() => setTab(t)} className={cn("relative h-11 shrink-0 px-4 text-sm font-medium", tab === t ? "text-primary" : "text-[var(--ui-text-secondary)] hover:text-[var(--ui-heading)]")}>{t}{tab === t && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />}</button>))}</div>
  );
  const projects = (
    <div className="grid gap-4 sm:grid-cols-2">{["Marketplace redesign", "Invoice automation", "Stripe payouts", "Mobile listing flow"].map((p, i) => (
      <div key={p} className="rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-5">
        <StatusTag tone={(["success", "warning", "primary", "info"] as const)[i]}>{["Active", "Review", "Done", "Planning"][i]}</StatusTag>
        <h4 className={cn(heading, "mt-3 text-sm")}>{p}</h4><p className="mt-1 text-xs text-[var(--ui-text-secondary)]">Updated {i + 2} days ago</p>
        <div className="mt-4 flex -space-x-2">{team.slice(i, i + 3).map((m) => <span key={m.name} className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary ring-2 ring-[var(--ui-surface)]">{initials(m.name)}</span>)}</div>
      </div>))}</div>
  );
  const body = <div className="space-y-5">{tabs}{tab === "Projects" ? projects : about}</div>;

  if (variant === "sidebar")
    return (
      <div className={cn(page, "p-4 sm:p-8", className)}>
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[300px_1fr]">
          <aside className="h-fit rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-6 text-center">
            <span className="mx-auto flex size-24 items-center justify-center rounded-full bg-linear-to-br from-primary to-[#003366] text-2xl font-semibold text-white ring-4 ring-primary/15">{initials(me.name)}</span>
            <h2 className={cn(heading, "mt-4 text-lg")}>{me.name}</h2><p className="text-sm text-[var(--ui-text-secondary)]">{me.role}</p>
            <div className="mt-5 grid grid-cols-3 divide-x divide-[var(--ui-border)] rounded-xl bg-[var(--ui-surface-soft)] py-3">{statsRow.map(([l, v]) => <div key={l}><b className="block text-[var(--ui-heading)]">{v}</b><span className="text-xs text-[var(--ui-text-secondary)]">{l}</span></div>)}</div>
            <button type="button" className={cn(primaryBtn, "mt-5")}><Icon name="edit" size={15} />Edit profile</button>
          </aside>
          {body}
        </div>
      </div>
    );
  return (
    <div className={cn(page, className)}>
      <div className="relative h-48 overflow-hidden bg-linear-to-r from-[#003366] via-primary to-[#003366] sm:h-56"><div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgba(250,140,21,.45),transparent_40%)]" /></div>
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="-mt-14 flex flex-wrap items-end gap-5">
          <span className="flex size-28 items-center justify-center rounded-2xl bg-[var(--ui-surface)] text-3xl font-semibold text-primary shadow-xl ring-4 ring-[var(--ui-surface)]">{initials(me.name)}</span>
          <div className="pb-2"><h2 className={cn(heading, "text-2xl")}>{me.name}</h2><p className="text-sm text-[var(--ui-text-secondary)]">{me.role} · San Francisco</p></div>
          <div className="ml-auto flex gap-6 pb-3">{statsRow.map(([l, v]) => <div key={l} className="text-center"><b className="block font-display text-xl text-[var(--ui-heading)]">{v}</b><span className="text-xs text-[var(--ui-text-secondary)]">{l}</span></div>)}</div>
        </div>
        <div className="py-6">{body}</div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Invoice ───────────────────────────── */

const LINES = [{ item: "Mono 450W panel", qty: 620, rate: 94.5 }, { item: "Hybrid inverter 10kW", qty: 24, rate: 1180 }, { item: "Mounting kit (roof)", qty: 60, rate: 72 }, { item: "Freight & insurance", qty: 1, rate: 2400 }];

export function InvoicePage({ variant = "classic", className }: { variant?: "classic" | "modern"; className?: string }) {
  const sub = LINES.reduce((s, l) => s + l.qty * l.rate, 0);
  const tax = sub * 0.08;
  const fmt = (v: number) => `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const modern = variant === "modern";
  return (
    <div className={cn(page, "p-4 sm:p-8", className)}>
      <div className="mx-auto mb-4 flex max-w-4xl flex-wrap justify-end gap-2"><button type="button" className={ghostBtn}><Icon name="download" size={16} />Download</button><button type="button" className={cn(primaryBtn, "w-auto")}><Icon name="send" size={16} />Send invoice</button></div>
      <article className="mx-auto max-w-4xl overflow-hidden rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] shadow-[var(--ui-shadow-card)]">
        <header className={cn("flex flex-wrap items-start justify-between gap-6 p-8", modern ? "bg-[#003366] text-white" : "border-b border-[var(--ui-border)]")}>
          <div><Logo light={modern} /><p className={cn("mt-3 text-sm", modern ? "text-white/70" : "text-[var(--ui-text-secondary)]")}>1200 Market St, San Francisco<br />billing@kitebase.com</p></div>
          <div className="text-right"><p className={cn("font-display text-3xl font-bold", modern ? "text-white" : "text-[var(--ui-heading)]")}>INVOICE</p><p className={cn("mt-1 font-mono text-sm", modern ? "text-[#fa8c15]" : "text-primary")}>#INV-2044</p><StatusTag tone="success" variant={modern ? "solid" : "soft"} className="mt-3">Paid</StatusTag></div>
        </header>
        <div className="grid gap-6 p-8 text-sm sm:grid-cols-3">
          {[["Billed to", "Brightline Energy\n84 Harbor Rd, Austin TX\nap@brightline.com"], ["Issued", "Dec 02, 2026"], ["Due", "Dec 16, 2026"]].map(([l, v]) => <div key={l}><p className="text-xs font-semibold tracking-wide text-[var(--ui-text-secondary)] uppercase">{l}</p><p className="mt-1.5 whitespace-pre-line font-medium text-[var(--ui-heading)]">{v}</p></div>)}
        </div>
        <div className="overflow-x-auto px-8">
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr className={cn("text-left text-xs tracking-wide uppercase", modern ? "text-[var(--ui-text-secondary)]" : "bg-[var(--ui-surface-soft)] text-[var(--ui-table-head)]")}><th className="px-3 py-3 font-semibold">Item</th><th className="px-3 py-3 text-right font-semibold">Qty</th><th className="px-3 py-3 text-right font-semibold">Rate</th><th className="px-3 py-3 text-right font-semibold">Amount</th></tr></thead>
            <tbody>{LINES.map((l) => <tr key={l.item} className="border-b border-[var(--ui-border-soft)]"><td className="px-3 py-3.5 font-medium text-[var(--ui-heading)]">{l.item}</td><td className="px-3 py-3.5 text-right tabular-nums">{l.qty}</td><td className="px-3 py-3.5 text-right tabular-nums">{fmt(l.rate)}</td><td className="px-3 py-3.5 text-right font-medium tabular-nums">{fmt(l.qty * l.rate)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="flex flex-wrap justify-between gap-6 p-8">
          <p className="max-w-xs text-xs leading-relaxed text-[var(--ui-text-secondary)]">Payment by bank transfer or card. Late payments accrue 1.5% per month. Thank you for your business.</p>
          <dl className="w-full max-w-xs space-y-2 text-sm">
            {[["Subtotal", fmt(sub)], ["Tax (8%)", fmt(tax)], ["Discount", "−$500.00"]].map(([l, v]) => <div key={l} className="flex justify-between"><dt>{l}</dt><dd className="tabular-nums">{v}</dd></div>)}
            <div className={cn("flex justify-between rounded-lg px-3 py-2.5 text-base font-bold", modern ? "bg-[#fa8c15] text-white" : "bg-primary/10 text-primary")}><dt>Total</dt><dd className="tabular-nums">{fmt(sub + tax - 500)}</dd></div>
          </dl>
        </div>
      </article>
    </div>
  );
}

/* ───────────────────────────── FAQ ───────────────────────────── */

const FAQS = [
  ["How do I create a listing?", "Go to Listings → Create listing, pick the product type and fill in price, quantity and location. Drafts save automatically."],
  ["Can I make a listing private?", "Yes. Private listings are only visible to buyers you invite, and you can switch a listing to public at any time."],
  ["How do payments work?", "Request a payment from any deal. Buyers pay by card or bank transfer; funds arrive in 2–3 business days."],
  ["Can I invite my team?", "On Growth and Enterprise you can add seats from Settings → Team and give each person a role."],
  ["Is there an API?", "Enterprise includes a REST API and webhooks for listings, deals, invoices and payments."],
  ["How do I cancel?", "Change or cancel your plan from Settings → Billing. You keep access until the end of the period."],
];

export function FaqPage({ variant = "accordion", className }: { variant?: "accordion" | "grid" | "split"; className?: string }) {
  const [q, setQ] = useState("");
  const list = FAQS.filter(([a, b]) => (a + b).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className={cn(page, "px-4 py-14 sm:px-8", className)}>
      <div className={cn("mx-auto", variant === "split" ? "grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr]" : "max-w-4xl")}>
        <div className={cn(variant !== "split" && "text-center")}>
          <h1 className={cn(heading, "text-3xl")}>Frequently asked questions</h1>
          <p className="mt-3 text-[var(--ui-text-secondary)]">Can't find an answer? <a href="#" className="font-medium text-primary">Contact our team</a>.</p>
          <div className={cn("relative mt-6", variant !== "split" && "mx-auto max-w-md")}>
            <Icon name="search" size={17} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions…" className="h-11 w-full rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] pr-3 pl-10 text-sm text-[var(--ui-heading)] outline-none focus:border-primary" />
          </div>
        </div>
        <div className={cn(variant !== "split" && "mt-10")}>
          {variant === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2">{list.map(([a, b], i) => (
              <div key={a} className="rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-6">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon name={(["file", "shield", "card", "users", "link", "x"] as IconName[])[i % 6]} size={19} /></span>
                <h3 className={cn(heading, "mt-4 text-sm")}>{a}</h3><p className="mt-2 text-sm leading-relaxed">{b}</p>
              </div>))}</div>
          ) : (
            <Accordion variant={variant === "split" ? "ghost" : "separated"} defaultOpen={["0"]} items={list.map(([a, b], i) => ({ value: String(i), title: a, content: b }))} />
          )}
          {!list.length && <p className="py-10 text-center text-sm text-[var(--ui-text-secondary)]">No questions match “{q}”.</p>}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Team ───────────────────────────── */

export function TeamPage({ variant = "grid", className }: { variant?: "grid" | "list" | "cards"; className?: string }) {
  const dot = (s: string) => (s === "online" ? "bg-emerald-500" : s === "busy" ? "bg-amber-500" : "bg-zinc-400");
  return (
    <div className={cn(page, "p-4 sm:p-8", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className={cn(heading, "text-2xl")}>Team</h1><p className="text-sm text-[var(--ui-text-secondary)]">{team.length} members</p></div><button type="button" className={cn(primaryBtn, "w-auto")}><Icon name="plus" size={16} />Invite member</button></div>
        {variant === "list" ? (
          <div className="divide-y divide-[var(--ui-border-soft)] overflow-hidden rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)]">{team.map((m) => (
            <div key={m.name} className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-[var(--ui-row-hover)]">
              <span className="relative flex size-11 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">{initials(m.name)}<span className={cn("absolute right-0 bottom-0 size-3 rounded-full ring-2 ring-[var(--ui-surface)]", dot(m.status))} /></span>
              <div className="min-w-40 flex-1"><b className="text-[var(--ui-heading)]">{m.name}</b><p className="text-xs text-[var(--ui-text-secondary)]">{m.email}</p></div>
              <span className="w-40 text-sm">{m.role}</span>
              <span className="w-24 text-sm tabular-nums">{m.projects} projects</span>
              <button type="button" aria-label="More" className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"><Icon name="more" size={18} /></button>
            </div>))}</div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{team.map((m, i) => (
            <div key={m.name} className="overflow-hidden rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] text-center">
              {variant === "cards" && <div className="h-20" style={{ background: `linear-gradient(135deg, ${["#155dfc", "#003366", "#fa8c15", "#10b981", "#8b5cf6", "#0ea5e9"][i % 6]}, #003366)` }} />}
              <div className={cn("p-6", variant === "cards" && "-mt-12")}>
                <span className={cn("relative mx-auto flex size-20 items-center justify-center rounded-full text-xl font-semibold", variant === "cards" ? "bg-[var(--ui-surface)] text-primary ring-4 ring-[var(--ui-surface)]" : "bg-primary/10 text-primary")}>{initials(m.name)}<span className={cn("absolute right-1 bottom-1 size-3.5 rounded-full ring-2 ring-[var(--ui-surface)]", dot(m.status))} /></span>
                <h3 className={cn(heading, "mt-4")}>{m.name}</h3><p className="text-sm text-[var(--ui-text-secondary)]">{m.role}</p>
                <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[var(--ui-surface-soft)] py-3 text-sm"><div><b className="block text-[var(--ui-heading)]">{m.projects}</b><span className="text-xs text-[var(--ui-text-secondary)]">Projects</span></div><div><b className="block text-[var(--ui-heading)]">{m.tasks}</b><span className="text-xs text-[var(--ui-text-secondary)]">Tasks</span></div></div>
                <div className="mt-4 grid grid-cols-2 gap-2"><button type="button" className={ghostBtn}><Icon name="message" size={15} />Message</button><button type="button" className={ghostBtn}><Icon name="user" size={15} />Profile</button></div>
              </div>
            </div>))}</div>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── Timeline ───────────────────────────── */

const EVENTS: { date: string; title: string; text: string; icon: IconName; tone: string }[] = [
  { date: "Dec 04, 2026", title: "Deal closed with Brightline", text: "620 × Mono 450W panels, $58,590. Invoice INV-2044 sent and paid.", icon: "checkCircle", tone: "#10b981" },
  { date: "Nov 28, 2026", title: "Offer accepted", text: "Helio Traders accepted the counter-offer at $0.21/W.", icon: "tag", tone: "#155dfc" },
  { date: "Nov 21, 2026", title: "New public listing", text: "Hybrid inverters 10kW — 40 units, Rotterdam warehouse.", icon: "layers", tone: "#fa8c15" },
  { date: "Nov 12, 2026", title: "Team grew", text: "Mei Lin and Omar Farooq joined the sales team.", icon: "users", tone: "#8b5cf6" },
  { date: "Nov 02, 2026", title: "Stripe payouts enabled", text: "Buyers can now pay invoices by card.", icon: "card", tone: "#0ea5e9" },
];

export function TimelinePage({ variant = "center", className }: { variant?: "center" | "left" | "cards"; className?: string }) {
  return (
    <div className={cn(page, "px-4 py-14 sm:px-8", className)}>
      <div className="mx-auto max-w-4xl">
        <h1 className={cn(heading, "mb-10 text-center text-3xl")}>Activity timeline</h1>
        <ol className={cn("relative", variant === "center" ? "before:absolute before:inset-y-0 before:left-5 before:w-0.5 before:bg-[var(--ui-border)] md:before:left-1/2 md:before:-translate-x-1/2" : "before:absolute before:inset-y-0 before:left-5 before:w-0.5 before:bg-[var(--ui-border)]")}>
          {EVENTS.map((e, i) => {
            const right = variant === "center" && i % 2 === 1;
            return (
              <li key={e.title} className={cn("relative mb-8 pl-16 last:mb-0", variant === "center" && "md:w-1/2 md:pl-0", variant === "center" && (right ? "md:ml-auto md:pl-12" : "md:pr-12 md:text-right"))}>
                <span className={cn("absolute top-0 left-0 flex size-10 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-[var(--ui-bg-layout)]", variant === "center" && (right ? "md:-left-5" : "md:right-[-20px] md:left-auto"))} style={{ background: e.tone }}><Icon name={e.icon} size={18} /></span>
                <div className={cn(variant !== "left" && "rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-5 shadow-[var(--ui-shadow-card)]", variant === "cards" && "border-l-4")} style={variant === "cards" ? { borderLeftColor: e.tone } : undefined}>
                  <p className="text-xs font-semibold tracking-wide uppercase" style={{ color: e.tone }}>{e.date}</p>
                  <h3 className={cn(heading, "mt-1")}>{e.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed">{e.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export type PricingPageProps = Parameters<typeof PricingPage>[0];
export type ProfilePageProps = Parameters<typeof ProfilePage>[0];
export type InvoicePageProps = Parameters<typeof InvoicePage>[0];
export type FaqPageProps = Parameters<typeof FaqPage>[0];
export type TeamPageProps = Parameters<typeof TeamPage>[0];
export type TimelinePageProps = Parameters<typeof TimelinePage>[0];
