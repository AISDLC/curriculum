# Sealed-form runbook (D9)

Off-repo generation and on-repo commitment mirror. Complements
`assessment/SPEC.md` §2 and `FREEZE.md`. Does not authorize putting
exam plaintext in git.

## 1. Generate the form (off-repo)

1. Draw scored items from the **off-repo superset bank** (not the public
   200-question practice bank alone, unless running a declared fixture).
2. Serialize a **canonical form document** (stable key order, UTF-8, no
   trailing noise). Record `item_count`.
3. Compute `sha256` = SHA-256 of those exact bytes (hex, lowercase).
4. Choose `form_id` (e.g. `cgai-form-2026-001`), administration `window`,
   and `generated_from.bank_version` (content hash of the bank used).

## 2. Commit before administration

1. **Do not** administer until the commitment is recorded.
2. Production: obtain `ExternalTimestampAuthority` proof over the
   commitment subject (form sha256 / profile hash) per SPEC §2.
3. Emit / record an `AvcTrustReceipt` with
   `action_commitment_hash` bound to canonical `cgai/sealed-form.v1`
   profile bytes (`proxied` N/A — substrate ceremony).
4. Append one row to `assessment/COMMITMENTS.md` with:
   `form_id`, `sha256`, `item_count`, `committed_at`, window,
   `disposition=sealed`, `receipt_id` if known.
5. Open a PR whose diff is **only** that ledger append (and optional
   receipt id). No form bytes in the PR.

## 3. After the window

- `revealed` — publish content elsewhere if policy allows; hash remains.
- `retired` — hash remains; sittings against a leaked form are voided
  and re-offered per SPEC §2.

## 4. Fixtures / pilots

Files under `assessment/fixtures/` are **FIXTURE** only. Their digests
may appear in COMMITMENTS with an explicit FIXTURE note. They must not
be used for candidate credential decisions.

## 5. Verify a row

```bash
# If you hold the form bytes locally (never commit them):
shasum -a 256 path/to/canonical-form.json
# Compare to the COMMITMENTS.md sha256 cell.
```

Git history proves the row was published at a commit time; it does not
by itself prove AVC Allow/Deny.
