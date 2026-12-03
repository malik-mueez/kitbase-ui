import { cn } from "../utils/cn";
import { Marquee } from "../components/Marquee";

export interface SkillsMarqueeProps {
  skills: string[];
  /** Second row scrolling the other way */
  secondRow?: string[];
  speed?: number;
  className?: string;
}

const Star = () => (
  <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-primary" fill="currentColor" aria-hidden>
    <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
  </svg>
);

/** Tools and skills as a large, slow-moving type strip. */
export function SkillsMarquee({ skills, secondRow, speed = 40, className }: SkillsMarqueeProps) {
  const toItems = (list: string[]) =>
    list.map((s) => (
      <span className="flex items-center gap-10 font-display text-4xl font-semibold tracking-tight whitespace-nowrap text-zinc-900 sm:text-6xl dark:text-zinc-100">
        {s}
        <Star />
      </span>
    ));
  return (
    <section aria-label="Skills" className={cn("w-full space-y-4 border-y border-zinc-200 py-8 dark:border-zinc-800", className)}>
      <Marquee items={toItems(skills)} speed={speed} gap="2.5rem" />
      {secondRow && (
        <Marquee items={toItems(secondRow)} speed={speed * 1.2} reverse gap="2.5rem" className="opacity-40" />
      )}
    </section>
  );
}
