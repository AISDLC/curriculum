#!/usr/bin/env node
// M2 acceptance checker (work order, milestone M2). Crawls dist/ and fails on:
//   1. any broken internal link or resource reference;
//   2. any <script> tag (§3: zero client-side JavaScript);
//   3. any external resource load (link/script/img/audio/source to http[s]);
//      external <a> navigation links are allowed;
//   4. item-page count != published items in the repository tree;
//   5. /course/ index item links != that same count;
//   6. a dist/briefs/*.md source copy that is not byte-identical to briefs/*.md.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_ROOT = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = path.resolve(SITE_ROOT, '..');
const DIST = path.join(SITE_ROOT, 'dist');
const failures = [];

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    e.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));

// --- 1-3: link, script, and external-resource checks --------------------
const TAG_RE = /<(a|link|script|img|audio|source)\b[^>]*?\s(?:href|src)=(?:"([^"]*)"|'([^']*)')/gi;
let checkedRefs = 0;

function targetExists(urlPath, pageDir) {
  let p = urlPath.split('#')[0].split('?')[0];
  try {
    p = decodeURIComponent(p);
  } catch {}
  if (p === '') return true;
  const abs = p.startsWith('/')
    ? path.join(DIST, p)
    : path.resolve(pageDir, p);
  if (existsSync(abs)) {
    if (statSync(abs).isDirectory()) return existsSync(path.join(abs, 'index.html'));
    return true;
  }
  return existsSync(abs + '.html') || existsSync(path.join(abs, 'index.html'));
}

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const rel = path.relative(DIST, file);
  if (/<script\b/i.test(html)) {
    failures.push(`${rel}: contains a <script> tag (zero-JS constraint, §3)`);
  }
  for (const m of html.matchAll(TAG_RE)) {
    const tag = m[1].toLowerCase();
    const url = m[2] ?? m[3] ?? '';
    if (/^(mailto:|tel:|data:|javascript:)/i.test(url)) continue;
    if (/^https?:\/\//i.test(url)) {
      if (tag !== 'a') {
        failures.push(`${rel}: external ${tag} resource "${url}" (§3: no external requests)`);
      }
      continue;
    }
    checkedRefs++;
    if (!targetExists(url, path.dirname(file))) {
      failures.push(`${rel}: broken internal ref "${url}" (<${tag}>)`);
    }
  }
}

// --- 4: item pages equal published items in the tree --------------------
const MODULES_DIR = path.join(
  REPO_ROOT,
  'courses/ai-irb-governance-certification/modules',
);
let publishedInTree = 0;
for (const dir of readdirSync(MODULES_DIR)) {
  const moduleDir = path.join(MODULES_DIR, dir);
  if (!statSync(moduleDir).isDirectory()) continue;
  for (const f of readdirSync(moduleDir)) {
    if (!/^\d\d-.*\.md$/.test(f)) continue;
    const text = readFileSync(path.join(moduleDir, f), 'utf8');
    if (/^visibility: "published"$/m.test(text)) publishedInTree++;
  }
}
const itemPages = htmlFiles.filter((f) =>
  /^course\/[^/]+\/[^/]+\/index\.html$/.test(path.relative(DIST, f)),
).length;
if (itemPages !== publishedInTree) {
  failures.push(`item pages (${itemPages}) != published items in tree (${publishedInTree})`);
}

// --- 5: /course/ index links equal the same count ------------------------
const courseIndex = readFileSync(path.join(DIST, 'course/index.html'), 'utf8');
const indexLinks = new Set(
  [...courseIndex.matchAll(/href="(\/course\/[^/"]+\/[^/"]+\/)"/g)].map((m) => m[1]),
);
if (indexLinks.size !== publishedInTree) {
  failures.push(`/course/ index links (${indexLinks.size}) != published items (${publishedInTree})`);
}

// --- 6: briefs source copies byte-identical ------------------------------
const briefsDir = path.join(REPO_ROOT, 'briefs');
let briefsChecked = 0;
for (const f of readdirSync(briefsDir)) {
  if (!/^\d.*\.md$/.test(f)) continue;
  briefsChecked++;
  const distCopy = path.join(DIST, 'briefs', f);
  if (!existsSync(distCopy)) {
    failures.push(`briefs: dist/briefs/${f} missing`);
    continue;
  }
  if (!readFileSync(distCopy).equals(readFileSync(path.join(briefsDir, f)))) {
    failures.push(`briefs: dist/briefs/${f} is not byte-identical to briefs/${f}`);
  }
}

// --- report --------------------------------------------------------------
console.log(`check-site-links: ${htmlFiles.length} pages, ${checkedRefs} internal refs checked`);
console.log(`item pages: ${itemPages} / published in tree: ${publishedInTree} / index links: ${indexLinks.size}`);
console.log(`briefs byte-checked: ${briefsChecked}`);
if (failures.length) {
  console.error(`FAIL — ${failures.length} issue(s):`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
console.log('PASS — 0 broken links, 0 script tags, 0 external resource loads');
