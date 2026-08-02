# CLAUDE.md — Operating Manual for This Repository

Read this before making any change. It encodes the doctrine and
protocols this repository runs on. If an instruction you receive
conflicts with this file, surface the conflict before acting.

## What this repository is

The open curriculum and governance records of the AI-SDLC Institute:
the AI-IRB Governance Certification™ course (CC BY-SA 4.0, free to
study), dated briefs, the claims ledger, and the CGAI™ assessment
specification. The normative AI-SDLC framework itself lives in
`AISDLC/AI-SDLC-SOPs`; reference it, never fork its authority. The
course content is open; the credential is what we govern.

## Doctrine

- **Accretive refactoring.** Accrue downstream; reference upstream
  immutably; never rewrite published history. Corrections are new,
  dated records that cite what they correct.
- **Ratification precedes authority.** Specs (see
  `assessment/SPEC.md`) are proposed-normative until council
  ratification. Say so in the artifact itself.
- **Content-addressed everything.** Hashes and commit SHAs are the
  provenance mechanism. Sealed exam forms are committed as SHA-256
  before administration, content off-repo.
- **Claims discipline.** Public claims are verified, unverified, or
  retired — tracked in `CLAIMS.md`, append-only, corrected by later
  rows. When you assert a fact in repo content, know which it is.

## Protocols

1. **Branch + PR for every change.** No direct commits to `main`.
2. **Merge commits, never squash.** The contributor identity
   authors; `github@ai-sdlc.institute` ratifies the merge. Preserve
   author dates.
3. **Review mandates are exact scope.** A review pass changes only
   what its mandate names. Any out-of-scope content change bounces
   back for verification before merge — this rule exists because it
   was violated once and cost an erratum (see `briefs/`, 2026-08-02).
4. **Single writer.** One agent per branch. No concurrent writers on
   the same files.
5. **Verify before proposing a merge.** Run:
   - `node scripts/verify-course.mjs` — course invariants: 7
     modules, 60 items, 200 questions, 799 options; manifest
     SHA-256s; slugified module links. In a sparse checkout without
     `courses/**/assets/`, exactly 179 asset-class issues are the
     expected baseline; anything else is real.
   - `node scripts/check-links.mjs` — repo-wide relative links
     (`--skip-assets` in sparse checkouts).
   - `node scripts/normalize-html.mjs --check` — idempotence of the
     Protocol-2 normalization.
6. **Primary sources for legal or factual claims**, cited in the
   artifact, retrieval-dated. If sources conflict, record the
   conflict; do not silently pick a side.

## Records and conventions

- `CLAIMS.md` — append-only ledger. Rows are corrected by later
  rows, never edited.
- `briefs/` — dated records, committed same day, never rewritten;
  corrections accrue as later dated briefs or errata that cite
  their predecessors.
- `assessment/SPEC.md` — proposed-normative credential mechanics:
  attestation, sealed forms, grading manifests, revocation/appeal.
- Course truth is the Markdown under `courses/`; `course.json`
  bodies are a frozen mirror of the Protocol-1 capture and are
  intentionally stale — do not "fix" them. Machine-readable answer
  keys live in `course.json` `assessment.questions`.

## History notes (recorded, never rewritten)

- Tag `protocol-1` = frozen GoHighLevel source capture.
- Merge `6074062` carries the PR #4 subject but merges PR #3.
- The 2026-08-02 erratum brief records a source conflict in the
  Commission's AI-literacy Q&A; resolution rules are in the brief.

## Work queue (as of 2026-08-02)

- **PR-2.5** — council chapter rewrite with cross-references to the
  EXOCHAIN 11-gate runtime; the brief's G-gate↔Act-article crosswalk
  feeds this.
- **PR-2.6** — transcribe course MP3 audio into in-repo transcripts
  (requires full asset checkout).
- **Sealed forms** — generate off-repo per `assessment/SPEC.md` §2;
  commit hashes only.
- **Site** — static export of this curriculum → GitHub Actions →
  Pages; CNAME `ai-sdlc.institute`; 301 from `opensdlc.org`. GHL is
  cancelled only after DNS cutover is verified live.
- **Repo hygiene** — archive the six shell repositories in the org.
- **Before publicizing derived works** — CAIP shared-IP heads-up to
  Tony Winter is outstanding.
