# Jazz Code

A 40-chapter interactive field manual on system design for vibecoders: how web apps actually work, where AI coding tools cut corners, and what to tell your AI before you ship.

**Live manual:** [https://j-m-ng.github.io/jazz-code/](https://j-m-ng.github.io/jazz-code/)

## What is inside

- **Open 7-part, 40-chapter manual:** Read cover to cover following **SparkNote** from a weekend browser prototype to production SaaS, or jump directly to whatever broke today (CORS, RLS, Stripe webhooks, N+1 queries, serverless connection pools).
- **Interactive schematic diagrams:** Click any node or step hop-by-hop (`1 -> 2 -> 3`) through the request flow to inspect what crosses each boundary in plain English.
- **Plausible misconception checks:** Multiple-choice, sequence-ordering, and matching checks written around real traps vibecoders hit (`VITE_` bundle leaks, `mode: "no-cors"`, `service_role` bypassing RLS, serverless un-awaited promises, check-then-act webhook races).
- **Searchable Prompt Index:** Every chapter includes a copyable prompt rule, indexed across all 7 parts.
- **Daily Tradeoff & Review Queue:** A daily architectural scenario and spaced-repetition review queue stored locally in your browser (`jazz_code_progress_v1`) with JSON export/import backup.

## Design and stack

- **Editorial field manual layout:** Built on [J-M-NG/ui-kit](https://github.com/J-M-NG/ui-kit) pure defaults (obsidian neutral accent, ink blue links, Newsreader serif headings, DM Sans body, JetBrains Mono code, OS-driven light/dark theme, WCAG 2.2 AA verified across 228 token pairs).
- **Static client-side app:** React 19 + TypeScript + Vite (`base: './'`), zero backend or login required.
- **Automated checks:** Vitest suite + GitHub Actions deployment to GitHub Pages.
- **Editorial guide:** See [CONTENT-GUIDE.md](./CONTENT-GUIDE.md) for voice, structure, check, and diagram rules.

## Local development

```bash
npm install
npm run dev
```

## Verification

```bash
npx tsc --noEmit
npm test
npm run build
```
