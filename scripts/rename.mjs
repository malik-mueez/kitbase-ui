// Usage: npm run rename -- "Ali UI" [package-name]
//   e.g. npm run rename -- "Ali UI"            -> package "ali-ui"
//        npm run rename -- "Ali UI" @ali/ui    -> scoped package
import { readFileSync, writeFileSync } from "node:fs";

const [name, pkgArg] = process.argv.slice(2);
if (!name) {
  console.error('Usage: npm run rename -- "Your UI" [package-name]');
  process.exit(1);
}
const pkgName = pkgArg ?? name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const brandPath = new URL("../brand.config.ts", import.meta.url);
let brand = readFileSync(brandPath, "utf8");
brand = brand.replace(/name: ".*?"/, `name: ${JSON.stringify(name)}`).replace(/packageName: ".*?"/, `packageName: ${JSON.stringify(pkgName)}`);
writeFileSync(brandPath, brand);

const pkgPath = new URL("../package.json", import.meta.url);
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
pkg.name = pkgName;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

console.log(`✓ Renamed to "${name}" (npm package: ${pkgName})`);
