# Protocol 3 — Publication (Work Order)

Status: **proposed** until the PR containing this file is merged by
`github@ai-sdlc.institute`. Ratification precedes authority: do not open any
subsequent Protocol 3 PR until PR-3.0 is merged.

Objective: publish the curriculum as a static site at
**https://ai-sdlc.institute**, served from this repository via GitHub Pages,
so GoHighLevel can be retired. The repository remains the record; the site is
a rendering of it.

## 1. Ground truth (verified 2026-08-03, do not re-litigate)

- Canonical item bodies: `courses/ai-irb-governance-certification/modules/NN-slug/NN-*.md`
  — YAML frontmatter (`id`, `type`, `module_order`, `order`, `global_order`,
  `visibility`, `source_updated_at`) followed by markdown. Render only
  `visibility: "published"`. Sort by `module_order`, then `order`.
- `course.json`: structure + assessment bank + **intentionally stale** P1
  mirror of bodies. Never render bodies from it; never "fix" it.
- `briefs/*.md`: dated, immutable records (including the erratum). Render
  verbatim; never edit.
- `CLAIMS.md`: append-only ledger. Render as a read-only table.
- `assessment/SPEC.md`: proposed-normative. Render with its status visible.
- Module 07 items are the ten public council essay prompts: render them.
- Question bank rendering is **out of scope for v1** (link to the repo instead).
- This is a **full checkout**: `node scripts/verify-course.mjs` must report
  **zero** missing-asset issues and `node scripts/check-links.mjs` (no
  `--skip-assets`) zero broken links. Nonzero = real finding: report it in the
  PR body; do not silently edit content to make it pass.

## 2. Immutables (hard constraints)

Site work may create/modify files ONLY under: `site/`,
`.github/workflows/`, `docs/protocol-3/`, `AGENTS.md`, `.cursor/`.
Everything else is render-only. Specifically never modify: `briefs/`,
`CLAIMS.md`, `course.json`, module markdown bodies, `assessment/SPEC.md`,
`LICENSE`, `TRADEMARKS.md`, `CLAUDE.md`. If a content defect blocks
rendering, work around it in the renderer and record it in the PR body as a
finding for a separate, human-mandated content PR.

## 3. Stack (decided — do not re-open)

- **Astro**, fully static output. Zero client-side JavaScript unless a page
  cannot function without it (default: none anywhere).
- No external network requests from pages: no CDN fonts, no analytics, no
  trackers, no third-party embeds. System font stack. A governance institute's
  site makes no undisclosed calls.
- `astro.config.mjs`: `site: 'https://ai-sdlc.institute'`, `base: '/'`.
  (Until the custom domain is attached, CSS/asset paths will 404 on the
  `*.github.io/curriculum` preview URL — expected and transient; verify
  locally with `npm run preview`.)
- Design: restrained and serious. Dark-on-light, generous whitespace, no
  stock imagery, no gradient heroes. Footer on course pages: CC BY-SA 4.0
  notice + link to LICENSE. Use ™ marks per `TRADEMARKS.md`
  (AI-IRB Governance Certification™, CGAI™). Positioning line on Home:
  "Free to study. The credential is what we govern."

## 4. Pages (v1)

| Route | Source |
|---|---|
| `/` | Home: positioning, course entry, credential funnel line |
| `/course/` | Module index from directory structure |
| `/course/<module>/<item>/` | Item markdown (frontmatter-aware) |
| `/briefs/` and `/briefs/<slug>/` | `briefs/*.md`, verbatim, dated |
| `/claims/` | `CLAIMS.md` as read-only table |
| `/assessment/` | `assessment/SPEC.md` with status banner |
| `/about/` | Short institute page from `README.md` facts only — no new claims |

Assets: inventory real asset paths first (see M1 deliverable), then copy only
referenced assets into the build. MP3s served as plain files; transcription
is PR-2.6, not this protocol.

## 5. Milestones

Proceed **without pausing** from one milestone to the next when its
acceptance block is green. The only mandatory stop is ratification of PR-3.0.

- **M0 — Ratify this order.** Branch `protocol-3/m0-work-order`; commit
  `AGENTS.md`, `.cursor/rules/institute.mdc`, `docs/protocol-3/*`. Open
  PR-3.0. STOP until merged. (You may draft M1 locally meanwhile; open no PR.)
- **M1 — Scaffold + content map.** `site/` Astro project builds clean
  (`npm ci && npm run build`). Deliverable `site/CONTENT-MAP.md`: exact
  mapping of every route to its source files, and the verified asset-path
  inventory. Acceptance: build exit 0; Home renders.
- **M2 — Full content render.** All Section 4 routes render; item count on
  `/course/` equals published items in the tree; briefs byte-faithful (diff
  rendered-source extraction against originals). Acceptance: build exit 0;
  `node scripts/check-links.mjs` zero broken; internal site links checked by
  a `site/scripts/check-site-links.mjs` you write (crawl `dist/`, zero broken).
- **M3 — CI deploy.** `.github/workflows/pages.yml`: build on push to
  `main`, `actions/configure-pages` → `upload-pages-artifact` →
  `deploy-pages`; minimal permissions; concurrency group. Acceptance:
  workflow green on `main` after merge; artifact deployed.
- **M4 — Domain + HTTPS (human executes, you verify).** Bob follows
  `docs/protocol-3/DNS-CUTOVER-RUNBOOK.md`. Acceptance:
  `https://ai-sdlc.institute/` 200 with valid cert; spot-check 5 deep routes;
  `www` redirects; `opensdlc.org` 301s to the apex.
- **M5 — Retirement gate.** Produce `docs/protocol-3/CUTOVER-REPORT.md`:
  dig outputs, HTTPS checks, route spot-checks, timestamps. GoHighLevel is
  cancelled by Bob only after this report exists and 72h have passed.

## 6. PR protocol (unchanged from CLAUDE.md, restated)

Branch `protocol-3/mN-slug`. One milestone per PR after M0 (M1+M2 may share
one PR if M1 finishes clean). PR body: Scope / Verification (paste command
output) / Findings / Out-of-scope diffs: none. Contributor authors;
`github@ai-sdlc.institute` ratifies via merge commit. Never push to `main`.
Never self-merge. Any change outside Section 2's allowed paths voids the PR.

## 7. Autonomy contract

Do not ask permission between green milestones. Batch non-blocking questions
into the current PR body under Findings. Hard STOPs (ask, do not act):
mutating any immutable; anything requiring credentials, DNS changes, or
spending; publishing any new factual claim or date (primary-source rule
applies — you do not have one, so you do not make one); deleting anything.
When in doubt whether something is a record: it is.
