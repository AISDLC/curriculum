# Site Content Map — Protocol 3 (M1 + Addenda 1–2)

Exact mapping of every site route to its repository (or pinned upstream)
source, plus the verified asset-path inventory. The repository is the
record; the site renders it. Nothing in this map authorizes editing any
immutable source (work order §2; Addendum 1 capture; upstream SOPs).

## Ground truth applied (work order §1)

- Item bodies render from the frontmatter'd module markdown only.
  `course.json` is used solely for **structure** (module titles/order) and
  is never a body source. All 60 items in the tree carry
  `visibility: "published"` (verified below); the renderer filters on that
  field regardless.
- Question bank rendering is out of scope for v1; quiz pages link to the
  repository instead.
- MP3s are served as plain files; transcription is PR-2.6, not this
  protocol.
- Home/About positioning prose is sourced only from the merged GHL
  capture after A1.4 triage (`docs/protocol-3/COPY-TRIAGE.md`).

## Course-1 slug (Addendum 2, A2.1)

| Field | Value |
|---|---|
| Title | AI-IRB Governance Certification™ (`course.json` `title`) |
| Directory | `courses/ai-irb-governance-certification/` |
| **Stable slug** | `ai-irb-governance-certification` |
| Constant | `COURSE_SLUG` in `site/src/lib/course.ts` |

## SOP corpus pin (Addendum 2, A2.2)

| Field | Value |
|---|---|
| Repository | `AISDLC/AI-SDLC-SOPs` |
| **PINNED_SOPS_SHA** | `36923892b4e6f514489d849a7fc0915fbfbfbc1f` |
| Constants | `site/src/lib/sops.ts`, `site/scripts/fetch-sops.mjs`, workflow `env.PINNED_SOPS_SHA` |
| Ingestion scope | `sops/` + `LICENSE` at the pin only (build-only `.sops-src/`) |
| SOP slug rule | filename minus `.md`, lower-cased, `_` → `-` |

## Fixed routes

| Route | Source |
|---|---|
| `/` | `site/src/pages/index.astro` — Protocol 3 tagline + Bucket A positioning from capture (see COPY-TRIAGE.md) |
| `/courses/` | Course index (v1: course 1 only; course 2 noted as in preparation, no claims) |
| `/courses/ai-irb-governance-certification/` | Module index from `courses/…/modules/`; titles from `course.json` |
| `/courses/ai-irb-governance-certification/<module>/<item>/` | One page per published item markdown (60 pages; full table below) |
| `/sops/` | Index from pinned `sops/README.md` + enumeration of every `SOP-*.md` |
| `/sops/<sop-slug>/` | One page per `SOP-*.md` at the pin |
| `/briefs/` | Index of `briefs/*.md` (date-prefixed files); intro from `briefs/README.md` |
| `/briefs/<slug>/` | `briefs/<slug>.md`, verbatim; byte-identical `.md` also at `/briefs/<slug>.md` |
| `/claims/` | `CLAIMS.md`, rendered read-only |
| `/assessment/` | `assessment/SPEC.md`, with its proposed-normative status banner |
| `/about/` | Capture triage (Bucket A) + `LICENSE` / `TRADEMARKS.md` facts |
| `/privacy/` | Addendum 1 rider-4 successor paragraph |

**Rename, not redirect (A2.1):** the old `/course/*` routes are gone. No redirects.

## Slug rule (course items)

Module slug = module directory name minus its `NN-` ordinal prefix.
Item slug = item filename minus its `NN-` ordinal prefix and `.md`.
The mapping is mechanical; no renaming or editorializing. Verified: no
collisions across all 60 item routes.

## Modules

| Directory | Route | Title (`course.json`) | Items |
|---|---|---|---|
| `modules/01-introduction/` | `/courses/ai-irb-governance-certification/introduction/` | Introduction | 6 |
| `modules/02-part-i-foundations/` | `/courses/ai-irb-governance-certification/part-i-foundations/` | Part I: Foundations | 10 |
| `modules/03-part-ii-practice/` | `/courses/ai-irb-governance-certification/part-ii-practice/` | Part II: Practice | 10 |
| `modules/04-part-iii-operations/` | `/courses/ai-irb-governance-certification/part-iii-operations/` | Part III: Operations | 10 |
| `modules/05-part-iv-leadership/` | `/courses/ai-irb-governance-certification/part-iv-leadership/` | Part IV: Leadership | 10 |
| `modules/06-closing/` | `/courses/ai-irb-governance-certification/closing/` | Closing | 4 |
| `modules/07-final-exam/` | `/courses/ai-irb-governance-certification/final-exam/` | FINAL EXAM | 10 |

Total: 60 items (30 lessons, 20 quizzes, 10 assignments) — matches
`node scripts/verify-course.mjs` (`"items": 60, "status": "PASS"`).

## Item routes (all 60)

Source paths are relative to `courses/ai-irb-governance-certification/`.

| Route | Source | Type | Title (body H1) |
|---|---|---|---|
| `/courses/ai-irb-governance-certification/introduction/welcome-to-the-course/` | `modules/01-introduction/01-welcome-to-the-course.md` | lesson | Welcome to the Course |
| `/courses/ai-irb-governance-certification/introduction/about-your-instructor/` | `modules/01-introduction/02-about-your-instructor.md` | lesson | About Your Instructor |
| `/courses/ai-irb-governance-certification/introduction/outline-and-objectives/` | `modules/01-introduction/03-outline-and-objectives.md` | lesson | Outline and Objectives |
| `/courses/ai-irb-governance-certification/introduction/the-what-tl-dr/` | `modules/01-introduction/04-the-what-tl-dr.md` | lesson | The What TL;DR |
| `/courses/ai-irb-governance-certification/introduction/the-why-tl-dr/` | `modules/01-introduction/05-the-why-tl-dr.md` | lesson | The Why TL;DR |
| `/courses/ai-irb-governance-certification/introduction/the-how-tl-dr/` | `modules/01-introduction/06-the-how-tl-dr.md` | lesson | The How TL;DR |
| `/courses/ai-irb-governance-certification/part-i-foundations/foundations-of-institutional-review-boards-irbs-for-ai-governance/` | `modules/02-part-i-foundations/01-foundations-of-institutional-review-boards-irbs-for-ai-governance.md` | lesson | Foundations of Institutional Review Boards (IRBs) for AI Governance |
| `/courses/ai-irb-governance-certification/part-i-foundations/quiz-ai-irbs-governance-and-ethical-oversight/` | `modules/02-part-i-foundations/02-quiz-ai-irbs-governance-and-ethical-oversight.md` | quiz | QUIZ: AI-IRBs Governance and Ethical Oversight |
| `/courses/ai-irb-governance-certification/part-i-foundations/transforming-the-sdlc-for-the-ai-era/` | `modules/02-part-i-foundations/03-transforming-the-sdlc-for-the-ai-era.md` | lesson | Transforming the SDLC for the AI Era |
| `/courses/ai-irb-governance-certification/part-i-foundations/quiz-evolution-of-the-sdlc-for-ai-era-quiz/` | `modules/02-part-i-foundations/04-quiz-evolution-of-the-sdlc-for-ai-era-quiz.md` | quiz | QUIZ: Evolution of the SDLC for AI Era Quiz |
| `/courses/ai-irb-governance-certification/part-i-foundations/the-strategic-role-of-ai-in-organizations/` | `modules/02-part-i-foundations/05-the-strategic-role-of-ai-in-organizations.md` | lesson | The Strategic Role of AI in Organizations |
| `/courses/ai-irb-governance-certification/part-i-foundations/quiz-the-role-of-ai-in-modern-r-d-and-organizational-strategy/` | `modules/02-part-i-foundations/06-quiz-the-role-of-ai-in-modern-r-d-and-organizational-strategy.md` | quiz | QUIZ: The Role of AI in Modern R&D and Organizational Strategy |
| `/courses/ai-irb-governance-certification/part-i-foundations/enhanced-business-gates-for-ai-governance/` | `modules/02-part-i-foundations/07-enhanced-business-gates-for-ai-governance.md` | lesson | Enhanced Business Gates for AI Governance |
| `/courses/ai-irb-governance-certification/part-i-foundations/quiz-g-12-to-g-0-framework-for-ai-governance/` | `modules/02-part-i-foundations/08-quiz-g-12-to-g-0-framework-for-ai-governance.md` | quiz | QUIZ: G-12 to G-0 Framework for AI Governance |
| `/courses/ai-irb-governance-certification/part-i-foundations/core-ethical-principles-for-ai-development/` | `modules/02-part-i-foundations/09-core-ethical-principles-for-ai-development.md` | lesson | Core Ethical Principles for AI Development |
| `/courses/ai-irb-governance-certification/part-i-foundations/quiz-core-ethical-principles-for-ai-development/` | `modules/02-part-i-foundations/10-quiz-core-ethical-principles-for-ai-development.md` | quiz | QUIZ: Core Ethical Principles for AI Development |
| `/courses/ai-irb-governance-certification/part-ii-practice/risk-management-for-ai-systems/` | `modules/03-part-ii-practice/01-risk-management-for-ai-systems.md` | lesson | Risk Management for AI Systems |
| `/courses/ai-irb-governance-certification/part-ii-practice/quiz-risk-management-for-ai-systems/` | `modules/03-part-ii-practice/02-quiz-risk-management-for-ai-systems.md` | quiz | QUIZ: Risk Management for AI Systems |
| `/courses/ai-irb-governance-certification/part-ii-practice/ai-irb-review-process-in-practice/` | `modules/03-part-ii-practice/03-ai-irb-review-process-in-practice.md` | lesson | AI-IRB Review Process in Practice |
| `/courses/ai-irb-governance-certification/part-ii-practice/quiz-ai-irb-review-process-in-practice/` | `modules/03-part-ii-practice/04-quiz-ai-irb-review-process-in-practice.md` | quiz | QUIZ: AI-IRB Review Process in Practice |
| `/courses/ai-irb-governance-certification/part-ii-practice/case-studies-in-ai-governance-success/` | `modules/03-part-ii-practice/05-case-studies-in-ai-governance-success.md` | lesson | Case Studies in AI Governance Success |
| `/courses/ai-irb-governance-certification/part-ii-practice/quiz-case-studies-in-ai-governance-success/` | `modules/03-part-ii-practice/06-quiz-case-studies-in-ai-governance-success.md` | quiz | QUIZ: Case Studies in AI Governance Success |
| `/courses/ai-irb-governance-certification/part-ii-practice/building-organizational-capacity-for-ai-governance/` | `modules/03-part-ii-practice/07-building-organizational-capacity-for-ai-governance.md` | lesson | Building Organizational Capacity for AI Governance |
| `/courses/ai-irb-governance-certification/part-ii-practice/quiz-building-organizational-capacity-for-ai-governance/` | `modules/03-part-ii-practice/08-quiz-building-organizational-capacity-for-ai-governance.md` | quiz | QUIZ: Building Organizational Capacity for AI Governance |
| `/courses/ai-irb-governance-certification/part-ii-practice/international-standards-and-regulations-for-ai/` | `modules/03-part-ii-practice/09-international-standards-and-regulations-for-ai.md` | lesson | International Standards and Regulations for AI |
| `/courses/ai-irb-governance-certification/part-ii-practice/quiz-international-standards-and-regulations-for-ai/` | `modules/03-part-ii-practice/10-quiz-international-standards-and-regulations-for-ai.md` | quiz | QUIZ: International Standards and Regulations for AI |
| `/courses/ai-irb-governance-certification/part-iii-operations/operationalizing-ai-irb-frameworks/` | `modules/04-part-iii-operations/01-operationalizing-ai-irb-frameworks.md` | lesson | Operationalizing AI-IRB Frameworks |
| `/courses/ai-irb-governance-certification/part-iii-operations/quiz-operationalizing-ai-irb-frameworks/` | `modules/04-part-iii-operations/02-quiz-operationalizing-ai-irb-frameworks.md` | quiz | QUIZ: Operationalizing AI-IRB Frameworks |
| `/courses/ai-irb-governance-certification/part-iii-operations/leveraging-automation-for-governance/` | `modules/04-part-iii-operations/03-leveraging-automation-for-governance.md` | lesson | Leveraging Automation for Governance |
| `/courses/ai-irb-governance-certification/part-iii-operations/quiz-leveraging-automation-for-governance/` | `modules/04-part-iii-operations/04-quiz-leveraging-automation-for-governance.md` | quiz | QUIZ: Leveraging Automation for Governance |
| `/courses/ai-irb-governance-certification/part-iii-operations/preparing-submissions-for-ai-irb-approval/` | `modules/04-part-iii-operations/05-preparing-submissions-for-ai-irb-approval.md` | lesson | Preparing Submissions for AI-IRB Approval |
| `/courses/ai-irb-governance-certification/part-iii-operations/quiz-preparing-submissions-for-ai-irb-approval/` | `modules/04-part-iii-operations/06-quiz-preparing-submissions-for-ai-irb-approval.md` | quiz | QUIZ: Preparing Submissions for AI-IRB Approval |
| `/courses/ai-irb-governance-certification/part-iii-operations/scaling-ai-governance-across-organizations/` | `modules/04-part-iii-operations/07-scaling-ai-governance-across-organizations.md` | lesson | Scaling AI Governance Across Organizations |
| `/courses/ai-irb-governance-certification/part-iii-operations/quiz-scaling-ai-governance-across-organizations/` | `modules/04-part-iii-operations/08-quiz-scaling-ai-governance-across-organizations.md` | quiz | QUIZ: Scaling AI Governance Across Organizations |
| `/courses/ai-irb-governance-certification/part-iii-operations/building-public-trust-in-ai-systems/` | `modules/04-part-iii-operations/09-building-public-trust-in-ai-systems.md` | lesson | Building Public Trust in AI Systems |
| `/courses/ai-irb-governance-certification/part-iii-operations/quiz-building-public-trust-in-ai-systems/` | `modules/04-part-iii-operations/10-quiz-building-public-trust-in-ai-systems.md` | quiz | QUIZ: Building Public Trust in AI Systems |
| `/courses/ai-irb-governance-certification/part-iv-leadership/coaching-ethical-ai-leadership/` | `modules/05-part-iv-leadership/01-coaching-ethical-ai-leadership.md` | lesson | Coaching Ethical AI Leadership |
| `/courses/ai-irb-governance-certification/part-iv-leadership/quiz-coaching-ethical-ai-leadership/` | `modules/05-part-iv-leadership/02-quiz-coaching-ethical-ai-leadership.md` | quiz | QUIZ: Coaching Ethical AI Leadership |
| `/courses/ai-irb-governance-certification/part-iv-leadership/ai-governance-in-emerging-markets/` | `modules/05-part-iv-leadership/03-ai-governance-in-emerging-markets.md` | lesson | AI Governance in Emerging Markets |
| `/courses/ai-irb-governance-certification/part-iv-leadership/quiz-ai-governance-in-emerging-markets/` | `modules/05-part-iv-leadership/04-quiz-ai-governance-in-emerging-markets.md` | quiz | QUIZ: AI Governance in Emerging Markets |
| `/courses/ai-irb-governance-certification/part-iv-leadership/anticipating-the-future-of-ai-governance/` | `modules/05-part-iv-leadership/05-anticipating-the-future-of-ai-governance.md` | lesson | Anticipating the Future of AI Governance |
| `/courses/ai-irb-governance-certification/part-iv-leadership/quiz-anticipating-the-future-of-ai-governance/` | `modules/05-part-iv-leadership/06-quiz-anticipating-the-future-of-ai-governance.md` | quiz | QUIZ: Anticipating the Future of AI Governance |
| `/courses/ai-irb-governance-certification/part-iv-leadership/advanced-tools-for-ai-governance/` | `modules/05-part-iv-leadership/07-advanced-tools-for-ai-governance.md` | lesson | Advanced Tools for AI Governance |
| `/courses/ai-irb-governance-certification/part-iv-leadership/quiz-advanced-tools-for-ai-governance/` | `modules/05-part-iv-leadership/08-quiz-advanced-tools-for-ai-governance.md` | quiz | QUIZ: Advanced Tools for AI Governance |
| `/courses/ai-irb-governance-certification/part-iv-leadership/building-a-legacy-of-ethical-ai-leadership/` | `modules/05-part-iv-leadership/09-building-a-legacy-of-ethical-ai-leadership.md` | lesson | Building a Legacy of Ethical AI Leadership |
| `/courses/ai-irb-governance-certification/part-iv-leadership/quiz-building-a-legacy-of-ethical-ai-leadership/` | `modules/05-part-iv-leadership/10-quiz-building-a-legacy-of-ethical-ai-leadership.md` | quiz | QUIZ: Building a Legacy of Ethical AI Leadership |
| `/courses/ai-irb-governance-certification/closing/advanced-tips/` | `modules/06-closing/01-advanced-tips.md` | lesson | Advanced Tips |
| `/courses/ai-irb-governance-certification/closing/going-beyond-this-course/` | `modules/06-closing/02-going-beyond-this-course.md` | lesson | Going Beyond this Course |
| `/courses/ai-irb-governance-certification/closing/wrapping-things-up/` | `modules/06-closing/03-wrapping-things-up.md` | lesson | Wrapping Things Up |
| `/courses/ai-irb-governance-certification/closing/resources/` | `modules/06-closing/04-resources.md` | lesson | Resources |
| `/courses/ai-irb-governance-certification/final-exam/final-legacy-beyond-the-present/` | `modules/07-final-exam/01-final-legacy-beyond-the-present.md` | assignment | FINAL: Legacy Beyond the Present |
| `/courses/ai-irb-governance-certification/final-exam/final-defining-ethical-ai-leadership/` | `modules/07-final-exam/02-final-defining-ethical-ai-leadership.md` | assignment | FINAL: Defining Ethical AI Leadership |
| `/courses/ai-irb-governance-certification/final-exam/final-mentoring-the-next-wave/` | `modules/07-final-exam/03-final-mentoring-the-next-wave.md` | assignment | FINAL: Mentoring the Next Wave |
| `/courses/ai-irb-governance-certification/final-exam/final-learning-from-failure/` | `modules/07-final-exam/04-final-learning-from-failure.md` | assignment | FINAL: Learning from Failure |
| `/courses/ai-irb-governance-certification/final-exam/final-ethics-at-the-core-of-design/` | `modules/07-final-exam/05-final-ethics-at-the-core-of-design.md` | assignment | FINAL: Ethics at the Core of Design |
| `/courses/ai-irb-governance-certification/final-exam/final-public-engagement-and-trust/` | `modules/07-final-exam/06-final-public-engagement-and-trust.md` | assignment | FINAL: Public Engagement and Trust |
| `/courses/ai-irb-governance-certification/final-exam/final-from-organizational-culture-to-legacy/` | `modules/07-final-exam/07-final-from-organizational-culture-to-legacy.md` | assignment | FINAL: From Organizational Culture to Legacy |
| `/courses/ai-irb-governance-certification/final-exam/final-balancing-innovation-and-constraint/` | `modules/07-final-exam/08-final-balancing-innovation-and-constraint.md` | assignment | FINAL: Balancing Innovation and Constraint |
| `/courses/ai-irb-governance-certification/final-exam/final-accountability-for-long-term-impacts/` | `modules/07-final-exam/09-final-accountability-for-long-term-impacts.md` | assignment | FINAL: Accountability for Long-Term Impacts |
| `/courses/ai-irb-governance-certification/final-exam/final-final-reflection-your-vision-of-ethical-ai-legacy/` | `modules/07-final-exam/10-final-final-reflection-your-vision-of-ethical-ai-legacy.md` | assignment | FINAL: Final Reflection: Your Vision of Ethical AI Legacy |

Module 07's ten assignments are the public council essay prompts and are
rendered (work order §1).

## Asset handling

Bodies reference assets with relative paths (`../../assets/…`). The
renderer maps every such reference to the site path `/assets/…` and the
build copies **only referenced assets** from
`courses/ai-irb-governance-certification/assets/` into `dist/assets/`
(work order §4). Content files on disk are never modified.

Verified inventory (scan of all 60 item bodies, `src="…"` and `](…)`
references):

- Referenced: **60 files, 205.5 MB, 0 missing** — 20 audio MP3s (served as
  plain files) + 40 chapter materials (20 PDF + 20 DOCX).
- Unreferenced by any body: **39 of 99** manifest assets — all under
  `assets/images/` (course poster and GHL-era imagery). Not copied in v1.
- Every referenced asset is listed in `download-manifest.json` with its
  SHA-256; `node scripts/verify-course.mjs` verifies the full set (99
  assets, `"status": "PASS"`).

| Asset (under `courses/ai-irb-governance-certification/`) | KB | Referenced by |
|---|---|---|
| `assets/audio/04-foundations-of-institutional-review-boards-irbs-for-ai-governance.mp3` | 11452 | `/courses/ai-irb-governance-certification/part-i-foundations/foundations-of-institutional-review-boards-irbs-for-ai-governance/` |
| `assets/audio/06-transforming-the-sdlc-for-the-ai-era.mp3` | 9189 | `/courses/ai-irb-governance-certification/part-i-foundations/transforming-the-sdlc-for-the-ai-era/` |
| `assets/audio/08-the-strategic-role-of-ai-in-organizations.mp3` | 8480 | `/courses/ai-irb-governance-certification/part-i-foundations/the-strategic-role-of-ai-in-organizations/` |
| `assets/audio/10-enhanced-business-gates-for-ai-governance.mp3` | 12023 | `/courses/ai-irb-governance-certification/part-i-foundations/enhanced-business-gates-for-ai-governance/` |
| `assets/audio/12-core-ethical-principles-for-ai-development.mp3` | 11460 | `/courses/ai-irb-governance-certification/part-i-foundations/core-ethical-principles-for-ai-development/` |
| `assets/audio/14-risk-management-for-ai-systems.mp3` | 10463 | `/courses/ai-irb-governance-certification/part-ii-practice/risk-management-for-ai-systems/` |
| `assets/audio/16-ai-irb-review-process-in-practice.mp3` | 10167 | `/courses/ai-irb-governance-certification/part-ii-practice/ai-irb-review-process-in-practice/` |
| `assets/audio/18-case-studies-in-ai-governance-success.mp3` | 10064 | `/courses/ai-irb-governance-certification/part-ii-practice/case-studies-in-ai-governance-success/` |
| `assets/audio/20-building-organizational-capacity-for-ai-governance.mp3` | 10363 | `/courses/ai-irb-governance-certification/part-ii-practice/building-organizational-capacity-for-ai-governance/` |
| `assets/audio/22-international-standards-and-regulations-for-ai.mp3` | 10801 | `/courses/ai-irb-governance-certification/part-ii-practice/international-standards-and-regulations-for-ai/` |
| `assets/audio/24-operationalizing-ai-irb-frameworks.mp3` | 9128 | `/courses/ai-irb-governance-certification/part-iii-operations/operationalizing-ai-irb-frameworks/` |
| `assets/audio/26-leveraging-automation-for-governance.mp3` | 10206 | `/courses/ai-irb-governance-certification/part-iii-operations/leveraging-automation-for-governance/` |
| `assets/audio/28-preparing-submissions-for-ai-irb-approval.mp3` | 11834 | `/courses/ai-irb-governance-certification/part-iii-operations/preparing-submissions-for-ai-irb-approval/` |
| `assets/audio/30-scaling-ai-governance-across-organizations.mp3` | 9198 | `/courses/ai-irb-governance-certification/part-iii-operations/scaling-ai-governance-across-organizations/` |
| `assets/audio/32-building-public-trust-in-ai-systems.mp3` | 11229 | `/courses/ai-irb-governance-certification/part-iii-operations/building-public-trust-in-ai-systems/` |
| `assets/audio/34-coaching-ethical-ai-leadership.mp3` | 10107 | `/courses/ai-irb-governance-certification/part-iv-leadership/coaching-ethical-ai-leadership/` |
| `assets/audio/36-ai-governance-in-emerging-markets.mp3` | 10934 | `/courses/ai-irb-governance-certification/part-iv-leadership/ai-governance-in-emerging-markets/` |
| `assets/audio/38-anticipating-the-future-of-ai-governance.mp3` | 10250 | `/courses/ai-irb-governance-certification/part-iv-leadership/anticipating-the-future-of-ai-governance/` |
| `assets/audio/40-advanced-tools-for-ai-governance.mp3` | 11248 | `/courses/ai-irb-governance-certification/part-iv-leadership/advanced-tools-for-ai-governance/` |
| `assets/audio/42-building-a-legacy-of-ethical-ai-leadership.mp3` | 9965 | `/courses/ai-irb-governance-certification/part-iv-leadership/building-a-legacy-of-ethical-ai-leadership/` |
| `assets/materials/04-foundations-of-institutional-review-boards-irbs-for-ai-governance/01-chapter-1.docx` | 10 | `/courses/ai-irb-governance-certification/part-i-foundations/foundations-of-institutional-review-boards-irbs-for-ai-governance/` |
| `assets/materials/04-foundations-of-institutional-review-boards-irbs-for-ai-governance/01-chapter-1.pdf` | 85 | `/courses/ai-irb-governance-certification/part-i-foundations/foundations-of-institutional-review-boards-irbs-for-ai-governance/` |
| `assets/materials/06-transforming-the-sdlc-for-the-ai-era/01-chapter-2.docx` | 9 | `/courses/ai-irb-governance-certification/part-i-foundations/transforming-the-sdlc-for-the-ai-era/` |
| `assets/materials/06-transforming-the-sdlc-for-the-ai-era/01-chapter-2.pdf` | 70 | `/courses/ai-irb-governance-certification/part-i-foundations/transforming-the-sdlc-for-the-ai-era/` |
| `assets/materials/08-the-strategic-role-of-ai-in-organizations/01-chapter-3.docx` | 9 | `/courses/ai-irb-governance-certification/part-i-foundations/the-strategic-role-of-ai-in-organizations/` |
| `assets/materials/08-the-strategic-role-of-ai-in-organizations/01-chapter-3.pdf` | 69 | `/courses/ai-irb-governance-certification/part-i-foundations/the-strategic-role-of-ai-in-organizations/` |
| `assets/materials/10-enhanced-business-gates-for-ai-governance/01-chapter-4.docx` | 11 | `/courses/ai-irb-governance-certification/part-i-foundations/enhanced-business-gates-for-ai-governance/` |
| `assets/materials/10-enhanced-business-gates-for-ai-governance/01-chapter-4.pdf` | 99 | `/courses/ai-irb-governance-certification/part-i-foundations/enhanced-business-gates-for-ai-governance/` |
| `assets/materials/12-core-ethical-principles-for-ai-development/01-chapter-5.docx` | 10 | `/courses/ai-irb-governance-certification/part-i-foundations/core-ethical-principles-for-ai-development/` |
| `assets/materials/12-core-ethical-principles-for-ai-development/01-chapter-5.pdf` | 84 | `/courses/ai-irb-governance-certification/part-i-foundations/core-ethical-principles-for-ai-development/` |
| `assets/materials/14-risk-management-for-ai-systems/01-chapter-6.docx` | 10 | `/courses/ai-irb-governance-certification/part-ii-practice/risk-management-for-ai-systems/` |
| `assets/materials/14-risk-management-for-ai-systems/01-chapter-6.pdf` | 92 | `/courses/ai-irb-governance-certification/part-ii-practice/risk-management-for-ai-systems/` |
| `assets/materials/16-ai-irb-review-process-in-practice/01-chapter-7.docx` | 10 | `/courses/ai-irb-governance-certification/part-ii-practice/ai-irb-review-process-in-practice/` |
| `assets/materials/16-ai-irb-review-process-in-practice/01-chapter-7.pdf` | 77 | `/courses/ai-irb-governance-certification/part-ii-practice/ai-irb-review-process-in-practice/` |
| `assets/materials/18-case-studies-in-ai-governance-success/01-chapter-8.docx` | 10 | `/courses/ai-irb-governance-certification/part-ii-practice/case-studies-in-ai-governance-success/` |
| `assets/materials/18-case-studies-in-ai-governance-success/01-chapter-8.pdf` | 75 | `/courses/ai-irb-governance-certification/part-ii-practice/case-studies-in-ai-governance-success/` |
| `assets/materials/20-building-organizational-capacity-for-ai-governance/01-chapter-9.docx` | 10 | `/courses/ai-irb-governance-certification/part-ii-practice/building-organizational-capacity-for-ai-governance/` |
| `assets/materials/20-building-organizational-capacity-for-ai-governance/01-chapter-9.pdf` | 80 | `/courses/ai-irb-governance-certification/part-ii-practice/building-organizational-capacity-for-ai-governance/` |
| `assets/materials/22-international-standards-and-regulations-for-ai/01-chapter-10.docx` | 10 | `/courses/ai-irb-governance-certification/part-ii-practice/international-standards-and-regulations-for-ai/` |
| `assets/materials/22-international-standards-and-regulations-for-ai/01-chapter-10.pdf` | 101 | `/courses/ai-irb-governance-certification/part-ii-practice/international-standards-and-regulations-for-ai/` |
| `assets/materials/24-operationalizing-ai-irb-frameworks/01-chapter-11.docx` | 10 | `/courses/ai-irb-governance-certification/part-iii-operations/operationalizing-ai-irb-frameworks/` |
| `assets/materials/24-operationalizing-ai-irb-frameworks/01-chapter-11.pdf` | 77 | `/courses/ai-irb-governance-certification/part-iii-operations/operationalizing-ai-irb-frameworks/` |
| `assets/materials/26-leveraging-automation-for-governance/01-chapter-12.docx` | 10 | `/courses/ai-irb-governance-certification/part-iii-operations/leveraging-automation-for-governance/` |
| `assets/materials/26-leveraging-automation-for-governance/01-chapter-12.pdf` | 92 | `/courses/ai-irb-governance-certification/part-iii-operations/leveraging-automation-for-governance/` |
| `assets/materials/28-preparing-submissions-for-ai-irb-approval/01-chapter-13.docx` | 10 | `/courses/ai-irb-governance-certification/part-iii-operations/preparing-submissions-for-ai-irb-approval/` |
| `assets/materials/28-preparing-submissions-for-ai-irb-approval/01-chapter-13.pdf` | 84 | `/courses/ai-irb-governance-certification/part-iii-operations/preparing-submissions-for-ai-irb-approval/` |
| `assets/materials/30-scaling-ai-governance-across-organizations/01-chapter-14.docx` | 10 | `/courses/ai-irb-governance-certification/part-iii-operations/scaling-ai-governance-across-organizations/` |
| `assets/materials/30-scaling-ai-governance-across-organizations/01-chapter-14.pdf` | 78 | `/courses/ai-irb-governance-certification/part-iii-operations/scaling-ai-governance-across-organizations/` |
| `assets/materials/32-building-public-trust-in-ai-systems/01-chapter-15.docx` | 10 | `/courses/ai-irb-governance-certification/part-iii-operations/building-public-trust-in-ai-systems/` |
| `assets/materials/32-building-public-trust-in-ai-systems/01-chapter-15.pdf` | 86 | `/courses/ai-irb-governance-certification/part-iii-operations/building-public-trust-in-ai-systems/` |
| `assets/materials/34-coaching-ethical-ai-leadership/01-chapter-16.docx` | 10 | `/courses/ai-irb-governance-certification/part-iv-leadership/coaching-ethical-ai-leadership/` |
| `assets/materials/34-coaching-ethical-ai-leadership/01-chapter-16.pdf` | 91 | `/courses/ai-irb-governance-certification/part-iv-leadership/coaching-ethical-ai-leadership/` |
| `assets/materials/36-ai-governance-in-emerging-markets/01-chapter-17.docx` | 10 | `/courses/ai-irb-governance-certification/part-iv-leadership/ai-governance-in-emerging-markets/` |
| `assets/materials/36-ai-governance-in-emerging-markets/01-chapter-17.pdf` | 86 | `/courses/ai-irb-governance-certification/part-iv-leadership/ai-governance-in-emerging-markets/` |
| `assets/materials/38-anticipating-the-future-of-ai-governance/01-chapter-18.docx` | 10 | `/courses/ai-irb-governance-certification/part-iv-leadership/anticipating-the-future-of-ai-governance/` |
| `assets/materials/38-anticipating-the-future-of-ai-governance/01-chapter-18.pdf` | 94 | `/courses/ai-irb-governance-certification/part-iv-leadership/anticipating-the-future-of-ai-governance/` |
| `assets/materials/40-advanced-tools-for-ai-governance/01-chapter-19.docx` | 10 | `/courses/ai-irb-governance-certification/part-iv-leadership/advanced-tools-for-ai-governance/` |
| `assets/materials/40-advanced-tools-for-ai-governance/01-chapter-19.pdf` | 83 | `/courses/ai-irb-governance-certification/part-iv-leadership/advanced-tools-for-ai-governance/` |
| `assets/materials/42-building-a-legacy-of-ethical-ai-leadership/01-chapter-20.docx` | 10 | `/courses/ai-irb-governance-certification/part-iv-leadership/building-a-legacy-of-ethical-ai-leadership/` |
| `assets/materials/42-building-a-legacy-of-ethical-ai-leadership/01-chapter-20.pdf` | 79 | `/courses/ai-irb-governance-certification/part-iv-leadership/building-a-legacy-of-ethical-ai-leadership/` |

## Cross-document links inside bodies

- All ten module-07 assignments link `../../../../assessment/SPEC.md`;
  the renderer maps this to `/assessment/`.
- No other non-asset relative links exist in item bodies (verified by the
  same scan: 10 of 10 are the SPEC link).

## How this map stays true

`site/scripts/check-site-links.mjs` (M2) crawls `dist/` and fails the
build on any broken internal link, on an item-page count that differs
from the published items in the tree, or on a briefs source copy that is
not byte-identical to `briefs/*.md`.
