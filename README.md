# my-website-blood

Static portfolio generator for **Mohamed Bennouna**, ported from the Angular 19 site to Blood.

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
- Header scroll spy, mobile menu, reveal animations, education course disclosure, experience/organization dialogs, project dialogs, copy-email feedback, and back-to-top all match the Angular behavior.
- Markdown posts are rendered at build time, so article pages work without JavaScript.

## Tests

```sh
blood test .
```

## Deploy

Publish the generated `dist/` directory with any static host (GitHub Pages, Cloudflare Pages, Netlify, nginx). The original Cloud Run setup only needs nginx to serve `dist/` with `404.html` as the not-found page.
