# CGAI™ Assessment Specification

**Status:** proposed-normative. Every parameter and mechanism in
this document is proposed pending council ratification; ratification
precedes authority. Amendments accrue as dated changes through pull
request; ratified versions are tagged. This specification governs
the credential, not the course content: the course is open (CC
BY-SA 4.0) and free to study. The credential is what we govern.

## 1. Disclosure attestation

Every submission is accompanied by a signed attestation binding the
candidate, the exact course version studied, and an AI-assistance
disclosure. The attestation is the credential's honesty anchor: the
fraud posture is detect-and-remediate, and a false attestation is
independent grounds for revocation regardless of the work's quality.

AI assistance is permitted. It is the subject matter of the course;
prohibiting it would certify a pretense. What is not permitted is
undisclosed assistance.

```json
{
  "$id": "cgai/attestation.v1",
  "candidate_key": "public key (0dentity)",
  "course_version": { "tag": "string", "commit": "sha-1|sha-256" },
  "submission_sha256": "hex",
  "ai_assistance": {
    "level": "none | drafting | research | review | substantial",
    "disclosure": "free text: tools, models, and how they were used"
  },
  "statements": [
    "The submitted work reflects my own reasoning.",
    "All AI assistance is disclosed above.",
    "I understand false attestation is grounds for revocation."
  ],
  "signature": "candidate signature over all fields",
  "signed_at": "ISO 8601"
}
```

## 2. Sealed-bank hash commitments

The 200-question bank in this repository is open by design and
therefore functions as published practice material. Scored
objective forms are generated off-repository from a superset bank
and are sealed: each form's SHA-256 is committed to this repository
**before** the form is administered, so the commit timestamp proves
the form predates every sitting without revealing its content.

```json
{
  "$id": "cgai/sealed-form.v1",
  "form_id": "string",
  "sha256": "hex, of the canonical form document",
  "generated_from": { "bank_version": "off-repo bank content hash" },
  "item_count": "integer",
  "committed_at": "ISO 8601 (must precede first administration)",
  "window": { "opens": "ISO 8601", "closes": "ISO 8601" },
  "disposition": "sealed | revealed | retired"
}
```

Rules: a form is administered only while `sealed`; after its window
closes it is either `revealed` (content published, hash verifiable
by anyone) or `retired` (hash remains as the record). A form whose
content leaks before its window closes is retired and every sitting
against it is voided and re-offered at no cost to candidates.

## 3. Grading manifest

Essays are graded by council members against five rubric
dimensions, each scored 0–4:

| | Dimension | 4 looks like |
|---|---|---|
| D1 | Gate fluency | G-12→G-0 used specifically and correctly, not decoratively |
| D2 | Stakeholder reasoning | affected persons centered, not only organizational risk |
| D3 | Evidential discipline | claims marked verified, unverified, or retired; sources; no puffery |
| D4 | Operational specificity | decisions with owners, records, and clocks, not sentiment |
| D5 | Reflective honesty | limits, costs, failures, and disclosures owned |

Proposed pass line: **14/20 with no dimension at 0.** Each grading
produces a manifest; the manifest hash is receipted on exochain.

```json
{
  "$id": "cgai/grading.v1",
  "submission_sha256": "hex",
  "attestation_ref": "hash of attestation",
  "prompt": { "path": "repo path", "commit": "sha" },
  "rubric_version": "this file's ratified tag",
  "graders": ["council member public keys"],
  "scores": { "D1": 0, "D2": 0, "D3": 0, "D4": 0, "D5": 0 },
  "decision": "pass | fail",
  "receipt": "exochain receipt id",
  "graded_at": "ISO 8601"
}
```

Consistency controls, per cohort: anchor essays are graded by all
active graders and drift beyond one point on any dimension triggers
recalibration before the cohort is scored; each quarter, a random
sample of not less than five percent of that quarter's gradings
(minimum three) is independently re-graded, and divergent outcomes
follow the correction path in section 4.

## 4. Revocation and appeal

Grounds: false attestation; plagiarism; sealed-form leakage or
misuse; grading error established by re-grade. Process:

1. A revocation decision is receipted and the holder is notified.
   A **14-day timelock** runs between decision and effect.
2. The holder may appeal within **30 days** of notice. A timely
   appeal stays the timelock until decided.
3. Appeals are decided by council members with no part in the
   original grading or the revocation decision.
4. Outcomes: uphold, reinstate, or re-examine (fresh sealed form or
   fresh prompt, no fee).
5. Every decision at every step is receipted on exochain, and the
   revocation log is public and append-only: entries are corrected
   by later entries, never rewritten — the same convention this
   repository applies to its briefs and claims.

Credentials are version-bound: a certificate names the course
version and rubric version it was earned against. Versions are
superseded, not invalidated; revocation is the only mechanism that
invalidates, and it exists only through this process.
