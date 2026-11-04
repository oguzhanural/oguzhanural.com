# Oğuzhan Ural’s portfolio

Personal portfolio built with Next.js App Router, React, and Tailwind CSS.
Curated profile, project, and contact content lives in `src/content/`.

## Development

```bash
npm ci
npm run dev
```

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Assets and metadata

The application icon is `src/app/icon.svg`, discovered through the App Router
file convention. The résumé is served from `public/resume-oguzhan-ural.pdf` at
`/resume-oguzhan-ural.pdf`. Root metadata uses `src/content/site.ts`.

## Current implementation

The homepage renders the curated portfolio. `/ask` provides a local conversation
interface; it is not connected to a language model. `/how-it-works` documents the
architecture and distinguishes implemented, planned, and future features.
Production hosting and CI/CD details remain undocumented until deployment.
