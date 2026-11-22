# GEENIX — Web Development & Digital Solutions

> **Innovate. Build. Elevate Your Vision.**

GEENIX is a Sri Lanka-based web development and digital solutions studio building **fast, accessible, secure, and conversion-focused digital experiences**.

🌐 **Website:** https://www.geenix.live/

---

## ✨ Core Capabilities

- **Web Development:** Custom websites & full-stack apps (React, Next.js, Node.js, REST APIs)
- **WordPress & WooCommerce:** Bloat-free custom themes, local Sri Lankan payment gateways (PayHere, WebXpay, Koko, Mintpay) & Stripe
- **UI/UX Design:** Figma prototyping, accessible WCAG AA design systems, mobile-first UX
- **Technical SEO & Performance:** Structured JSON-LD schema, sub-1.5s load times, Core Web Vitals optimization

---

## 📁 Project Structure

```text
GEENIX/
├── assets/
│   ├── css/
│   │   ├── style.css              # 2026 Dark-Luxury design tokens, layout, homepage & 404
│   │   ├── pages.css              # Shared inner & service page layouts
│   │   └── chatbot.css            # Deferred concierge widget styles
│   └── js/
│       ├── main.js                # Core interactions, accessible drawer, forms & scroll reveals
│       └── chatbot.js             # Hardened, zero-key-leak GEENIX concierge assistant
├── images/                        # Brand logos, social OG card & PWA icons
├── services/                      # Service hub & 8 specialized service landing pages
│   ├── index.html
│   ├── web-development/index.html
│   ├── nextjs-development/index.html
│   ├── react-development/index.html
│   ├── wordpress-development/index.html
│   ├── woocommerce-development/index.html
│   ├── ui-ux-design/index.html
│   ├── seo-services/index.html
│   └── website-performance/index.html
├── about/index.html               # Company philosophy & workflow
├── blog/index.html                # Engineering & SEO insights
├── contact/index.html             # Direct channels & project inquiry form
├── faq/index.html                 # Pricing, tech & ownership FAQ
├── portfolio/index.html           # Featured solutions & standards
├── .github/workflows/             # Azure Static Web Apps CI/CD
├── staticwebapp.config.json       # HTTP security headers, caching & 301 SEO redirects
├── site.webmanifest               # PWA manifest
├── robots.txt                     # Crawler directives
├── sitemap.xml                    # XML sitemap
├── index.html                     # Homepage
└── 404.html                       # Custom 404 error page
```

---

## 🔒 Security Posture

- **Strict HTTP Security Headers** configured in `staticwebapp.config.json`: `Content-Security-Policy` (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and `Cross-Origin-Resource-Policy`.
- **Zero Client-Side Secrets:** No private API keys are embedded in frontend JavaScript. To connect an LLM backend to the chat widget, configure `CHAT_PROXY_ENDPOINT` in `assets/js/chatbot.js` to point to a server-side proxy (e.g., an Azure Static Web Apps managed Function at `/api/chat`).
- **DOM XSS Protection:** All dynamic UI rendering uses safe DOM node construction (`textContent`) with strict URL scheme allowlisting rather than `innerHTML`.
- **Subresource Integrity (SRI):** Third-party icon stylesheets are verified with SHA-512 integrity hashes and zero inline event handlers.

---

## 📬 Contact

- **Email:** [hello@geenix.live](mailto:hello@geenix.live)
- **Phone / WhatsApp:** [+94 71 893 4434](tel:+94718934434)
- **Location:** Colombo, Western Province, Sri Lanka

---

## 📄 License

Proprietary — see [LICENSE](LICENSE) for details.
