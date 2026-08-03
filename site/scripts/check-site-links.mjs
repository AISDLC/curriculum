#!/usr/bin/env node
// M2 acceptance checker (work order + Addendum 2 A2.4). Crawls dist/ and fails on:
//   1. broken internal link or resource reference;
//   2. any <script> tag (§3: zero client-side JavaScript);
//   3. any external resource load (link/script/img/audio/source to http[s]);
//      external <a> navigation links are allowed;
//   4. item-page count != published items in the repository tree;
//   5. course-home index links != that same count;
//   6. briefs source copies byte-identical;
//   7. /sops/ page count == SOP-*.md count at pin + index (A2.4.1);
//   8. attribution + source line on corpus pages (A2.4.3);
//   9. no rendered output from lesson-plans/, lessons/, diagrams/ (A2.4.4).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_ROOT = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = path.resolve(SITE_ROOT, '..');
const DIST = path.join(SITE_ROOT, 'dist');
const COURSE_SLUG = 'ai-irb-governance-certification';
const PIN = '36923892b4e6f514489d849a7fc0915fbfbfbc1f';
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

const TAG_RE =
  /<(a|link|script|img|audio|source)\b[^>]*?\s(?:href|src)=(?:"([^"]*)"|'([^']*)')/gi;
let checkedRefs = 0;

function targetExists(urlPath, pageDir) {
  let p = urlPath.split('#')[0].split('?')[0];
  try {
    p = decodeURIComponent(p);
  } catch {}
  if (p === '') return true;
  const abs = p.startsWith('/') ? path.join(DIST, p) : path.resolve(pageDir, p);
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
        failures.push(
          `${rel}: external ${tag} resource "${url}" (§3: no external requests)`,
        );
      }
      continue;
    }
    checkedRefs++;
    if (!targetExists(url, path.dirname(file))) {
      failures.push(`${rel}: broken internal ref "${url}" (<${tag}>)`);
    }
  }
}

// --- 4–5: course item pages under /courses/<slug>/ ------------------------
const MODULES_DIR = path.join(REPO_ROOT, 'courses', COURSE_SLUG, 'modules');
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
const itemPageRe = new RegExp(
  `^courses/${COURSE_SLUG}/[^/]+/[^/]+/index\\.html$`,
);
const itemPages = htmlFiles.filter((f) =>
  itemPageRe.test(path.relative(DIST, f)),
).length;
if (itemPages !== publishedInTree) {
  failures.push(
    `item pages (${itemPages}) != published items in tree (${publishedInTree})`,
  );
}

const courseHome = path.join(DIST, 'courses', COURSE_SLUG, 'index.html');
if (!existsSync(courseHome)) {
  failures.push(`missing course home dist/courses/${COURSE_SLUG}/index.html`);
} else {
  const courseIndex = readFileSync(courseHome, 'utf8');
  const indexLinks = new Set(
    [
      ...courseIndex.matchAll(
        new RegExp(`href="(/courses/${COURSE_SLUG}/[^/"]+/[^/"]+/)"`, 'g'),
      ),
    ].map((m) => m[1]),
  );
  if (indexLinks.size !== publishedInTree) {
    failures.push(
      `course-home index links (${indexLinks.size}) != published items (${publishedInTree})`,
    );
  }
  console.log(
    `item pages: ${itemPages} / published in tree: ${publishedInTree} / index links: ${indexLinks.size}`,
  );
}

// --- 6: briefs ------------------------------------------------------------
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

// --- 7: SOP page count from checkout (never hardcoded) --------------------
const sopsDir = path.join(REPO_ROOT, '.sops-src', 'sops');
if (!existsSync(sopsDir)) {
  failures.push('.sops-src/sops missing — run fetch-sops before check');
} else {
  const sopFiles = readdirSync(sopsDir).filter((f) => /^SOP-.*\.md$/i.test(f));
  const sopPages = htmlFiles.filter((f) =>
    /^sops\/(?!index\.html$)[^/]+\/index\.html$/.test(path.relative(DIST, f)),
  ).length;
  const sopIndex = existsSync(path.join(DIST, 'sops/index.html'));
  const expectedPages = sopFiles.length + (sopIndex ? 1 : 0);
  const actualSopHtml = htmlFiles.filter((f) =>
    path.relative(DIST, f).startsWith('sops/'),
  ).length;
  if (sopPages !== sopFiles.length) {
    failures.push(
      `SOP item pages (${sopPages}) != SOP-*.md in pin checkout (${sopFiles.length})`,
    );
  }
  if (!sopIndex) failures.push('missing /sops/ index');
  if (actualSopHtml !== expectedPages) {
    failures.push(
      `sops/*.html count (${actualSopHtml}) != SOP files + index (${expectedPages})`,
    );
  }
  console.log(
    `sops: ${sopFiles.length} SOP-*.md at pin → ${sopPages} item pages + index`,
  );

  // --- 8: attribution + source line on a sample of corpus pages ----------
  for (const f of sopFiles.slice(0, 3)) {
    const slug = f.replace(/\.md$/i, '').toLowerCase().replace(/_/g, '-');
    const page = path.join(DIST, 'sops', slug, 'index.html');
    if (!existsSync(page)) {
      failures.push(`missing SOP page for ${f}`);
      continue;
    }
    const html = readFileSync(page, 'utf8');
    if (!/CC BY-SA 4\.0/i.test(html) && !/creativecommons.org\/licenses\/by-sa\/4\.0/i.test(html)) {
      failures.push(`${slug}: missing CC BY-SA attribution`);
    }
    if (!html.includes(PIN.slice(0, 7))) {
      failures.push(`${slug}: missing pinned SHA in source line`);
    }
    if (!/Source:\s*AISDLC\/AI-SDLC-SOPs/i.test(html)) {
      failures.push(`${slug}: missing source line`);
    }
  }
}

// --- 9: no lesson-plans / lessons / diagrams rendered --------------------
const banned = ['lesson-plans/', 'lessons/', '/diagrams/'];
for (const file of htmlFiles) {
  const rel = path.relative(DIST, file);
  if (banned.some((b) => rel.includes(b))) {
    failures.push(`${rel}: rendered path under banned upstream tree (A2.4.4)`);
  }
}
const allHtml = htmlFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
// Fail if we somehow inlined content that declares those trees as local routes.
if (/href="\/(lesson-plans|lessons|diagrams)\//.test(allHtml)) {
  failures.push('dist contains href to /lesson-plans/, /lessons/, or /diagrams/');
}

// Old /course/ routes must be gone (rename, not redirect — A2.1).
if (existsSync(path.join(DIST, 'course'))) {
  failures.push('dist/course/ still exists — A2.1 requires rename, not dual routes');
}

console.log(
  `check-site-links: ${htmlFiles.length} pages, ${checkedRefs} internal refs checked`,
);
console.log(`briefs byte-checked: ${briefsChecked}`);
if (failures.length) {
  console.error(`FAIL — ${failures.length} issue(s):`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
console.log('PASS — 0 broken links, 0 script tags, 0 external resource loads; A2.4 checks green');
