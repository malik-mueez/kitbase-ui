import * as lib from "../lib";

/* Makes every generated example complete and runnable: declares the state, sample data and
   handlers it refers to, and imports any Kitebase component it uses. */

/** State the example reads or sets: name -> initial value */
const STATE: Record<string, string> = {
  open: "true", active: '"overview"', collapsed: "false", page: "1", status: "[]", loading: "false",
  isRefreshing: "true", step: "1", on: "false", date: "null", time: "null", query: '""', range: '"Week"',
  plan: '"starter"', rating: "3.5", tags: "[]", categories: "[]",
};

/** Sample data, handlers and stand-in components (module level) */
const DATA: Record<string, string> = {
  data: `const data = [
  { region: "North", online: 4200, retail: 2400 },
  { region: "South", online: 3100, retail: 2900 },
  { region: "East", online: 5200, retail: 1800 },
  { region: "West", online: 2800, retail: 3200 },
];`,
  series: `const series = [{ key: "online", label: "Online" }, { key: "retail", label: "Retail" }];`,
  dailyCounts: `const dailyCounts = Array.from({ length: 182 }, (_, i) => (i * 37) % 11);`,
  chips: `const chips = [{ key: "status", label: "Status: Paid" }];`,
  logos: `const logos = ["Acme", "Helio", "Nova", "Orbit", "Volt"].map((l) => <b key={l} style={{ margin: "0 24px" }}>{l}</b>);`,
  deals: `const deals = Array.from({ length: 1000 }, (_, i) => ({
  id: i + 1,
  company: \`Helio Energy #\${1000 + i}\`,
  owner: ["Malik Mueez", "Mei Lin", "Omar Farooq"][i % 3],
  stage: ["Lead", "Quoted", "Won"][i % 3],
  amount: 500 + ((i * 7919) % 49500),
}));`,
  columns: `const columns = [
  { key: "company", title: "Company", width: 220, pinned: true, editable: true },
  { key: "owner", title: "Owner", width: 150 },
  { key: "stage", title: "Stage", width: 120 },
  { key: "amount", title: "Amount", width: 130, align: "right", type: "number", editable: true },
];`,
  commands: `const commands = [
  { id: "new-deal", label: "Create deal", group: "Actions", icon: "plus", shortcut: "N" },
  { id: "invoice", label: "New invoice", group: "Actions", icon: "receipt" },
  { id: "dashboard", label: "Dashboard", group: "Navigate", icon: "home" },
  { id: "settings", label: "Settings", group: "Navigate", icon: "settings" },
];`,
  images: `const images = ["#155dfc", "#fa8c15", "#10b981", "#a855f7", "#f43f5e", "#0ea5e9"].map((c, i) => ({
  src: \`data:image/svg+xml,\${encodeURIComponent(\`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="\${c}"/></svg>\`)}\`,
  alt: \`Photo \${i + 1}\`,
}));`,
  menu: `const menu = [
  { label: "Products", columns: [
    { title: "Platform", links: [{ label: "Dashboards", description: "Ready templates", icon: "chart" }, { label: "Apps", description: "Chat, mail, kanban", icon: "grid" }] },
    { title: "Build", links: [{ label: "Components", icon: "box" }, { label: "Motion", icon: "zap" }] },
  ], feature: { title: "Kitebase Pro", text: "Every template and lifetime updates.", cta: "See pricing" } },
  { label: "Pricing", href: "#" },
];`,
  YourContent: `function YourContent() {
  return <div style={{ padding: 24 }}>Your content here</div>;
}`,
  RevenueCard: `function RevenueCard() {
  return <div style={{ padding: 24, border: "1px solid var(--ui-border)", borderRadius: 12 }}>Revenue: $48,250</div>;
}`,
  useMediaQuery: `function useMediaQuery(query) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatch(list.matches);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);
  return match;
}`,
  App: `function App() {
  const { toast } = useToast();
  return <Button onClick={() => toast({ title: "Deal saved", variant: "success" })}>Show toast</Button>;
}`,
};
const HANDLERS = ["logout", "deleteOffer", "apply", "edit", "removeChip", "clearAll", "verify", "save", "send", "login"];

const used = (code: string, name: string) => new RegExp(`[{(!,:>?<=]\\s*${name}\\b(?!\\s*[:=])`).test(code);
const declared = (code: string, name: string) => new RegExp(`(const|let|function)\\s+(\\[\\s*)?${name}\\b|\\[\\s*${name}\\s*,`).test(code);

export interface Completed { imports: string[]; moduleCode: string; componentCode: string }

export function completeExample(imports: string[], body: string, preamble = ""): Completed {
  // "// inside your component:" notes in a preamble become real code inside the component
  const [modPart, compNote = ""] = preamble.split("// inside your component:");
  const comp = compNote.split("\n").map((l) => l.replace(/^\/\/\s?/, "")).filter((l) => l.trim()).join("\n");
  let mod = modPart.trim();
  // A preamble that calls hooks at the top (const [x, setX] = useState(…)) belongs inside the component too
  const hooksFirst = /^\s*const .*=\s*use[A-Z]\w*\(/m.test(mod);
  const compLines = hooksFirst ? `${mod}\n${comp}`.trim() : comp;
  if (hooksFirst) mod = "";
  const all = () => `${mod}\n${compLines}\n${body}`;

  const extraData: string[] = [];
  for (const [name, snippet] of Object.entries(DATA)) if (used(`${body}\n${mod}\n${compLines}`, name) && !declared(all(), name)) extraData.push(snippet);
  for (const name of HANDLERS) if (used(body + mod, name) && !declared(all(), name)) extraData.push(`const ${name} = (...args) => console.log("${name}", ...args);`);
  mod = [mod, ...extraData].filter(Boolean).join("\n\n");

  const state: string[] = [];
  const names = new Set([...Object.keys(STATE), ...[...body.matchAll(/\bset([A-Z]\w*)\b/g)].map((m) => m[1][0].toLowerCase() + m[1].slice(1))]);
  for (const name of names) {
    const setter = `set${name[0].toUpperCase()}${name.slice(1)}`;
    if ((used(body, name) || used(body, setter)) && !declared(all(), name) && !declared(all(), setter)) state.push(`const [${name}, ${setter}] = useState(${STATE[name] ?? "null"});`);
  }
  const componentCode = [compLines, ...state].filter(Boolean).join("\n");

  // Import Kitebase components and hooks the example uses but doesn't import yet
  const code = `${mod}\n${componentCode}\n${body}`;
  const refs = new Set([...code.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]).concat([...code.matchAll(/\b(use[A-Z]\w*)\(/g)].map((m) => m[1])));
  const local = new Set([...code.matchAll(/function\s+([A-Z]\w*)/g)].map((m) => m[1]));
  const extraImports = [...refs].filter((r) => r in lib && !imports.includes(r) && !local.has(r));
  return { imports: [...imports, ...extraImports], moduleCode: mod, componentCode };
}
