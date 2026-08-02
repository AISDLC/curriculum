#!/usr/bin/env node
// Repo-wide Markdown link checker.
// Checks every git-tracked .md file's relative links; external
// (http, https, mailto) links are out of scope. Exit 1 on breakage.
// --skip-assets ignores targets under courses/**/assets/ so sparse
// checkouts without the asset tree can run the check meaningfully.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join, normalize, sep } from "node:path";

const skipAssets = process.argv.includes("--skip-assets");
const files = execSync("git ls-files '*.md'", { encoding: "utf8" })
  .split("\n").filter(Boolean);

const linkRe = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
let broken = 0, checked = 0;

for (const file of files) {
  const text = await readFile(file, "utf8");
  for (const m of text.matchAll(linkRe)) {
    let target = m[1];
    if (/^(https?:|mailto:|#)/i.test(target)) continue;
    target = decodeURIComponent(target.split("#")[0]);
    if (!target) continue;
    const resolved = normalize(join(dirname(file), target));
    if (skipAssets && resolved.split(sep).includes("assets")) continue;
    checked++;
    if (!existsSync(resolved)) {
      broken++;
      console.error(`BROKEN  ${file}  ->  ${m[1]}`);
    }
  }
}

console.log(`${checked} relative links checked, ${broken} broken` +
  (skipAssets ? " (asset targets skipped)" : ""));
process.exit(broken ? 1 : 0);
