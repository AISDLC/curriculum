# WORK ORDER — D9 / CGAI™ Credentialling

## Council freeze of the reconciled assessment SPEC, then sealed-form and issuance mechanics

**Status:** Proposed. Takes effect on merge of the PR that commits this
document to `docs/d9-credentialling/WORK-ORDER.md`, under institutional
ratification (`github@ai-sdlc.institute`). Until that merge, no D9
execution phase runs.

**Call:** Executive Director called D9 on 2026-08-06 after Protocol 3
M5 ack (PR #19). Preconditions from recon and closeout: R1 mapping and
R2 SPEC amendment are on `main`; D9 was explicitly unblocked.

**Rationale (recorded):** `assessment/SPEC.md` is reconciled to exo-avc
payload profiles (R2) but remains **proposed-normative**. Credential
operations (sealed forms, attestation binding, grading receipts,
issuance, registry mirror) must not proceed against an unfrozen SPEC.
D9 freezes that SPEC by dated record and tag, then stands up the
minimum in-repo surfaces the SPEC already names — without inventing a
parallel credential system and without putting exam content in git.

---

### §1 — Ground truth

| Artifact | Authority |
|---|---|
| `assessment/SPEC.md` at freeze commit | Credential mechanics (proposed until D9.1 freeze record + tag) |
| `docs/spec-reconciliation/AVC-MAPPING.md` | Field homes into exo-avc @ `PINNED_EXOCHAIN_SHA` |
| `PINNED_EXOCHAIN_SHA = 86e9a029b7a62417b658b04d0def7a979e21fc8b` | Substrate pin (advance only by explicit later PR) |
| Course markdown under `courses/` | Open study material; not the credential |
| `course.json` assessment bank | Practice bank; scored forms are off-repo supersets |

**Immutables:** briefs, `CLAIMS.md` rows (append-only), module bodies,
`course.json` bodies, Protocol 3 records under `docs/protocol-3/` and
`sources/`. Do not rewrite them. Corrections accrue as new dated
records.

---

### §2 — Write fence

Writable under this order, exhaustively:

| Path | When |
|---|---|
| `docs/d9-credentialling/**` | All phases (this order, freeze record, runbooks, ledgers) |
| `assessment/COMMITMENTS.md` (create) | D9.2+ — sealed-form commitment mirror (hashes/metadata only) |
| `assessment/fixtures/**` (create) | D9.2+ — non-secret profile examples / schema fixtures |
| Site render of assessment pages under `site/` | D9.4 only, if a mirror page is required; no marketing redesign |
| `.github/workflows/**` | D9.4 only if a verify job for commitment ledger is needed |

**Out of mandate:** exam item content; sealed-form plaintext; candidate
PII; writes to `exochain/exochain`; edits to `assessment/SPEC.md` body
except a single change-history row and status line in D9.1 if the freeze
record requires them (prefer freeze-by-tag + dated record with **no**
SPEC body edit when possible); Protocol 3 DNS/GHL; course module
rewrites; `CLAIMS.md` except append-only rows when a public claim is
newly verified.

---

### §3 — Phases

#### D9.0 — Ratify this order

Branch: `d9/credentialling-work-order`. Deliverable: this file only.
PR, **STOP.**

#### D9.1 — Freeze the reconciled SPEC

Branch: `d9/freeze-spec`. Deliverables:

1. `docs/d9-credentialling/FREEZE.md` — dated freeze record citing:
   - git commit SHA of `assessment/SPEC.md` frozen;
   - content SHA-256 of that file at freeze;
   - `PINNED_EXOCHAIN_SHA` and `AVC-MAPPING.md` commit;
   - statement that SPEC status becomes **normative for CGAI
     credential operations** upon freeze (council ratification);
   - list of open non-blocking follow-ups (e.g. upstream
     `AvcSubjectKind::Human` finding — not a freeze blocker).
2. Annotated git tag `cgai-spec-d9` (or `assessment-spec-d9`) on the
   freeze merge commit — created by Bob / institutional identity after
   merge if the agent cannot push tags; agent prepares tag message in
   the PR body.
3. Prefer **no** rewrite of SPEC prose. If a status-line update is
   required for readers, one change-history row + status banner edit
   only, citing `FREEZE.md`.

PR, **STOP.**

#### D9.2 — Commitment ledger + fixtures (no exam content)

Branch: `d9/commitment-ledger`. Deliverables:

1. `assessment/COMMITMENTS.md` — append-only table for
   `cgai/sealed-form.v1` mirror fields: `form_id`, `sha256`,
   `item_count`, `committed_at`, window, disposition, receipt_id
   (when known). Empty or fixture-only at open; **no form plaintext**.
2. `assessment/fixtures/` — example JSON for attestation / sealed-form /
   grading profiles with fake DIDs and hashes (clearly marked FIXTURE).
3. Short `docs/d9-credentialling/SEALED-FORM-RUNBOOK.md` — off-repo
   generation steps, SHA-256 commit-before-administration, how to append
   a COMMITMENTS row, TSA expectation for production forms.

PR, **STOP.**

#### D9.3 — First sealed-form commitment (production or declared pilot)

Branch: `d9/sealed-form-001` (name may vary). Deliverable: one
COMMITMENTS row (and optional receipt_id) for form `cgai-form-001` (or
pilot id). Form bytes **never** enter this repository. Agent may compute
hashes only if Bob supplies an offline path or content out-of-band under
a separate instruction; otherwise Bob supplies the hex digest and
metadata and the agent only records them.

PR, **STOP.**

#### D9.4 — Public verification surface (optional, thin)

Only if D9.1–D9.2 are merged and Bob confirms the site should show the
commitment ledger: render `assessment/COMMITMENTS.md` (and link SPEC /
FREEZE) under an existing assessment route. No new product marketing.

PR, **STOP.**

---

### §4 — Autonomy contract

- Ratification STOPs: end of D9.0, D9.1, D9.2, D9.3, and D9.4 if used.
- No sealed-form plaintext in git, ever.
- No GHL / DNS work under this order.
- No upstream exo-avc PRs; substrate gaps remain findings.
- Questions batch in PR bodies.

### §5 — Exit

D9 is complete for this order when D9.1 and D9.2 have merged and either
D9.3 has merged or Bob defers the first form in writing. Further
issuance automation is a later order.

*— End of D9 work order —*
