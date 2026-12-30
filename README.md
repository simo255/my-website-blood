# my-website-blood

<p align="center">
  <img src="docs/performance-card-blood.svg" alt="Blood-styled performance comparison card: under Slow 4G and 4x CPU throttling, Blood reaches first paint in 1.35 seconds versus 3.12 seconds for Angular, and ships 9.5 KB of JavaScript versus 388 KB." width="100%">
</p>

I wanted to try Blood, so I decided to port my website to it.

This repository contains the Blood version of my Angular 19 portfolio. I built it myself as a hands-on way to try Blood.

No Angular, Node.js, npm, or Sass is needed to build this version. Blood owns the site data, front-matter parsing, Markdown rendering, page templates, routing output, and asset copying. A small vanilla JavaScript file handles browser-only interactions.

## Build

Requirements: Blood 0.0.28+ and Clang 16+.

```sh
blood pkg lock
blood build site.main -o site-build.exe
./site-build.exe dist
```

On Linux/macOS the executable is `site-build`; pass any output directory as the first argument (default: `dist`). `blood run site.main -- dist` also works.

## Output

```text
dist/
├── index.html
├── 404.html
├── blogs/
│   ├── index.html
│   ├── ai-is-making-us-lazy/index.html
│   ├── cc/index.html
│   └── investing-beginner/index.html
├── assets/            # CVs, logos, images, resume.json, blog Markdown
├── web/
│   ├── styles.css     # compiled from the original Angular SCSS
│   ├── site.css       # bilingual/theme/course disclosure additions
│   └── app.js         # theme, language, menu, dialogs, copy email, scroll spy
├── favicon.ico
├── favicon.svg
└── og.jpg
```

All links are relative, so `dist/` works at a domain root or under a subpath such as GitHub Pages' `/my-website/`.

## Source map

| File | Responsibility |
|---|---|
| `src/data.blood` | Site constants, organizations, education, experience, projects, skills, blog slugs |
| `src/render.blood` | HTML escaping, localized spans, shared head/header/footer, icons |
| `src/home.blood` | Home sections, education cards, organization and project dialogs |
| `src/blogs.blood` | Front matter, date formatting, excerpts, Markdown via `pkg/md`, blog pages, 404 |
| `src/main.blood` | Build orchestration and recursive asset copying |
| `src/site_tests.blood` | Unit tests for parsing, dates, excerpts, and escaping |
| `web/app.js` | Browser interactions equivalent to the Angular services/components |
| `web/styles.css` | Compiled stylesheet from the original SCSS |
| `public/` | Original assets and blog Markdown sources |

## Editing content

- **Profile, experience, projects, skills, education:** edit `src/data.blood`.
- **Blog posts:** edit or add Markdown files in `public/assets/blogs/` and add the slug to `blog_slugs()` in `src/data.blood`.
- **UI copy:** localized strings live next to the relevant template in `src/home.blood`, `src/render.blood`, and `src/blogs.blood`.

## Behavior parity

- Routes: `/`, `/blogs/`, `/blogs/<slug>/`, and `404.html`.
- English/French switching persists in `localStorage` under `mb-site-lang`; the whole DOM is bilingual and updates the document language and title.
- Light/dark theme persists under `color-scheme`, follows the system preference when unset, and supports cross-tab storage updates.
- Header scroll spy, mobile menu, education course disclosure, experience/organization dialogs, project dialogs, copy-email feedback, and back-to-top all match the Angular behavior.
- Markdown posts are rendered at build time, so article pages work without JavaScript.

## Performance comparison

Lab comparison of the **production builds** of the original Angular site and this Blood port, served by the same local Python static server. Both versions rendered the full home page with the same visible text length (5,542 characters) and no console errors. Measured on 2026-12-30 with Chrome headless via Playwright on Windows.

### Throttled mobile

Median of 3 cold runs at 390×844, Slow 4G (~1.6 Mbps, 150 ms latency), 4× CPU throttling, external Google Fonts blocked so both builds run under the same local conditions.

| Metric | Angular | Blood |
|---|---:|---:|
| First Contentful Paint | 3.12 s | **1.35 s** |
| Largest Contentful Paint | 3.12 s | **1.35 s** |
| Load | 3.23 s | **1.61 s** |
| Total blocking time | 653 ms | **0 ms** |
| CLS | 0 | 0 |
| Requests | 17 | **11** |
| JavaScript requests | 5 | **1** |
| JavaScript transfer | 388.1 KB | **9.5 KB** |
| Total transfer | 444.8 KB | **158.8 KB** |
| DOM nodes | **387** | 1,297 |

Under realistic mobile network and CPU throttling, Blood reaches first paint about **2.3× faster**, loads about **2× faster**, ships **97.5% less JavaScript**, and has no blocking JavaScript.

### Unthrottled localhost

Median of 5 cold runs at 1440×1000, no network or CPU throttling.

| Metric | Angular | Blood |
|---|---:|---:|
| First Contentful Paint | **164 ms** | 204 ms |
| Load | **173 ms** | 262 ms |
| Total blocking time | 56 ms | **0 ms** |
| JavaScript decoded | 386.6 KB | **9.3 KB** |
| CSS decoded | **9.6 KB** | 55.2 KB |
| Total decoded | 487.4 KB | **165.5 KB** |
| DOM nodes | **387** | 1,297 |

On unthrottled localhost, Angular paints slightly sooner: its initial HTML/CSS is smaller, and its 388 KB of JavaScript loads instantly from memory. Blood still ships far less JavaScript and avoids long tasks.

### Reading the results

- **Real-world visitors:** the throttled result is the more representative one. Blood's much smaller JavaScript and total payload make first paint and load roughly twice as fast on a constrained connection.
- **Localhost caveat:** Angular's initial paint is faster when bandwidth is effectively unlimited. Blood's larger initial HTML/CSS and pre-rendered dialog markup cost more parse time locally, and Blood has more DOM nodes because all modals are generated upfront.
- **Scope:** these are lab measurements; real-device performance varies with hardware, network, browser, fonts, and caching. Compare production builds, not Angular's dev server, for a fair result.

## Tests

```sh
blood test .
```

## Deploy

Publish the generated `dist/` directory with any static host (GitHub Pages, Cloudflare Pages, Netlify, nginx). The original Cloud Run setup only needs nginx to serve `dist/` with `404.html` as the not-found page.
