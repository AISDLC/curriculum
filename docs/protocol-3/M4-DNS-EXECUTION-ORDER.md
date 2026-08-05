# M4 DNS EXECUTION ORDER — Cloudflare cutover to GitHub Pages

**Repo:** AISDLC/curriculum · **Protocol 3, Milestone M4 (+ M5 report)**
**Authority:** CLOSEOUT-ORDER.md Phase 4 (ratified PR #14), execution mode amended by
direct instruction of the Executive Director, 2026-08-05: DNS changes are executed by
the local agent using a locally held, scoped, expiring API token. Registrar/nameserver
settings, GitHub repository settings clicks, token minting, and token revocation remain
with the Executive Director (Bob).
**Ratification of this order:** this file is committed as
`docs/protocol-3/M4-DNS-EXECUTION-ORDER.md` in the Phase 4 report PR (§7). It does not
require a standalone ratification PR; PR #14 carries the phase authority.

---

## KICKOFF (Cursor: read this first)

You are executing a scoped infrastructure order. Read this entire file before running
anything. The review-scope rule from CLAUDE.md applies in full: **this order authorizes
DNS changes in Cloudflare and exactly two file additions to the repo (§7). Nothing
else.** No content edits, no config edits, no "while I'm here" improvements. Any action
not listed here is out of mandate.

There are exactly **two stops** where you halt and wait for Bob's explicit reply in
chat: **STOP 1** (§4, before any mutation) and **STOP 2** (§5.3, GitHub settings
clicks). Do not proceed past a STOP on inference, silence, or partial answers.

Hard prohibitions, in force for the entire run:

- **Never** print, echo, log, commit, or write `$CF_API_TOKEN` anywhere. Reference it
  only as the environment variable. If it is missing or fails verification, stop and
  report; do not improvise authentication.
- **No mutation of any kind before STOP 1 clears.** Phases 0–3 are read-only.
- **Never touch:** NS or SOA records, nameserver/registrar settings, MX records, or any
  TXT record containing SPF / DKIM / DMARC / site-verification strings. Email
  continuity for `github@ai-sdlc.institute` is non-negotiable.
- **Zones not listed in §2 are untouched.** Records classified KEEP are untouched.
- **No GHL cancellation.** That is gated behind the 72-hour window and the data export
  (§8). This order does not authorize it.
- **No retries with variations on DELETE calls.** If any API call returns an
  unexpected error, stop, capture the response, report.
- `proxied:false` on every record pointing at GitHub. `proxied:true` only on alias-zone
  placeholder records (§6).
- Do **not** add a `CNAME` file to the repo. Deployment is Actions-based; the custom
  domain lives in repository Settings only.

---

## 1. Bob does first (pre-flight, outside Cursor)

1. Mint the token: dash.cloudflare.com → My Profile → API Tokens → Create Token →
   **Custom token**.
   - Permissions (three rows):
     `Zone → Zone → Read` · `Zone → DNS → Edit` · `Zone → Dynamic Redirect → Edit`
     (dropdown may say "Dynamic URL Redirects"; if absent, skip the row — §6 then
     falls back to dashboard clicks and the order still completes).
   - Zone Resources: **All zones** (acceptable: token expires) or the eight zones
     in §2 if preferred.
   - TTL: set the end date to **tomorrow**.
2. In the terminal session Cursor will use:
   `export CF_API_TOKEN='<paste>'` — the token lives only in that shell's
   environment.
3. After the run completes (§8): **revoke the token** in the dashboard. This is the
   closing click of M4.

## 2. Domains in scope

| Role | Domain |
|---|---|
| **Canonical** | ai-sdlc.institute |
| Alias → 301 | opensdlc.com, opensdlc.org, ai-sdlc.ai, ai-sdlc.com, aisdlc.institute, aisdlc.org, saassdlc.com |

Alias zones absent from the Cloudflare account are skipped and reported (§7), not
created. Adding zones is out of mandate.

## 3. Phase 0 — Preconditions (read-only)

```bash
# 3.1 Deploy artifact is live (expect 200)
curl -s -o /dev/null -w "%{http_code}\n" https://aisdlc.github.io/curriculum/

# 3.2 Token present and valid (expect "status":"active"; do not echo the token)
test -n "$CF_API_TOKEN" && echo "token: present" || echo "token: MISSING"
curl -s -H "Authorization: Bearer $CF_API_TOKEN" \
  https://api.cloudflare.com/client/v4/user/tokens/verify
```

Abort and report if the deploy check is not 200 or the token is missing/inactive.

## 4. Phase 1 — Survey and classification (read-only) → **STOP 1**

```bash
# 4.1 All zones (note id, name, status for every §2 domain found)
curl -s -H "Authorization: Bearer $CF_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/zones?per_page=50" 

# 4.2 For EVERY §2 zone found — full record dump, saved as rollback backup
#     (repeat per zone; $ZID = zone id, $ZNAME = zone name)
curl -s -H "Authorization: Bearer $CF_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/zones/$ZID/dns_records?per_page=100" \
  | tee "dns-backup-$ZNAME-$(date +%Y%m%d).json"
```

Backups stay local; they are **not** committed (they may contain infrastructure
detail with no business in a public repo).

Abort if `ai-sdlc.institute` is not in the account.

**Classify every record in `ai-sdlc.institute`:**

| Class | Rule |
|---|---|
| **KEEP** | MX; TXT containing SPF/DKIM/DMARC/verification; NS/SOA; anything mail-related |
| **REPLACE** | apex `A`/`AAAA`/`CNAME` and `www` records pointing at GHL / LeadConnector infrastructure (delete, then recreate per §5) |
| **DELETE** | `portal.*` and any other CNAME/A targeting gohighlevel / leadconnector / msgsndr hosts with no successor |
| **REVIEW** | anything that fits none of the above — list it, do not guess |

For each **alias zone** found: classify the same way (KEEP mail records; note apex/www
records that the §6 placeholder will replace; flag anything that looks live-in-use as
REVIEW rather than silently replacing it).

**STOP 1 — present to Bob, one batched block:**
(a) the `ai-sdlc.institute` REPLACE + DELETE lists, verbatim (type, name, content);
(b) any REVIEW items with your recommendation;
(c) the per-alias-zone table: found/absent, what the placeholder will replace.
Wait for his confirmation. His reply is the sole authorization to mutate. Anything he
strikes moves to KEEP.

## 5. Phase 2 — Primary zone cutover (`ai-sdlc.institute`)

### 5.1 Delete (only what STOP 1 confirmed)

```bash
# per confirmed record id
curl -s -X DELETE -H "Authorization: Bearer $CF_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/zones/$ZID/dns_records/$RID"
```

Log each deleted record's JSON (from the backup) alongside the API response.

### 5.2 Create (nine records, all `proxied:false` — grey cloud, mandatory through
GitHub verification and cert issuance; may remain grey permanently)

```bash
# Apex A ×4 — repeat for 185.199.108.153 / .109.153 / .110.153 / .111.153
curl -s -X POST -H "Authorization: Bearer $CF_API_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.cloudflare.com/client/v4/zones/$ZID/dns_records" \
  -d '{"type":"A","name":"ai-sdlc.institute","content":"185.199.108.153","proxied":false,"ttl":1}'

# Apex AAAA ×4 — repeat for 2606:50c0:8000::153 / 8001::153 / 8002::153 / 8003::153
curl -s -X POST -H "Authorization: Bearer $CF_API_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.cloudflare.com/client/v4/zones/$ZID/dns_records" \
  -d '{"type":"AAAA","name":"ai-sdlc.institute","content":"2606:50c0:8000::153","proxied":false,"ttl":1}'

# www CNAME ×1
curl -s -X POST -H "Authorization: Bearer $CF_API_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.cloudflare.com/client/v4/zones/$ZID/dns_records" \
  -d '{"type":"CNAME","name":"www.ai-sdlc.institute","content":"aisdlc.github.io","proxied":false,"ttl":1}'
```

Readback check, then resolver check:

```bash
dig @1.1.1.1 ai-sdlc.institute A +short      # expect the four 185.199.x.153 IPs
dig @1.1.1.1 ai-sdlc.institute AAAA +short   # expect the four 2606:50c0 IPs
dig @1.1.1.1 www.ai-sdlc.institute +short    # expect aisdlc.github.io then GitHub IPs
dig @1.1.1.1 ai-sdlc.institute MX +short     # expect UNCHANGED vs backup
```

### 5.3 → **STOP 2 — Bob's clicks (GitHub)**

Tell Bob the records verify, then wait while he does, in order:

1. github.com/AISDLC/curriculum → **Settings → Pages → Custom domain** →
   `ai-sdlc.institute` → Save. Wait for the DNS check to pass.
2. When the certificate issues (minutes to ~an hour), tick **Enforce HTTPS**.

While waiting you may poll, read-only:

```bash
curl -sI https://ai-sdlc.institute/ | head -5    # until 200 with valid cert
```

Bob's "done/enforced" clears STOP 2.

## 6. Phase 3 — Alias zones (redirect sweep)

For each alias zone found in §4, in this order:

1. If no apex web record exists (post-classification), create the placeholder the
   redirect rule needs to fire:

```bash
curl -s -X POST -H "Authorization: Bearer $CF_API_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.cloudflare.com/client/v4/zones/$ZID/dns_records" \
  -d '{"type":"A","name":"'"$ZNAME"'","content":"192.0.2.1","proxied":true,"ttl":1}'
# and the www variant, proxied:true, same content
```

2. Set the zone's single redirect rule (path- and query-preserving, per the
   domain-brand ruling):

```bash
curl -s -X PUT -H "Authorization: Bearer $CF_API_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.cloudflare.com/client/v4/zones/$ZID/rulesets/phases/http_request_dynamic_redirect/entrypoint" \
  -d '{
    "rules": [{
      "expression": "true",
      "description": "301 to canonical ai-sdlc.institute",
      "action": "redirect",
      "action_parameters": {
        "from_value": {
          "status_code": 301,
          "target_url": { "expression": "concat(\"https://ai-sdlc.institute\", http.request.uri.path)" },
          "preserve_query_string": true
        }
      }
    }]
  }'
```

3. Verify: `curl -sI http://$ZNAME/anything` → `301` with
   `Location: https://ai-sdlc.institute/anything`.

If the token lacks the Dynamic Redirect permission (PUT returns an auth error): create
the placeholders only, and hand Bob the per-zone rule as dashboard clicks
(Rules → Redirect Rules → Create: match all incoming requests → 301 → dynamic
`concat("https://ai-sdlc.institute", http.request.uri.path)`, preserve query string).
Report which zones went which way.

## 7. Phase 4 — Report and PR (M5 opens)

Compose `docs/protocol-3/CUTOVER-REPORT.md`:

- Per-zone before/after tables (from backups vs. final readback), timestamps (UTC).
- Verification outputs: dig results, `curl -I https://ai-sdlc.institute/` (status +
  cert issuer), per-alias 301 checks, MX-unchanged confirmation.
- Zones absent from the account (skipped), REVIEW items and their dispositions.
- **72-hour observation window: opens at Enforce-HTTPS timestamp; record it.**
- Checklist stub for the remaining M5 steps, explicitly ordered:
  ☐ 72h window clean → ☐ GHL export (contacts, lists, form submissions) →
  ☐ GHL cancellation (irreversible; only after export verified) → ☐ dated report
  line appended → ☐ LinkedIn post cleared for publication.
- Token line: mint time, scope, revocation time (Bob supplies revocation confirm).

Branch `protocol-3/m4-m5-dns-cutover` containing exactly two files: the report and
this order at `docs/protocol-3/M4-DNS-EXECUTION-ORDER.md`. Open the PR with drafted
"Commit message" + "Extended description" per the established merge protocol
(merge commit, institutional identity ratifies). Bob merges.

## 8. Close of run

Final message to Bob, four lines:
1. Cutover state (all green / exceptions).
2. **Revoke the token now** (§1.3).
3. 72h window opened at `<timestamp>`; GHL export before any cancellation.
4. PR link awaiting merge.

— End of order. Nothing beyond this file's scope is authorized. —
