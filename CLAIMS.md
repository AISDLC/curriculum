# Claims Ledger

Public claims made by or about the AI-SDLC Institute, tracked to
resolution. Every entry either carries evidence or gets retired.

Statuses: **unverified** (asserted somewhere, not yet substantiated),
**resolved** (evidence or corrective action linked), **retired**
(withdrawn from all Institute surfaces).

Entries are amended by appending rows or changing statuses in later
commits. History is never rewritten; the original text of every
corrected claim remains inspectable in this repository's history and
at the `protocol-1` tag.

| # | Claim | Where asserted | Status | Disposition |
|---|-------|----------------|--------|-------------|
| 1 | The G-12 to G-0 framework "comprises twelve distinct gates" while the text enumerates thirteen labeled points | Course, Chapter 4 (Enhanced Business Gates) | resolved | Formalized in PR-2.2 as twelve decision gates (G-12 through G-1) plus G-0, a continuous oversight state entered once the final gate is passed. Council ratification of the formalization pending the D9 charter. |
| 2 | "40+ SOPs" | ai-sdlc.institute (GoHighLevel site, retiring) | unverified | Not substantiated by the open corpus. Not to be carried to any successor surface unless an enumerated, linkable SOP inventory ships alongside it. |
| 3 | "2,500+ community members" | ai-sdlc.institute (GoHighLevel site, retiring) | unverified | No auditable count in the open record. Retires with the site; any future community-size claim cites an auditable source. |
| 4 | "Globally recognized" | ai-sdlc.institute (GoHighLevel site, retiring) | retired | Puffery. Not carried forward. |
| 5 | Testimonials attributed to OpenAI GPT, Meta AI, and Google Gemini | ai-sdlc.institute (GoHighLevel site, retiring) | retired | LLM-generated endorsements attributed to model vendors. Credibility liability; removed with the site. |
| 6 | Welcome lesson directs learners to "watch the welcome video" | Course, Introduction | resolved | No such video exists in the captured assets. Text corrected in PR-2.2; the original wording remains at the `protocol-1` tag. |
| 7 | "The EU AI Act goes into full effect on 2 August 2026" | Widely asserted in third-party commentary; evaluated for Institute announcements, 2026-08-02 | retired | Rejected before first use. Regulation (EU) 2026/1744 (OJ 24 Jul 2026, in force 27 Jul 2026) deferred Annex III high-risk obligations to 2 Dec 2027 and Annex I to 2 Aug 2028. What does begin 2 Aug 2026: general application of the non-deferred provisions, including Article 50 transparency and Commission GPAI enforcement powers. See [briefs/2026-08-02-eu-ai-act-application-status.md](briefs/2026-08-02-eu-ai-act-application-status.md). |
| 8 | "National supervision of the Article 4 AI-literacy duty begins 2 August 2026" | briefs/2026-08-02-eu-ai-act-application-status.md, as published | resolved | Date entered during pre-publication review, outside the agreed links-repair scope. Direct inspection of the Commission's AI-literacy Q&A finds both 3 August 2026 and 2 August 2026 in adjacent answers of its enforcement section; Article 113 as amended supports 2 August, and no 3 August date appears in the Regulation. The date stands; the unqualified certainty is corrected by [dated erratum](briefs/2026-08-02-erratum-ai-literacy-supervision-date.md), which places the source conflict on the record. The same review pass added the Article 50(2) transitional deadline (2 Dec 2026 for systems on the market before 2 Aug 2026), verified correct against the Commission's Article 50 FAQ. |
| 9 | "40+ SOPs" / "40+ gated SOPs" / "40+ AI-SDLC SOPs™" (enumeration) | ai-sdlc.institute and opensdlc.org (GoHighLevel, captured in `sources/ghl-site-2026-08/`); successor site Home links `/sops/` | resolved | Supersedes the unverified status of row 2 without editing that row (append-only). At pin `36923892b4e6f514489d849a7fc0915fbfbfbc1f` of `AISDLC/AI-SDLC-SOPs`, the `sops/` tree contains **42** files matching `SOP-*.md`. The successor site renders that corpus at `/sops/` and states the count from the checkout (never hardcoded). See Addendum 2 A2.5 and `docs/protocol-3/COPY-TRIAGE.md` row 13. |
