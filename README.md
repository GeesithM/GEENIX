# GEENIX - Web Development & Digital Solutions

> **Innovate. Build. Elevate Your Vision.**

GEENIX is a Colombo-based web design and development studio in Sri Lanka building fast, accessible, self-hosted, and conversion-focused web experiences.

- **Website:** https://www.geenix.live/

## Core Capabilities

- **Web Development:** Custom business websites and full-stack web apps (React, Next.js, TypeScript, REST APIs)
- **WordPress & WooCommerce:** Bloat-free custom themes, local Sri Lankan payment gateways (PayHere, WebXpay, Genie, Koko, Mintpay), and Stripe
- **UI/UX Design:** Clickable Figma prototypes, WCAG AA dark/light design systems, and mobile-first layouts
- **Technical SEO & Performance:** Schema.org `@graph` JSON-LD, self-hosted WOFF2 typography, zero-third-party render-blocking assets, and Core Web Vitals optimization

## Project Structure

```text
GEENIX/
├── assets/
│   ├── css/
│   │   ├── core.css               # Shared tokens, self-hosted fonts, header, cards, FAQ, footer & reset
│   │   ├── home.css               # Homepage hero workbench, ribbon, services & interactive workflow
│   │   ├── pages.css              # Inner page hero specs, capability grids, FAQ search & guide TOC
│   │   ├── interactive.css        # Interactive Website Planner, starter chips & inquiry forms
│   │   ├── 404.css                # 404 error page layout
│   │   ├── command.css            # Lazy-loaded Quick Find search dialog styles
│   │   └── chatbot.css            # Lazy-loaded GEENIX assistant dialog styles
│   ├── fonts/                     # Self-hosted Latin WOFF2 subsets (Instrument Sans, IBM Plex Mono)
│   └── js/
│       ├── core.js                # Shared runtime, theme iris VT, Colombo status, drawers & lazy loaders
│       ├── home.js                # Homepage 3-tab Sample Website showcase & workflow switcher
│       ├── interactive.js         # Website Planner recommendations, URL sync & Web3Forms submission
│       ├── command.js             # Lazy-loaded Quick Find global search modal
│       └── chatbot.js             # Lazy-loaded zero-key-leak GEENIX assistant
├── images/                        # Optimized WebP navbar emblem, JPEG social cards & PWA icons
├── services/                      # Service hub + 8 dedicated service pages
├── blog/                          # Guides hub + 3 Sri Lanka planning, payment & platform guides
├── about/index.html               # Colombo studio overview & 4-step process
├── portfolio/index.html           # Filterable examples & website capabilities
├── contact/index.html             # Direct channels, response guarantee & inquiry form
├── faq/index.html                 # Searchable FAQ answers & timelines
├── .github/workflows/             # Azure Static Web Apps CI/CD
├── staticwebapp.config.json       # Immutable font/image caching, CSP & 301 SEO redirects
├── site.webmanifest               # PWA manifest
├── robots.txt                     # Search & AI crawler directives
├── sitemap.xml                    # XML sitemap
├── llms.txt                       # Machine-readable studio summary
├── index.html                     # Flagship homepage
└── 404.html                       # Custom 404 error page
```

## Security & Performance Architecture

- **Zero Third-Party Blocking Requests:** Instrument Sans and IBM Plex Mono are self-hosted in `assets/fonts/` with font-metric fallback matching (`size-adjust` / ascent-override) and immutable 1-year cache headers.
- **Strict `'self'` Content-Security-Policy:** `default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; object-src 'none'; frame-ancestors 'none';` enforced both in `staticwebapp.config.json` and HTML `<meta>` tags.
- **Page-Scoped & On-Demand Bundles:** `command.js`/`command.css` and `chatbot.js`/`chatbot.css` load only on hover, focus, keyboard shortcut, or click - keeping cold initial page payloads minimal.
- **DOM XSS Protection:** Zero `innerHTML` or inline `.style` mutations in JavaScript; all dynamic components construct DOM nodes via `textContent` and safe attributes.

## Contact

- **Email:** [hello@geenix.live](mailto:hello@geenix.live)
- **Phone / WhatsApp:** [+94 71 893 4434](tel:+94718934434)
- **Location:** Colombo, Western Province, Sri Lanka

## License

Proprietary - see [LICENSE](LICENSE) for details.
