# CGAI sealed-form commitments (git transparency mirror)

Append-only. Correct by later rows, never rewrite.  
**Origin of truth for validation** remains the exo-avc registry (SPEC §5).
This file mirrors commitment metadata only — **no form plaintext**.

Frozen SPEC: tag `cgai-spec-d9` · see [`docs/d9-credentialling/FREEZE.md`](../docs/d9-credentialling/FREEZE.md).  
Runbook: [`docs/d9-credentialling/SEALED-FORM-RUNBOOK.md`](../docs/d9-credentialling/SEALED-FORM-RUNBOOK.md).

| form_id | sha256 | item_count | committed_at (UTC) | window opens | window closes | disposition | receipt_id | notes |
|---|---|---|---|---|---|---|---|---|
| cgai-form-fixture-001 | 558c481932594680a0fd67ca19258828bc0da141d1c3426b0b1ae64906bd499a | 0 | 2026-08-07T01:43:40Z | 2026-08-07T01:43:40Z | 2026-08-07T01:43:40Z | sealed | | FIXTURE pilot — hash of `assessment/fixtures/pilot-form-document.json`; not for candidate administration; no AVC receipt yet |

## Schema notes

- `sha256` — hex digest of the **canonical form document** (off-repo for production; fixture path allowed for pilots).
- `disposition` — `sealed` \| `revealed` \| `retired` per SPEC §2; pilots may use `sealed` with note `FIXTURE`.
- `receipt_id` — `AvcTrustReceipt.receipt_id` when bound; empty until ceremony runs.
