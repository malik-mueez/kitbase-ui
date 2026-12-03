import { cn } from "../utils/cn";
import { PortfolioHero, type PortfolioHeroProps } from "./PortfolioHero";
import { ProjectGrid, type Project } from "./ProjectGrid";
import { ExperienceTimeline, type ExperienceItem } from "./ExperienceTimeline";
import { SkillsMarquee } from "./SkillsMarquee";
import { ContactSection, type SocialLink } from "./ContactSection";

export interface PortfolioPageProps {
  hero: PortfolioHeroProps;
  projects: Project[];
  experience: ExperienceItem[];
  skills: string[];
  email: string;
  links?: SocialLink[];
  className?: string;
}

/** A complete one-page portfolio composed from the blocks. */
export function PortfolioPage({ hero, projects, experience, skills, email, links, className }: PortfolioPageProps) {
  const half = Math.ceil(skills.length / 2);
  const initials = hero.name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className={cn("mx-auto w-full max-w-6xl bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100", className)}>
      <header className="sticky top-0 z-20 flex items-center justify-between bg-white/80 px-5 py-4 backdrop-blur sm:px-10 dark:bg-zinc-950/80">
        <a href="#" className="font-display text-lg font-bold tracking-tight">{initials}</a>
        <nav className="flex gap-6 text-sm text-zinc-600 dark:text-zinc-400">
          <a href="#work" className="hover:text-zinc-950 dark:hover:text-white">Work</a>
          <a href="#contact" className="hover:text-zinc-950 dark:hover:text-white">Contact</a>
        </nav>
      </header>
      <PortfolioHero {...hero} />
      <SkillsMarquee skills={skills.slice(0, half)} secondRow={skills.slice(half)} />
      <ProjectGrid projects={projects} />
      <ExperienceTimeline items={experience} />
      <ContactSection email={email} links={links} note="I reply within two working days. Include a rough budget and timeline if you have them." />
      <footer className="px-5 py-8 text-sm text-zinc-500 sm:px-10">© {new Date().getFullYear()} {hero.name}</footer>
    </div>
  );
}
