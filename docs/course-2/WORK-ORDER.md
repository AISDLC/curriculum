# Course 2 — SOP Corpus Course (Work Order)

**Status:** proposed until the PR carrying this file is merged;
ratification precedes authority. This is the "future protocol's
mandate" that Protocol 3 Addendum 2 (A2.1) explicitly deferred when it
ruled "Course 2 ships structure, not content."

**Objective:** derive a second published course for ai-sdlc.institute
from the 40-SOP corpus in `AISDLC/AI-SDLC-SOPs`, using the draft
teaching material already present upstream (`lessons/`,
`lesson-plans/` — 40 of each), remediated and restructured under this
repository's doctrine: accrue downstream, cite upstream immutably at a
pinned SHA, never fork the SOPs' normative authority.

## 1. Ground truth (verified 2026-08-05)

- Upstream pin: `PINNED_SOPS_SHA = 3692389…` — the same SHA the site's
  `/sops/` corpus renders. HEAD of the upstream checkout equals the
  pin (see
  [`docs/exochain-adjacents/ENVIRONMENT-BASELINE.md`](../exochain-adjacents/ENVIRONMENT-BASELINE.md)).
- Upstream teaching material is draft-grade with systematic,
  scriptable extraction defects, sampled 2026-08-05: learning
  objectives duplicating preambles verbatim; broken sentences
  ("Applies to. Includes focus areas such as Applies To and
  Exclusions."); empty "Key Definitions" sections; leaked citation
  markers (`【F:sops/…†Lnn-Lnn】`) in prose. The files self-describe as
  "Lesson Plan Draft".
- The site is already multi-course by structure (`/courses/` index;
  A2.1). Rendering course 2 is barred until this order is ratified
  and its content milestones are green.
- The SOP series taxonomy (upstream `README.md`): 1000 program
  management / core SDLC; 1100 training & knowledge transfer; 1200
  development, QA, deployment; 1300 ethical oversight; 2000 quality
  records & audit.

## 2. Hard constraints

- `AISDLC/AI-SDLC-SOPs` is **read-only reference**. This mandate
  authorizes no writes to it of any kind. Defects found upstream are
  recorded as findings for a separately mandated upstream PR, never
  silently fixed in-place, never silently worked around without a
  record.
- Course-2 content lives under `courses/<course-2-slug>/` in this
  repository, in the same frontmattered-Markdown shape course 1 uses,
  and cites each source SOP by repository, pinned SHA, and path.
- **License gate:** before any derived content lands, read the
  upstream `LICENSE` at the pin and record in the first content PR
  whether and how derivation + CC BY-SA 4.0 publication is permitted,
  with attribution rendered per its terms. If unclear — STOP, raise,
  do not proceed (A2.2 discipline).
- **Publication gate:** the CAIP shared-IP heads-up to Tony Winter is
  recorded as outstanding *before publicizing derived works*. Drafting
  in-repo may proceed; **rendering course 2 on the public site may
  not** until that heads-up is recorded as sent (a dated brief).
- Existing verifiers must stay green; course-1 invariants
  (7/60/200/799) are untouched by this order. Course-2 gets its own
  manifest and its own verifier additions rather than loosening
  course 1's.
- No new public factual claims without a `CLAIMS.md` row.

## 3. Milestones

- **S0 — Ratify this order.** Merge of the PR carrying this file.
  STOP until merged.
- **S1 — Remediation pipeline + content map.**
  `scripts/import-sop-course.mjs`: reads the pinned upstream tree
  (build-side fetch, `.sops-src/` pattern from A2.2 — upstream files
  are never committed here), strips leaked citation markers, drops
  empty boilerplate sections, and emits per-SOP draft items with
  frontmatter + source citations. Deliverable
  `docs/course-2/CONTENT-MAP.md`: every SOP → module/item mapping
  (modules follow the series taxonomy), plus a defect ledger of
  everything the script had to repair, as findings for upstream.
  Acceptance: script idempotent; map covers all 40 SOPs; license gate
  recorded.
- **S2 — Module drafts.** Generated drafts human-edited into real
  lessons (objectives that aren't preamble copies; definitions filled
  from the SOP body; activities kept where sound). Committed under
  `courses/<course-2-slug>/modules/` with `visibility: "draft"`.
  Acceptance: course-2 verifier passes (item counts match
  CONTENT-MAP; links green); course-1 invariants unchanged.
- **S3 — Editorial pass & publish flags (council; STOP).** Council
  reviews module drafts; items flip to `visibility: "published"` only
  by council-ratified PR merge.
- **S4 — Site rendering.** Only after S3 and the CAIP publication
  gate: course 2 renders under `/courses/<course-2-slug>/` through the
  existing multi-course structure. Site work re-enters the Protocol-3
  write fence (`site/` only) under a short addendum PR. Acceptance:
  A2.4-style count verification for course 2; sitewide links green.
- **S5 — Assessment decision (council; STOP).** Whether course 2
  carries its own credential, extends CGAI™, or ships un-assessed at
  v1. If credentialed: it reuses the Cohort-1 rails
  ([`docs/cohort-1/WORK-ORDER.md`](../cohort-1/WORK-ORDER.md)) —
  sealed forms, attestation, grading, exo-avc issuance — with its own
  bank and rubric, as a later order. Nothing here presumes the answer.

## 4. Sequencing note

Cohort-1 operations outrank this order for agent time: the founding
cohort is waiting on testing and issuance, and S5 depends on those
rails existing anyway. S1 is cheap and parallelizable; S2 editorial
work is the long pole and can proceed behind cohort milestones.

## 5. PR protocol and autonomy (unchanged, restated)

Branch per milestone (`course-2/sN-slug`), one milestone per PR after
S0 (S1+S2 may share one PR if S1 finishes clean). PR body: Scope /
Verification (paste outputs) / Findings / Out-of-scope diffs: none.
Contributor authors; `github@ai-sdlc.institute` ratifies by merge.
Hard STOPs: license-gate ambiguity, the CAIP publication gate,
council editorial and assessment decisions, any upstream write, any
new public claim.
