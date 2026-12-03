# Codexa Documentation

Documentation for the separately released [Codexa packages](https://jsr.io/@codexa): HTTP, Core, Bus, OpenAPI, SDK, and CLI. HTTP dispatch uses Web APIs. Other features can require Deno.

Live at: [https://codexa-docs.vercel.app](https://codexa-docs.vercel.app)

Built with [Next.js](https://nextjs.org) and [Fumadocs](https://fumadocs.dev), content is written in MDX under `content/docs/`.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command             | Purpose                                      |
| --- | --- |
| `npm run dev`        | Start the local dev server (Turbopack)       |
| `npm run build`      | Production build                             |
| `npm run start`      | Serve a production build                     |
| `npm run types:check`| Generate route types, then type-check        |
| `npm run docs:check` | Check internal links, example JSON, and prose rules |
| `npm run lint`       | Lint with Biome                              |
| `npm run format`     | Format with Biome                            |

## Project structure

```
content/docs/en/        MDX documentation pages, grouped by module
src/app/[lang]/         Localized routes: landing page, docs layout, OG/sitemap/robots
src/components/home/    Landing page sections (hero, install tabs, code showcase, features)
src/lib/                Shared config: i18n, source loader, layout options, app metadata
public/                 Static assets: logo, favicons
```

## Content

Each page lives at `content/docs/en/<path>.mdx` with frontmatter (`title`, `description`, optional `icon`). Sidebar grouping and ordering come from the `meta.json` file in each folder. Keep navigation entries free of decorative separators.

The source loader groups Core features under `Core` without changing their existing routes. The Core overview explains memory, Redis, and Deno KV stores and links to the other public subpaths.

Only `en` has real content today. `ar`, `ur`, `fr`, and `nl` are wired up through `fumadocs-core/i18n` but not yet translated.

## Deployment

Deployed on Vercel. Its Next.js framework preset handles the build and output directories. Set `NEXT_PUBLIC_SITE_URL` to the production domain if it differs from `https://codexa-docs.vercel.app`. Canonical URLs, the sitemap, robots output, and social metadata share that setting.

The sitemap includes the available English documentation. The unfinished OAuth guide is marked noindex and excluded from the sitemap. Markdown exports use an `X-Robots-Tag` header to keep them from competing with the HTML pages in search results. Benchmark downloads bypass locale routing.

## License

MIT © Codexa-by-HQ
