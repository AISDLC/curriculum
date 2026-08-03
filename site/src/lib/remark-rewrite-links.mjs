// Remark plugin: map repository-relative links inside rendered markdown to
// site routes. Content files are never modified — this is renderer-side
// path mapping only (work order §2: everything outside site/ is render-only).
//
// Rules (documented in site/CONTENT-MAP.md):
//   courses/<course>/assets/<rest>            -> /assets/<rest>
//   courses/<course>/modules/<NN-m>/<NN-i>.md -> /course/<m>/<i>/
//   briefs/<date-name>.md                     -> /briefs/<date-name>/
//   briefs/README.md                          -> /briefs/
//   CLAIMS.md                                 -> /claims/
//   assessment/SPEC.md                        -> /assessment/
//   anything else in-repo                     -> GitHub blob URL (never 404)
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const COURSE_PREFIX = 'courses/ai-irb-governance-certification/';
const REPO_BLOB = 'https://github.com/AISDLC/curriculum/blob/main/';

const stripOrdinal = (name) => name.replace(/^\d+-/, '');

function mapRepoPath(repoPath) {
  if (repoPath.startsWith(COURSE_PREFIX + 'assets/')) {
    return '/assets/' + repoPath.slice((COURSE_PREFIX + 'assets/').length);
  }
  const item = repoPath.match(
    /^courses\/ai-irb-governance-certification\/modules\/([^/]+)\/([^/]+)\.md$/,
  );
  if (item) return `/course/${stripOrdinal(item[1])}/${stripOrdinal(item[2])}/`;
  if (repoPath === 'briefs/README.md') return '/briefs/';
  const brief = repoPath.match(/^briefs\/([^/]+)\.md$/);
  if (brief) return `/briefs/${brief[1]}/`;
  if (repoPath === 'CLAIMS.md') return '/claims/';
  if (repoPath === 'assessment/SPEC.md') return '/assessment/';
  return REPO_BLOB + repoPath;
}

function rewriteUrl(url, sourceDir) {
  if (/^(https?:|mailto:|#|\/|data:)/.test(url)) return url;
  const [target, fragment] = url.split('#');
  const resolved = path.resolve(sourceDir, target);
  const repoPath = path.relative(REPO_ROOT, resolved).split(path.sep).join('/');
  if (repoPath.startsWith('..')) return url; // outside the repo: leave as-is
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
        node.url = rewriteUrl(node.url, sourceDir);
      }
      // Raw HTML lines (the exempt <audio> embeds) carry relative asset paths.
      if (node.type === 'html' && typeof node.value === 'string') {
        node.value = node.value.replace(/(\.\.\/)+assets\//g, '/assets/');
      }
    });
  };
}
