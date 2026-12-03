export type AttrValue = string | number | boolean | undefined | { expr: string };

/** Render a JSX element string, omitting false/undefined/empty props. */
export function el(tag: string, attrs: Record<string, AttrValue>, children?: string): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false || value === "") continue;
    if (value === true) parts.push(key);
    else if (typeof value === "object") parts.push(`${key}={${value.expr}}`);
    else if (typeof value === "number") parts.push(`${key}={${value}}`);
    else parts.push(`${key}="${value.replace(/"/g, "&quot;")}"`);
  }
  const oneLineAttrs = parts.length ? " " + parts.join(" ") : "";
  const multiAttrs = "\n" + parts.map((p) => "  " + p).join("\n") + "\n";
  const tooLong = tag.length + oneLineAttrs.length + (children?.length ?? 0) > 72;
  const open = tooLong && parts.length > 1 ? `<${tag}${multiAttrs}` : `<${tag}${oneLineAttrs}`;
  if (!children) return `${open}${tooLong && parts.length > 1 ? "" : " "}/>`;
  if (!tooLong && !children.includes("\n")) return `${open}>${children}</${tag}>`;
  return `${open}>\n${indent(children, 2)}\n</${tag}>`;
}

export function indent(code: string, n: number) {
  const pad = " ".repeat(n);
  return code.split("\n").map((l) => (l ? pad + l : l)).join("\n");
}

/** Only emit a prop when it differs from the component default. */
export function diff(values: Record<string, AttrValue>, defaults: Record<string, AttrValue>) {
  const out: Record<string, AttrValue> = {};
  for (const [k, v] of Object.entries(values)) out[k] = v === defaults[k] ? undefined : v;
  return out;
}

export function wrapJsx(pkg: string, imports: string[], body: string, preamble = "") {
  return `import { ${imports.join(", ")} } from "${pkg}";
${preamble ? "\n" + preamble + "\n" : ""}
export default function Example() {
  return (
${indent(body, 4)}
  );
}
`;
}

export function wrapTsx(pkg: string, imports: string[], typeName: string, body: string, preamble = "", typeImports: string[] = []) {
  // Spread typed overrides onto the root element so the example is reusable
  const typedBody = addSpread(body);
  const types = [typeName, ...typeImports].map((t) => `type ${t}`).join(", ");
  return `import { ${imports.join(", ")}, ${types} } from "${pkg}";
${preamble ? "\n" + preamble + "\n" : ""}
export default function Example(props: Partial<${typeName}>) {
  return (
${indent(typedBody, 4)}
  );
}
`;
}

/** Insert `{...props}` as the last attribute of the root element's opening tag. */
function addSpread(body: string) {
  let depth = 0;
  let inStr: string | null = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (inStr) { if (ch === inStr) inStr = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { if (depth >= 0) inStr = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (depth === 0 && ch === ">" && i > 0) {
      const selfClose = body[i - 1] === "/";
      const at = selfClose ? i - 1 : i;
      const before = body.slice(0, at).replace(/\s+$/, "");
      const multiline = before.includes("\n") && /\n$/.test(body.slice(0, at));
      const insert = multiline ? "\n  {...props}\n" : " {...props}" + (selfClose ? " " : "");
      return before + insert + body.slice(at);
    }
  }
  return body;
}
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
