#!/usr/bin/env node
/**
 * normalize-html.mjs
 *
 * Protocol 2 / PR-2.1 — Normalization pass.
 *
 * The Protocol 1 capture (tag: protocol-1) preserved lesson and quiz bodies
 * as raw ConversionPro/HighLevel HTML fragments embedded inside Markdown
 * files. This script converts those fragments to clean Markdown,
 * deterministically, with a per-fragment fidelity check.
 *
 * What it touches
 *   - Any line inside courses/**\/modules/**\/*.md that contains HTML tags,
 *     EXCEPT lines containing <audio> embeds, which are preserved verbatim.
 *   - Frontmatter blocks are never modified.
 *
 * Fidelity check (per converted fragment)
 *   text(html) must equal text(markdown), where text() is:
 *     strip tags / markdown syntax -> decode entities -> NFC normalize ->
 *     keep only Unicode letters and digits -> lowercase.
 *   Any mismatch fails the run (exit 1) and the file is left unmodified.
 *
 * Idempotent: a second run finds no HTML (audio lines aside) and changes
 * nothing.
 *
 * Usage
 *   npm ci
 *   node scripts/normalize-html.mjs           # convert in place
 *   node scripts/normalize-html.mjs --check   # verify no residual HTML
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import TurndownService from "turndown";

const ROOT = new URL("..", import.meta.url).pathname;
const COURSES_DIR = join(ROOT, "courses");
const CHECK_ONLY = process.argv.includes("--check");

const turndown = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
});

// ---------------------------------------------------------------------------
// Text extraction for the fidelity check
// ---------------------------------------------------------------------------

const NAMED_ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c",
  mdash: "\u2014", ndash: "\u2013", hellip: "\u2026", copy: "\u00a9",
  reg: "\u00ae", trade: "\u2122", eacute: "\u00e9", egrave: "\u00e8",
  agrave: "\u00e0", ccedil: "\u00e7", uuml: "\u00fc", ouml: "\u00f6",
  auml: "\u00e4", ntilde: "\u00f1", deg: "\u00b0", middot: "\u00b7",
  bull: "\u2022", sect: "\u00a7",
};

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-zA-Z]+);/g, (m, name) => NAMED_ENTITIES[name] ?? m);
}

/** Comparison key: Unicode letters+digits only, NFC, lowercased. */
function key(s) {
  return s.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
}

function textOfHtml(html) {
  return key(decodeEntities(html.replace(/<[^>]+>/g, " ")));
}

function textOfMarkdown(md) {
  const stripped = md
    .replace(/!\[([^\]]*)\]\(([^)]*)\)/g, "$1") // images -> alt text
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1")  // links  -> label text
    .replace(/^\s*\d+\.\s+/gm, "")   // ordered-list markers: structural in the
                                     // source <ol>, literal digits only in md
    .replace(/\\([\\`*_{}[\]()#+\-.!>|~])/g, "$1"); // unescape
  return key(stripped);
}

// ---------------------------------------------------------------------------
// File processing
// ---------------------------------------------------------------------------

const HTML_LINE = /<\/?[a-zA-Z][^>]*>/;

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (p.endsWith(".md")) yield p;
  }
}

function processFile(path) {
  const original = readFileSync(path, "utf8");
  const lines = original.split("\n");
  const out = [];
  let inFrontmatter = false;
  let frontmatterDone = false;
  let converted = 0;
  const failures = [];
  let residualHtml = 0;

  for (const line of lines) {
    if (!frontmatterDone && line.trim() === "---") {
      inFrontmatter = !inFrontmatter;
      if (!inFrontmatter) frontmatterDone = true;
      out.push(line);
      continue;
    }
    if (inFrontmatter) { out.push(line); continue; }

    const hasHtml = HTML_LINE.test(line);
    const isAudio = line.includes("<audio");

    if (!hasHtml || isAudio) {
      if (hasHtml && !isAudio) residualHtml++;
      out.push(line);
      continue;
    }

    if (CHECK_ONLY) { residualHtml++; out.push(line); continue; }

    const md = turndown.turndown(line).replace(/\u00a0/g, " ").trim();
    const before = textOfHtml(line);
    const after = textOfMarkdown(md);
    if (before !== after) {
      failures.push({ line: line.slice(0, 80), before: before.length, after: after.length });
      out.push(line); // keep original on failure
      continue;
    }
    converted++;
    out.push(md);
  }

  const result = out.join("\n");
  const changed = result !== original;
  if (!CHECK_ONLY && changed && failures.length === 0) {
    writeFileSync(path, result, "utf8");
  }
  return { converted, failures, residualHtml, changed };
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

let totalFiles = 0, totalConverted = 0, changedFiles = 0, residual = 0;
const allFailures = [];

for (const path of walk(COURSES_DIR)) {
  totalFiles++;
  const rel = path.slice(ROOT.length);
  const r = processFile(path);
  totalConverted += r.converted;
  residual += r.residualHtml;
  if (r.changed && !CHECK_ONLY) changedFiles++;
  if (r.failures.length) allFailures.push({ rel, failures: r.failures });
  if (r.converted || r.failures.length) {
    console.log(`${r.failures.length ? "FAIL" : "ok  "} ${rel} (${r.converted} fragment${r.converted === 1 ? "" : "s"})`);
  }
}

console.log(`\n${CHECK_ONLY ? "Check" : "Normalization"} summary`);
console.log(`  files scanned:        ${totalFiles}`);
if (!CHECK_ONLY) {
  console.log(`  files rewritten:      ${changedFiles}`);
  console.log(`  fragments converted:  ${totalConverted}`);
}
console.log(`  residual HTML lines:  ${residual} (audio embeds are exempt)`);

if (allFailures.length) {
  console.error(`\nFIDELITY FAILURES: ${allFailures.length} file(s)`);
  for (const f of allFailures) {
    console.error(`  ${f.rel}`);
    for (const x of f.failures) console.error(`    "${x.line}..." key lengths ${x.before} vs ${x.after}`);
  }
  process.exit(1);
}
if (CHECK_ONLY && residual > 0) {
  console.error("\nCheck failed: residual HTML present.");
  process.exit(1);
}
console.log("\nPASS");
