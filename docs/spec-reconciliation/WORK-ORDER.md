# WORK ORDER — SPEC / EXO-AVC RECONCILIATION
## Pre-D9 alignment of the CGAI assessment specification with the substrate's native credential system

**Status:** Proposed. Takes effect on merge of the PR that commits this document to `docs/spec-reconciliation/WORK-ORDER.md`, under institutional ratification. This mandate is independent of Protocol 3 and may run in parallel with it — the write fences are disjoint by construction (§2).

**Rationale (recorded):** `assessment/SPEC.md` was drafted as a free-standing artifact family (`cgai/attestation.v1`, `cgai/sealed-form.v1`, `cgai/grading.v1`, an append-only revocation log, a git-anchored registry). The substrate at `exochain/exochain` already implements a production credential system in `crates/exo-avc` — credentials, receipts, a registry, revocation, delegation, validation, and LLM-usage receipts — with at least one application running a public-output ceremony through it. Freezing SPEC.md as written at D9 would ratify a parallel credential system beside the native one. This order reconciles first. **D9 convenes only after R2 merges.**

---

### §1 — Ground truth and precedence

- **Substrate reference (read-only):** `exochain/exochain` at pinned commit:

```
PINNED_EXOCHAIN_SHA = 86e9a029b7a62417b658b04d0def7a979e21fc8b
```

  Obtain by shallow clone into a sibling directory **outside** the curriculum repository (e.g. `~/dev/exochain-ref`):

  ```
  git clone --filter=blob:none https://github.com/exochain/exochain ~/dev/exochain-ref
  git -C ~/dev/exochain-ref checkout 86e9a029b7a62417b658b04d0def7a979e21fc8b
  ```

- **Primary sources, in order of authority:**
  1. Code: `crates/exo-avc/src/` — `lib.rs`, `credential.rs`, `receipt.rs`, `registry.rs`, `revocation.rs`, `delegation.rs`, `validation.rs`, `llm_usage_receipt.rs`, `public_output_authorization.rs`; and `livesafe_public_output_ceremony.rs` as the worked production example of a ceremony built on AVC.
  2. Intent documents: `EXOCHAIN_AVC_Rust_PRD.md`, `AVC_MISSION_ECONOMICS_COMPACT.md`, and AVC-relevant sections of the specification PDF.
  3. **Where code and documents disagree, code is truth and the disagreement is recorded in the mapping as a finding.** Do not resolve such conflicts by editing either side.

- **Subject of amendment:** `courses/<course>/assessment/SPEC.md`, where `<course>` is the single existing course directory under `courses/`. Resolve the actual path from the working tree; do not assume it.

### §2 — Write fence

Writable, exhaustively:
- `docs/spec-reconciliation/**` (this order, and R1's mapping deliverable)
- `courses/<course>/assessment/SPEC.md` — **in Phase R2 only**

Everything else is out of mandate. Explicitly out: all Protocol 3 surfaces (`site/`, `.github/workflows/`, `docs/protocol-3/`), all course modules and briefs, `CLAIMS.md`, and the `exochain` repository itself — **no writes, branches, issues, or PRs against `exochain/exochain` under this mandate.** Candidate upstream changes are recorded as findings (§3), not enacted.

### §3 — Phase R1: Mapping (analysis only; SPEC.md untouched)

Branch: `spec/avc-reconciliation-r1`. Deliverable: `docs/spec-reconciliation/AVC-MAPPING.md`.

For **each** normative artifact and mechanism in SPEC.md — the attestation schema, the AI-assistance disclosure enum, sealed-form commitments, the grading manifest, pass thresholds and rubric binding, issuance, version-binding and supersession, revocation and appeal, the public registry, and the verification surface — the mapping records:

1. **AVC home:** the `exo-avc` type/struct/flow that natively carries it, cited by file and item name at the pinned SHA.
2. **Field-level mapping:** SPEC field → AVC field/envelope location, one row per field. Where SPEC semantics ride inside an AVC payload, say so and name the payload profile.
3. **Gaps:** SPEC requirements with no natural AVC carrier. Classify each: (a) fits as payload-profile content without substrate change; (b) would want an upstream AVC change — **record as a finding, do not file it**; (c) SPEC requirement that AVC machinery renders unnecessary — candidate for retirement in R2.
4. **Specific determinations required, at minimum:**
   - whether SPEC §1's AI-assistance attestation is carried as an `llm_usage_receipt` chain, and the exact correspondence of the disclosure enum to that receipt's fields;
   - how sealed-form SHA-256 commitments map to AVC receipt/commitment structures, preserving the commit-before-administration property;
   - how the git registry demotes to a transparency **mirror** of the AVC registry: what is mirrored, in what format, and what the mirror can and cannot prove on its own;
   - how revocation/appeal timelines in SPEC map to `revocation.rs` semantics, and whether version-supersession uses revocation, delegation, or a distinct mechanism;
   - what the LiveSafe ceremony demonstrates about assembling a multi-step attested process on AVC, and which of its patterns CGAI issuance should reuse.
5. **Decisions-needed list:** judgment calls for ratification, stated as options with a recommendation each.

R1 ends in a PR containing the mapping and nothing else. **STOP for institutional ratification.** Batch all questions in the PR body.

### §4 — Phase R2: Amendment (after R1 merges)

Branch: `spec/avc-reconciliation-r2`. Deliverable: amended `courses/<course>/assessment/SPEC.md`.

- Recast `cgai/*` artifacts as **payload profiles within exo-avc envelopes**, per the ratified mapping. Semantic content — rubric dimensions, thresholds, commitment discipline, disclosure requirements, appeal windows — is preserved unless the ratified mapping retired it; this is a re-homing, not a redesign.
- Rewrite the registry section: substrate registry as origin, git mirror as transparency layer, with the mirror's evidentiary limits stated plainly.
- Align the AI-assistance attestation with the ratified `llm_usage_receipt` determination.
- SPEC.md remains marked **proposed-normative**. Its change history records this amendment and cites `AVC-MAPPING.md` and `PINNED_EXOCHAIN_SHA`.
- Verification in the PR body: the R2 diff touches only `courses/<course>/assessment/SPEC.md`; every normative artifact in the amended SPEC appears in the ratified mapping; no orphan `cgai/*` format remains that claims independent (non-AVC) normative force.

R2 ends in a PR. **STOP for institutional ratification.**

### §5 — Gate

**D9 convenes on the reconciled SPEC or not at all.** The council freezes what R2 produced. If R1 findings make R2 inadvisable, that is itself a finding for ratification — halting is in-mandate; freezing the unreconciled SPEC is not.

### §6 — Autonomy contract

As house standard: no permission-seeking between the phase boundaries; exactly two STOPs (end of R1, end of R2); questions batched in PR bodies. Hard stops beyond the fence: any write to `exochain/exochain`; any edit outside §2's list; any new factual claim about the substrate not citable to the pinned tree.

*— End of work order —*
