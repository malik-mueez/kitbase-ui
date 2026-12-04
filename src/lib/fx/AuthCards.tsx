import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "../dashboard/icons";
import { FxBackground } from "./Cards";

/* Showpiece sign-in / sign-up cards. "diagonal" slides its colour panel across when you switch forms. */

export type AuthDesign = "diagonal" | "glass" | "neon" | "brutal";
export type AuthPalette = "emerald" | "navy" | "wine" | "noir";

const PALETTES: Record<AuthPalette, { panel: string; accent: string; paper: string; ink: string; btn: string }> = {
  emerald: { panel: "linear-gradient(135deg,#0a4d38,#0f6e50)", accent: "#c9a24a", paper: "#fbfaf5", ink: "#10241c", btn: "linear-gradient(90deg,#083d2c,#0f6e50)" },
  navy: { panel: "linear-gradient(135deg,#003366,#155dfc)", accent: "#fa8c15", paper: "#f8fafd", ink: "#0f1b2d", btn: "linear-gradient(90deg,#003366,#155dfc)" },
  wine: { panel: "linear-gradient(135deg,#4a0f26,#8a2346)", accent: "#e8b4a0", paper: "#fdf8f6", ink: "#2a0d18", btn: "linear-gradient(90deg,#4a0f26,#8a2346)" },
  noir: { panel: "linear-gradient(135deg,#0a0a0a,#2a2a2e)", accent: "#d6d3d1", paper: "#f5f5f4", ink: "#0a0a0a", btn: "linear-gradient(90deg,#0a0a0a,#3f3f46)" },
};

function LineField({ label, type = "text", icon, accent, dark }: { label: string; type?: string; icon: IconName; accent: string; dark?: boolean }) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <label className="group/f relative block">
      <input type={isPw && show ? "text" : type} placeholder=" " required
        className={cn("peer w-full border-0 border-b bg-transparent pt-5 pb-2 pr-8 text-sm outline-none transition-colors", dark ? "border-white/25 text-white" : "border-black/15 text-inherit")} />
      <span className={cn("pointer-events-none absolute top-5 left-0 origin-left text-sm transition-all duration-300 peer-focus:top-0 peer-focus:scale-[.8] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:scale-[.8]", dark ? "text-white/60" : "opacity-60")}>{label}</span>
      <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 peer-focus:scale-x-100" style={{ background: accent }} />
      {isPw
        ? <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-0 bottom-2 cursor-pointer opacity-50 hover:opacity-100"><Icon name="eye" size={16} /></button>
        : <Icon name={icon} size={16} className="absolute right-0 bottom-2.5 opacity-50" />}
    </label>
  );
}

export interface AuthShowcaseProps {
  design?: AuthDesign;
  palette?: AuthPalette;
  defaultMode?: "signin" | "signup";
  brand?: string;
  onSubmit?: (mode: "signin" | "signup", values: Record<string, string>) => void;
  className?: string;
}

export function AuthShowcase({ design = "diagonal", palette = "emerald", defaultMode = "signin", brand = "Imperial Suite", onSubmit, className }: AuthShowcaseProps) {
  const [mode, setMode] = useState(defaultMode);
  const p = PALETTES[palette];
  const signup = mode === "signup";
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); onSubmit?.(mode, Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>); };
  const swap = (label: string, to: "signin" | "signup") => <button type="button" onClick={() => setMode(to)} className="cursor-pointer font-semibold underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70" style={{ color: p.accent }}>{label}</button>;

  if (design === "diagonal") {
    const form = (which: "signin" | "signup") => {
      const active = mode === which;
      const isUp = which === "signup";
      return (
        <form onSubmit={submit} aria-hidden={!active}
          className={cn("absolute top-0 flex h-full w-full flex-col justify-center gap-5 px-8 transition-all duration-700 ease-[cubic-bezier(.7,0,.2,1)] sm:w-[46%] sm:px-12", isUp ? "right-0" : "left-0", active ? "translate-x-0 opacity-100" : cn("pointer-events-none opacity-0", isUp ? "translate-x-12" : "-translate-x-12"))}>
          <div>
            <p className="text-[11px] font-bold tracking-[.22em] uppercase" style={{ color: palette === "noir" ? p.ink : "#0f6e50" }}>{isUp ? "New member" : "Member access"}</p>
            <h2 className="mt-1 font-['Playfair_Display',Georgia,serif] text-3xl font-bold">{isUp ? "Sign Up" : "Sign In"}</h2>
          </div>
          {isUp && <LineField label="Full name" icon="user" accent={p.accent} />}
          <LineField label={isUp ? "Email" : "Username"} icon={isUp ? "message" : "user"} accent={p.accent} />
          <LineField label="Password" type="password" icon="eye" accent={p.accent} />
          <button type="submit" tabIndex={active ? 0 : -1} className="mt-1 h-11 cursor-pointer rounded-lg text-sm font-semibold text-white shadow-[0_10px_20px_-8px_rgba(0,0,0,.5)] transition hover:brightness-110 active:scale-[.98]" style={{ background: p.btn }}>{isUp ? "Create account" : "Sign In"}</button>
          <p className="text-center text-xs opacity-70">{isUp ? <>Already a member? {swap("Sign In", "signin")}</> : <>Don't have an account? {swap("Sign Up", "signup")}</>}</p>
        </form>
      );
    };
    return (
      <div className={cn("relative mx-auto h-[520px] w-full max-w-[900px] overflow-hidden rounded-[22px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.45)] ring-1", className)} style={{ background: p.paper, color: p.ink, ["--tw-ring-color" as string]: `${p.accent}55` }}>
        {form("signin")}
        {form("signup")}
        {/* Colour panel: the diagonal edge flips sides with a clip-path transition */}
        <div className="absolute inset-0 hidden transition-[clip-path] duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)] sm:block" style={{ background: p.panel, clipPath: signup ? "polygon(0 0, 54% 0, 30% 100%, 0 100%)" : "polygon(46% 0, 100% 0, 100% 100%, 70% 100%)" }}>
          <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 80% 20%, rgba(255,255,255,.25), transparent 45%)" }} />
          <div className={cn("absolute top-1/2 w-[34%] -translate-y-1/2 transition-all duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)]", signup ? "left-[6%] text-left" : "right-[6%] text-right")}>
            <span className="inline-block rounded-full border px-3 py-1 text-[10px] font-bold tracking-[.2em] uppercase" style={{ borderColor: `${p.accent}99`, color: p.accent }}>{brand}</span>
            <h3 className="mt-4 font-['Playfair_Display',Georgia,serif] text-4xl leading-tight font-bold" style={{ color: p.accent }}>{signup ? <>Join the<br /><i>Circle.</i></> : <>Welcome<br /><i>Back!</i></>}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/85">{signup ? "Create your account and enjoy members-only benefits from day one." : "We're delighted to have you with us again. Sign in to pick up right where you left off."}</p>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px opacity-60" style={{ background: `linear-gradient(90deg, transparent, ${p.accent}, transparent)` }} />
      </div>
    );
  }

  const fields = (dark: boolean) => (
    <>
      {signup && <LineField label="Full name" icon="user" accent={p.accent} dark={dark} />}
      <LineField label="Email" icon="message" accent={p.accent} dark={dark} />
      <LineField label="Password" type="password" icon="eye" accent={p.accent} dark={dark} />
    </>
  );
  const footer = <p className="text-center text-xs opacity-75">{signup ? <>Have an account? {swap("Sign in", "signin")}</> : <>New here? {swap("Create account", "signup")}</>}</p>;
  const title = signup ? "Create account" : "Welcome back";

  if (design === "glass")
    return (
      <div className={cn("relative flex min-h-[560px] w-full items-center justify-center overflow-hidden rounded-[22px] bg-[#0b1020] p-6", className)}>
        <FxBackground variant="aurora" />
        <form onSubmit={submit} className="relative w-full max-w-sm space-y-5 rounded-3xl border border-white/20 bg-white/10 p-8 text-white shadow-[0_20px_60px_rgba(0,0,0,.4)] backdrop-blur-2xl">
          <div className="text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white/15"><Icon name="zap" size={22} /></span><h2 className="mt-4 font-display text-2xl font-semibold">{title}</h2><p className="mt-1 text-sm text-white/60">{brand}</p></div>
          {fields(true)}
          <button type="submit" className="h-11 w-full cursor-pointer rounded-xl bg-white text-sm font-semibold text-zinc-900 transition hover:bg-white/90">{signup ? "Sign up" : "Sign in"}</button>
          {footer}
        </form>
      </div>
    );
  if (design === "neon")
    return (
      <div className={cn("relative flex min-h-[560px] w-full items-center justify-center overflow-hidden rounded-[22px] bg-[#05060a] p-6", className)}>
        <FxBackground variant="grid" className="text-cyan-400 opacity-40" />
        <div className="relative w-full max-w-sm overflow-hidden rounded-3xl p-px">
          <div className="absolute inset-[-150%] animate-[spin_4s_linear_infinite]" style={{ background: "conic-gradient(from 0deg, transparent 0 70%, #22d3ee 85%, #a855f7 95%, transparent)" }} />
          <form onSubmit={submit} className="relative space-y-5 rounded-3xl bg-[#0a0b12] p-8 text-white">
            <h2 className="text-center font-display text-2xl font-semibold tracking-wide text-cyan-300 [text-shadow:0_0_14px_rgba(34,211,238,.7)]">{title}</h2>
            {fields(true)}
            <button type="submit" className="h-11 w-full cursor-pointer rounded-xl border border-cyan-400 text-sm font-semibold tracking-widest text-cyan-300 uppercase shadow-[0_0_18px_rgba(34,211,238,.35)] transition hover:bg-cyan-400 hover:text-black">{signup ? "Sign up" : "Enter"}</button>
            {footer}
          </form>
        </div>
      </div>
    );
  return (
    <div className={cn("flex min-h-[560px] w-full items-center justify-center rounded-[22px] bg-[#fef08a] p-6", className)}>
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-2xl border-[3px] border-black bg-white p-8 text-black shadow-[8px_8px_0_#000]">
        <div className="flex items-center justify-between"><h2 className="font-display text-3xl font-black uppercase">{signup ? "Join" : "Login"}</h2><span className="rotate-6 rounded-md border-2 border-black bg-[#fa8c15] px-2 py-0.5 text-xs font-black">{brand}</span></div>
        {fields(false)}
        <button type="submit" className="h-12 w-full cursor-pointer rounded-xl border-[3px] border-black bg-primary text-sm font-black text-white uppercase shadow-[4px_4px_0_#000] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#000] active:translate-x-1 active:translate-y-1 active:shadow-none">{signup ? "Create account" : "Let's go"}</button>
        {footer}
      </form>
    </div>
  );
}

export function FxShowcaseGrid({ title, items }: { title?: ReactNode; items: { label: string; node: ReactNode; group?: string }[] }) {
  const groups = Array.from(new Set(items.map((i) => i.group ?? "")));
  return (
    <div className="min-h-full bg-[#0c0c0e] p-6 text-white sm:p-10">
      {title && <h2 className="mb-8 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>}
      {groups.map((g, gi) => (
        <section key={g} className="mb-8">
          {g && <p className="mb-3 text-sm tracking-wide text-zinc-500 uppercase">{String(gi + 1).padStart(2, "0")} / {g}</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.filter((i) => (i.group ?? "") === g).map((i) => (
              <div key={i.label} className="flex min-h-52 flex-col items-center justify-between rounded-2xl border border-white/10 bg-[#141416] p-6">
                <div className="flex flex-1 items-center justify-center">{i.node}</div>
                <p className="mt-4 text-sm text-zinc-300">{i.label}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
