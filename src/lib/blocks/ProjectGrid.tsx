import { cn } from "../utils/cn";
import { SpotlightCard } from "../components/SpotlightCard";

export interface Project {
  title: string;
  description: string;
  year: string;
  tags: string[];
  href?: string;
  /** Cover tint for this project; defaults to the theme primary */
  accent?: string;
  /** Optional cover image; without it the title becomes the cover art */
  image?: string;
}

export interface ProjectGridProps {
  projects: Project[];
  heading?: string;
  /** "bento" mixes card sizes; "list" stacks equal rows */
  layout?: "bento" | "list";
  tilt?: boolean;
  className?: string;
}

// Repeating 6-column rhythm: wide, narrow, narrow, wide …
const BENTO = ["md:col-span-4 md:row-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-3", "md:col-span-3"];

function Cover({ project, large }: { project: Project; large: boolean }) {
  const tint = project.accent ?? "var(--ui-primary)";
  if (project.image)
    return <img src={project.image} alt="" className="size-full object-cover transition duration-500 group-hover/spot:scale-[1.03]" />;
  return (
    <div className="relative size-full overflow-hidden" style={{ background: `color-mix(in oklab, ${tint} 14%, transparent)` }}>
      <span
        aria-hidden
        className={cn(
          "absolute -right-[0.06em] -bottom-[0.2em] font-display leading-none font-bold tracking-[-0.06em] whitespace-nowrap transition-transform duration-500 group-hover/spot:-translate-x-3",
          large ? "text-[9rem] sm:text-[12rem]" : "text-[6.5rem]",
        )}
        style={{ color: `color-mix(in oklab, ${tint} 70%, transparent)` }}
      >
        {project.title}
      </span>
    </div>
  );
}

/** Projects in a mixed-size bento grid. Each card glows under the cursor. */
export function ProjectGrid({ projects, heading = "Selected work", layout = "bento", tilt = false, className }: ProjectGridProps) {
  return (
    <section id="work" className={cn("w-full px-5 py-14 sm:px-10", className)}>
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">{heading}</h2>
        <span className="text-sm text-zinc-500 tabular-nums">{projects.length} projects</span>
      </div>
      <div className={cn("grid gap-4", layout === "bento" ? "md:auto-rows-[minmax(250px,auto)] md:grid-cols-6" : "grid-cols-1")}>
        {projects.map((p, i) => {
          const large = layout === "bento" && i % BENTO.length === 0;
          const Wrapper = p.href ? "a" : "div";
          return (
            <SpotlightCard key={p.title} tilt={tilt} className={cn(layout === "bento" && BENTO[i % BENTO.length], "min-h-[260px]")}>
              <Wrapper {...(p.href ? { href: p.href } : {})} className="flex h-full flex-col focus-visible:outline-none">
                <div className={cn("min-h-[120px] flex-1", layout === "list" && "hidden")}>
                  <Cover project={p} large={large} />
                </div>
                <div className="space-y-2 p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">{p.title}</h3>
                    <span className="text-sm text-zinc-400 tabular-nums">{p.year}</span>
                  </div>
                  <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{p.description}</p>
                  <ul className="flex flex-wrap gap-1.5 pt-1">
                    {p.tags.map((t) => (
                      <li key={t} className="rounded-full border border-zinc-200 px-2 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">{t}</li>
                    ))}
                  </ul>
                </div>
              </Wrapper>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
}
