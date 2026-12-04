import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../dashboard/icons";

/* Creative button interactions. One component, many effects; every effect works with the three tones. */

export const buttonEffects = [
  "magnetic", "liquid", "press3d", "morph", "elastic", "borderChase", "textRoll", "ripple", "splitReveal", "spotlight", "progress", "success",
  "shine", "glitch", "neon", "gradient", "pulse", "slideFill", "underline", "hold",
] as const;
export type ButtonEffect = (typeof buttonEffects)[number];
export type FxTone = "dark" | "light" | "brand";

export interface FxButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  effect?: ButtonEffect;
  tone?: FxTone;
  children?: ReactNode;
  /** Text shown by the progress / success / hold effects when they finish */
  doneLabel?: string;
}

const TONES: Record<FxTone, { base: string; fill: string; fillText: string; ring: string; glow: string }> = {
  dark: { base: "bg-[#1c1c1f] text-white ring-1 ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.08),0_8px_24px_rgba(0,0,0,.35)]", fill: "bg-white", fillText: "text-zinc-900", ring: "rgba(255,255,255,.9)", glow: "#a5b4fc" },
  light: { base: "bg-white text-zinc-900 ring-1 ring-zinc-200 shadow-[0_1px_0_rgba(255,255,255,.8)_inset,0_8px_20px_rgba(15,23,42,.08)]", fill: "bg-zinc-900", fillText: "text-white", ring: "rgba(24,24,27,.85)", glow: "var(--ui-primary)" },
  brand: { base: "bg-primary text-white ring-1 ring-white/10 shadow-[0_10px_24px_color-mix(in_oklab,var(--ui-primary)_35%,transparent)]", fill: "bg-[#003366]", fillText: "text-white", ring: "#fa8c15", glow: "#fa8c15" },
};

const pill = "relative inline-flex h-12 min-w-36 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-[15px] font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export function FxButton({ effect = "magnetic", tone = "dark", children = "Explore", doneLabel, className, onClick, ...rest }: FxButtonProps) {
  const t = TONES[tone];
  const ref = useRef<HTMLButtonElement>(null);
  const label = children;
  const base = cn(pill, t.base, "transition-[transform,box-shadow,background-color,color,width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]");
  const setPos = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  switch (effect) {
    case "magnetic": {
      const move = (e: PointerEvent<HTMLButtonElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        e.currentTarget.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
        (e.currentTarget.firstElementChild as HTMLElement).style.transform = `translate(${x * 0.15}px, ${y * 0.2}px)`;
      };
      const leave = (e: PointerEvent<HTMLButtonElement>) => { e.currentTarget.style.transform = ""; (e.currentTarget.firstElementChild as HTMLElement).style.transform = ""; };
      return (
        <button ref={ref} type="button" onPointerMove={move} onPointerLeave={leave} onClick={onClick} className={cn(base, "group duration-200", className)} {...rest}>
          <span className="flex items-center gap-2 transition-transform duration-200">{label}<Icon name="arrowUp" size={17} className="rotate-45 transition-transform duration-300 group-hover:rotate-90" /></span>
        </button>
      );
    }
    case "liquid":
      return (
        <button type="button" onPointerEnter={setPos} onPointerLeave={setPos} onClick={onClick} className={cn(base, "group", className)} {...rest}>
          <span className={cn("pointer-events-none absolute top-[var(--y,50%)] left-[var(--x,50%)] size-0 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[width,height] duration-500 ease-out group-hover:size-[260%]", t.fill)} />
          <span className={cn("relative transition-colors duration-300", tone === "dark" ? "group-hover:text-zinc-900" : "group-hover:text-white")}>{label}</span>
        </button>
      );
    case "press3d":
      return (
        <button type="button" onClick={onClick} className={cn(base, "overflow-visible shadow-[0_6px_0_0_rgba(0,0,0,.55),0_14px_24px_rgba(0,0,0,.3)] duration-100 hover:-translate-y-0.5 hover:shadow-[0_8px_0_0_rgba(0,0,0,.55),0_18px_28px_rgba(0,0,0,.3)] active:translate-y-1.5 active:shadow-[0_0_0_0_rgba(0,0,0,.55),0_4px_8px_rgba(0,0,0,.3)]", tone === "brand" && "shadow-[0_6px_0_0_#0b3aa8] hover:shadow-[0_8px_0_0_#0b3aa8] active:shadow-[0_0_0_0_#0b3aa8]", tone === "light" && "shadow-[0_6px_0_0_#d4d4d8] hover:shadow-[0_8px_0_0_#d4d4d8] active:shadow-[0_0_0_0_#d4d4d8]", className)} {...rest}>
          {label}
        </button>
      );
    case "morph": return <MorphButton base={base} tone={t} className={className} onClick={onClick} label={label} doneLabel={doneLabel} />;
    case "elastic": return <ElasticButton base={base} className={className} onClick={onClick} label={label} />;
    case "borderChase":
      return (
        <button type="button" onClick={onClick} className={cn(pill, "group p-px shadow-none ring-0", tone === "light" ? "bg-zinc-200" : tone === "brand" ? "bg-primary/40" : "bg-white/10", className)} {...rest}>
          <span className="absolute inset-[-120%] animate-[spin_2.4s_linear_infinite] opacity-60 transition-opacity group-hover:opacity-100" style={{ background: `conic-gradient(from 0deg, transparent 0 68%, ${t.ring} 85%, transparent 100%)` }} />
          <span className={cn("relative flex h-full w-full items-center justify-center gap-2 rounded-full px-7", t.base, "shadow-none ring-0")}>{label}</span>
        </button>
      );
    case "textRoll": {
      const text = typeof label === "string" ? label : "Discover";
      const letters = [...text];
      return (
        <button type="button" onClick={onClick} className={cn(base, "group", className)} {...rest} aria-label={text}>
          <span aria-hidden className="relative flex overflow-hidden leading-[1.4]">
            {letters.map((ch, i) => (
              <span key={i} className="relative inline-block transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:-translate-y-full" style={{ transitionDelay: `${i * 22}ms` }}>
                <span className="block">{ch === " " ? " " : ch}</span>
                <span className="absolute top-full left-0 block text-[var(--fx-roll,inherit)]">{ch === " " ? " " : ch}</span>
              </span>
            ))}
          </span>
        </button>
      );
    }
    case "ripple": return <RippleButton base={base} className={className} onClick={onClick} label={label} light={tone === "light"} />;
    case "splitReveal": {
      const [a, b] = String(typeof label === "string" ? label : "View Details").split(" ");
      return (
        <button type="button" onClick={onClick} className={cn(base, "group gap-0 px-6", className)} {...rest}>
          <span className="transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:-translate-x-3">{a}</span>
          <span className="w-2 transition-[width] duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:w-9" />
          <span className="transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:translate-x-3">{b ?? "Details"}</span>
          <span className={cn("absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 scale-0 items-center justify-center rounded-full transition-transform delay-100 duration-300 group-hover:scale-100", t.fill, tone === "dark" ? "text-zinc-900" : "text-white")}><Icon name="arrowRight" size={14} /></span>
        </button>
      );
    }
    case "spotlight":
      return (
        <button type="button" onPointerMove={setPos} onClick={onClick} className={cn(base, "group", className)} {...rest}>
          <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: `radial-gradient(90px circle at var(--x) var(--y), ${tone === "light" ? "rgba(21,93,252,.18)" : "rgba(255,255,255,.28)"}, transparent 70%)` }} />
          <span className="relative flex items-center gap-2">{label}<Icon name="arrowUp" size={17} className="rotate-45" /></span>
        </button>
      );
    case "progress": return <ProgressButton base={base} tone={t} className={className} label={label} doneLabel={doneLabel} />;
    case "success": return <SuccessButton base={base} className={className} label={label} doneLabel={doneLabel} />;
    case "shine":
      return (
        <button type="button" onClick={onClick} className={cn(base, "group hover:scale-[1.03]", className)} {...rest}>
          <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[160%] bg-linear-to-r from-transparent via-white/45 to-transparent group-hover:animate-[fx-shine_.9s_ease-out]" />
          <span className="relative">{label}</span>
        </button>
      );
    case "glitch": {
      const text = typeof label === "string" ? label : "Glitch";
      return (
        <button type="button" onClick={onClick} className={cn(base, "group overflow-visible uppercase tracking-[.18em]", className)} {...rest}>
          <span className="relative">
            {text}
            <span aria-hidden className="absolute inset-0 text-cyan-400 opacity-0 group-hover:animate-[fx-glitch-a_.35s_steps(2)_infinite] group-hover:opacity-90">{text}</span>
            <span aria-hidden className="absolute inset-0 text-rose-500 opacity-0 group-hover:animate-[fx-glitch-b_.3s_steps(2)_infinite] group-hover:opacity-90">{text}</span>
          </span>
        </button>
      );
    }
    case "neon":
      return (
        <button type="button" onClick={onClick} className={cn(pill, "border-2 bg-transparent tracking-wide uppercase transition duration-300 hover:text-zinc-950", className)} style={{ borderColor: t.glow, color: t.glow, boxShadow: `0 0 12px ${t.glow}66, inset 0 0 12px ${t.glow}33`, textShadow: `0 0 8px ${t.glow}` }}
          onPointerEnter={(e) => { e.currentTarget.style.background = String(t.glow); e.currentTarget.style.boxShadow = `0 0 28px ${t.glow}, 0 0 60px ${t.glow}88`; e.currentTarget.style.color = "#0a0a0a"; e.currentTarget.style.textShadow = "none"; }}
          onPointerLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.boxShadow = `0 0 12px ${t.glow}66, inset 0 0 12px ${t.glow}33`; e.currentTarget.style.color = String(t.glow); e.currentTarget.style.textShadow = `0 0 8px ${t.glow}`; }} {...rest}>
          {label}
        </button>
      );
    case "gradient":
      return (
        <button type="button" onClick={onClick} className={cn(pill, "bg-[linear-gradient(90deg,#155dfc,#8b5cf6,#fa8c15,#155dfc)] bg-[length:200%_100%] text-white shadow-lg transition-transform hover:scale-[1.03] hover:animate-[fx-pan_2s_linear_infinite] active:scale-95", className)} {...rest}>{label}</button>
      );
    case "pulse":
      return (
        <span className="relative inline-flex">
          <span className={cn("absolute inset-0 animate-[ui-ping_1.8s_cubic-bezier(0,0,.2,1)_infinite] rounded-full opacity-40", tone === "light" ? "bg-zinc-900" : tone === "brand" ? "bg-primary" : "bg-white")} />
          <button type="button" onClick={onClick} className={cn(base, "hover:scale-105", className)} {...rest}>{label}</button>
        </span>
      );
    case "slideFill":
      return (
        <button type="button" onClick={onClick} className={cn(base, "group justify-start pr-6 pl-1.5", className)} {...rest}>
          <span className={cn("absolute top-1.5 bottom-1.5 left-1.5 w-9 rounded-full transition-[width] duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:w-[calc(100%-12px)]", t.fill)} />
          <span className={cn("relative flex size-9 items-center justify-center", tone === "dark" ? "text-zinc-900" : "text-white")}><Icon name="arrowRight" size={16} /></span>
          <span className={cn("relative ml-3 transition-colors duration-500", tone === "dark" ? "group-hover:text-zinc-900" : "group-hover:text-white")}>{label}</span>
        </button>
      );
    case "underline":
      return (
        <button type="button" onClick={onClick} className={cn("group relative inline-flex cursor-pointer items-center gap-2 bg-transparent py-1 text-[15px] font-semibold", tone === "dark" ? "text-white" : tone === "brand" ? "text-primary" : "text-zinc-900", className)} {...rest}>
          {label}<Icon name="arrowRight" size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          <span className="absolute right-0 bottom-0 left-0 h-0.5 origin-right scale-x-0 bg-current transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:origin-left group-hover:scale-x-100" />
        </button>
      );
    case "hold": return <HoldButton base={base} className={className} label={label} doneLabel={doneLabel} />;
  }
}

/* ── stateful effects ── */

type Base = { base: string; className?: string; label: ReactNode };

function MorphButton({ base, tone, className, onClick, label, doneLabel }: Base & { tone: (typeof TONES)[FxTone]; onClick?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"]; doneLabel?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  useEffect(() => {
    if (state === "busy") { const t = setTimeout(() => setState("done"), 1100); return () => clearTimeout(t); }
    if (state === "done") { const t = setTimeout(() => setState("idle"), 1800); return () => clearTimeout(t); }
  }, [state]);
  return (
    <button type="button" aria-live="polite" onClick={(e) => { onClick?.(e); if (state === "idle") setState("busy"); }}
      className={cn(base, "min-w-0 px-0", state === "idle" ? "w-40" : "w-12", state !== "idle" && tone.fill, state !== "idle" && (tone.fill === "bg-white" ? "text-zinc-900" : "text-white"), className)}>
      <span className={cn("transition-opacity duration-200", state !== "idle" && "opacity-0")}>{label === "Explore" ? "Subscribe" : label}</span>
      {state === "busy" && <span className="absolute size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {state === "done" && <Icon name="check" size={20} strokeWidth={3} className="absolute animate-[fx-pop_.35s_ease-out]" aria-label={doneLabel ?? "Subscribed"} />}
    </button>
  );
}

function ElasticButton({ base, className, onClick, label }: Base & { onClick?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"] }) {
  const [liked, setLiked] = useState(false);
  const [n, setN] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !n) return;
    el.style.animation = "none";
    void el.offsetWidth; // restart the jelly animation without remounting (keeps focus)
    el.style.animation = "fx-jelly .6s ease-out";
  }, [n]);
  return (
    <button ref={ref} type="button" aria-pressed={liked} onClick={(e) => { onClick?.(e); setLiked(!liked); setN(n + 1); }} className={cn(base, className)}>
      {label === "Explore" ? "Like" : label}
      <svg viewBox="0 0 24 24" className={cn("size-5 transition-colors", liked ? "animate-[fx-pop_.4s_ease-out] fill-rose-500 stroke-rose-500" : "fill-none stroke-current")} strokeWidth="2" strokeLinejoin="round"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6.2 5 5 0 0 1 21.2 11C19 15.6 12 20 12 20Z" /></svg>
    </button>
  );
}

function RippleButton({ base, className, onClick, label, light }: Base & { onClick?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"]; light: boolean }) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; s: number }[]>([]);
  return (
    <button type="button" className={cn(base, className)} onClick={onClick}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = Date.now();
        setRipples((p) => [...p, { id, x: e.clientX - r.left, y: e.clientY - r.top, s: Math.max(r.width, r.height) * 2.4 }]);
        setTimeout(() => setRipples((p) => p.filter((x) => x.id !== id)), 650);
      }}>
      {ripples.map((r) => <span key={r.id} className={cn("pointer-events-none absolute rounded-full animate-[fx-ripple_.65s_ease-out_forwards]", light ? "bg-zinc-900" : "bg-white")} style={{ left: r.x, top: r.y, width: r.s, height: r.s }} />)}
      <span className="relative">{label === "Explore" ? "Tap" : label}</span>
    </button>
  );
}

function ProgressButton({ base, tone, className, label, doneLabel }: Base & { tone: (typeof TONES)[FxTone]; doneLabel?: string }) {
  const [p, setP] = useState(-1);
  useEffect(() => {
    if (p < 0 || p >= 100) { if (p >= 100) { const t = setTimeout(() => setP(-1), 1600); return () => clearTimeout(t); } return; }
    const t = setTimeout(() => setP((v) => Math.min(100, v + 4 + Math.round(Math.random() * 6))), 80);
    return () => clearTimeout(t);
  }, [p]);
  const running = p >= 0 && p < 100;
  return (
    <button type="button" aria-live="polite" onClick={() => p < 0 && setP(0)} className={cn(base, p >= 0 ? "w-56 rounded-[22px]" : "w-44", "flex-col gap-1.5 px-5", className)}>
      {p < 0 ? <span className="flex items-center gap-2"><Icon name="download" size={17} />{label === "Explore" ? "Download" : label}</span>
        : p < 100 ? (
          <>
            <span className="flex w-full justify-between text-xs font-medium"><span>Downloading</span><span className="tabular-nums">{p}%</span></span>
            <span className="h-1 w-full overflow-hidden rounded-full bg-current/20"><span className={cn("block h-full rounded-full transition-[width] duration-100", tone.fill === "bg-white" ? "bg-white" : "bg-current")} style={{ width: `${p}%` }} /></span>
          </>
        ) : <span className="flex animate-[fx-pop_.35s_ease-out] items-center gap-2"><Icon name="checkCircle" size={18} />{doneLabel ?? "Downloaded"}</span>}
      {running && <span className="sr-only">{p}% downloaded</span>}
    </button>
  );
}

function SuccessButton({ base, className, label, doneLabel }: Base & { doneLabel?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  useEffect(() => {
    if (state === "busy") { const t = setTimeout(() => setState("done"), 1200); return () => clearTimeout(t); }
    if (state === "done") { const t = setTimeout(() => setState("idle"), 2000); return () => clearTimeout(t); }
  }, [state]);
  return (
    <button type="button" aria-live="polite" onClick={() => state === "idle" && setState("busy")} className={cn(base, "w-44", state === "done" && "bg-emerald-600 text-white ring-emerald-500/50", className)}>
      {state === "idle" && (label === "Explore" ? "Submit" : label)}
      {state === "busy" && <><span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Processing</>}
      {state === "done" && (
        <span className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="size-6"><circle cx="12" cy="12" r="10" className="fill-white/20" /><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} className="animate-[ui-draw_.45s_ease-out_both]" /></svg>
          {doneLabel ?? "Complete"}
        </span>
      )}
    </button>
  );
}

function HoldButton({ base, className, label, doneLabel }: Base & { doneLabel?: string }) {
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = () => { if (done) return; setHolding(true); timer.current = setTimeout(() => { setDone(true); setHolding(false); setTimeout(() => setDone(false), 1800); }, 1200); };
  const stop = () => { clearTimeout(timer.current); setHolding(false); };
  return (
    <button type="button" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => e.key === " " && !e.repeat && start()} onKeyUp={stop}
      className={cn(base, "w-48", done && "bg-red-600 text-white", className)}>
      <span className={cn("absolute inset-y-0 left-0 bg-red-600 ease-linear", holding ? "w-full transition-[width] duration-[1200ms]" : "w-0 transition-[width] duration-200")} />
      <span className={cn("relative flex items-center gap-2", holding && "text-white")}>
        <Icon name={done ? "check" : "trash"} size={16} />{done ? (doneLabel ?? "Deleted") : label === "Explore" ? "Hold to delete" : label}
      </span>
    </button>
  );
}
