#!/usr/bin/env node
/**
 * Kitebase UI CLI: copy component source into your project (shadcn-style).
 *
 *   npx kitebase list                    show the files you can add
 *   npx kitebase init  [--dir src/kitebase] copy theme.css + utils/cn.ts
 *   npx kitebase add Advanced Apps fx/Buttons [--dir src/kitebase] [--force]
 *
 * Local imports are followed, so each file arrives with what it needs.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const LIB = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib");
const FOLDERS = ["components", "blocks", "dashboard", "fx", "landing"];
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, n === "--force" ? 1 : 2)[1] ?? true; };
const force = flag("--force") !== undefined;
const outDir = join(process.cwd(), String(flag("--dir") ?? "src/kitebase"));
const [cmd, ...names] = args;

const all = FOLDERS.flatMap((f) => (existsSync(join(LIB, f)) ? readdirSync(join(LIB, f)).filter((n) => /\.tsx?$/.test(n)).map((n) => `${f}/${n.replace(/\.tsx?$/, "")}`) : []));
const resolve = (name) => {
  const n = name.replace(/\.tsx?$/, "");
  return all.find((f) => f === n) ?? all.find((f) => f.split("/")[1].toLowerCase() === n.toLowerCase());
};
const fileOf = (id) => [".tsx", ".ts"].map((e) => join(LIB, id + e)).find(existsSync);

const copied = [];
const copy = (id) => {
  const src = fileOf(id);
  if (!src) return;
  const dest = join(outDir, relative(LIB, src));
  if (copied.includes(dest)) return;
  copied.push(dest);
  if (existsSync(dest) && !force) console.log(`  skip  ${relative(process.cwd(), dest)} (exists, use --force)`);
  else { mkdirSync(dirname(dest), { recursive: true }); copyFileSync(src, dest); console.log(`  add   ${relative(process.cwd(), dest)}`); }
  const dir = id.split("/")[0];
  for (const m of readFileSync(src, "utf8").matchAll(/from "(\.\.?\/[\w/]+)"/g)) {
    const spec = m[1];
    copy(spec.startsWith("../") ? spec.slice(3) : `${dir}/${spec.slice(2)}`);
  }
};

if (cmd === "list") {
  for (const f of FOLDERS) { const items = all.filter((a) => a.startsWith(f + "/")); if (items.length) console.log(`\n${f}\n  ${items.map((i) => i.split("/")[1]).join("  ")}`); }
} else if (cmd === "init") {
  copy("utils/cn");
  const css = join(LIB, "theme.css"), dest = join(outDir, "theme.css");
  if (existsSync(dest) && !force) console.log("  skip  theme.css (exists)"); else { mkdirSync(outDir, { recursive: true }); copyFileSync(css, dest); console.log(`  add   ${relative(process.cwd(), dest)}`); }
  console.log(`\nImport it once after Tailwind:  @import "./${relative(process.cwd(), dest).replaceAll("\\", "/")}";\nDependencies: npm i clsx tailwind-merge`);
} else if (cmd === "add" && names.length) {
  const bad = names.filter((n) => !resolve(n));
  if (bad.length) { console.error(`Unknown: ${bad.join(", ")}. Run "kitebase list".`); process.exit(1); }
  names.forEach((n) => copy(resolve(n)));
  console.log(`\nDone. Needs: clsx, tailwind-merge, and theme.css (run "kitebase init" once).`);
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0].replace(/^#!.*\n\/\*\*?/, "").replace(/^ \* ?/gm, ""));
}
