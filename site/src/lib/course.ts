// Build-time access to the repository's canonical course structure.
// Ground truth (work order §1): canonical item bodies are the frontmatter'd
// module markdown under courses/.../modules/. course.json is canonical for
// STRUCTURE (module titles, ordering) and the assessment bank only — its
// body mirrors are intentionally stale and are never rendered.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
export const COURSE_DIR = path.join(
  REPO_ROOT,
  'courses/ai-irb-governance-certification',
);
export const MODULES_DIR = path.join(COURSE_DIR, 'modules');

export const SITE = {
  name: 'AI-SDLC Institute\u2122',
  url: 'https://ai-sdlc.institute',
  repo: 'https://github.com/AISDLC/curriculum',
  tagline: 'Free to study. The credential is what we govern.',
  courseName: 'AI-IRB Governance Certification\u2122',
  credential: 'CGAI\u2122',
} as const;

/** Strip the two-digit ordinal prefix used by module dirs and item files. */
export function stripOrdinal(name: string): string {
  return name.replace(/^\d+-/, '');
}

interface CourseJsonModule {
  order: number;
  title: string;
}

/** Module titles keyed by module order, from course.json structure. */
export function moduleTitles(): Map<number, string> {
  const raw = readFileSync(path.join(COURSE_DIR, 'course.json'), 'utf8');
  const course = JSON.parse(raw) as { modules: CourseJsonModule[] };
  return new Map(course.modules.map((m) => [m.order, m.title]));
}

export interface ModuleRef {
  /** Directory name, e.g. "01-introduction". */
  dir: string;
  /** Route slug, e.g. "introduction". */
  slug: string;
  order: number;
  title: string;
}

/** Modules in order, joining directory layout with course.json titles. */
export function listModules(): ModuleRef[] {
  const titles = moduleTitles();
  return readdirSync(MODULES_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort()
    .map((dir) => {
      const order = Number.parseInt(dir, 10);
      return {
        dir,
        slug: stripOrdinal(dir),
        order,
        title: titles.get(order) ?? stripOrdinal(dir),
      };
    });
}
