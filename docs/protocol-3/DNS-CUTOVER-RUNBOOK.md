# DNS Cutover Runbook — ai-sdlc.institute → GitHub Pages

Human-executed. The agent verifies but never touches DNS, registrar, or
GoHighLevel. Do steps in order; each has a gate.

## 0. Precondition
M3 green: Pages workflow deployed successfully at least once.

## 1. GitHub Pages settings (browser, AISDLC account)
Repo → Settings → Pages → Source: **GitHub Actions** (should already be set
by the workflow's first run). Custom domain: `ai-sdlc.institute` → Save.
Ignore "improperly configured" warnings until DNS propagates.

## 2. DNS records (at the registrar for ai-sdlc.institute)
Lower TTL to 300 first if currently high; wait out the old TTL, then set:

Apex `ai-sdlc.institute`:
- A     185.199.108.153
- A     185.199.109.153
- A     185.199.110.153
- A     185.199.111.153
- AAAA  2606:50c0:8000::153
- AAAA  2606:50c0:8001::153
- AAAA  2606:50c0:8002::153
- AAAA  2606:50c0:8003::153

`www.ai-sdlc.institute`:
- CNAME  aisdlc.github.io

Remove any old A/CNAME records pointing at GoHighLevel.

Gate: `dig +short ai-sdlc.institute A` returns the four 185.199.* addresses;
`dig +short www.ai-sdlc.institute CNAME` returns `aisdlc.github.io.`

## 3. HTTPS
Back in Settings → Pages: once the domain check passes, tick
**Enforce HTTPS** (appears after the certificate is issued — can take up to
~1h). Gate: `curl -sI https://ai-sdlc.institute/ | head -1` → HTTP/2 200,
and `http://` redirects to `https://`.

## 4. opensdlc.org
At its registrar: HTTP forwarding / redirect, **301 permanent**, to
`https://ai-sdlc.institute` (no path preservation). Gate:
`curl -sI http://opensdlc.org/ | grep -i location` → the apex URL.

## 5. Retirement gate (GoHighLevel)
Only after: the agent's `CUTOVER-REPORT.md` exists with green checks, AND
72 hours have passed with the site reachable. Then cancel GHL. Export/keep
any GHL data you might ever need **before** cancelling — cancellation is the
one non-reversible step in this protocol.
