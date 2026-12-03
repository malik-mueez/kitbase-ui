import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../utils/cn";

export interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** When the light travels around the border */
  animate?: "hover" | "always" | "never";
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-sm", lg: "h-13 px-7 text-base" };

/** Button with a beam of light that travels around its border. */
export const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(function GlowButton(
  { animate = "hover", size = "md", className, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "group/glow relative inline-flex overflow-hidden rounded-[var(--ui-radius)] bg-zinc-200 p-px font-medium transition active:scale-[0.98] dark:bg-zinc-800",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 left-1/2 aspect-square w-[250%] -translate-x-1/2 -translate-y-1/2",
          "bg-[conic-gradient(from_0deg,transparent_0deg,transparent_250deg,var(--ui-primary)_320deg,transparent_360deg)]",
          animate === "always" && "animate-[spin_2.8s_linear_infinite]",
          animate === "hover" && "opacity-60 group-hover/glow:animate-[spin_2.8s_linear_infinite] group-hover/glow:opacity-100",
          animate === "never" && "opacity-60",
          "motion-reduce:animate-none",
        )}
      />
      <span className={cn("relative inline-flex items-center justify-center gap-2 rounded-[calc(var(--ui-radius)-1px)] bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50", sizes[size])}>
        {children}
      </span>
    </button>
  );
});
