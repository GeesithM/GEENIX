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
│   ├── js/                       # Zero-dependency Vanilla JS modules (core, interactive)
│   └── fonts/                    # Self-hosted Space Grotesk, Inter & IBM Plex Mono WOFF2 fonts
├── images/                       # Official transparent G favicons, OG card, logos & WebP visuals
├── robots.txt                    # Search crawler rules
├── sitemap.xml                   # XML sitemap
├── site.webmanifest              # PWA manifest
├── llms.txt                      # AI crawler summary
└── staticwebapp.config.json      # Azure Static Web Apps CSP, caching & 301 redirects
```

## Local Preview

```bash
python -m http.server 8123 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8123/` in your browser.
