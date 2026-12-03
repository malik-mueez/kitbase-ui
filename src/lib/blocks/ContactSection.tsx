import { useState } from "react";
import { cn } from "../utils/cn";

export interface SocialLink {
  label: string;
  href: string;
}

export interface ContactSectionProps {
  email: string;
  heading?: string;
  note?: string;
  links?: SocialLink[];
  className?: string;
}

/** The email address is the headline: click it to copy. */
export function ContactSection({ email, heading = "Got a project? Write to me.", note, links = [], className }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section id="contact" className={cn("w-full px-5 py-16 sm:px-10 sm:py-24", className)}>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">{heading}</p>
      <button
        onClick={copy}
        className="group/email mt-3 block max-w-full text-left focus-visible:outline-none"
        aria-label={`Copy ${email}`}
      >
        <span className="block font-display text-[clamp(1.75rem,7vw,5.5rem)] leading-[1.02] font-bold tracking-[-0.035em] break-all text-zinc-950 underline decoration-zinc-300 decoration-2 underline-offset-[0.15em] transition group-hover/email:decoration-primary group-focus-visible/email:decoration-primary dark:text-white dark:decoration-zinc-700">
          {email}
        </span>
        <span className="mt-3 inline-block text-sm text-zinc-500" aria-live="polite">
          {copied ? "Email copied" : "Click to copy"}
        </span>
      </button>
      {note && <p className="mt-8 max-w-[56ch] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{note}</p>}
      {links.length > 0 && (
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noreferrer" className="text-sm font-medium text-zinc-800 underline-offset-4 hover:text-primary hover:underline dark:text-zinc-200">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
