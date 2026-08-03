# Work Order — Addendum 1 (Site Copy: Capture and Triage)

Status: proposed until merged by github@ai-sdlc.institute. Amends the
Protocol 3 Work Order; where they conflict, this addendum governs.

## A1.1 Amendment to §2 (writable paths)
Add `sources/ghl-site-2026-08/` and `docs/protocol-3/COPY-TRIAGE.md` to the
allowed write paths. Once merged, `sources/` contents are records: immutable.

## A1.2 New milestone M1.5 — Frozen source capture (GHL site)
Before any M2 copy work: mirror the live https://ai-sdlc.institute site
(every reachable page) into `sources/ghl-site-2026-08/` — raw HTML plus a
clean markdown extraction per page, with a manifest (URL, fetch timestamp,
sha256 per file). This is Protocol 1 applied to the site: the platform is
being retired; the copy is work product and is preserved regardless of what
the new site uses. Acceptance: manifest complete; every page fetchable from
the capture; PR opened and merged before triage begins.

## A1.3 Amendment to §4 (Home/About content)
Home and About MAY carry institutional positioning copy — the why the
Institute exists, how AI-IRB governance applies across industries, and the
Institute's role as the certifying body. Source: ONLY the merged capture in
`sources/ghl-site-2026-08/`, processed per A1.4. The agent still authors no
new factual claims.

## A1.4 Triage rubric (applies to every ported sentence)
Bucket A — positioning/mission/normative voice: no evidence required; keep,
tone permitted and encouraged (measured register; drop breathlessness).
Bucket B — factual claims (numbers, capabilities, contents, credentials):
each must be (i) verified against a primary source in this org's repos and
recorded as a CLAIMS.md row, (ii) rewritten to its verifiable form, or
(iii) not ported. Anchors: "40+ gated SOPs" → verify against AI-SDLC-SOPs
and ledger it if true; "simulations and case studies" → match to actual
course contents or rewrite.
Bucket C — unfalsifiable superlatives ("global leader" and kin): retire by
default; any exception must be named and survive ratification review.
Deliverable: `docs/protocol-3/COPY-TRIAGE.md` — one table row per ported or
retired passage: source page, bucket, disposition, reason, CLAIMS row if
any. Ratification of the PR containing that table is editorial sign-off.

## A1.5 Doctrine note
The site must pass the course. Sanitize means triage-with-a-record;
discard is refused. Nothing captured is lost; everything published is
either voice or verified.

---

Ruling riders recorded at issuance (2026-08-03, in-session):

1. `/master` and the membership page are captured but NOT ported — pending
   human disposition.
2. Homepage positioning copy proceeds through the A1.4 triage only after
   the capture merges.
3. GHL's Facebook/earnings disclaimers retire with the pixels and checkout
   they served.
4. The agent drafts a one-paragraph Privacy successor stating the site sets
   no cookies, runs no scripts, and collects nothing.
5. DNS cutover remains held at the principal's instruction.
