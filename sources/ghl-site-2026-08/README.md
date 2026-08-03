# Frozen Source Capture — Institute Web Properties on GoHighLevel (August 2026)

Work Order Addendum 1, milestone M1.5: Protocol 1 applied to the site.
The GoHighLevel platform is being retired (Protocol 3); the site copy is
work product and is preserved here regardless of what the new site uses.

**Status: records.** Once merged, contents of this directory are immutable
(A1.1). Nothing here is published on the site by virtue of being captured;
publication happens only through the A1.4 triage (`docs/protocol-3/COPY-TRIAGE.md`),
where every ported sentence is bucketed, and every factual claim is
verified, rewritten to verifiable form, or not ported.

## Scope

"Every reachable page" of the live `https://ai-sdlc.institute` site,
interpreted as the site its own navigation presents: the crawl found that
the landing page's nav links its content sections (About, eight sector
pages, Framework/gates, SOP-1000, Accreditation, Membership) as pages
hosted on `opensdlc.org` — also GoHighLevel, and also scheduled for
retirement by the Protocol 3 cutover (runbook step 4 makes `opensdlc.org`
a 301). Excluding them would lose the bulk of the copy A1.2 exists to
preserve, so the capture includes the nav-reachable `opensdlc.org` pages.
Ratification of the PR carrying this capture ratifies that reading.

Hosts captured: `ai-sdlc.institute`, `www.ai-sdlc.institute`,
`portal.ai-sdlc.institute`, `opensdlc.org`. Excluded: `/cdn-cgi/*`
(Cloudflare artifacts, not pages), asset files, third-party domains
(CDNs, social profiles).

Deduplication: query strings and fragments stripped, paths case-folded
(GoHighLevel paths are case-insensitive), and http folded to https (the
server 301s http to https). One manifest row per unique resource; every
row's SHA-256 values validated against the stored files at capture time.

## Layout

- `MANIFEST.md` — one row per unique page: requested URL, final URL after
  redirects, UTC timestamp, HTTP status, raw file, SHA-256, byte size,
  extraction file, extraction SHA-256.
- `pages/*.html` — raw HTML, byte-exact as served in a single crawl
  session on 2026-08-03.
- `extracted/*.md` — clean markdown derived from the raw HTML (scripts,
  styles, head, and frames removed; URLs absolutized; `tel:` links
  unwrapped to plain text). Derived files, not substitutes for the raw
  record.

## Structural findings recorded at capture time

- The membership funnel and content tree live on `opensdlc.org`;
  `ai-sdlc.institute` serves only the landing page (`/`), the `/master`
  sales page, and legal pages on the `www` host (`/privacy`,
  `/terms-and-conditions-3015`).
- Every other `ai-sdlc.institute` path — including `/about`, `/gates`,
  and all sector paths — redirects to `https://opensdlc.org/membership`
  (recorded as redirect rows in the manifest).
- `https://www.ai-sdlc.institute/` itself returns 404; only the two legal
  pages exist on that host.
- `portal.ai-sdlc.institute` is a JavaScript application shell with no
  static copy (its course content is what Protocol 1 already captured
  into this repository).
