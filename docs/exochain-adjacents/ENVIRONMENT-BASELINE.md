# EXOCHAIN-Adjacent Program — Environment Baseline

**Date:** 2026-08-05 (all facts below verified this date, working tree).
**Status:** proposed until the PR carrying this file is merged;
ratification precedes authority. This record establishes the working
environment for continuing three workstreams — course creation,
certification exams, and credential issuance — as EXOCHAIN-adjacent
surfaces. It grants no new authority and changes no published record.

## 1. Working environment

| Repository | Role | Branch | HEAD |
|---|---|---|---|
| `AISDLC/curriculum` | Operating repo (this one) | `claude/exochain-courses-certs-setup-njt7d5` | `d1f843f` (= `origin/main`) |
| `AISDLC/AI-SDLC-SOPs` | Normative upstream; reference immutably, never fork | `claude/exochain-courses-certs-setup-njt7d5` | `3692389` (= `origin/main`) |
| `exochain/exochain` | Credential substrate; reference at pin | `claude/exochain-courses-certs-setup-njt7d5` | `86e9a02` (= `origin/main`) |

**Pin checks (both hold):**

- `exochain/exochain` HEAD equals `PINNED_EXOCHAIN_SHA =
  86e9a029b7a62417b658b04d0def7a979e21fc8b` declared in
  [`assessment/SPEC.md`](../../assessment/SPEC.md).
- `AI-SDLC-SOPs` HEAD equals `3692389`, the SHA at which the site's
  `/sops/` corpus was ported (Closeout Order advisory snapshot,
  verified against the working tree).

Single-writer protocol applies: one agent per branch; the two upstream
checkouts are reference-only in this program until a mandate names a
change in them.

## 2. Toolchain and verification baseline

Toolchain present: node v22.22.2 / npm 10.9.7 (curriculum dependencies
installed), cargo + rustc 1.94.1, python 3.11.15.

Curriculum verifiers, full checkout (zero asset-class issues — the
full-checkout expectation of the Protocol 3 ground truth, not the
179-issue sparse baseline):

```
node scripts/verify-course.mjs
{ modules: 7, items: 60, lessons: 30, quizzes: 20, assignments: 10,
  questions: 200, options: 799, assets: 99, assetBytes: 238478360,
  status: "PASS" }

node scripts/check-links.mjs
217 relative links checked, 0 broken

node scripts/normalize-html.mjs --check
files scanned: 69, residual HTML lines: 0 — PASS
```

Credential substrate at the pin:

```
cargo check -p exochain-avc   # package name for crates/exo-avc
Finished `dev` profile — clean

cargo test -p exochain-avc
14 passed; 0 failed (unit) · 1 passed (doctest)
```

The passing suite includes the LiveSafe ceremony patterns
(`livesafe_public_output_ceremony`, `public_output_authorization`)
that SPEC §0 names as the issuance/commitment pattern library.

## 3. Workstream map

**Courses.** Canonical bodies under
`courses/ai-irb-governance-certification/modules/`; `course.json` is a
frozen Protocol-1 mirror (never "fixed"). Queued: **PR-2.5** council
chapter rewrite cross-referencing the EXOCHAIN gate runtime — the
G-12→G-0 ↔ EU-AI-Act crosswalk in
[`briefs/2026-08-02-eu-ai-act-application-status.md`](../../briefs/2026-08-02-eu-ai-act-application-status.md)
feeds it; per-gate formal definitions await council ratification.
**PR-2.6** MP3 transcription — this environment holds the full asset
checkout (99 assets, ~238 MB) it requires.

**Certification exams.** Sealed forms per SPEC §2: generated
off-repository from a superset bank; only SHA-256 commitments land
in-repo, committed before administration; production forms require
external-timestamp-authority provenance (decision D5). The open
200-question bank is practice material by design.

**Credential issuance.** SPEC R2 (2026-08-04) re-homed every `cgai/*.v1`
shape as a payload profile inside `exo-avc` envelopes;
[`docs/spec-reconciliation/AVC-MAPPING.md`](../spec-reconciliation/AVC-MAPPING.md)
records the artifact→AVC homes, findings F1–F5, and decisions **D0–D6
still awaiting council ratification**. Substrate registry is the origin
of truth; this repository may publish only the transparency mirror
described in SPEC §5.

## 4. Adjacent-surface posture

EXOCHAIN classifies surfaces (core / core runtime adapter / adjacent /
imported evidence / third-party) and requires an intake record before
adjacent-surface work — see, at the pin,
`command-base/EXOCHAIN_SURFACE_INTAKE.md`,
`demo/apps/livesafe/ADJACENT-SURFACE-INTAKE.md`, and
`docs/architecture/FORK-SIGNAL-IMMUNE-RESPONSE.md`. An intake record
carries: owner/accountable maintainer; deployment status; licensing;
allowed constitutional trust claims (explicitly bounded); core-state
access; trust-boundary statement; test/CI gate; secrets inventory;
rollback/disablement path.

Posture adopted for this program's future surfaces, restating SPEC §5
in intake terms: CGAI tooling never locally mints consent, authority,
provenance, governance outcomes, or credential validity — issuance,
receipts, revocation, and validation are substrate operations
(`issue_avc`, `create_trust_receipt`, `revoke_avc`, `validate_avc`);
git artifacts prove publication time only. No CGAI adjacent surface
exists yet and none is claimed here; when one is built, its intake
record accrues in `exochain/exochain` under that repository's
protocols.

## 5. Queue (existing mandates only; nothing new authorized)

1. PR-2.5 council chapter rewrite (crosswalk ready; gate definitions
   await ratification).
2. PR-2.6 audio transcripts (environment ready).
3. Sealed-form generation off-repo per SPEC §2; commit hashes only.
4. Council ratification: SPEC R2 posture and AVC-MAPPING decisions
   D0–D6.
5. Protocol 3 closeout gates (72-hour observation window opened
   2026-08-05T15:53:26Z; GHL export precedes any cancellation).
6. CAIP shared-IP heads-up to Tony Winter — still outstanding before
   publicizing derived works.
