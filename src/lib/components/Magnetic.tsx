import { useRef, type MouseEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";

export interface MagneticProps {
  children: ReactNode;
  /** 0 = no pull, 1 = follows the cursor fully */
  strength?: number;
  className?: string;
}

/** Wrap any element so it leans toward the cursor and springs back on leave. */
export function Magnetic({ children, strength = 0.35, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: MouseEvent<HTMLSpanElement>) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  return (
    <span
      ref={ref}
      onMouseMove={move}
      onMouseLeave={() => (ref.current!.style.transform = "")}
      className={cn("inline-block transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1.4)]", className)}
    >
      {children}
    </span>
  );
}
