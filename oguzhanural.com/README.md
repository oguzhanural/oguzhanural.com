# Oğuzhan Ural’s portfolio

Personal portfolio built with Next.js 16 App Router, React 19, and Tailwind CSS 4.
vinext provides a second local runtime and build path prepared for Cloudflare
Workers. Curated profile, project, and contact content lives in `src/content/`.

## Requirements

Run all commands from the nested `oguzhanural.com/` application directory
(`cd oguzhanural.com` from the repository root).

The generated Cloudflare tooling requires Node.js `^22.23.0 || ^24.22.0 ||
^26.12.0`, which is stricter than Next.js 16’s minimum. Local verification used
Node.js 26.12.0. Install the locked dependencies with `npm ci`.

## Development

The regular Next.js workflow remains available at `http://localhost:3000`:

```bash
npm ci
npm run dev
```

To run vinext in the local Cloudflare Workers runtime at
`http://localhost:3001`:

```bash
npm run dev:vinext
```

## Verification

Generate local Cloudflare runtime types before a standalone TypeScript check:

```bash
npm ci
npx cf workers types
npx tsc --noEmit
npm run lint
npm run build
npx vinext check
npm run build:vinext
```

`npm run lint` uses the ESLint CLI directly. `npm run build` produces the normal
Next.js output; `npm run build:vinext` produces Cloudflare Build Output under
`.cloudflare/output/`. Generated types and build output are gitignored.

Preview the built Worker locally at `http://localhost:4173`:

```bash
npm run start:vinext
```

Stop `dev:vinext` before starting `start:vinext`; the local Workers sessions share
persistent runtime state and can conflict if run together.

For a browser smoke test, visit `/`, `/reading`, `/ask`, `/how-it-works`, and
`/resume-oguzhan-ural.pdf`. Check the browser console for runtime or hydration
errors, follow the navigation links, exercise the local conversation interface,
and check Tailwind styling and the binary ocean, chapter transitions, sound and pause controls at
desktop and mobile widths. On `/reading`, switch the three filters, open and close a book, and repeat with reduced motion. In
development, `/reading?fixtures` adds placeholder books to the empty
collections; they are never part of a production build's public list. Automated HTTP verification covers route responses, metadata,
RSC responses, static assets, CSS output, and PDF integrity; it does not replace
these browser checks.

## Cloudflare Workers preparation

`vite.config.ts` configures vinext with the Cloudflare Vite plugin, and
`cloudflare.config.ts` defines the Worker, Node.js compatibility, static assets,
and logs/traces. No shared cache, image optimization service, AI service, or
database binding is configured. This setup follows the current
[official vinext initialization flow](https://vinext.dev/docs/deploying/cloudflare).
The generated `cf` CLI and Cloudflare Vite plugin currently use beta releases.

The project is prepared for Cloudflare Workers, but production deployment,
account configuration, CI/CD, DNS, and custom-domain setup are not complete.
The initializer also adds `deploy:vinext`; it is not part of local verification
and has not been run.

## Assets and metadata

The application icon is `src/app/icon.svg`, discovered through the App Router
file convention. The résumé is served from `public/resume-oguzhan-ural.pdf` at
`/resume-oguzhan-ural.pdf`. Root metadata uses `src/content/site.ts`.

## Current implementation

The homepage renders the curated portfolio. `/reading` shows the reading list
from `src/content/reading.ts` as a filterable list, with
an in-place detail panel; covers are displayed from Open Library and fall back
to a typeset title card. `/ask` provides a local conversation
interface; it is not connected to a language model. `/how-it-works` documents the
architecture and distinguishes implemented, planned, and future features.
Production hosting and CI/CD details remain undocumented until deployment.

The homepage uses a lazy Three.js point cloud with scroll-driven shader shapes. The source names and UTF-8 encoding live in src/content/ocean.ts. Motion preferences and WebGL availability determine whether the static SVG or animated ocean appears. Original painted assets remain archived in public/opening.
