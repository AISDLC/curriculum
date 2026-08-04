// Markdown → HTML for files outside Astro content collections (the pinned
// SOP corpus under .sops-src/). Uses @astrojs/markdown-remark — already an
// Astro dependency. Relative escapes from sops/ become either site routes
// (peer SOP-*.md) or GitHub blob URLs at the pin (diagrams, etc.). Absolute
// file:///… artifacts in upstream copy are normalized the same way.
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { PINNED_SOPS_SHA, SOPS_DIR, SOPS_REPO, sopSlug } from './sops';

const BLOB = `https://github.com/${SOPS_REPO}/blob/${PINNED_SOPS_SHA}/`;

let processor: Awaited<ReturnType<typeof createMarkdownProcessor>> | null = null;

async function getProcessor() {
  if (!processor) processor = await createMarkdownProcessor({});
  return processor;
}

function mapSopsRelative(rel: string): string {
  // Strip leading ./
  let p = rel.replace(/^\.\//, '');
  // file:///…/sops/SOP-….md → treat as peer filename
  const fileSop = p.match(/^(?:file:\/\/\/.*\/)?sops\/(SOP-[^?#]+)$/i);
  if (fileSop) p = fileSop[1];
  const fileAnywhere = p.match(/^file:\/\/\/.*(SOP-[^/?#]+\.md)$/i);
  if (fileAnywhere) p = fileAnywhere[1];

  // Peer SOP markdown → site route if present at the pin; else blob (may 404 upstream)
  if (/^SOP-.*\.md$/i.test(p)) {
    if (existsSync(path.join(SOPS_DIR, p))) return `/sops/${sopSlug(p)}/`;
    return `${BLOB}sops/${p}`;
  }
  // ../diagrams/foo.PNG → raw github (images must load as resources… but
  // §3 forbids external resource loads!). So we cannot <img src="https://github…">.
  // Convert diagram images to links (not img src) by rewriting the definition
  // target to a blob URL — and in HTML, turn <img> into a caption link.
  // For markdown definitions pointing at diagrams, use blob page URL; the
  // post-pass converts <img src="blob…"> or relative diagrams into <a>.
  if (p.startsWith('../')) {
    const repoPath = p.replace(/^(\.\.\/)+/, '');
    // Prefer raw for images so a post-pass can decide; we use blob for <a>.
    if (/\.(png|jpe?g|gif|svg|webp)$/i.test(repoPath)) {
      return `${BLOB}${repoPath}`;
    }
    return `${BLOB}${repoPath}`;
  }
  if (p.startsWith('file:')) {
    // Unresolvable local absolute — drop to upstream tree root note.
    return `${BLOB}sops/`;
  }
  return p;
}

function rewriteUpstreamLinks(md: string): string {
  // Inline links/images: ](url)
  let out = md.replace(/\]\(([^)]+)\)/g, (_m, url: string) => {
    if (/^(https?:|mailto:|#|\/)/i.test(url)) return `](${url})`;
    return `](${mapSopsRelative(url.trim())})`;
  });
  // Reference definitions: [id]: url
  out = out.replace(
    /^(\[[^\]]+\]:\s*)(\S+)/gm,
    (_m, prefix: string, url: string) => {
      if (/^(https?:|mailto:|#|\/)/i.test(url)) return `${prefix}${url}`;
      return `${prefix}${mapSopsRelative(url.trim())}`;
    },
  );
  return out;
}

/** §3: no external <img>/<audio>/etc. Diagram images become linked captions. */
function demoteExternalMedia(html: string): string {
  return html.replace(
    /<img\b[^>]*\bsrc="(https?:\/\/[^"]+)"[^>]*>/gi,
    (_m, src: string) => {
      const label = src.includes('/diagrams/')
        ? 'View diagram at source (pin)'
        : 'View image at source';
      return `<p><a href="${src}">${label}</a></p>`;
    },
  );
}

export async function renderMarkdown(md: string): Promise<string> {
  const prepared = rewriteUpstreamLinks(md);
  const result = await (await getProcessor()).render(prepared);
  return demoteExternalMedia(result.code);
}
