# PROTOCOL 3 — ADDENDUM 2
## Multi-Course Architecture & SOP Corpus Rendering

**Status:** Proposed. This document amends the ratified `docs/protocol-3/WORK-ORDER.md` (as previously amended by Addendum 1). Commit it as `docs/protocol-3/ADDENDUM-2.md` in a dedicated PR or the next open PR. It takes effect on merge under institutional ratification. Until merged, the unamended order governs.

**Rationale (recorded, not argued):** The Institute publishes more than one course. A second course's raw material exists adjacent to the normative SOP corpus in `AISDLC/AI-SDLC-SOPs`. The site scaffold currently assumes a single course; that assumption is cheap to remove before M2 verification hardens and expensive after. The SOP corpus itself is public, licensed for reuse, and is the referent of positioning copy ("40+ gated SOPs") scheduled to port via Addendum 1 triage — the site should render what the copy counts.

---

### A2.1 — Route architecture (supersedes the v1 route table in §5 of the work order)

The site is now multi-course by structure, single-course by content in v1.

| Route | Renders | v1 status |
|---|---|---|
| `/` | Home | unchanged |
| `/courses/` | Course index | **new** — lists published courses |
| `/courses/<course-1-slug>/` | Course 1 home | **renamed** from `/course/` |
| `/courses/<course-1-slug>/<module>/<item>/` | Course 1 items | **renamed** from `/course/<module>/<item>/` |
| `/sops/` | SOP corpus index | **new** — see A2.2 |
| `/sops/<sop-slug>/` | One SOP per page | **new** — see A2.2 |
| `/briefs/`, `/claims/`, `/assessment/`, `/about/` | — | unchanged |

**Rename, not migrate.** M4 is held and no public URLs exist; `/course/*` never shipped externally. Rename the routes outright. Do **not** add redirects, redirect config, or meta-refresh pages — there is nothing to redirect from.

**Course-1 slug.** Derive a short slug from the existing course's title, confirm it against the course frontmatter, and record the mapping in `CONTENT-MAP.md`. The slug is thereafter stable.

**Course 2 ships structure, not content.** Do not render `lesson-plans/`, `lessons/`, or `diagrams/` from the source repository in this protocol; that material is raw and unratified. The `/courses/` index may note a second course as in preparation only if phrased without claims. Course-2 rendering is a future protocol's mandate.

### A2.2 — SOP corpus ingestion and rendering

**Source of truth:** `AISDLC/AI-SDLC-SOPs` at pinned commit:

```
PINNED_SOPS_SHA = 36923892b4e6f514489d849a7fc0915fbfbfbc1f
```

The pin is recorded in exactly one place in site configuration (a named constant or workflow env var) and echoed in `CONTENT-MAP.md`. Advancing the pin is a deliberate act: a PR that changes the constant, states why, and passes verification. The site references upstream immutably; it never tracks a moving branch.

**Scope of ingestion:** the `sops/` directory of the pinned tree only. Nothing else from that repository is read, rendered, or copied in this protocol.

**Mechanics:**
- **CI (canonical):** in the Pages workflow, `actions/checkout` of `AISDLC/AI-SDLC-SOPs` at `ref: PINNED_SOPS_SHA` into a build-only directory (e.g. `.sops-src/`), which is never committed.
- **Local dev:** `site/scripts/fetch-sops.mjs` performs the equivalent shallow fetch + checkout at the pin into `.sops-src/`. The script lives inside `site/` and therefore inside the existing write fence.
- `.sops-src/` is added to the root `.gitignore` (one appended line — see A2.3).

**Rendering:**
- `/sops/` index is generated from the corpus master list and/or `sops/README.md` at the pin, plus an enumerated listing of every `SOP-*.md` file found.
- Each `SOP-*.md` renders at `/sops/<sop-slug>/` with a slug derived deterministically from the filename.
- **License and attribution:** read the `LICENSE` file at the pinned SHA and render attribution on corpus pages exactly per its terms. Do not assume the license; read it. If its terms are unclear or appear to prohibit this rendering, STOP and raise in the PR body rather than proceeding.
- Each corpus page carries a source line: repository, pinned SHA (short), and path — the page states what it is a rendering of.

### A2.3 — Write fence (amends §2)

Added to the allowed write set:
- `docs/protocol-3/ADDENDUM-2.md` (this document)
- one appended line to the root `.gitignore` (`.sops-src/`) — no other `.gitignore` edits
- `CLAIMS.md` of the existing course: **append-only** rows via triage PRs under Addendum 1. New rows may be added; existing rows are never edited or deleted. (This regularizes a latent gap in Addendum 1's fence: Bucket B dispositions were always going to require ledger rows.)

Everything else in the fence stands. `site/` was already writable; `site/scripts/fetch-sops.mjs` and all route work land inside it. The source repository `AISDLC/AI-SDLC-SOPs` is **read-only reference** — this mandate authorizes no writes to it of any kind.

### A2.4 — Milestone integration (amends M2)

No new milestone number. A2 folds into M2's scope:

- M2 renders course 1 under the `/courses/<slug>/` structure and renders the SOP corpus per A2.2.
- If M2 work predating this addendum exists on the milestone branch, restructure routes before running M2 verification; do not verify the old structure and rename after.
- **M2 verification additions (paste outputs in the PR body):**
  1. Rendered `/sops/` page count equals the count of `SOP-*.md` files in the pinned tree, plus the index. The build fails loudly on mismatch — the count is computed from the checkout, never hardcoded.
  2. Sitewide link check passes across all routes including every corpus page.
  3. Attribution per A2.2 present on corpus pages; source line present.
  4. Grep proves no rendered output was generated from `lesson-plans/`, `lessons/`, or `diagrams/`.

### A2.5 — Claims linkage (forward obligation on triage)

When Addendum 1 triage ports any passage counting or characterizing the SOP corpus (e.g. "40+ gated SOPs"), the ported copy must link `/sops/`, and the triage PR must append the corresponding `CLAIMS.md` row citing the enumeration at `PINNED_SOPS_SHA`. Marketing arithmetic resolves to a public, countable rendering or it does not port.

### A2.6 — Unchanged

Stack, design constraints, zero client JS, PR protocol, autonomy contract, hard stops, M0–M5 sequencing, Addendum 1 obligations: all stand as ratified. This addendum widens routes and adds one read-only ingestion; it changes nothing else.

*— End of Addendum 2 —*
