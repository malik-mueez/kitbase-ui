import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { cn } from "../utils/cn";

/* Scroll-linked motion without a library. Effects read scroll from the nearest <ScrollRoot>,
   or from the element's own window when there is none (so they also work inside iframes). */

const ScrollRootContext = createContext<RefObject<HTMLElement | null> | null>(null);

/** A scrolling container that every scroll effect inside it follows. Use it for a full page or a demo box. */
export function ScrollRoot({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <ScrollRootContext.Provider value={ref}>
      <div ref={ref} className={cn("relative h-full overflow-x-hidden overflow-y-auto overscroll-contain", className)} style={style}>{children}</div>
    </ScrollRootContext.Provider>
  );
}

export function useScrollRootRef() { return useContext(ScrollRootContext); }

export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Calls `onProgress` (0 → 1) as the element travels through the viewport, once per animation frame.
 * mode "through": 0 when its top meets the viewport bottom, 1 when its bottom leaves the top.
 * mode "pin": 0 when its top reaches the viewport top, 1 when its bottom reaches the viewport bottom (for sticky sections).
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, onProgress: (p: number) => void, mode: "through" | "pin" | "enter" = "through") {
  const root = useScrollRootRef();
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rootEl = root?.current ?? null;
    const win = el.ownerDocument.defaultView ?? window;
    const target: HTMLElement | Window = rootEl ?? win;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const top = rootEl ? rootEl.getBoundingClientRect().top : 0;
      const vh = rootEl ? rootEl.clientHeight : win.innerHeight;
      const y = r.top - top;
      const p = mode === "pin" ? -y / Math.max(1, r.height - vh) : mode === "enter" ? (vh - y) / Math.max(1, vh * 0.8) : (vh - y) / (vh + r.height);
      cb.current(clamp01(p));
    };
    const onScroll = () => { if (!frame) frame = win.requestAnimationFrame(measure); };
    measure();
    target.addEventListener("scroll", onScroll, { passive: true });
    win.addEventListener("resize", onScroll);
    return () => { target.removeEventListener("scroll", onScroll); win.removeEventListener("resize", onScroll); if (frame) win.cancelAnimationFrame(frame); };
  }, [ref, root, mode]);
}

/** Writes scroll progress into a CSS variable (default --p) on the element: no re-renders. */
export function useScrollVar<T extends HTMLElement>(mode: "through" | "pin" | "enter" = "through", name = "--p") {
  const ref = useRef<T>(null);
  useScrollProgress(ref, (p) => ref.current?.style.setProperty(name, p.toFixed(4)), mode);
  return ref;
}

/** True once the element scrolls into view (or every time, with once = false). */
export function useInView<T extends HTMLElement>(options: { once?: boolean; threshold?: number; margin?: string } = {}) {
  const { once = true, threshold = 0.2, margin = "0px 0px -10% 0px" } = options;
  const ref = useRef<T>(null);
  const root = useScrollRootRef();
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const win = el.ownerDocument.defaultView ?? window;
    if (!("IntersectionObserver" in win)) { setInView(true); return; }
    const io = new (win as typeof window).IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); if (once) io.disconnect(); }
      else if (!once) setInView(false);
    }, { root: root?.current ?? null, threshold, rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [once, threshold, margin, root]);
  return [ref, inView] as const;
}

/** Pointer position inside an element as CSS variables --mx / --my (px) and --rx / --ry (-1 → 1). */
export function usePointerVars<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.style.setProperty("--rx", ((x / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--ry", ((y / r.height) * 2 - 1).toFixed(3));
    };
    const leave = () => { el.style.setProperty("--rx", "0"); el.style.setProperty("--ry", "0"); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return ref;
}
