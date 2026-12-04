import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { prefersReducedMotion, useInView } from "./motion";

/* Animated text: from simple (gradient, shimmer) to advanced (scramble, rotating words, letter physics). */

export const textEffects = ["typewriter", "scramble", "rotate", "gradient", "shimmer", "wave", "blurIn", "letters", "highlight", "glitch", "outline", "countUp"] as const;
export type TextEffect = (typeof textEffects)[number];

export interface FxTextProps {
  effect?: TextEffect;
  text?: string;
  /** Words cycled by typewriter / rotate */
  words?: string[];
  /** Start when scrolled into view (default) or right away */
  trigger?: "view" | "mount";
  as?: "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  style?: CSSProperties;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?";

export function FxText({ effect = "gradient", text = "Build something people love", words = ["faster", "smarter", "together", "beautifully"], trigger = "view", as: Tag = "span", className, style }: FxTextProps) {
  const [ref, seen] = useInView<HTMLSpanElement>({ threshold: 0.3 });
  const go = trigger === "mount" || seen;
  let body: ReactNode = text;

  switch (effect) {
    case "typewriter": body = <Typewriter words={words} run={go} />; break;
    case "scramble": body = <Scramble text={text} run={go} />; break;
    case "rotate": body = <RotateWords prefix={text.split(" ").slice(0, 2).join(" ")} words={words} />; break;
    case "gradient": body = <span className="animate-[fx-pan_6s_linear_infinite] bg-[linear-gradient(90deg,var(--ui-primary),#8b5cf6,#fa8c15,var(--ui-primary))] bg-[length:200%_100%] bg-clip-text text-transparent">{text}</span>; break;
    case "shimmer": body = <span className="animate-[fx-text-shimmer_2.8s_linear_infinite] bg-[linear-gradient(110deg,currentColor_35%,rgba(255,255,255,.95)_50%,currentColor_65%)] bg-[length:200%_100%] bg-clip-text [-webkit-text-fill-color:transparent]">{text}</span>; break;
    case "wave": body = [...text].map((c, i) => <span key={i} className="inline-block animate-[fx-wave_1.6s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.05}s` }}>{c === " " ? " " : c}</span>); break;
    case "blurIn": body = text.split(" ").map((w, i) => <span key={i} className={cn("inline-block", go ? "animate-[fx-blur-in_.8s_ease-out_both]" : "opacity-0")} style={{ animationDelay: `${i * 0.09}s` }}>{w}&nbsp;</span>); break;
    case "letters": body = [...text].map((c, i) => <span key={i} className={cn("inline-block origin-bottom-left", go ? "animate-[fx-letter-in_.6s_cubic-bezier(.2,.8,.2,1)_both]" : "opacity-0")} style={{ animationDelay: `${i * 0.03}s` }}>{c === " " ? " " : c}</span>); break;
    case "highlight": {
      const [first, ...rest] = text.split(" ");
      const last = rest.pop();
      body = <>{first} {rest.join(" ")} <span className="relative inline-block whitespace-nowrap"><span className={cn("absolute inset-x-[-4px] bottom-[0.08em] h-[0.45em] origin-left -skew-x-6 rounded-sm bg-[#fa8c15]/40 transition-transform duration-700 ease-out", go ? "scale-x-100" : "scale-x-0")} /><span className="relative">{last}</span></span></>;
      break;
    }
    case "glitch":
      body = (
        <span className="relative inline-block">
          {text}
          <span aria-hidden className="absolute inset-0 animate-[fx-glitch-a_1.6s_steps(2)_infinite] text-cyan-400 opacity-80 mix-blend-screen">{text}</span>
          <span aria-hidden className="absolute inset-0 animate-[fx-glitch-b_1.3s_steps(2)_infinite] text-rose-500 opacity-80 mix-blend-screen">{text}</span>
        </span>
      );
      break;
    case "outline":
      body = <span className="group/o relative inline-block cursor-default [-webkit-text-fill-color:transparent] [-webkit-text-stroke:1.5px_currentColor]">{text}<span aria-hidden className="absolute inset-0 overflow-hidden whitespace-nowrap [-webkit-text-stroke:0] [clip-path:inset(0_100%_0_0)] transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover/o:[clip-path:inset(0_0_0_0)]" style={{ WebkitTextFillColor: "currentColor" }}>{text}</span></span>;
      break;
    case "countUp": body = <CountUp to={Number(text.replace(/[^\d.]/g, "")) || 12840} run={go} prefix={text.match(/^\D*/)?.[0] ?? ""} suffix={text.match(/\D*$/)?.[0] ?? ""} />; break;
  }
  return <Tag ref={ref as never} className={className} style={style} aria-label={effect === "scramble" || effect === "typewriter" ? text : undefined}>{body}</Tag>;
}

function Typewriter({ words, run }: { words: string[]; run: boolean }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    if (!run) return;
    const w = words[i % words.length];
    const t = setTimeout(() => {
      if (!del && n < w.length) setN(n + 1);
      else if (!del) setDel(true);
      else if (n > 0) setN(n - 1);
      else { setDel(false); setI(i + 1); }
    }, !del && n === w.length ? 1400 : del ? 40 : 85);
    return () => clearTimeout(t);
  }, [run, n, del, i, words]);
  return <span>{words[i % words.length].slice(0, n)}<span className="ml-0.5 inline-block w-[2px] animate-[fx-blink_1s_steps(1)_infinite] self-stretch bg-current align-[-0.1em]" style={{ height: "1em" }} /></span>;
}

function Scramble({ text, run }: { text: string; run: boolean }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!run || prefersReducedMotion()) { setOut(text); return; }
    let frame = 0;
    const id = setInterval(() => {
      frame++;
      const done = frame / 2.2;
      setOut([...text].map((c, i) => (c === " " || i < done ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""));
      if (done >= text.length) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [text, run]);
  return <span className="font-mono">{out}</span>;
}

function RotateWords({ prefix, words }: { prefix: string; words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((v) => v + 1), 2200); return () => clearInterval(t); }, []);
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <span>{prefix}{" "}
      <span className="relative inline-flex overflow-hidden align-bottom">
        <span className="invisible">{longest}</span>
        {words.map((w, j) => {
          const cur = i % words.length === j, prev = (i - 1 + words.length) % words.length === j && i > 0;
          return <span key={w} className={cn("absolute inset-x-0 top-0 text-primary", cur ? "animate-[fx-word-in_.6s_cubic-bezier(.2,.8,.2,1)_both]" : prev ? "animate-[fx-word-out_.6s_cubic-bezier(.2,.8,.2,1)_both]" : "opacity-0")}>{w}</span>;
        })}
      </span>
    </span>
  );
}

export function CountUp({ to, run = true, duration = 1600, prefix = "", suffix = "", decimals = 0 }: { to: number; run?: boolean; duration?: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (prefersReducedMotion()) { setV(to); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / duration); setV(to * (1 - Math.pow(1 - k, 4))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to, duration]);
  return <span className="tabular-nums">{prefix}{v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}
