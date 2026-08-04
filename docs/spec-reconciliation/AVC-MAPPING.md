# AVC Mapping — CGAI Assessment SPEC ↔ exo-avc

**Phase:** R1 (analysis only; `assessment/SPEC.md` untouched).  
**Pin:** `PINNED_EXOCHAIN_SHA = 86e9a029b7a62417b658b04d0def7a979e21fc8b` (`exochain/exochain`).  
**SPEC subject (resolved from working tree):** [`assessment/SPEC.md`](../../assessment/SPEC.md) — not under `courses/<slug>/`.  
**Code authority:** where code and intent docs disagree, code is truth; disagreements are findings below.  
**Status of this mapping:** proposed until the PR that carries it merges.

---

## 0. Architecture recommendation (summary)

Recast every `cgai/*.v1` JSON shape as a **payload profile**: canonical bytes (JSON or CBOR) whose **content hash** is bound into an exo-avc envelope — typically an `AutonomousVolitionCredential` at issuance and/or an `AvcTrustReceipt` (with optional `AvcTrustReceiptEvidence`) at each process step. The substrate registry (`AvcRegistryRead` / `AvcRegistryWrite`) is the origin of truth; any git artifact in this curriculum repo is a **transparency mirror** only.

Do **not** treat SPEC §1's AI-assistance disclosure enum as a direct synonym of `LlmUsageEvidence`. LYNK receipts record machine-measurable provider usage; candidate honesty attestation is a separate signed profile that may *optionally* be accompanied by a LYNK chain when tools emit it.

---

## 1. Artifact → AVC home

| SPEC artifact / mechanism | AVC home (file · item @ pin) | Envelope role |
|---|---|---|
| Credential issuance (implied by SPEC §§1–4) | `credential.rs` · `AutonomousVolitionCredential`, `AvcDraft`, `issue_avc` | Issued AVC: Institute = `issuer_did` / `principal_did`; candidate = `subject_did` (+ optional `holder_did`) |
| §1 Disclosure attestation `cgai/attestation.v1` | Payload profile; bound via `receipt.rs` · `AvcTrustReceiptEvidence.action_commitment_hash` and/or credential `delegated_intent.intent_id` / `policy_refs` | Candidate-signed attestation bytes → hash → receipt/credential binding |
| §1 AI-assistance disclosure (honesty) | **Not** native `llm_usage_receipt.rs` fields; see §4.1 | Profile field `ai_assistance.{level,disclosure}` |
| §1 Optional machine usage evidence | `llm_usage_receipt.rs` · `LlmUsageEvidence`, `LlmUsageEvidenceEnvelope`; receipt field `llm_usage_evidence_hash`; action name `AVC_LLM_USAGE_ACTION_NAME` in `validation.rs` | Supplement when LYNK events exist |
| §2 Sealed-form `cgai/sealed-form.v1` | Commitment pattern from `livesafe_public_output_ceremony.rs` (evidence hash → ceremony intent) + `receipt.rs` (`action_commitment_hash`, `external_timestamp_proof`, `timestamp_provenance`) | Pre-administration commitment receipt (or narrow AVC) carrying form SHA-256 |
| §3 Grading manifest `cgai/grading.v1` | Payload profile; `create_trust_receipt` / `create_trust_receipt_with_evidence` in `receipt.rs` | Grading bytes → hash → trust receipt; `receipt` field becomes `receipt_id` |
| §3 Pass thresholds / rubric binding | Payload profile only (no AVC type) | Remain normative content inside grading profile + `policy_refs` to SPEC tag |
| §3 Consistency controls (anchor essays, 5% re-grade) | Process profile (off-envelope governance); decisions receipted | Receipts for recalibration / re-grade outcomes |
| §4 Revocation | `revocation.rs` · `AvcRevocation`, `revoke_avc`, `AvcRevocationReason` | Substrate revocation record |
| §4 Appeal / 14-day timelock / 30-day window | **No native fields** in `revocation.rs` | Process profile + receipted intermediate decisions (gap class a) |
| §4 Version-binding & supersession | Credential `delegated_intent` / `policy_refs` for version tags; `AvcRevocationReason::Superseded` exists but SPEC forbids treating supersession as invalidation | Prefer new AVC naming versions; do not revoke for supersession alone |
| §4 Public append-only revocation log | `registry.rs` · durable `AvcRegistryDurableState` (credentials, revocations, receipts) | Origin; git mirror lists hashes/reasons only |
| Verification surface | `validation.rs` · `validate_avc`, `AvcValidationRequest`, `AvcDecision` | Anyone with registry + credential verifies Allow/Deny |
| Worked multi-step ceremony | `livesafe_public_output_ceremony.rs` · `issue_livesafe_public_output_credential_ceremony`; `public_output_authorization.rs` | Pattern library for CGAI issuance (see §4.5) |

---

## 2. Field-level mappings

### 2.1 `cgai/attestation.v1` → profile + envelope

| SPEC field | AVC / profile location | Notes |
|---|---|---|
| `$id` | Profile constant `cgai/attestation.v1` (payload, not AVC schema_version) | AVC `schema_version` stays `AVC_SCHEMA_VERSION` (u16 = 1 @ pin) |
| `candidate_key` | `subject_did` / `holder_did` (`Did`) | SPEC's "0dentity" public key → EXO DID; exact DID method is a decision (D1) |
| `course_version.tag` | Profile; also `policy_refs` / purpose string on issued credential | |
| `course_version.commit` | Profile (hex); optionally `Hash256` if length-32 | SPEC allows sha-1\|sha-256 — pin recommendation: sha-256 only in R2 |
| `submission_sha256` | Profile; mirror as `Hash256` in receipt `action_commitment_hash` preimage | |
| `ai_assistance.level` | Profile enum (unchanged semantics) | **Not** a `LlmUsageEvidence` field |
| `ai_assistance.disclosure` | Profile free text | |
| `statements[]` | Profile | |
| `signature` | Candidate signature over profile bytes (domain-tagged in R2) | Distinct from AVC issuer signature |
| `signed_at` | Profile timestamp; AVC envelopes use caller-supplied `Timestamp` (no wall clock in crate) | |

### 2.2 `cgai/sealed-form.v1` → commitment receipt / ceremony-style intent

| SPEC field | AVC / profile location | Notes |
|---|---|---|
| `$id` | Profile `cgai/sealed-form.v1` | |
| `form_id` | Profile string; optionally intent purpose | |
| `sha256` | Opaque 32-byte commitment (LiveSafe carries `sha256:` evidence) | AVC structure hashes are BLAKE3; **content** commitments may remain SHA-256 (finding F2) |
| `generated_from.bank_version` | Profile | |
| `item_count` | Profile | |
| `committed_at` | Receipt `created_at` + recommended `ExternalTimestampAuthority` provenance | Proves commit-before-administration when TSA binds evidence subject |
| `window.opens/closes` | Profile; enforcement is process (validation `now` compared by caller) | |
| `disposition` | Profile enum; retirement may add `AvcRevocation` with `Other("sealed-form-leak")` or PolicyViolation | |

**Commit-before-administration:** reuse LiveSafe pattern — bind `form.sha256` into a signed intent/commitment **before** first sitting; emit `AvcTrustReceipt` with `action_commitment_hash` and preferably `external_timestamp_proof`.

### 2.3 `cgai/grading.v1` → profile + trust receipt

| SPEC field | AVC / profile location | Notes |
|---|---|---|
| `$id` | Profile | |
| `submission_sha256` | Profile | |
| `attestation_ref` | Profile (hash of attestation profile) | |
| `prompt.path` / `prompt.commit` | Profile | |
| `rubric_version` | Profile; `policy_refs` on credential | |
| `graders[]` | Profile (council DIDs / keys) | |
| `scores` D1–D5 | Profile | Thresholds stay SPEC-normative |
| `decision` | Profile; receipt `decision` is AVC Allow/Deny for the *action*, not pass/fail — keep pass/fail in profile | |
| `receipt` | `AvcTrustReceipt.receipt_id` | |
| `graded_at` | Profile / receipt `created_at` | |

### 2.4 Revocation / appeal (SPEC §4) → `AvcRevocation` + process profile

| SPEC element | AVC location | Notes |
|---|---|---|
| Revocation decision receipted | `revoke_avc` → registry | |
| Notify holder | Out of band (process) | |
| 14-day timelock | Process profile | Not in `AvcRevocation` struct |
| 30-day appeal / stay | Process profile | Receipt intermediate "appeal_opened" / "appeal_decided" actions |
| Grounds: false attestation, plagiarism, leakage, grading error | Map into `AvcRevocationReason` (`PolicyViolation`, `Other(…)`, etc.) | Exact enum mapping is decision D3 |
| Version supersession without invalidation | New credential; **do not** call `revoke_avc` with `Superseded` for routine version bumps | `Superseded` reason exists in code — reserve for explicit retirement of a prior credential object if council chooses (D4) |

### 2.5 Registry / verification

| SPEC element | AVC location | Git mirror may contain | Mirror alone cannot prove |
|---|---|---|---|
| Public registry | `InMemoryAvcRegistry` / durable state traits | credential_id, issuer/subject DIDs, issued_at, form commitment hashes, revocation reason+time, receipt_id list | Signature validity, Allow/Deny, authority chain, non-revocation without full registry+keys |
| Verification | `validate_avc` | Link to verify tool / node API | Offline verify needs public keys + revocation set |

---

## 3. Gaps

| ID | SPEC requirement | Class | Disposition for R2 |
|---|---|---|---|
| G1 | Human candidate as AVC subject | **(b)** would want upstream `AvcSubjectKind::Human` (or similar) — **finding only, not filed** | R2: use `subject_did` = candidate; `subject_kind = Unknown` *or* `OrganizationUnit` with documented convention until upstream exists |
| G2 | 14-day timelock / 30-day appeal | **(a)** payload/process profile | Keep in SPEC as process; receipt each state transition |
| G3 | Pass line 14/20, rubric dimensions | **(a)** profile | Unchanged semantics |
| G4 | Independent `cgai/*` wire formats with their own normative force | **(c)** AVC renders independent force unnecessary | Retire independent normative force; retain as payload profile IDs |
| G5 | SHA-1 course commits allowed | **(a)** tighten in R2 | Recommend sha-256 only |
| G6 | SPEC path `courses/<course>/assessment/SPEC.md` in recon fence vs actual `assessment/SPEC.md` | Fence clarity | **Decision D0:** ratify that R2 writes `assessment/SPEC.md` |
| G7 | Public "verification surface" as product UX | **(a)** | Point at `validate_avc` / node; git mirror is secondary |

---

## 4. Required determinations

### 4.1 AI-assistance attestation vs `llm_usage_receipt`

**Determination:** SPEC §1 attestation is **not** carried as an `llm_usage_receipt` chain.

| Concern | Carrier |
|---|---|
| Honesty disclosure enum + free text + candidate signature | `cgai/attestation.v1` payload profile |
| Machine-measured tool usage (tokens, model_id, prompt_hash, …) | Optional `LlmUsageEvidence` → `llm_usage_evidence_hash` on `AvcTrustReceipt` |

**Enum correspondence:** there is **no** field-level isomorphism. Rough operational pairing (non-normative aid only):

| SPEC `ai_assistance.level` | LYNK relevance |
|---|---|
| `none` | No LYNK events expected |
| `drafting` / `research` / `review` / `substantial` | Zero or more `LlmUsageEvidence` rows may exist; their presence neither proves nor replaces disclosure |

False attestation remains a revocation ground via process + `AvcRevocation`, independent of LYNK completeness.

### 4.2 Sealed-form SHA-256 ↔ AVC commitments

**Determination:** Preserve SHA-256 as the **form content** commitment (SPEC + LiveSafe `sha256:` evidence pattern). Bind that digest into:

1. a pre-administration `AvcTrustReceipt` with `action_commitment_hash` derived from a canonical sealed-form commitment payload, and  
2. preferably `timestamp_provenance = ExternalTimestampAuthority` + `external_timestamp_proof` so commit time is not only the validator's clock.

AVC's own signing/hashing remains BLAKE3-over-CBOR for envelopes (code truth). Do not redefine form hashing as BLAKE3 in R2 without a separate decision.

### 4.3 Git registry as transparency mirror

**Determination:** Substrate `AvcRegistry*` is origin. This repo may mirror, at most:

- credential IDs and issuance timestamps  
- sealed-form commitment hashes + windows + disposition  
- revocation records (credential_id, reason, created_at)  
- grading/attestation receipt IDs  

**Mirror can prove:** that a hash was published in git history at a commit time.  
**Mirror cannot prove:** AVC signature validity, non-revocation against a live set, authority-chain rootedness, or validation Allow — those require registry + keys + `validate_avc`.

### 4.4 Revocation / appeal / supersession

**Determination:**

- **Invalidation** = `AvcRevocation` in the substrate registry.  
- **Timelock and appeal** = SPEC process profile; stay is a process rule (do not apply registry revocation until timelock elapses unless emergency — map emergencies to `EmergencyStop`).  
- **Supersession** = issue a new version-bound credential; leave prior credential valid unless independently revoked. Do not use `AvcRevocationReason::Superseded` for routine rubric/course version bumps (D4).

### 4.5 LiveSafe ceremony patterns CGAI should reuse

From `livesafe_public_output_ceremony.rs` + `public_output_authorization.rs` @ pin:

1. **Evidence-hash-before-issue** — bind external content commitment into intent before `issue_avc`.  
2. **Multi-step package** — issue credential → authorization/registration material → verifiable receipt/proof.  
3. **Redaction** — public surfaces carry hashes and IDs, not raw private evidence.  
4. **Caller-supplied time** — ceremony does not read clocks; CGAI admin supplies `committed_at` / `now`.  
5. **Narrow fixed claims** — CGAI ceremonies should similarly fix purpose/objectives (e.g. `cgai.credential.issue`, `cgai.sealed_form.commit`, `cgai.grading.record`) rather than open-ended intents.

---

## 5. Code ↔ document findings

| ID | Finding |
|---|---|
| F1 | Recon work order fence names `courses/<course>/assessment/SPEC.md`; working tree path is `assessment/SPEC.md`. |
| F2 | AVC envelope hashing is BLAKE3/CBOR; SPEC sealed forms use SHA-256. LiveSafe already accepts SHA-256 evidence digests as `Hash256` bytes — compatible if treated as opaque content hashes. |
| F3 | `AvcSubjectKind` has no human/candidate variant (`AiAgent`, `Workflow`, `OrganizationUnit`, `Unknown`, …). |
| F4 | `AvcRevocation` has no timelock, appeal, or notification fields — process must live in SPEC/profile. |
| F5 | Intent docs (`EXOCHAIN_AVC_Rust_PRD.md`, economics compact) describe AVC as delegated operational intent for autonomous actors; CGAI is a human certification credential. Re-homing is a **payload-profile adaptation**, not a claim that CGAI "is" volition delegation in the PRD sense. Recorded so R2 prose stays precise. |

---

## 6. Decisions needed (for ratification)

| ID | Question | Options | Recommendation |
|---|---|---|---|
| **D0** | R2 write path | (i) Amend fence to `assessment/SPEC.md` (ii) Move SPEC under `courses/…/assessment/` in a separate mandate | **(i)** — path is already canonical in-repo |
| **D1** | Candidate identity | (i) `did:exo:…` only (ii) allow mapped 0dentity keys with DID wrapper | **(i)** with transitional note that 0dentity keys are represented as DIDs |
| **D2** | Subject kind until upstream Human | (i) `Unknown` (ii) `OrganizationUnit { unit_id: candidate_did }` | **(i)** `Unknown` + profile declares `cgai.candidate` |
| **D3** | Revocation reason mapping | Table of SPEC grounds → `AvcRevocationReason` | Use `PolicyViolation` for false attestation/plagiarism/leakage; `Other("grading-error")` only if credential was issued in error — else reinstate path without revocation |
| **D4** | Use of `Superseded` | (i) never for version bumps (ii) always on version bump | **(i)** |
| **D5** | Sealed-form TSA | (i) require external timestamp (ii) allow validator clock with disclosed provenance | **(i)** for production forms; (ii) only for fixtures |
| **D6** | LYNK optional vs required when AI level ≠ none | (i) optional forever (ii) required when tools support LYNK | **(i)** — honesty attestation remains source of truth |

---

## 7. R2 amendment checklist (non-binding preview)

On R1 merge, R2 should:

1. Keep **proposed-normative** banner; add change-history citing this file + pin.  
2. Rewrite each `cgai/*` section as payload profile within exo-avc envelopes.  
3. Replace independent registry language with substrate-origin + git mirror limits (§4.3).  
4. State §4.1 determination explicitly for AI assistance.  
5. Touch **only** `assessment/SPEC.md` (pending D0).  
6. Leave no orphan `cgai/*` format claiming non-AVC normative force (G4).

---

*End of R1 mapping.*
