# CLOSEOUT ORDER — Protocol 3 Completion + SPEC Reconciliation
## One session, everything that remains. The agent holds the state; the human answers short questions when asked.

**How to use (Bob):** open Cursor in `~/dev/curriculum`, start a fresh chat, attach this file, and say **"execute this."** That is the whole job. Everything below is for the agent.

---

## §0 — Boot (agent)

1. Read `CLAUDE.md` at the repository root. It governs you.
2. Read the two ratified orders this document orchestrates:
   - `docs/protocol-3/WORK-ORDER.md` + `ADDENDUM-1` + `ADDENDUM-2` (Protocol 3)
   - `docs/spec-reconciliation/WORK-ORDER.md` (SPEC / exo-avc reconciliation)
3. This document is itself a mandate and must be ratified before you act on it. First act: commit it verbatim to `docs/protocol-3/CLOSEOUT-ORDER.md` on branch `protocol-3/closeout-order`, open a PR titled **"Ratify Closeout Order (Protocol 3 + recon orchestration)"**, and STOP. On merge, proceed.
4. **Trust nothing in the snapshot below without verifying it.** It was accurate 2026-08-04; the repo is the truth.

**Advisory snapshot (verify in §1):** PRs #7–#13 merged. M0–M3 done; A1 capture (34 pages) done; A2 executed (`/courses/` routes, `/sops/` corpus at pinned SHA `3692389`); recon order ratified via #13 but **R1 not started** (no `spec/avc-reconciliation-r1` branch). Protocol-2 release published. Six shell repos archived. M4 (DNS) unblocked and not begun. GHL still live.

## §1 — Phase 0: Verify state, ask everything at once

Do, in order, and paste results in your first status message:

1. `git fetch --all && git log --oneline -10 main` — confirm main HEAD and merge history.
2. Confirm the Pages deployment is green by whatever means are available (gh CLI `gh run list --workflow` if authenticated; otherwise fetch the published `*.github.io` URL; otherwise ask Bob to read the Actions tab — last resort).
3. **Audit PR #12's obligations:** confirm (a) `docs/protocol-3/COPY-TRIAGE.md` exists with dispositions, (b) the ported "40+ gated SOPs" copy links `/sops/`, and (c) the corresponding `CLAIMS.md` row exists citing the enumeration at the pinned SOPs SHA. Any gap goes on the Phase-3 fix list — do not fix it yet.
4. Confirm `docs/spec-reconciliation/WORK-ORDER.md` is on main and no `spec/avc-reconciliation-r1` branch exists.
5. Run the repo verifiers (`node scripts/check-links.mjs`, `node scripts/verify-course.mjs`) on the full checkout — expect zero issues; report any deviation.

Then send Bob **one message** containing the status echo and this decision block, verbatim, and wait:

> **Four answers and I won't bother you again until a PR is ready. Defaults in brackets — reply "defaults" to accept all.**
> 1. `/master` sales page: retired in GHL yet? [If not: retire it now — the capture is merged and nothing is lost.]
> 2. Membership program: keep / park / retire? [**Park** — copy is captured; the Founding Cohort supersedes the concept in Protocol 4.5.]
> 3. Legacy mark: append to TRADEMARKS.md — *"Certified AI-SDLC Governance Professional™ — legacy designation, superseded by CGAI™; not in active use."* — yes/no? [**Yes.**]
> 4. GHL export: when we reach cutover you must export contacts, email lists, and form submissions **before** cancellation. Acknowledge now so it's on record. [Acknowledged.]

Record the answers in your working notes. They gate Phases 3 and 5.

## §2 — Phase 1: Reconciliation R1 (the big lift; fully autonomous)

Execute Phase R1 of `docs/spec-reconciliation/WORK-ORDER.md` exactly as written: clone `exochain/exochain` read-only at `86e9a029b7a62417b658b04d0def7a979e21fc8b` into `~/dev/exochain-ref` (never inside this repo), read the listed `exo-avc` sources code-first, and produce `docs/spec-reconciliation/AVC-MAPPING.md` — AVC home, field-level mapping, gap classification, the five required determinations, and the decisions-needed list with a recommendation each. Branch `spec/avc-reconciliation-r1`, PR, **STOP for ratification.** That order's fence governs this phase; where its documents and code disagree, code is truth and the disagreement is a finding.

## §3 — Phase 2: Reconciliation R2 (after R1 merges)

Execute Phase R2 per that order: amend `courses/<course>/assessment/SPEC.md` per the ratified mapping — payload profiles inside exo-avc envelopes, registry recast as substrate-origin with git transparency mirror, attestation aligned to the `llm_usage_receipt` determination, still marked proposed-normative, change history citing the mapping and pin. Branch `spec/avc-reconciliation-r2`, PR, **STOP.** On merge, state plainly in your notes: **D9 is now unblocked.**

## §4 — Phase 3: Decision-consequence PR (small, batched)

One branch, `protocol-3/closeout-dispositions`, one PR containing only:
- The TRADEMARKS.md disposition line (if Bob answered yes; append-only, one line).
- COPY-TRIAGE.md disposition-column updates recording the membership and `/master` answers.
- Any Phase-0 audit gaps: missing CLAIMS.md row (append-only, per Addendum 2 §A2.3), missing `/sops/` link.
- Housekeeping: delete fully-merged remote branches (`protocol-3/m0-work-order`, `m1-scaffold`, `m3-pages`, `m1.5-ghl-capture`, `addendum-2`, `a1-triage-a2-routes`, `spec/avc-reconciliation-order`, and the recon branches once merged). Branch deletion is not a content change and needs no ratification, but do it in this phase, not before.

PR, **STOP for ratification.** Fence for this phase: exactly the files named above, nothing else.

## §5 — Phase 4: M4 — DNS cutover (interactive; agent verifies every gate)

`docs/protocol-3/DNS-CUTOVER-RUNBOOK.md` is canonical. Your job is to feed Bob **one step at a time**, verify each with `dig` yourself before advancing, and never let two changes happen at once. Sequence:

1. Confirm deploy green and the site renders at the default Pages URL (routes spot-check: `/`, `/courses/`, one course item, `/sops/`, one SOP page, `/claims/`).
2. Bob, at the registrar: apex `A` → `185.199.108.153`, `.109.153`, `.110.153`, `.111.153`; apex `AAAA` → `2606:50c0:8000::153` through `:8003::153`; `www` `CNAME` → `aisdlc.github.io`; **remove GHL records**. One message, exact values, wait for "done."
3. Verify: `dig +short ai-sdlc.institute A` / `AAAA`, `dig +short www.ai-sdlc.institute CNAME` until answers match. Report propagation status; do not advance on partial.
4. Bob, in repo Settings → Pages: set custom domain `ai-sdlc.institute`, wait for the check, then **Enforce HTTPS** once the cert issues. Verify `https://ai-sdlc.institute` serves the site (fetch it; confirm cert; confirm `www` redirects).
5. Bob, at the opensdlc.org registrar: 301 redirect → `https://ai-sdlc.institute`. Verify with a fetch.
6. State for the record: cutover time (UTC), and that the **72-hour GHL observation window** starts now. GHL is **not** cancelled in this phase.

## §6 — Phase 5: M5 — Cutover report, then the only irreversible step

1. Write `docs/protocol-3/CUTOVER-REPORT.md`: what cut over, when, dig/HTTPS evidence, route spot-checks, the 72-hour window start, GHL export status per Bob's Phase-0 acknowledgment, and the closeout ledger (every PR # this order produced). Branch `protocol-3/m5-cutover-report`, PR, **STOP.**
2. After merge **and** after the 72-hour window **and** after Bob confirms in writing that the GHL export (contacts, lists, form submissions) is complete and stored: tell Bob GHL may be cancelled. Cancellation is Bob's click, not yours. When he confirms, append one dated line to the cutover report via a trivial PR.
3. Final message to Bob, verbatim: **"Protocol 3 is closed. D9 convenes on the reconciled spec whenever you call it. The LinkedIn post is cleared for publication."**

## §7 — Standing rules for this session

- Ratification STOPs in this order, exhaustively: closeout-order PR, R1, R2, dispositions, cutover report. Nothing else pauses for permission; M4's interactivity is verification, not permission-seeking.
- Each phase writes only within the fence of its governing order (P3 orders for Phases 3–5; recon order for Phases 1–2; this order adds only `CLOSEOUT-ORDER.md`, `CUTOVER-REPORT.md`, the single TRADEMARKS.md line, and branch deletions).
- Hard stops, unchanged from house standard: any write outside a fence; any write to `exochain/exochain`; credentials, registrar logins, spend, or cancellation actions performed by you rather than Bob; any new factual claim without a primary source at a pinned ref; any edit to merged history.
- Questions batch in PR bodies. Bob's brain is a constrained resource; spend it only at the five STOPs and the M4 gates.

*— End of closeout order —*
