#!/usr/bin/env node
// Post-build step (work order §4): copy ONLY the assets actually referenced
// by item bodies into dist/assets/, and publish byte-identical copies of the
// dated briefs at dist/briefs/<name>.md. Sources are read, never modified.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_ROOT = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = path.resolve(SITE_ROOT, '..');
const COURSE_DIR = path.join(REPO_ROOT, 'courses/ai-irb-governance-certification');
const MODULES_DIR = path.join(COURSE_DIR, 'modules');
const DIST = path.join(SITE_ROOT, 'dist');

if (!existsSync(DIST)) {
  console.error('dist/ not found — run `astro build` first.');
  process.exit(1);
}

// 1. Referenced assets -> dist/assets/<path under assets/>
const referenced = new Set();
for (const dir of readdirSync(MODULES_DIR)) {
  const moduleDir = path.join(MODULES_DIR, dir);
  if (!statSync(moduleDir).isDirectory()) continue;
  for (const file of readdirSync(moduleDir)) {
    if (!/^\d\d-.*\.md$/.test(file)) continue;
    const text = readFileSync(path.join(moduleDir, file), 'utf8');
    for (const m of text.matchAll(/(?:src="|\]\()((?:\.\.\/)+assets\/[^")]+)[")]/g)) {
      referenced.add(path.normalize(path.join(moduleDir, m[1])));
    }
  }
}

let missing = 0;
let copied = 0;
let bytes = 0;
for (const abs of [...referenced].sort()) {
  if (!existsSync(abs)) {
    console.error(`MISSING asset: ${path.relative(REPO_ROOT, abs)}`);
    missing++;
    continue;
  }
  const rest = path.relative(path.join(COURSE_DIR, 'assets'), abs);
  const dest = path.join(DIST, 'assets', rest);
  mkdirSync(path.dirname(dest), { recursive: true });
  copyFileSync(abs, dest);
  copied++;
  bytes += statSync(abs).size;
}

// 2. Dated briefs -> dist/briefs/<name>.md (byte-identical source copies)
const briefsDir = path.join(REPO_ROOT, 'briefs');
let briefCopies = 0;
for (const file of readdirSync(briefsDir)) {
  if (!/^\d.*\.md$/.test(file)) continue;
  const dest = path.join(DIST, 'briefs', file);
  mkdirSync(path.dirname(dest), { recursive: true });
  copyFileSync(path.join(briefsDir, file), dest);
  briefCopies++;
}

console.log(
  `copy-course-assets: ${copied} assets (${(bytes / 1048576).toFixed(1)} MB), ` +
    `${briefCopies} brief source copies, ${missing} missing`,
);
if (missing > 0) process.exit(1);
