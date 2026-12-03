import { useCallback, useEffect, useRef, useState, type ElementType } from "react";
import { cn } from "../utils/cn";

export interface ScrambleTextProps {
  text: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  /** Milliseconds until fully resolved */
  duration?: number;
  /** When to play the effect */
  trigger?: "mount" | "hover" | "both";
  /** Characters used while scrambling */
  glyphs?: string;
  className?: string;
}

const DEFAULT_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/\\";

/** Text that resolves from random glyphs, like a terminal decoding a string. */
export function ScrambleText({ text, as = "span", duration = 900, trigger = "both", glyphs = DEFAULT_GLYPHS, className }: ScrambleTextProps) {
  const Tag = as as ElementType;
  const [out, setOut] = useState(text);
  const raf = useRef(0);

  const run = useCallback(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return setOut(text);
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * text.length);
      setOut(
        Array.from(text, (ch, i) => (i < settled || ch === " " ? ch : glyphs[Math.floor(Math.random() * glyphs.length)])).join(""),
      );
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, duration, glyphs]);

  useEffect(() => {
    if (trigger === "hover") setOut(text);
    else run();
    return () => cancelAnimationFrame(raf.current);
  }, [run, trigger, text]);

  return (
    <Tag aria-label={text} onMouseEnter={trigger !== "mount" ? run : undefined} className={cn("inline-block", className)}>
      <span aria-hidden>{out}</span>
    </Tag>
  );
}
