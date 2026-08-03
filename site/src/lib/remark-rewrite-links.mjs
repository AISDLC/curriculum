// Remark plugin: map repository-relative links inside rendered markdown to
// site routes. Content files are never modified — renderer-side path mapping
// only (work order §2). Course item routes use /courses/<slug>/… (A2.1).
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const COURSE_SLUG = 'ai-irb-governance-certification';
const COURSE_PREFIX = `courses/${COURSE_SLUG}/`;
const REPO_BLOB = 'https://github.com/AISDLC/curriculum/blob/main/';

const stripOrdinal = (name) => name.replace(/^\d+-/, '');

function mapRepoPath(repoPath) {
  if (repoPath.startsWith(COURSE_PREFIX + 'assets/')) {
    return '/assets/' + repoPath.slice((COURSE_PREFIX + 'assets/').length);
  }
  const item = repoPath.match(
    new RegExp(`^courses/${COURSE_SLUG}/modules/([^/]+)/([^/]+)\\.md$`),
  );
  if (item) {
    return `/courses/${COURSE_SLUG}/${stripOrdinal(item[1])}/${stripOrdinal(item[2])}/`;
  }
  if (repoPath === 'briefs/README.md') return '/briefs/';
  const brief = repoPath.match(/^briefs\/([^/]+)\.md$/);
  if (brief) return `/briefs/${brief[1]}/`;
  if (repoPath === 'CLAIMS.md') return '/claims/';
  if (repoPath === 'assessment/SPEC.md') return '/assessment/';
  return REPO_BLOB + repoPath;
}

function rewriteUrl(url, sourceDir, filePath) {
  if (/^(https?:|mailto:|#|\/|data:)/.test(url)) return url;
  // Already-rewritten legacy site paths from an earlier route table — fix up.
  if (url.startsWith('/course/')) {
    return `/courses/${COURSE_SLUG}/${url.slice('/course/'.length)}`;
  }
  const [target, fragment] = url.split('#');
  // Prefer resolving against the real file path; content-layer loaders
  // sometimes give a basename-only path — fall back to scanning the URL.
  const resolved = path.resolve(sourceDir, target);
  let repoPath = path.relative(REPO_ROOT, resolved).split(path.sep).join('/');
  if (repoPath.startsWith('..') || repoPath.startsWith('site/')) {
    // Try matching a courses/…/modules/… path embedded in the relative URL.
    const embedded = target.replace(/\\/g, '/').match(
      /courses\/ai-irb-governance-certification\/modules\/[^)#]+/,
    );
    if (embedded) repoPath = embedded[0];
    else {
      // Last resort: if the link is already a site path under /courses/, keep it.
      return url;
    }
  }
  return mapRepoPath(repoPath) + (fragment ? `#${fragment}` : '');
}

function walk(node, fn) {
  fn(node);
  if (node.children) for (const child of node.children) walk(child, fn);
}

export default function remarkRewriteLinks() {
  return (tree, file) => {
    const sourceDir = path.dirname(file.path);
    walk(tree, (node) => {
      if (
        (node.type === 'link' || node.type === 'image' || node.type === 'definition') &&
        typeof node.url === 'string'
      ) {
        node.url = rewriteUrl(node.url, sourceDir, file.path);
      }
      if (node.type === 'html' && typeof node.value === 'string') {
        node.value = node.value.replace(/(\.\.\/)+assets\//g, '/assets/');
      }
    });
  };
}
