import { useRef, type HTMLAttributes, type MouseEvent } from "react";
import { cn } from "../utils/cn";

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Glow diameter in px */
  size?: number;
  /** Tilt the card in 3D toward the cursor */
  tilt?: boolean;
  /** Max tilt in degrees */
  tiltAmount?: number;
}

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Card with a glow that follows the cursor and lights up the border under it. */
export function SpotlightCard({ size = 380, tilt = false, tiltAmount = 6, className, children, onMouseMove, onMouseLeave, ...props }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--sx", `${x}px`);
    el.style.setProperty("--sy", `${y}px`);
    if (tilt && !reduced()) {
      const rx = ((y / r.height) - 0.5) * -2 * tiltAmount;
      const ry = ((x / r.width) - 0.5) * 2 * tiltAmount;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    }
    onMouseMove?.(e);
  };
  const leave = (e: MouseEvent<HTMLDivElement>) => {
    ref.current!.style.transform = "";
    onMouseLeave?.(e);
  };

  const glow = (alpha: number) =>
    `radial-gradient(${size}px circle at var(--sx, 50%) var(--sy, 50%), color-mix(in oklab, var(--ui-primary) ${alpha}%, transparent), transparent 65%)`;

  return (
    <div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      className={cn(
        "group/spot relative isolate overflow-hidden rounded-[calc(var(--ui-radius)*1.5)] bg-zinc-200 p-px transition-transform duration-200 ease-out dark:bg-zinc-800",
        className,
      )}
      {...props}
    >
      {/* border glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100" style={{ background: glow(90) }} />
      <div className="relative h-full overflow-hidden rounded-[calc(var(--ui-radius)*1.5-1px)] bg-white dark:bg-zinc-900">
        {/* surface glow */}
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100" style={{ background: glow(14) }} />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}
