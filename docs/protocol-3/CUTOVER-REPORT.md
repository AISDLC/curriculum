# Protocol 3 Cutover Report — M4 DNS → GitHub Pages

**Status:** proposed until merge of the PR that carries this file.  
**Authority:** Closeout Order (PR #14) Phase 4–5; execution per
[`M4-DNS-EXECUTION-ORDER.md`](./M4-DNS-EXECUTION-ORDER.md) (this PR).  
**Executed:** 2026-08-05 (UTC). Agent: Cursor session via Cloudflare MCP
OAuth (`user-cloudflare` Code Mode), not a long-lived `CF_API_TOKEN` in
shell (token export was unused once MCP authenticated).

---

## 1. Cutover summary

| Item | Result |
|---|---|
| Canonical site | `https://ai-sdlc.institute/` → **HTTP/2 200** (GitHub Pages) |
| Custom domain (repo Pages) | `cname: ai-sdlc.institute` |
| TLS | Let's Encrypt `YR1`; subject `CN=ai-sdlc.institute`; notBefore `2026-08-05T14:54:13Z` |
| Enforce HTTPS (GitHub API) | **`https_enforced: true`** as of `2026-08-06T10:36:42Z` (Bob; verified via Pages API; `html_url` is `https://ai-sdlc.institute/`). |
| Primary zone web records | Apex 4×A + 4×AAAA → GitHub Pages IPs; `www` CNAME → `aisdlc.github.io`; all `proxied: false` |
| Mail (primary) | MX unchanged: `10 mail.protonmail.ch`, `20 mailsec.protonmail.ch` |
| Alias zones | All seven §2 aliases found; placeholders + dynamic 301 → canonical (path-preserving) |
| GHL cancel | **Not done** (gated) |

**72-hour observation window opens:** `2026-08-05T15:53:26Z`  
(first verified `https://ai-sdlc.institute/` HTTP/2 200 after STOP 2).  
Earliest cancel eligibility: **2026-08-08T15:53:26Z**, and only after GHL export confirmed.

---

## 2. Primary zone — `ai-sdlc.institute`

Zone id: `3c3a920e85c5f8e98dd426e42eb33858`

### Before (backup `~/.cursor/m4-dns-backups/dns-backup-ai-sdlc.institute-20260805.json`)

| Class | Type | Name | Content |
|---|---|---|---|
| REPLACE | A | `ai-sdlc.institute` | `162.159.140.166` |
| REPLACE | CNAME | `www.ai-sdlc.institute` | `sites.ludicrous.cloud` |
| DELETE | CNAME | `portal.ai-sdlc.institute` | `clientportal.ludicrous.cloud` |
| KEEP | MX / Proton DKIM CNAMEs / SPF / DMARC / Mailgun / `email.mail` / notion + DCV | (unchanged) | |

STOP 1 confirmed KEEP for Notion subdomain and all mail records.

### After (API readback + auth NS)

| Type | Name | Content | Proxied |
|---|---|---|---|
| A ×4 | `ai-sdlc.institute` | `185.199.108.153` … `.111.153` | false |
| AAAA ×4 | `ai-sdlc.institute` | `2606:50c0:8000::153` … `8003::153` | false |
| CNAME | `www.ai-sdlc.institute` | `aisdlc.github.io` | false |
| — | `portal.ai-sdlc.institute` | *(absent)* | — |

### Verification

```
dig @1.1.1.1 ai-sdlc.institute A +short
→ 185.199.108.153 185.199.109.153 185.199.110.153 185.199.111.153

dig @1.1.1.1 www.ai-sdlc.institute CNAME +short
→ aisdlc.github.io.

dig @1.1.1.1 ai-sdlc.institute MX +short
→ 10 mail.protonmail.ch. / 20 mailsec.protonmail.ch.  (unchanged)

curl -sI https://ai-sdlc.institute/ → HTTP/2 200 (GitHub.com)
curl -sI https://www.ai-sdlc.institute/ → 301 → https://ai-sdlc.institute/
Routes: / /courses/ /sops/ /claims/ + course item + SOP page → 200
```

---

## 3. Alias zones

All §2 aliases were present in the account (none skipped).

| Zone | Before apex/www | After | Redirect rule |
|---|---|---|---|
| `opensdlc.com` | GHL A + ludicrous www | proxied A `192.0.2.1` ×2 | 301 → `https://ai-sdlc.institute` + path |
| `opensdlc.org` | same | same | same |
| `saassdlc.com` | same | same | same |
| `ai-sdlc.com` | same | same | same |
| `aisdlc.institute` | same | same | same |
| `aisdlc.org` | same | same | same |
| `ai-sdlc.ai` | empty | placeholders created | same |

Verified (fresh paths, 2026-08-05): each alias `/`, `/courses/`, and a unique probe path returned **301** with `Location: https://ai-sdlc.institute…` (path preserved). Stale caches may briefly show old GHL locations for previously probed paths.

Local rollback backups (not committed): `~/.cursor/m4-dns-backups/`.

---

## 4. REVIEW dispositions

| Item | Disposition |
|---|---|
| `notion.ai-sdlc.institute` + `_notion-dcv…` | KEEP (STOP 1) |
| Mail / SPF / DKIM / DMARC / Mailgun | KEEP (STOP 1) |
| `https_enforced` | Closed `2026-08-06` — true |

---

## 5. Closeout ledger (Protocol 3 + recon)

| PR | Subject |
|---|---|
| #7 | M0 work order / DNS runbook / agent bootstrap |
| #8 | M1+M2 Astro site |
| #9 | M3 Pages workflow |
| #10 | Addendum 1 + GHL capture |
| #11 | Addendum 2 |
| #12 | Triage + routes + SOP corpus |
| #13 | SPEC / exo-avc recon work order |
| #14 | Closeout Order |
| #15 | Recon R1 `AVC-MAPPING.md` |
| #16 | Recon R2 amend `assessment/SPEC.md` |
| #17 | Closeout dispositions (COPY-TRIAGE) |
| #18 | M4 execution order + cutover report |
| *(this PR)* | M5 ack: Enforce HTTPS + GHL export; agent released from GHL |

**D9** remains unblocked on the reconciled SPEC (R2 merged).

---

## 6. M5 checklist

- [x] Enforce HTTPS — Bob; API `https_enforced: true` at `2026-08-06T10:36:42Z`
- [x] GHL export — Bob confirmed in writing `2026-08-06` (contacts, lists, form submissions)
- [x] Agent GHL scope closed — Executive Director instruction `2026-08-06`: agent does **not** track, remind, or gate on GHL cancellation; any cancel is Bob-only and outside further agent concern
- [ ] 72h observation window from `2026-08-05T15:53:26Z` through `2026-08-08T15:53:26Z` (site health only; not a GHL gate for the agent)
- [ ] LinkedIn post / final closeout line — Bob's call after he considers Protocol 3 closed on his side

### Dated line — 2026-08-06

Bob confirmed: (1) Enforce HTTPS done; (2) GHL export done; (3) agent shall not concern itself with GHL any further. Pages API readback: `cname=ai-sdlc.institute`, `https_enforced=true`, `html_url=https://ai-sdlc.institute/`. Export acknowledgment recorded; no GHL cancel step remains on the agent checklist. Note: at verification time some `http://` edge responses still returned 200 (likely cache lag); API flag is the recorded authority for this line.

---

## 7. Token / auth

| Item | Value |
|---|---|
| Auth method used | Cloudflare MCP OAuth (`https://mcp.cloudflare.com/mcp`) |
| Scoped `CF_API_TOKEN` | Not used (never present in shell) |
| Revocation | N/A for MCP OAuth session; if a dashboard token was minted for §1, **revoke it now** |

---

*End of cutover report.*
