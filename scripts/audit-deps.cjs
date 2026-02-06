/* eslint-disable no-console */
// Quick dependency audit: detects external imports/requires and compares to package.json.
// Usage: `node scripts/audit-deps.cjs`

const fs = require("fs");
const path = require("path");

const projectDir = path.join(__dirname, "..");
const srcDir = path.join(projectDir, "src");
const extraFiles = ["App.tsx", "index.ts", "index.js"]
  .map((f) => path.join(projectDir, f))
  .filter((p) => fs.existsSync(p));

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p));
    else if (/\.(ts|tsx|js|jsx|cjs|mjs)$/.test(ent.name)) out.push(p);
  }
  return out;
}

const files = [...walk(srcDir), ...extraFiles];

const importFromRe = /\bfrom\s+["']([^"']+)["']/g;
const importBareRe = /\bimport\s+["']([^"']+)["']/g;
const requireRe = /\brequire\(\s*["']([^"']+)["']\s*\)/g;

function normalizePackageName(mod) {
  if (!mod) return null;
  if (mod.startsWith(".") || mod.startsWith("/")) return null;
  if (mod.startsWith("react-native/")) return null; // built-in subpaths
  if (mod.startsWith("@")) {
    const parts = mod.split("/");
    if (parts.length < 2) return null;
    return `${parts[0]}/${parts[1]}`;
  }
  return mod.split("/")[0];
}

const used = new Set();
for (const file of files) {
  const s = fs.readFileSync(file, "utf8");
  for (const re of [importFromRe, importBareRe, requireRe]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(s))) {
      const pkg = normalizePackageName(m[1]);
      if (pkg) used.add(pkg);
    }
  }
}

const pkgJson = JSON.parse(
  fs.readFileSync(path.join(projectDir, "package.json"), "utf8")
);
const declared = new Set([
  ...Object.keys(pkgJson.dependencies || {}),
  ...Object.keys(pkgJson.devDependencies || {}),
]);

const missing = [...used].filter((m) => !declared.has(m)).sort();
const unusedDeclared = [...declared]
  .filter(
    (d) =>
      !used.has(d) &&
      // Allow common tooling deps that may not appear in imports.
      !["typescript", "@types/react"].includes(d)
  )
  .sort();

console.log("Used packages:");
console.log([...used].sort().join(", ") || "<none>");
console.log("");
console.log("Missing from package.json:");
console.log(missing.join(", ") || "<none>");
console.log("");
console.log("Declared but not detected in imports (may be runtime/indirect):");
console.log(unusedDeclared.join(", ") || "<none>");

process.exitCode = missing.length ? 1 : 0;

