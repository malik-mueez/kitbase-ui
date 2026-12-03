import type { ExperienceItem, Project, SocialLink } from "../lib";

export const projects: Project[] = [
  { title: "Ledgerly", description: "Bookkeeping app for freelancers that turns bank exports into tax-ready reports.", year: "2026", tags: ["Next.js", "Postgres", "Stripe"], accent: "#6366f1", href: "#" },
  { title: "Raahi", description: "Bus route planner for Lahore with offline maps and live arrival times.", year: "2025", tags: ["React Native", "Mapbox"], accent: "#059669", href: "#" },
  { title: "Kiln", description: "Design-token editor that exports to CSS, Tailwind and Figma.", year: "2025", tags: ["TypeScript", "Figma API"], accent: "#e11d48", href: "#" },
  { title: "Pulse", description: "Uptime dashboard that pages the right engineer, not the whole team.", year: "2024", tags: ["Go", "WebSockets"], accent: "#0284c7", href: "#" },
  { title: "Chai", description: "Open-source React hooks for forms, used by 3k+ projects.", year: "2023", tags: ["React", "Open source"], accent: "#ca8a04", href: "#" },
];

export const experience: ExperienceItem[] = [
  { period: "2024 — now", role: "Senior frontend engineer", company: "Northwind", summary: "Lead the design-system team. Cut bundle size by 38% and shipped the new checkout used by 2M customers a month.", current: true },
  { period: "2022 — 2024", role: "Frontend engineer", company: "Arbisoft", summary: "Built data-heavy dashboards in React and D3 for ed-tech clients in the US and Europe." },
  { period: "2020 — 2022", role: "Web developer", company: "Freelance", summary: "Designed and built 20+ sites for local businesses, from menus to booking systems." },
];

export const skills = ["React", "TypeScript", "Next.js", "Tailwind CSS", "Node.js", "Figma", "Framer Motion", "PostgreSQL", "GraphQL", "Testing Library"];

export const links: SocialLink[] = [
  { label: "GitHub", href: "https://github.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "Read.cv", href: "https://read.cv" },
  { label: "Résumé (PDF)", href: "#" },
];

/** Format a value as a readable JS literal (unquoted keys). */
export function toJs(value: unknown, depth = 0): string {
  const pad = "  ".repeat(depth + 1);
  const end = "  ".repeat(depth);
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v !== "object")) {
      const flat = `[${value.map((v) => toJs(v)).join(", ")}]`;
      if (flat.length < 70) return flat;
      return `[\n${value.map((v) => pad + toJs(v)).join(",\n")},\n${end}]`;
    }
    return `[\n${value.map((v) => pad + toJs(v, depth + 1)).join(",\n")},\n${end}]`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    const flat = `{ ${entries.map(([k, v]) => `${/^\w+$/.test(k) ? k : JSON.stringify(k)}: ${toJs(v)}`).join(", ")} }`;
    if (flat.length < 90 && !flat.includes("\n")) return flat;
    return `{\n${entries.map(([k, v]) => `${pad}${k}: ${toJs(v, depth + 1)}`).join(",\n")},\n${end}}`;
  }
  return JSON.stringify(value);
}
