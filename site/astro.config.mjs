// Protocol 3 work order §3 (decided — do not re-open):
// Astro, fully static output, zero client JS, site https://ai-sdlc.institute, base '/'.
// Until the custom domain is attached, absolute asset paths 404 on the
// *.github.io/curriculum preview URL — expected and transient (§3); verify
// locally with `npm run preview`.
import { defineConfig } from 'astro/config';
import remarkRewriteLinks from './src/lib/remark-rewrite-links.mjs';
import rehypeFixCourseRoutes from './src/lib/rehype-fix-course-routes.mjs';

export default defineConfig({
  site: 'https://ai-sdlc.institute',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkRewriteLinks],
    rehypePlugins: [rehypeFixCourseRoutes],
  },
});
