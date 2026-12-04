import { useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../dashboard/icons";

/* Creative toggles. All are real switches (role="switch", keyboard + screen reader friendly). */

export const toggleEffects = ["elastic", "liquid", "dayNight", "rocker", "view", "lock", "sound", "dial", "neon", "label", "checkbox", "emoji"] as const;
export type ToggleEffect = (typeof toggleEffects)[number];

export interface FxToggleProps {
  effect?: ToggleEffect;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /** Small caption under the control; defaults to the effect's own state text */
  caption?: ReactNode | false;
  /** Accessible name */
  label?: string;
  disabled?: boolean;
  className?: string;
}

const CAPTIONS: Record<ToggleEffect, [string, string]> = {
  elastic: ["Off", "On"], liquid: ["Idle", "Active"], dayNight: ["Light mode", "Dark mode"], rocker: ["Off", "On"], view: ["Grid view", "List view"],
  lock: ["Unlocked", "Locked"], sound: ["Muted", "Sound on"], dial: ["Off", "On"], neon: ["Offline", "Online"], label: ["Disabled", "Enabled"], checkbox: ["To do", "Done"], emoji: ["Not happy", "Happy"],
};

const ease = "ease-[cubic-bezier(.68,-0.55,.27,1.55)]";

export function FxToggle({ effect = "elastic", checked, defaultChecked = false, onChange, caption, label, disabled, className }: FxToggleProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  const toggle = () => { if (disabled) return; setInner(!on); onChange?.(!on); };
  const sw = (children: ReactNode, cls: string) => (
    <button type="button" role="switch" aria-checked={on} aria-label={label ?? CAPTIONS[effect][1]} disabled={disabled} onClick={toggle}
      className={cn("group relative cursor-pointer outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--ui-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:cursor-not-allowed disabled:opacity-50", cls)}>
      {children}
    </button>
  );

  let control: ReactNode;
  switch (effect) {
    case "elastic":
      control = sw(
        <span className={cn("absolute top-1 h-8 w-8 rounded-full bg-linear-to-b from-white to-zinc-200 shadow-[0_3px_8px_rgba(0,0,0,.35)] transition-all duration-500 group-active:w-11", ease, on ? "left-[calc(100%-2.25rem)] group-active:left-[calc(100%-3rem)]" : "left-1")} />,
        cn("h-10 w-[76px] rounded-full shadow-[inset_0_2px_6px_rgba(0,0,0,.45)] transition-colors duration-500", on ? "bg-linear-to-r from-zinc-400 to-zinc-200" : "bg-zinc-800"),
      );
      break;
    case "liquid":
      control = sw(
        <>
          <span className={cn("absolute top-1 bottom-1 left-1 rounded-full bg-white/10 transition-all duration-500", ease, on ? "right-1" : "right-[calc(100%-2.25rem)]")} />
          <span className={cn("absolute top-1 flex size-8 items-center justify-center rounded-full bg-white shadow-lg transition-all duration-500", ease, on ? "left-[calc(100%-2.25rem)]" : "left-1")}>
            <span className={cn("rounded-full bg-zinc-900 transition-all duration-500", on ? "size-3" : "size-0")} />
          </span>
        </>,
        "h-10 w-[84px] rounded-full bg-zinc-900 ring-1 ring-white/10 shadow-[inset_0_2px_8px_rgba(0,0,0,.6)]",
      );
      break;
    case "dayNight":
      control = sw(
        <>
          <span className={cn("absolute inset-0 rounded-full transition-colors duration-700", on ? "bg-[#111827]" : "bg-linear-to-b from-sky-400 to-sky-300")} />
          {[[18, 14], [30, 30], [48, 12], [56, 32], [40, 22]].map(([x, y], i) => <span key={i} className={cn("absolute size-[3px] rounded-full bg-white transition-all duration-700", on ? "opacity-100" : "translate-y-3 opacity-0")} style={{ left: x, top: y, transitionDelay: `${i * 60}ms` }} />)}
          <span className={cn("absolute right-3 bottom-2 h-3 w-9 rounded-full bg-white/90 transition-all duration-700", on ? "translate-y-6 opacity-0" : "opacity-100")} />
          <span className={cn("absolute top-1.5 size-9 rounded-full transition-all duration-700", ease, on ? "left-[calc(100%-2.625rem)] bg-zinc-100 shadow-[inset_-9px_-3px_0_0_#d4d4d8]" : "left-1.5 bg-amber-300 shadow-[0_0_18px_4px_rgba(252,211,77,.7)]")} />
        </>,
        "h-12 w-[104px] overflow-hidden rounded-full ring-1 ring-white/15 shadow-[inset_0_2px_8px_rgba(0,0,0,.35)]",
      );
      break;
    case "rocker":
      control = sw(
        <span className="flex h-full w-full gap-1 [perspective:240px]">
          {[false, true].map((side) => {
            const active = on === side;
            return (
              <span key={String(side)} className={cn("flex flex-1 items-center justify-center rounded-[10px] text-zinc-300 transition-all duration-300", active ? "-translate-y-0.5 bg-linear-to-b from-zinc-500 to-zinc-700 shadow-[0_6px_0_#18181b,0_10px_16px_rgba(0,0,0,.5)]" : "translate-y-1 bg-zinc-800 shadow-[inset_0_2px_6px_rgba(0,0,0,.6)]", active && (side ? "[transform:rotateY(-14deg)]" : "[transform:rotateY(14deg)]"))}>
                {side ? <span className="h-5 w-0.5 rounded bg-current" /> : <span className="size-4 rounded-full border-2 border-current" />}
              </span>
            );
          })}
        </span>,
        "h-16 w-[132px] rounded-2xl bg-zinc-950 p-1.5 ring-1 ring-white/10",
      );
      break;
    case "view":
      control = sw(
        <>
          <span className={cn("absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-xl bg-linear-to-b from-white to-zinc-300 shadow-md transition-all duration-500", ease, on ? "left-[calc(50%+2px)]" : "left-[2px]")} />
          <span className={cn("relative z-10 flex flex-1 items-center justify-center transition-colors", on ? "text-zinc-400" : "text-zinc-900")}><Icon name="grid" size={20} /></span>
          <span className={cn("relative z-10 flex flex-1 items-center justify-center transition-colors", on ? "text-zinc-900" : "text-zinc-400")}><Icon name="list" size={20} /></span>
        </>,
        "flex h-14 w-[132px] rounded-2xl bg-zinc-950 px-1 ring-1 ring-white/10",
      );
      break;
    case "lock":
      control = sw(
        <>
          <span className={cn("absolute top-1.5 flex size-11 items-center justify-center rounded-xl bg-linear-to-b from-zinc-300 to-zinc-500 text-zinc-800 shadow-md transition-all duration-500", ease, on ? "left-1.5" : "left-[calc(100%-3.125rem)]")}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0" className={cn("origin-[16px_11px] transition-transform duration-500", !on && "[transform:translateY(-3px)_rotate(-35deg)]")} />
              <path d="M16 8v3" className={cn("transition-opacity duration-300", on ? "opacity-100" : "opacity-0")} />
            </svg>
          </span>
          <span className={cn("absolute top-1/2 -translate-y-1/2 text-left transition-all duration-500", on ? "left-16" : "left-4")}>
            <b className="block text-sm text-white">{on ? "Locked" : "Unlocked"}</b><span className="block text-[11px] text-zinc-400">{on ? "Secure" : "Open"}</span>
          </span>
        </>,
        "h-14 w-[156px] rounded-2xl bg-zinc-900 ring-1 ring-white/10",
      );
      break;
    case "sound":
      control = sw(
        <>
          <span className="absolute inset-x-14 top-1/2 flex -translate-y-1/2 items-center justify-between">
            {Array.from({ length: 12 }, (_, i) => <span key={i} className={cn("w-0.5 rounded-full bg-zinc-400 transition-all duration-300", on ? "h-4 animate-[ui-bars_.9s_ease-in-out_infinite]" : "h-0.5")} style={{ animationDelay: `${(i % 5) * 0.12}s` }} />)}
          </span>
          <span className={cn("absolute top-1.5 flex size-11 items-center justify-center rounded-full transition-all duration-500", ease, on ? "left-[calc(100%-3.125rem)] bg-white text-zinc-900" : "left-1.5 bg-zinc-700 text-zinc-200")}>
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 9h3l5-4v14l-5-4H4z" />{on ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" /> : <path d="m16 10 4 4m0-4-4 4" fill="none" />}</svg>
          </span>
        </>,
        "h-14 w-[180px] rounded-full bg-zinc-900 ring-1 ring-white/10 shadow-[inset_0_2px_8px_rgba(0,0,0,.5)]",
      );
      break;
    case "dial":
      control = sw(
        <>
          <span className={cn("absolute inset-0 rounded-full transition-shadow duration-500", on ? "shadow-[0_0_0_3px_#10b981,0_0_28px_rgba(16,185,129,.55)]" : "shadow-[0_0_0_3px_#27272a]")} />
          <span className={cn("absolute inset-2.5 flex items-center justify-center rounded-full bg-linear-to-b from-zinc-700 to-zinc-900 shadow-[0_6px_14px_rgba(0,0,0,.6),inset_0_1px_0_rgba(255,255,255,.12)] transition-transform duration-700", ease, on ? "rotate-[150deg]" : "rotate-0")}>
            <span className={cn("absolute bottom-2 left-1/2 size-1.5 -translate-x-1/2 rounded-full transition-colors", on ? "bg-emerald-400" : "bg-zinc-400")} />
          </span>
          <svg viewBox="0 0 24 24" className={cn("relative size-8 transition-colors duration-500", on ? "text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,.8)]" : "text-zinc-500")} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 3v8M6.4 6.4a8 8 0 1 0 11.2 0" /></svg>
        </>,
        "flex size-24 items-center justify-center rounded-full bg-zinc-950",
      );
      break;
    case "neon":
      control = sw(
        <span className={cn("absolute top-1 size-8 rounded-full transition-all duration-500", ease, on ? "left-[calc(100%-2.25rem)] bg-cyan-300 shadow-[0_0_14px_#22d3ee,0_0_30px_#22d3ee]" : "left-1 bg-zinc-600")} />,
        cn("h-10 w-[80px] rounded-full border-2 bg-zinc-950 transition-all duration-500", on ? "border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,.6),inset_0_0_12px_rgba(34,211,238,.35)]" : "border-zinc-700"),
      );
      break;
    case "label":
      control = sw(
        <>
          <span className={cn("absolute top-1/2 -translate-y-1/2 text-xs font-bold tracking-widest transition-all duration-300", on ? "left-4 text-white" : "right-4 text-zinc-500")}>{on ? "ON" : "OFF"}</span>
          <span className={cn("absolute top-1 size-8 rounded-full bg-white shadow-md transition-all duration-500", ease, on ? "left-[calc(100%-2.25rem)]" : "left-1")} />
        </>,
        cn("h-10 w-[92px] rounded-full transition-colors duration-500", on ? "bg-primary" : "bg-zinc-800"),
      );
      break;
    case "checkbox":
      control = sw(
        <svg viewBox="0 0 24 24" className="size-7"><path d="m6 12.5 4 4L18.5 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={on ? 0 : 1} className="transition-[stroke-dashoffset] duration-500" /></svg>,
        cn("flex size-12 items-center justify-center rounded-2xl transition-all duration-500", ease, on ? "rotate-0 bg-emerald-500 text-white shadow-[0_8px_20px_rgba(16,185,129,.45)]" : "-rotate-12 bg-zinc-800 text-transparent ring-2 ring-zinc-600 ring-inset"),
      );
      break;
    case "emoji":
      control = sw(
        <span className={cn("absolute top-1 flex size-10 items-center justify-center rounded-full transition-all duration-500", ease, on ? "left-[calc(100%-2.75rem)] bg-amber-300" : "left-1 bg-zinc-400")}>
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round"><circle cx="9" cy="10" r=".6" fill="#18181b" /><circle cx="15" cy="10" r=".6" fill="#18181b" />
            <path d={on ? "M8 14.5c2.2 2.4 5.8 2.4 8 0" : "M8 16.5c2.2-2.4 5.8-2.4 8 0"} className="transition-[d] duration-500" /></svg>
        </span>,
        cn("h-12 w-[96px] rounded-full transition-colors duration-500", on ? "bg-amber-500/30" : "bg-zinc-800"),
      );
      break;
  }

  const text = caption === false ? null : caption ?? CAPTIONS[effect][on ? 1 : 0];
  return (
    <div className={cn("inline-flex flex-col items-center gap-3", className)}>
      {control}
      {text && <span className="text-[11px] font-semibold tracking-[.14em] text-zinc-500 uppercase transition-all" aria-hidden>{text}</span>}
    </div>
  );
}
