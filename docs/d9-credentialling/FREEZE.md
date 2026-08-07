# D9.1 — Freeze of the reconciled CGAI™ Assessment Specification

**Status:** Takes effect on merge of the PR that commits this file.  
**Date:** 2026-08-06  
**Order:** [`WORK-ORDER.md`](./WORK-ORDER.md) §3 D9.1  

## Freeze declaration

The council (via institutional ratification of this record) freezes
[`assessment/SPEC.md`](../../assessment/SPEC.md) as **normative for CGAI
credential operations**. The SPEC file's in-document banner may still
read "proposed-normative" until a later editorial pass; **operational
authority is this freeze**, not that banner. No SPEC prose was rewritten
in this PR (freeze-by-record, per work order preference).

## Content-addressed pins

| Item | Value |
|---|---|
| `assessment/SPEC.md` last content commit | `dfac40475a04540a5f1329bc23a830381fd79d70` (R2, 2026-08-04) |
| `assessment/SPEC.md` git blob at freeze base | `6dbf6ad1573fcaf153de9c92617d77f31d34adfa` |
| `assessment/SPEC.md` SHA-256 (bytes at freeze) | `bc7691981df18da686183e43121a38094f543627cef85d68bd857e236be5fff7` |
| Main tip when freeze PR opened | `505a2e711e73adcb5524ee07c3ef849144f5d9e6` (includes D9.0 work order) |
| `AVC-MAPPING.md` content commit | `da1b3eedcae81d5d92a4819416d10298a50f12fc` (R1) |
| `AVC-MAPPING.md` git blob | `a0b9e93795b188ececcb9c53c86e4cd3968dccba` |
| Substrate pin | `PINNED_EXOCHAIN_SHA = 86e9a029b7a62417b658b04d0def7a979e21fc8b` |

Amendments after freeze accrue only by new dated PR that cites this
file and updates pins; they do not silently edit the frozen blob.

## Annotated tag (post-merge)

After this PR merges, create:

```
git tag -a cgai-spec-d9 <merge-commit-sha> -m "$(cat <<'EOF'
CGAI assessment SPEC freeze (D9.1).

Normative SPEC blob 6dbf6ad1573fcaf153de9c92617d77f31d34adfa
SHA-256 bc7691981df18da686183e43121a38094f543627cef85d68bd857e236be5fff7
PINNED_EXOCHAIN_SHA 86e9a029b7a62417b658b04d0def7a979e21fc8b
See docs/d9-credentialling/FREEZE.md
EOF
)"
git push origin cgai-spec-d9
```

Institutional identity may create the tag if the agent cannot push tags.

## Non-blocking follow-ups (not freeze blockers)

- Upstream `AvcSubjectKind` human/candidate variant (mapping finding F3 / G1) — continue `Unknown` + profile convention until upstream exists.
- Production sealed forms require external timestamp authority (SPEC §2); fixtures may use disclosed validator-clock provenance.
- Git commitment mirror cannot alone prove AVC Allow/Deny (SPEC §5).
- First production sealed-form row is D9.3, not this freeze.

## Prior art cited

- Recon R1 PR #15 — `AVC-MAPPING.md`
- Recon R2 PR #16 — SPEC re-homing into exo-avc envelopes
- D9.0 PR #20 — this credentialling work order

*— End of freeze record —*
