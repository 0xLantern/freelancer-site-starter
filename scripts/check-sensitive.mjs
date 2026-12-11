// Fails the build if wording you have banned appears in what is published:
// an old employer's name, a client you may not name, a phrase you retired.
// Runs after the build, over dist/, so it sees the same text a visitor or a
// crawler would.
//
//   npm run check:words
//
// Add a rule to RULES to ban something. To allow one exact phrase that a rule
// would catch, add it to ALLOW rather than loosening the rule.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

/** Checked in every published text file. Example: { label: "old employer", re: /\bAcme Corp\b/i } */
const RULES = [];

/** Exact phrases that are fine, removed before the rules run. */
const ALLOW = [];

/** Sample content left over from the starter. Reported, never fails the build. */
const SAMPLE = /example\.com|\(sample\)|Your Name/g;

const TEXT = /\.(html|js|mjs|json|txt|xml|webmanifest)$/i;
const SKIP = [/^assets\/vendor-/, /\.map$/];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const problems = [];
let checked = 0;
let samples = 0;

for (const path of walk(dist)) {
  const rel = relative(dist, path).split("\\").join("/");
  if (SKIP.some((re) => re.test(rel)) || !TEXT.test(rel)) continue;
  let text = readFileSync(path, "utf8");
  checked++;
  if (rel.endsWith(".html")) samples += (text.match(SAMPLE) ?? []).length;
  for (const phrase of ALLOW) text = text.split(phrase).join(" ");
  for (const { label, re } of RULES) {
    const m = re.exec(text);
    if (!m) continue;
    const context = text.slice(Math.max(0, m.index - 50), m.index + m[0].length + 50).replace(/\s+/g, " ").trim();
    problems.push(`  ✗ ${rel}: "${label}" … ${context} …`);
  }
}

if (problems.length) {
  console.error(`\ncheck:words — ${problems.length} banned phrase(s) in published files:\n`);
  console.error(problems.join("\n"));
  console.error(`\nReword it, or remove the file. If a phrase is fine, add it to ALLOW in scripts/check-sensitive.mjs.\n`);
  process.exit(1);
}
console.log(`check:words — ${checked} published files OK.`);
if (samples) console.log(`check:words — note: ${samples} piece(s) of starter sample content still in the pages (example.com, "(sample)", "Your Name").`);
