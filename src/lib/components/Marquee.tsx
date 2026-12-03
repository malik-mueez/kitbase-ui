import type { CSSProperties, ReactNode } from "react";
import { cn } from "../utils/cn";

export interface MarqueeProps {
  items: ReactNode[];
  /** Seconds for one full loop — higher is slower */
  speed?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  /** Fade the left and right edges */
  fade?: boolean;
  gap?: string;
  className?: string;
}

/** Infinitely scrolling row. Becomes a scrollable list when the user prefers reduced motion. */
export function Marquee({ items, speed = 30, reverse = false, pauseOnHover = true, fade = true, gap = "2.5rem", className }: MarqueeProps) {
  const group = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className={cn("flex shrink-0 items-center", hidden && "motion-reduce:hidden")} style={{ gap, paddingRight: gap }}>
      {items.map((item, i) => (
        <div key={i} className="shrink-0">{item}</div>
      ))}
    </div>
  );
  return (
    <div
      className={cn(
        "group/marquee flex w-full overflow-hidden motion-reduce:overflow-x-auto",
        fade && "[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-max animate-[ui-marquee_var(--ui-marquee-d)_linear_infinite] motion-reduce:animate-none",
          reverse && "[animation-direction:reverse]",
          pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
        )}
        style={{ "--ui-marquee-d": `${speed}s` } as CSSProperties}
      >
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
