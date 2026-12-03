import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { ScrambleText } from "../components/ScrambleText";
import { Magnetic } from "../components/Magnetic";

export interface PortfolioHeroProps {
  name: string;
  role: string;
  intro: string;
  location?: string;
  /** IANA zone used for the live local clock, e.g. "Asia/Karachi" */
  timeZone?: string;
  available?: boolean;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  className?: string;
}

function useClock(timeZone?: string) {
  const fmt = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return time;
}

/** Name set as the visual itself: huge display type that decodes once on load. */
export function PortfolioHero({
  name,
  role,
  intro,
  location,
  timeZone,
  available = true,
  primaryCta = { label: "Email me", href: "#contact" },
  secondaryCta = { label: "See projects", href: "#work" },
  className,
}: PortfolioHeroProps) {
  const time = useClock(timeZone);
  const lines = name.trim().split(/\s+/);

  return (
    <section className={cn("relative w-full px-5 pt-8 pb-14 sm:px-10 sm:pt-10 sm:pb-20", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-2">
          <span className={cn("relative flex size-2", !available && "opacity-60")}>
            {available && <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />}
            <span className={cn("relative size-2 rounded-full", available ? "bg-primary" : "bg-zinc-400")} />
          </span>
          {available ? "Taking new projects" : "Fully booked right now"}
        </span>
        {location && (
          <span className="tabular-nums">
            {location}, {time}
          </span>
        )}
      </div>

      <h1 className="mt-10 font-display text-[clamp(3.25rem,15vw,11rem)] leading-[0.86] font-bold tracking-[-0.045em] text-zinc-950 uppercase sm:mt-14 dark:text-white">
        {lines.map((line, i) => (
          <ScrambleText key={line + i} text={line} duration={700 + i * 250} trigger="both" className="block" />
        ))}
      </h1>

      <div className="mt-10 grid gap-8 border-t border-zinc-200 pt-6 sm:mt-14 md:grid-cols-[1fr_auto] md:items-end dark:border-zinc-800">
        <div className="max-w-[56ch] space-y-2">
          <p className="font-display text-xl font-semibold text-zinc-900 sm:text-2xl dark:text-zinc-100">{role}</p>
          <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">{intro}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Magnetic>
            <a href={primaryCta.href} className="inline-flex h-12 items-center rounded-full bg-zinc-950 px-6 text-sm font-medium text-white transition hover:bg-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none dark:bg-white dark:text-zinc-950 dark:hover:bg-primary dark:hover:text-white">
              {primaryCta.label}
            </a>
          </Magnetic>
          <a href={secondaryCta.href} className="inline-flex h-12 items-center rounded-full border border-zinc-300 px-6 text-sm font-medium text-zinc-800 transition hover:border-zinc-950 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-white">
            {secondaryCta.label}
          </a>
        </div>
      </div>
    </section>
  );
}
