# Founding Cohort — Assessment & Credential Operations (Work Order)

**Status:** proposed until the PR carrying this file is merged;
ratification precedes authority. Credential issuance is additionally
gated on **council ratification of the CGAI mechanics** (milestone C1)
— nothing in this order, once merged, authorizes issuing a credential
before that ratification exists.

**Objective:** take the AI-IRB Governance Certification™ course from
*studyable* (its current, published state) to *examinable and
credentialable* for a founding cohort of real candidates, per
[`assessment/SPEC.md`](../../assessment/SPEC.md) on the `exo-avc`
substrate at `PINNED_EXOCHAIN_SHA = 86e9a02…`. Environment
prerequisites are recorded in
[`docs/exochain-adjacents/ENVIRONMENT-BASELINE.md`](../exochain-adjacents/ENVIRONMENT-BASELINE.md).

## 1. Ground truth (verified 2026-08-05; the repo is the truth)

- SPEC is R2 (2026-08-04), proposed-normative: every `cgai/*.v1` shape
  is a payload profile bound into exo-avc envelopes. Field homes:
  [`docs/spec-reconciliation/AVC-MAPPING.md`](../spec-reconciliation/AVC-MAPPING.md);
  its decisions **D0–D6 are unratified**.
- The 200-question in-repo bank is open practice material by design
  (SPEC §2). No sealed scored form exists yet. Module 07 carries the
  ten public council essay prompts used for graded essays (SPEC §3).
- `exochain-avc` compiles and its suite passes at the pin (14 unit +
  1 doctest), including the LiveSafe ceremony patterns SPEC §0 reuses.
- No Institute issuer DID, no candidate DIDs, no signing keys, no
  running registry, and no issuance tooling exist. Nothing here is
  operational today; this order is the path to operational.

## 2. Hard constraints (restating standing doctrine; none new)

- The open bank stays open. Scored form **content never enters this
  repository** — hashes, windows, and dispositions only (SPEC §2).
- The substrate registry is the origin of truth for issuance,
  receipts, revocation, validation. This repository publishes only the
  transparency mirror of SPEC §5, append-only, corrected by later
  entries.
- Signing keys and candidate private keys are never committed, logged,
  or transmitted to the agent. Key custody is Bob's (STOP item).
- Issuance tooling that touches EXOCHAIN is an **adjacent surface**:
  it lands in `exochain/exochain` behind an adjacent-surface intake
  record under that repository's protocols; it makes no constitutional
  trust claims of its own.
- Immutables stand: `briefs/`, `CLAIMS.md`, course bodies,
  `course.json`, published records. ™ marks per `TRADEMARKS.md`.
- Claims discipline: any public statement about the cohort, pass
  rates, or credentials gets a `CLAIMS.md` row or is not made.

## 3. Milestones

Proceed without pausing between green milestones; STOPs are marked.

- **C0 — Ratify this order.** Merge of the PR carrying this file.
  STOP until merged.
- **C1 — Ratification package (council; STOP).** Deliverable
  `docs/cohort-1/RATIFICATION-PACKAGE.md`: one page per decision —
  SPEC R2 posture; AVC-MAPPING D0–D6 with recommendations; the §3 pass
  line (14/20, no dimension at 0); rubric version tag. Council
  ratifies by merging the package PR and tagging the ratified SPEC.
  Credentials cannot issue before this gate.
- **C2 — Identity & keys (Bob executes, agent documents; STOP on
  custody).** Institute issuer DID + signing keypair generated
  off-repo per a written ceremony doc; public key committed to the
  mirror. Candidate enrollment procedure: each cohort member generates
  their EXO DID/keypair client-side; the roster maps DID → enrollment
  receipt, no personal data beyond what the member consents to
  publish. Deliverables: `docs/cohort-1/KEY-CEREMONY.md`,
  `assessment/registry/` mirror layout (IDs, hashes, timestamps only).
- **C3 — Issuance tooling (adjacent surface, exochain repo).** A small
  Rust CLI (working name `cgai-ceremony`) as a crate/tool in
  `exochain/exochain`, wrapping `exochain-avc` at the pin:
  `sealed-form commit`, `attestation record`, `grading record`,
  `credential issue`, `revoke`, `validate` — canonical profile bytes →
  SHA-256 → receipt/credential, per AVC-MAPPING §4.5 ceremony
  patterns. Ships with its adjacent-surface intake record (owner,
  trust boundary: the CLI mints nothing locally; the registry
  adjudicates). Acceptance: fixture round-trip — commit a fixture
  form hash, record fixture attestation + grading, issue a fixture
  credential, `validate_avc` returns Allow; suite green in CI.
- **C4 — Sealed form generation (off-repo).** Superset bank curated
  off-repo (seeded from, but not equal to, the open bank). Form
  generator emits a canonical form document; its SHA-256 is committed
  pre-administration as a `cgai/sealed-form.v1` profile bound into a
  trust receipt with `ExternalTimestampAuthority` provenance (D5).
  Deliverable in-repo: the commitment row (hash, window, item count,
  disposition `sealed`) in the mirror. STOP: TSA provider choice and
  exam window dates are Bob's.
- **C5 — Cohort administration.** Enrollment closes; candidates sit
  the sealed objective form inside its window and submit essays
  against the Module 07 prompts; every submission is hashed and bound
  to a candidate-signed `cgai/attestation.v1` (AI-assistance
  disclosure included — assistance is permitted, undisclosed
  assistance is not). Grading per SPEC §3: council graders, D1–D5
  rubric, anchor-essay calibration before cohort scoring; every
  grading emits a `cgai/grading.v1` receipt. Delivery platform for
  forms/submissions is an open decision (§4).
- **C6 — Issuance & mirror.** For each pass decision: issue the
  `AutonomousVolitionCredential` (Institute `issuer_did`, candidate
  `subject_did`, version-bound via `policy_refs` to the ratified
  course + rubric tags). Publish mirror rows: credential IDs,
  issuance timestamps, receipt IDs, form commitments + dispositions.
  Publish a verification page telling anyone how to run
  `validate_avc` against the registry — and stating plainly what the
  git mirror alone cannot prove (SPEC §5). Post-issuance, the §4
  revocation/appeal process (14-day timelock, 30-day appeal) is live.

## 4. Open decisions (batched for Bob; defaults in brackets)

1. Registry deployment for the cohort: durable single-node state
   operated by the Institute, or a hosted node? [Single-node durable
   state; revisit at scale.]
2. TSA provider for D5 external timestamps. [Any RFC 3161 authority;
   record choice in KEY-CEREMONY.md.]
3. Exam delivery/submission channel (portal, email, or repo-external
   form service). [Decide at C4; nothing in-repo.]
4. Cohort size, enrollment close, and exam window dates. [Bob's
   calendar; recorded in the mirror at C4.]
5. Whether cohort completion also confers the "Founding Cohort"
   designation referenced in the Closeout Order (Protocol 4.5
   concept). [Defer to council at C1.]

## 5. PR protocol and autonomy (unchanged, restated)

Branch per milestone (`cohort-1/cN-slug`), one milestone per PR after
C0. PR body: Scope / Verification (paste outputs) / Findings /
Out-of-scope diffs: none. Contributor authors;
`github@ai-sdlc.institute` ratifies by merge. exochain-side work (C3)
follows that repository's protocols and PR review. Hard STOPs: key
custody, spending (TSA, hosting), dates, anything touching an
immutable, any new public factual claim.
