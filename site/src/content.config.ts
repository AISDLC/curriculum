// Content collections load straight from the repository — the repo is the
// record; the site renders it. No content is copied or rewritten.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Canonical item bodies (work order §1): frontmatter'd markdown at
// courses/ai-irb-governance-certification/modules/NN-slug/NN-*.md.
const courseItems = defineCollection({
  loader: glob({
    pattern: '*/[0-9][0-9]-*.md',
    base: '../courses/ai-irb-governance-certification/modules',
  }),
  schema: z.object({
    id: z.string(),
    type: z.enum(['lesson', 'quiz', 'assignment']),
    module_order: z.number().int(),
    order: z.number().int(),
    global_order: z.number().int(),
    visibility: z.string(),
    source_updated_at: z.string().optional(),
  }),
});

// Dated, immutable records. Rendered verbatim; never edited (work order §1).
// Date-prefixed pattern excludes briefs/README.md deliberately.
const briefs = defineCollection({
  loader: glob({ pattern: '[0-9]*.md', base: '../briefs' }),
  schema: z.object({}).passthrough(),
});

export const collections = { courseItems, briefs };
