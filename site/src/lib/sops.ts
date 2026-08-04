// SOP corpus pin and build-time readers (Addendum 2, A2.2).
// The pin is the single source of truth for which upstream tree we render;
// advancing it is a deliberate PR that changes this constant.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './course';

/** Pinned commit of AISDLC/AI-SDLC-SOPs. Echoed in CONTENT-MAP.md. */
export const PINNED_SOPS_SHA = '36923892b4e6f514489d849a7fc0915fbfbfbc1f';

export const SOPS_REPO = 'AISDLC/AI-SDLC-SOPs';
export const SOPS_SRC = path.join(REPO_ROOT, '.sops-src');
export const SOPS_DIR = path.join(SOPS_SRC, 'sops');

/** Deterministic slug from SOP filename (A2.2): strip .md, lower-case, _ → -. */
export function sopSlug(filename: string): string {
  return filename.replace(/\.md$/i, '').toLowerCase().replace(/_/g, '-');
}

export interface SopRef {
  filename: string;
  slug: string;
  path: string; // repo-relative path under the pin, e.g. sops/SOP-….md
  title: string;
  absPath: string;
}

function titleFromBody(body: string, fallback: string): string {
  const h1 = body.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (h1) return h1.replace(/\s+/g, ' ');
  // Filename fallback: SOP-1000-01-AI_Title-Words → Title Words
  const after = fallback.replace(/^SOP-[^_]+_?/i, '').replace(/-/g, ' ');
  return after || fallback;
}

/** Enumerate every SOP-*.md under the pinned checkout. Throws if missing. */
export function listSops(): SopRef[] {
  if (!existsSync(SOPS_DIR)) {
    throw new Error(
      `.sops-src/sops missing — run \`node scripts/fetch-sops.mjs\` (pin ${PINNED_SOPS_SHA.slice(0, 7)})`,
    );
  }
  return readdirSync(SOPS_DIR)
    .filter((f) => /^SOP-.*\.md$/i.test(f))
    .sort()
    .map((filename) => {
      const absPath = path.join(SOPS_DIR, filename);
      const body = readFileSync(absPath, 'utf8');
      return {
        filename,
        slug: sopSlug(filename),
        path: `sops/${filename}`,
        title: titleFromBody(body, filename.replace(/\.md$/i, '')),
        absPath,
      };
    });
}

export function readSopsLicense(): string {
  const p = path.join(SOPS_SRC, 'LICENSE');
  if (!existsSync(p)) {
    throw new Error(`LICENSE missing at pin ${PINNED_SOPS_SHA} — STOP per A2.2`);
  }
  return readFileSync(p, 'utf8');
}

/** Short attribution line required on every corpus page (A2.2). */
export function sopsSourceLine(sopPath: string): string {
  return `Source: ${SOPS_REPO}@${PINNED_SOPS_SHA.slice(0, 7)} — ${sopPath}`;
}

export function sopsBlobUrl(sopPath: string): string {
  return `https://github.com/${SOPS_REPO}/blob/${PINNED_SOPS_SHA}/${sopPath}`;
}
