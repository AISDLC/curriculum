// Rehype safety net (Addendum 2, A2.1): content-layer renders have been
// observed to skip the remark rewrite for some loaders. Rewrite any leftover
// /course/… hrefs (and bare courses/…/modules/… relative hrefs) to the
// multi-course route table. No-op when the remark plugin already did its job.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const COURSE_SLUG = 'ai-irb-governance-certification';
const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const stripOrdinal = (name) => name.replace(/^\d+-/, '');

function walk(node, fn) {
  fn(node);
  if (node.children) for (const c of node.children) walk(c, fn);
}

function mapHref(href) {
  if (typeof href !== 'string') return href;
  if (href.startsWith('/course/')) {
    return `/courses/${COURSE_SLUG}/${href.slice('/course/'.length)}`;
  }
  const mod = href.match(
    /(?:^|\/)courses\/ai-irb-governance-certification\/modules\/([^/]+)\/([^/]+)\.md$/,
  );
  if (mod) {
    return `/courses/${COURSE_SLUG}/${stripOrdinal(mod[1])}/${stripOrdinal(mod[2])}/`;
  }
  return href;
}

export default function rehypeFixCourseRoutes() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type === 'element' && node.properties) {
        if (node.properties.href) {
          node.properties.href = mapHref(node.properties.href);
        }
        if (node.properties.src) {
          node.properties.src = mapHref(node.properties.src);
        }
      }
    });
  };
}
