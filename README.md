# Jazz Code

System design for vibecoders: learn the architectural decisions behind what your AI builds, one bite-sized lesson at a time.

**Live site:** [https://j-m-ng.github.io/jazz-code/](https://j-m-ng.github.io/jazz-code/)

## What is inside

- **7-unit, 40-lesson curriculum:** Follows **SparkNote**, a fictional AI-powered notes app, from a weekend browser prototype to user accounts, AI summaries, payments, caching, and scaling.
- **Interactive checks:** Multiple-choice, step-ordering, and concept-matching questions with plain-English explanations.
- **Declarative architecture diagrams:** Visual SVG diagrams showing how browsers, APIs, databases, caches, queues, and secrets connect.
- **Copyable AI prompt rules:** Every lesson includes a practical "What to tell your AI" rule, plus a searchable **Prompts** library across all 40 lessons.
- **Daily Tradeoff & Review Queue:** A deterministic daily decision question, spaced-repetition review for missed questions, XP, streaks, 6 vibecoder ranks, and a **Jump anywhere** toggle.
- **100% client-side:** Zero backend or account required. Progress persists in `localStorage` (`jazz_code_progress_v1`) with JSON export and import backup.

## Tech stack

- React 19 + TypeScript + Vite (`base: './'`)
- [J-M-NG/ui-kit](https://github.com/J-M-NG/ui-kit) (`ui-kit.css` + `presets/teal.css`, WCAG 2.2 AA verified)
- `lucide-react` icons
- Vitest for curriculum, gamification, and storage tests
- GitHub Actions deployment to GitHub Pages

## Local development

```bash
npm install
npm run dev
```

## Checks and build

```bash
npx tsc --noEmit
npm test
npm run build
```
