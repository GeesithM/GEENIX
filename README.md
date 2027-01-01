# GEENIX - Official Website (`www.geenix.live`)

Fast, modern, mobile-first digital agency website built with pure **HTML5**, modular **CSS3**, and zero-dependency **Vanilla JavaScript** for Azure Static Web Apps.

## Project Structure

```text
├── index.html                    # Simplified 5-section homepage
├── 404.html                      # Custom 404 page
├── about/                        # About GEENIX
├── services/                     # Services hub + Website Planner + 8 service pages
├── portfolio/                    # Portfolio showcase
├── blog/                         # Guides hub + 3 Sri Lanka guides
├── faq/                          # Searchable FAQ page
├── contact/                      # Direct contact & FormSubmit inquiry page
├── assets/
│   ├── css/                      # Modular stylesheets (core, home, pages, interactive, 404)
│   ├── js/                       # Zero-dependency Vanilla JS modules (verify-init, turnstile-gate, core, interactive)
│   └── fonts/                    # Self-hosted Space Grotesk, Inter & IBM Plex Mono WOFF2 fonts
├── api/                          # Mirror Azure Static Web Apps managed API (/api/verify-turnstile)
├── images/                       # Official transparent G favicons, OG card, logos & WebP visuals
├── worker.mjs                    # Cloudflare Worker entrypoint (/api/verify-turnstile + static ASSETS)
├── wrangler.jsonc                # Cloudflare Workers Static Assets configuration
├── .assetsignore                 # Excludes non-public source/config files from static asset upload
├── robots.txt                    # Search crawler rules
├── sitemap.xml                   # XML sitemap
├── site.webmanifest              # PWA manifest
├── llms.txt                      # AI crawler summary
└── staticwebapp.config.json      # Azure Static Web Apps CSP, caching, Node 22 runtime & 301 redirects
```

## Cloudflare Turnstile Verification

GEENIX displays a full-screen, CSP-safe Cloudflare Turnstile verification screen (`action: site-verify`) on initial entry once per browser session (`sessionStorage`). Tokens are verified server-side via `POST /api/verify-turnstile` against `https://challenges.cloudflare.com/turnstile/v0/siteverify`:

- **Cloudflare Workers (`worker.mjs` + `wrangler.jsonc`):** Primary production host for `www.geenix.live`. Configure the Worker secret `TURNSTILE_SECRET_KEY` (and optional comma-separated `TURNSTILE_HOSTNAMES`, defaulting to `www.geenix.live,geenix.live`). In Cloudflare Dashboard → Workers → `geenix` → Settings → Build, ensure the deploy command is `npx wrangler deploy`.
- **Azure Static Web Apps (`api/`):** Mirror managed Azure Functions v4 endpoint at `/api/verify-turnstile`. Add `TURNSTILE_SECRET_KEY` (or `TURNSTILE_SECRET`) in Azure SWA Environment Variables (and optional `TURNSTILE_HOSTNAMES`).

## Local Preview

```bash
python -m http.server 8123 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8123/` in your browser. Note that static-only `http.server` does not execute `/api/verify-turnstile`; use `npx wrangler dev` (with `.dev.vars` containing a test secret and `TURNSTILE_HOSTNAMES=localhost,127.0.0.1`) to test verification locally.

## API Verification Tests

```bash
node --test api/test/turnstile.test.mjs
```
