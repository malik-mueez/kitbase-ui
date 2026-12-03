import { cn } from "../utils/cn";

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  summary: string;
  current?: boolean;
}

export interface ExperienceTimelineProps {
  items: ExperienceItem[];
  heading?: string;
  className?: string;
}

/** Work history on a vertical line; dates sit in their own column from tablet up. */
export function ExperienceTimeline({ items, heading = "Experience", className }: ExperienceTimelineProps) {
  return (
    <section className={cn("w-full px-5 py-14 sm:px-10", className)}>
      <h2 className="mb-10 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">{heading}</h2>
      <ol className="relative">
        {items.map((item, i) => (
          <li key={item.company + item.period} className="relative grid gap-1 pb-10 pl-8 last:pb-0 md:grid-cols-[11rem_1fr] md:gap-8 md:pl-0">
            <p className="text-sm text-zinc-500 tabular-nums md:pt-1 md:text-right">{item.period}</p>
            <div className="relative md:pl-8">
              {/* line + dot */}
              <span aria-hidden className={cn("absolute top-2 -left-8 h-full w-px bg-zinc-200 md:left-0 dark:bg-zinc-800", i === items.length - 1 && "hidden")} />
              <span
                aria-hidden
                className={cn(
                  "absolute top-1.5 -left-[2.3rem] size-3 rounded-full border-2 md:-left-[0.3rem]",
                  item.current ? "border-primary bg-primary" : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-950",
                )}
              />
              <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                {item.role} <span className="font-normal text-zinc-500">at {item.company}</span>
              </h3>
              <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{item.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
