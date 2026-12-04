import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { useInView, useScrollProgress, useScrollRootRef, useScrollVar } from "./motion";

/* Scroll effects: reveal on enter, parallax layers, marquees, pinned sections and scroll-linked text. */

export const revealEffects = ["fadeUp", "fadeDown", "fadeLeft", "fadeRight", "zoom", "blur", "flip", "clip", "skew"] as const;
export type RevealEffect = (typeof revealEffects)[number];

const HIDDEN: Record<RevealEffect, string> = {
  fadeUp: "opacity-0 translate-y-10", fadeDown: "opacity-0 -translate-y-10", fadeLeft: "opacity-0 translate-x-10", fadeRight: "opacity-0 -translate-x-10",
  zoom: "opacity-0 scale-90", blur: "opacity-0 blur-md scale-[1.03]", flip: "opacity-0 [transform:perspective(800px)_rotateX(45deg)]",
  clip: "[clip-path:inset(100%_0_0_0)]", skew: "opacity-0 translate-y-12 skew-y-6",
};

export interface RevealProps {
  effect?: RevealEffect;
  delay?: number;
  duration?: number;
  /** Replay every time it enters the viewport */
  repeat?: boolean;
  /** Children appear one after another, this many ms apart */
  stagger?: number;
  as?: "div" | "section" | "li" | "span";
  className?: string;
  children: ReactNode;
}

export function Reveal({ effect = "fadeUp", delay = 0, duration = 800, repeat = false, stagger, as: Tag = "div", className, children }: RevealProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: !repeat, threshold: 0.15 });
  const item = (child: ReactNode, i: number) => (
    <div key={i} className={cn("transition-all ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", !inView && HIDDEN[effect], effect === "clip" && inView && "[clip-path:inset(0_0_0_0)]")}
      style={{ transitionDuration: `${duration}ms`, transitionDelay: `${delay + (stagger ? i * stagger : 0)}ms` }}>{child}</div>
  );
  return <Tag ref={ref as never} className={className}>{stagger ? Children.toArray(children).map(item) : item(children, 0)}</Tag>;
}

/** Moves its children slower or faster than the page. speed 0.2 = drifts 20% of the scroll distance; negative goes up. */
export function Parallax({ speed = 0.25, axis = "y", rotate = 0, scale = 0, fade = false, className, style, children }: { speed?: number; axis?: "x" | "y"; rotate?: number; scale?: number; fade?: boolean; className?: string; style?: CSSProperties; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, (p) => {
    const el = inner.current;
    if (!el) return;
    const c = p - 0.5;
    const shift = c * speed * 400;
    el.style.transform = `translate${axis === "y" ? "Y" : "X"}(${shift.toFixed(1)}px) rotate(${(c * rotate).toFixed(2)}deg) scale(${(1 + c * scale).toFixed(3)})`;
    if (fade) el.style.opacity = String(Math.max(0, 1 - Math.abs(c) * 1.6));
  });
  return <div ref={ref} className={className} style={style}><div ref={inner} className="will-change-transform">{children}</div></div>;
}

/** Infinite scroller for logos, testimonials or words. */
export function Marquee({ children, speed = 30, reverse = false, pauseOnHover = true, vertical = false, fade = true, gap = 48, className }: { children: ReactNode; speed?: number; reverse?: boolean; pauseOnHover?: boolean; vertical?: boolean; fade?: boolean; gap?: number; className?: string }) {
  const items = Children.toArray(children);
  return (
    <div className={cn("group relative flex overflow-hidden", vertical && "h-full flex-col", fade && (vertical ? "[mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]" : "[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"), className)}>
      <div className={cn("flex shrink-0", vertical ? "flex-col" : "items-center", pauseOnHover && "group-hover:[animation-play-state:paused]")}
        style={{ gap, animation: `${vertical ? "fx-marquee-y" : "fx-marquee"} ${speed}s linear infinite`, animationDirection: reverse ? "reverse" : "normal", [vertical ? "paddingBottom" : "paddingRight"]: gap }}>
        {items}{items.map((c, i) => <div key={`d${i}`} aria-hidden className="contents">{c}</div>)}
      </div>
    </div>
  );
}

/** Thin bar showing how far the page (or nearest ScrollRoot) has scrolled. Place it at the top of the page. */
export function ScrollProgressBar({ className, color = "var(--ui-primary)" }: { className?: string; color?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const root = useScrollRootRef();
  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const win = bar.ownerDocument.defaultView ?? window;
    const el = root?.current ?? null;
    const target: HTMLElement | Window = el ?? win;
    const update = () => {
      const s = el ?? bar.ownerDocument.documentElement;
      const max = s.scrollHeight - s.clientHeight;
      bar.style.transform = `scaleX(${max > 0 ? s.scrollTop / max : 0})`;
    };
    update();
    target.addEventListener("scroll", update, { passive: true });
    return () => target.removeEventListener("scroll", update);
  }, [root]);
  return <div ref={ref} aria-hidden className={cn("sticky top-0 z-50 -mb-1 h-1 origin-left scale-x-0", className)} style={{ background: color }} />;
}
/** Words light up one by one as the paragraph scrolls through the viewport. */
export function ScrollTextReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  useScrollProgress(ref, (p) => {
    const lit = Math.round(Math.min(1, Math.max(0, (p - 0.2) / 0.45)) * words.length);
    ref.current?.querySelectorAll<HTMLSpanElement>("[data-w]").forEach((w, i) => { w.style.opacity = i < lit ? "1" : "0.15"; });
  });
  return <p ref={ref} className={className}>{words.map((w, i) => <span key={i} data-w className="transition-opacity duration-200" style={{ opacity: 0.15 }}>{w} </span>)}</p>;
}

/** A tall section whose content is pinned while its row of panels slides sideways. */
export function HorizontalScroll({ children, height = 300, className, header }: { children: ReactNode; height?: number; className?: string; header?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, (p) => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - (t.parentElement?.clientWidth ?? 0);
    t.style.transform = `translateX(${(-p * Math.max(0, max)).toFixed(1)}px)`;
  }, "pin");
  return (
    <section ref={ref} className={cn("relative", className)} style={{ height: `${height}vh` }}>
      <div className="sticky top-0 flex h-[100dvh] flex-col justify-center gap-8 overflow-hidden">
        {header}
        <div ref={track} className="flex w-max gap-6 px-[8vw] will-change-transform">{children}</div>
      </div>
    </section>
  );
}

/** Cards that stick and stack on top of each other while you scroll, shrinking the ones behind. */
export function StickyStack({ children, top = 80, className }: { children: ReactNode; top?: number; className?: string }) {
  const items = Children.toArray(children);
  return <div className={cn("relative", className)}>{items.map((c, i) => <StackItem key={i} index={i} count={items.length} top={top}>{c}</StackItem>)}</div>;
}
function StackItem({ children, index, count, top }: { children: ReactNode; index: number; count: number; top: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  useScrollProgress(wrap, (p) => {
    if (!card.current) return;
    const k = Math.max(0, p - 0.5) * 2;
    card.current.style.transform = `scale(${(1 - k * 0.08 * (count - index)).toFixed(3)})`;
    card.current.style.filter = `brightness(${(1 - k * 0.35).toFixed(2)})`;
  });
  return (
    <div ref={wrap} className="h-[90vh]">
      <div ref={card} className="sticky origin-top will-change-transform" style={{ top: top + index * 18 }}>{children}</div>
    </div>
  );
}

/** Media that grows from a rounded card to full-bleed as it scrolls into the middle of the screen. */
export function ZoomReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useScrollVar<HTMLDivElement>("through");
  return (
    <div ref={ref} className={cn("relative", className)}>
      <div className="mx-auto overflow-hidden will-change-transform" style={{ width: "calc(60% + min(var(--p,0) * 2, 1) * 40%)", borderRadius: "calc(32px - min(var(--p,0) * 2, 1) * 32px)" }}>{children}</div>
    </div>
  );
}
