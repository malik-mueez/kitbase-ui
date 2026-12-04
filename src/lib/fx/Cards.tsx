import { useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { usePointerVars } from "./motion";

/* Interactive cards and decorative backgrounds. */

export const cardEffects = ["tilt", "spotlight", "glowBorder", "borderBeam", "flip", "glass", "lift", "reveal"] as const;
export type CardEffect = (typeof cardEffects)[number];

export interface FxCardProps {
  effect?: CardEffect;
  children?: ReactNode;
  /** Back face for the flip effect, hidden layer for reveal */
  back?: ReactNode;
  dark?: boolean;
  className?: string;
}

export function FxCard({ effect = "tilt", children, back, dark = true, className }: FxCardProps) {
  const ref = usePointerVars<HTMLDivElement>();
  const [flipped, setFlipped] = useState(false);
  const surface = dark ? "bg-[#141416] text-zinc-100 ring-1 ring-white/10" : "bg-white text-zinc-900 ring-1 ring-zinc-200";
  const box = cn("relative overflow-hidden rounded-3xl p-7", surface);
  const content = children ?? <DefaultContent />;

  switch (effect) {
    case "tilt":
      return (
        <div ref={ref} className={cn("group [perspective:900px]", className)}>
          <div className={cn(box, "transition-transform duration-200 ease-out will-change-transform [transform:rotateX(calc(var(--ry,0)*-10deg))_rotateY(calc(var(--rx,0)*12deg))] [transform-style:preserve-3d]")}>
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "radial-gradient(400px circle at var(--mx) var(--my), rgba(255,255,255,.14), transparent 45%)" }} />
            <div className="[transform:translateZ(40px)]">{content}</div>
          </div>
        </div>
      );
    case "spotlight":
      return (
        <div ref={ref} className={cn(box, "group", className)}>
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: `radial-gradient(320px circle at var(--mx) var(--my), ${dark ? "rgba(99,102,241,.25)" : "rgba(21,93,252,.12)"}, transparent 60%)` }} />
          <div className="relative">{content}</div>
        </div>
      );
    case "glowBorder":
      return (
        <div ref={ref} className={cn("group relative rounded-3xl p-px", dark ? "bg-white/10" : "bg-zinc-200", className)}>
          <div className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(240px circle at var(--mx) var(--my), #fa8c15, #155dfc 40%, transparent 70%)" }} />
          <div className={cn(box, "ring-0")}>{content}</div>
        </div>
      );
    case "borderBeam":
      return (
        <div className={cn("relative overflow-hidden rounded-3xl p-px", dark ? "bg-white/10" : "bg-zinc-200", className)}>
          <div className="absolute inset-[-150%] animate-[spin_5s_linear_infinite]" style={{ background: "conic-gradient(from 0deg, transparent 0 80%, #fa8c15 88%, #155dfc 94%, transparent 100%)" }} />
          <div className={cn(box, "ring-0")}>{content}</div>
        </div>
      );
    case "flip":
      return (
        <button type="button" onClick={() => setFlipped(!flipped)} aria-pressed={flipped} className={cn("group block w-full cursor-pointer text-left [perspective:1200px]", className)}>
          <div className={cn("relative grid transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]", flipped && "[transform:rotateY(180deg)]")}>
            <div className={cn(box, "[grid-area:1/1] [backface-visibility:hidden]")}>{content}</div>
            <div className={cn(box, "flex items-center justify-center bg-linear-to-br from-primary to-[#003366] text-white ring-0 [grid-area:1/1] [backface-visibility:hidden] [transform:rotateY(180deg)]")}>
              {back ?? <div className="text-center"><p className="font-display text-2xl font-semibold">Flipped!</p><p className="mt-2 text-sm text-white/75">Put details, pricing or a call to action on the back.</p></div>}
            </div>
          </div>
        </button>
      );
    case "glass":
      return (
        <div className={cn("relative overflow-hidden rounded-3xl p-8", className)}>
          <div className="absolute -top-10 -left-6 size-40 animate-[fx-float_6s_ease-in-out_infinite] rounded-full bg-primary blur-2xl" />
          <div className="absolute -right-6 -bottom-10 size-44 animate-[fx-float_7s_ease-in-out_infinite_reverse] rounded-full bg-[#fa8c15] blur-2xl" />
          <div className="relative rounded-2xl border border-white/30 bg-white/15 p-6 text-white shadow-[0_8px_32px_rgba(0,0,0,.25)] backdrop-blur-xl">{content}</div>
        </div>
      );
    case "lift":
      return <div className={cn(box, "transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-2 hover:shadow-[0_30px_60px_-20px_rgba(21,93,252,.45)] hover:ring-primary/40", className)}>{content}</div>;
    case "reveal":
      return (
        <div className={cn(box, "group min-h-56", className)}>
          {content}
          <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-primary to-[#003366] p-7 text-white [clip-path:circle(0%_at_100%_100%)] transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:[clip-path:circle(150%_at_100%_100%)]">
            {back ?? <><p className="font-display text-xl font-semibold">Unlock the full report</p><p className="mt-1 text-sm text-white/75">Revealed with a clip-path circle that grows from the corner.</p></>}
          </div>
        </div>
      );
  }
}

function DefaultContent() {
  return (
    <>
      <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
      </span>
      <h3 className="mt-5 font-display text-lg font-semibold">Lightning fast</h3>
      <p className="mt-2 text-sm leading-relaxed opacity-70">Move your pointer across the card. Effects follow the cursor with CSS variables, not re-renders.</p>
    </>
  );
}

/* ───────────────────────────── Backgrounds ───────────────────────────── */

export const backgroundVariants = ["aurora", "grid", "dots", "meteors", "beams", "mesh", "rings", "noise"] as const;
export type BackgroundVariant = (typeof backgroundVariants)[number];

/** Decorative layer: put it first inside a `relative overflow-hidden` parent. */
export function FxBackground({ variant = "aurora", className, style }: { variant?: BackgroundVariant; className?: string; style?: CSSProperties }) {
  const wrap = cn("pointer-events-none absolute inset-0 overflow-hidden", className);
  switch (variant) {
    case "aurora":
      return (
        <div aria-hidden className={wrap} style={style}>
          <div className="absolute -top-1/3 -left-1/4 h-[80%] w-[70%] animate-[fx-aurora_14s_ease-in-out_infinite] rounded-full bg-primary/50 blur-[90px]" />
          <div className="absolute top-1/4 -right-1/4 h-[70%] w-[60%] animate-[fx-aurora_18s_ease-in-out_infinite_reverse] rounded-full bg-[#8b5cf6]/40 blur-[90px]" />
          <div className="absolute -bottom-1/3 left-1/4 h-[60%] w-[60%] animate-[fx-aurora_16s_ease-in-out_infinite] rounded-full bg-[#fa8c15]/30 blur-[90px]" />
        </div>
      );
    case "grid":
      return <div aria-hidden className={cn(wrap, "bg-[linear-gradient(to_right,rgba(127,127,127,.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(127,127,127,.15)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]")} style={style} />;
    case "dots":
      return <div aria-hidden className={cn(wrap, "bg-[radial-gradient(rgba(127,127,127,.35)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]")} style={style} />;
    case "meteors":
      return (
        <div aria-hidden className={wrap} style={style}>
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="absolute h-px w-24 animate-[fx-meteor_linear_infinite] bg-linear-to-r from-white to-transparent opacity-0" style={{ top: `${(i * 37) % 60}%`, left: `${20 + ((i * 53) % 90)}%`, animationDuration: `${3 + (i % 5)}s`, animationDelay: `${(i * 0.7) % 6}s` }} />
          ))}
        </div>
      );
    case "beams":
      return (
        <div aria-hidden className={wrap} style={style}>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="absolute top-0 h-full w-px bg-linear-to-b from-transparent via-white/10 to-transparent" style={{ left: `${10 + i * 16}%` }}>
              <span className="absolute h-24 w-px animate-[fx-marquee-y_linear_infinite] bg-linear-to-b from-transparent via-primary to-transparent" style={{ animationDuration: `${4 + i}s`, animationDelay: `${i * 0.6}s` }} />
            </span>
          ))}
        </div>
      );
    case "mesh":
      return <div aria-hidden className={wrap} style={{ background: "radial-gradient(at 20% 20%, rgba(21,93,252,.45) 0, transparent 50%), radial-gradient(at 80% 10%, rgba(139,92,246,.35) 0, transparent 50%), radial-gradient(at 70% 80%, rgba(250,140,21,.35) 0, transparent 50%), radial-gradient(at 10% 90%, rgba(16,185,129,.3) 0, transparent 50%)", ...style }} />;
    case "rings":
      return (
        <div aria-hidden className={cn(wrap, "flex items-center justify-center")} style={style}>
          {[1, 2, 3, 4, 5].map((r) => <span key={r} className="absolute rounded-full border border-current opacity-[0.12]" style={{ width: `${r * 22}%`, aspectRatio: "1" }} />)}
          <span className="absolute size-3 rounded-full bg-primary shadow-[0_0_20px_var(--ui-primary)] animate-[fx-orbit_10s_linear_infinite] [--orbit:140px]" />
          <span className="absolute size-2 rounded-full bg-[#fa8c15] shadow-[0_0_16px_#fa8c15] animate-[fx-orbit_16s_linear_infinite_reverse] [--orbit:230px]" />
        </div>
      );
    case "noise":
      return (
        <div aria-hidden className={wrap} style={style}>
          <div className="absolute inset-0 bg-linear-to-br from-primary/30 via-transparent to-[#fa8c15]/25" />
          <svg className="absolute inset-0 size-full opacity-[0.18] mix-blend-overlay"><filter id="fx-noise"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" /></filter><rect width="100%" height="100%" filter="url(#fx-noise)" /></svg>
        </div>
      );
  }
}
export type FxBackgroundProps = Parameters<typeof FxBackground>[0];
