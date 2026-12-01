import type { Unit } from '../../types/curriculum';

export const unit5: Unit = {
  id: 'unit-5',
  number: 5,
  title: 'Shipping and debugging',
  description:
    'Picking the right hosting model, wiring production secrets, fixing CORS at the right layer, reading logs, and keeping files small enough for AI tools.',
  accentColor: 'rose',
  lessons: [
    {
      id: 'u5-l1',
      unitId: 'unit-5',
      dayNumber: 25,
      kind: 'lesson',
      title: 'Static vs serverless vs always-on servers',
      subtitle: 'Matching your app’s runtime needs to GitHub Pages, Vercel, or Railway/Fly.io.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Three hosting models, three different rules',
          body: 'Not all cloud hosts work the same way. Static hosts serve pre-built HTML/JS/CSS files from a CDN with zero backend execution. Serverless hosts spin up short-lived functions per request (great for quick API routes, bad for 5-minute jobs or WebSockets). Always-on containers (Railway, Render, Fly.io, VPS) run a continuous Node/Python process with persistent memory and optional disk volumes.',
        },
        {
          type: 'tradeoff',
          badge: 'Comparison',
          title: 'Choosing where SparkNote runs',
          options: [
            {
              name: 'Static CDN (GitHub Pages / Cloudflare Pages / Vercel Static)',
              whenToUse: 'Client-only apps (like Jazz Code). Free, fast, zero cold starts.',
              watchOut: 'Cannot hold secret API keys or run server code.',
            },
            {
              name: 'Serverless functions (Vercel / Netlify / Cloudflare Workers)',
              whenToUse: 'Full-stack apps with short request/response APIs and managed Postgres.',
              watchOut: 'Execution timeouts (10–60s), ephemeral filesystem, stateless memory across requests.',
            },
            {
              name: 'Always-on server (Railway / Render / Fly.io)',
              whenToUse: 'WebSockets, long-running AI agents, ffmpeg/Playwright workers, or persistent-volume SQLite.',
              watchOut: 'Billed continuously (~$5+/mo) rather than scaling to zero.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Tell your AI your exact runtime constraints',
          explanation: 'Prevent your AI from using `fs.writeFile` or `setInterval` cron jobs on serverless hosts.',
          promptText:
            'We are deploying to Vercel serverless functions. Do not rely on local disk writes (`fs`), in-memory `setInterval` background timers, or WebSocket servers; keep API routes stateless and under 15 seconds.',
        },
      ],
      checks: [
        {
          id: 'u5-l1-q1',
          kind: 'mcq',
          topicTag: 'Hosting models',
          context: 'You ask your AI to send a daily 8am digest email using `node-cron` (`cron.schedule("0 8 * * *", ...)`) inside `server.ts`, then deploy to Vercel serverless functions. No emails ever send at 8am.',
          prompt: 'Why did `node-cron` never fire?',
          choices: [
            { id: 'a', text: 'Serverless functions sleep when no HTTP request is active; scheduled work on serverless requires external/platform Cron triggers hitting an HTTP route' },
            { id: 'b', text: '`node-cron` only runs in browser tabs' },
            { id: 'c', text: 'Vercel blocks outbound email ports unless CORS is enabled' },
            { id: 'd', text: 'Cron expressions use local laptop timezone instead of UTC' },
          ],
          correctChoiceId: 'a',
          explanation:
            'In-process timers (`setInterval`, `node-cron`) only work on always-on servers (like Railway/Fly.io). On serverless platforms, use Vercel Cron, GitHub Actions schedules, or Inngest/Trigger.dev to invoke an endpoint on schedule.',
        },
      ],
    },
    {
      id: 'u5-l2',
      unitId: 'unit-5',
      dayNumber: 26,
      kind: 'lesson',
      title: 'Production environment variables',
      subtitle: 'Why deploys fail when .env stays on your laptop, and build-time vs runtime variables.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Two subtleties that trip up production deploys',
          body: 'First, because `.env` is gitignored, every variable in your local `.env` must be added separately in your host’s Environment Variables settings. Second, public frontend variables (`VITE_*`, `NEXT_PUBLIC_*`) are baked into JavaScript at **build time**: if you edit one in Vercel’s dashboard, nothing changes on your live site until you trigger a fresh build!',
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Build-time vs runtime environment variables',
          diagram: {
            title: 'When environment variables are read',
            nodes: [
              {
                id: 'dash',
                label: 'Host dashboard',
                sublabel: 'Env var settings',
                detail: 'Stores separate values for Preview and Production environments.',
                kind: 'secret',
                col: 0,
                row: 1,
              },
              {
                id: 'bld',
                label: 'npm run build',
                sublabel: 'Inlines VITE_*',
                detail: 'Replaces import.meta.env.VITE_* with literal strings during compilation. Changing them later requires rebuilding.',
                kind: 'cdn',
                col: 2,
                row: 0,
              },
              {
                id: 'run',
                label: 'Serverless / API',
                sublabel: 'Reads process.env',
                detail: 'Reads secret keys at request time inside backend functions.',
                kind: 'server',
                col: 2,
                row: 2,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'dash',
                to: 'bld',
                label: 'At build time',
                detail: 'Public frontend config is frozen into static JS bundles.',
              },
              {
                from: 'dash',
                to: 'run',
                label: 'At runtime',
                detail: 'Server routes read secret keys privately per execution.',
              },
            ],
            caption: 'Always redeploy after adding or changing variables in your hosting dashboard.',
          },
          takeaway: 'Validate required env vars at server startup (or route entry) so missing keys throw an unmistakable error naming the exact variable.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Validate env vars with clear error messages',
          explanation: 'Avoid cryptic `Cannot read properties of undefined` crashes when a prod variable is missing.',
          promptText:
            'Create a small `src/server/env.ts` helper that checks required server environment variables (`DATABASE_URL`, `OPENAI_API_KEY`, `STRIPE_WEBHOOK_SECRET`) and throws an explicit error listing any missing variable names.',
        },
      ],
      checks: [
        {
          id: 'u5-l2-q1',
          kind: 'mcq',
          topicTag: 'Environment config',
          context: 'You update `VITE_SUPABASE_URL` in your Netlify dashboard from a staging project to your production project and refresh your live site immediately. The browser Network tab still sends requests to the old staging URL.',
          prompt: 'Why is the live site still using the old URL?',
          choices: [
            { id: 'a', text: '`VITE_*` variables are statically embedded during `npm run build`, so you must trigger a new build/deploy for the updated value to take effect' },
            { id: 'b', text: 'Netlify caches DNS records for 48 hours after editing environment variables' },
            { id: 'c', text: 'Supabase URLs are stored permanently in browser `localStorage`' },
            { id: 'd', text: 'You must rename the variable without the `VITE_` prefix so Vite reads it dynamically' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Static bundlers replace `import.meta.env.VITE_*` with hardcoded string literals at build time. Dashboard edits only take effect on the next build.',
        },
      ],
    },
    {
      id: 'u5-l3',
      unitId: 'unit-5',
      dayNumber: 27,
      kind: 'lesson',
      title: 'CORS and same-origin architecture',
      subtitle: 'Why browsers block cross-origin reads, and why you cannot fix CORS inside React.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Who enforces CORS, and who grants permission',
          body: 'Suppose a user is logged into their bank in Tab 1 and opens a shady site in Tab 2. Without the browser’s Same-Origin Policy, Tab 2 could silently fetch `bank.com/balance` using the user’s cookies and read their balance! That is why browsers block `https://sparknote.app` from reading responses from `https://api.otherdomain.com` unless `api.otherdomain.com` sends back `Access-Control-Allow-Origin: https://sparknote.app`.',
          analogy: {
            label: 'Analogy',
            text: 'Adding CORS headers to your frontend `fetch()` is writing your own permission slip. The browser only accepts a permission slip signed by the server you are calling.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Cross-origin preflight and response headers',
          diagram: {
            title: 'Where CORS headers actually belong',
            nodes: [
              {
                id: 'fe',
                label: 'sparknote.app',
                sublabel: 'Origin A (Browser)',
                detail: 'Sends Origin: https://sparknote.app automatically. Cannot override CORS from client JS.',
                kind: 'browser',
                col: 0,
                row: 1,
              },
              {
                id: 'be',
                label: 'api.sparknote.io',
                sublabel: 'Origin B (Backend)',
                detail: 'Handles OPTIONS preflight and responds with Access-Control-Allow-Origin: https://sparknote.app.',
                kind: 'server',
                col: 2,
                row: 1,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'fe',
                to: 'be',
                label: 'OPTIONS + POST',
                detail: 'For JSON POSTs, browser sends an OPTIONS preflight check first.',
              },
              {
                from: 'be',
                to: 'fe',
                label: 'Allow-Origin header',
                detail: 'Backend response header tells the browser it is safe to hand data to React.',
                dashed: true,
              },
            ],
            caption: 'Serving frontend and /api routes from the same domain avoids CORS completely.',
          },
          takeaway: 'If you call a third-party API (like Notion or OpenAI) that does not allow browser CORS, call it from your own backend route: never from React.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Fix CORS on the backend (or proxy same-origin)',
          explanation: 'Direct your AI to the server headers or a backend proxy route.',
          promptText:
            'Our frontend at `https://sparknote.app` is hitting a CORS error calling our backend at `https://api.sparknote.io`. Configure CORS middleware on the backend (handling `OPTIONS` preflight) to allow `http://localhost:5173` and `https://sparknote.app`.',
          antiPattern: 'Adding `headers: { "Access-Control-Allow-Origin": "*" }` or `mode: "no-cors"` to the frontend `fetch()` call.',
        },
      ],
      checks: [
        {
          id: 'u5-l3-q1',
          kind: 'mcq',
          topicTag: 'CORS',
          context: 'To silence a CORS error in React, an AI adds `mode: "no-cors"` to `fetch("https://api.example.com/notes")`. The red CORS error disappears, yet `await res.json()` now throws `SyntaxError: Unexpected end of input`.',
          prompt: 'Why did `mode: "no-cors"` break reading the JSON?',
          choices: [
            { id: 'a', text: '`mode: "no-cors"` returns an opaque response with status 0 and an unreadable empty body by design; CORS must be enabled on the backend server (or routed via your own backend proxy)' },
            { id: 'b', text: '`no-cors` requires XML instead of JSON' },
            { id: 'c', text: 'You also need `"Access-Control-Allow-Origin": "*"` inside the `fetch` request headers' },
            { id: 'd', text: 'Browsers strip JSON bodies over HTTP/2 when `no-cors` is set' },
          ],
          correctChoiceId: 'a',
          explanation:
            '`mode: "no-cors"` is a classic LLM trap: it tells the browser "send the request, I promise I do not need to read the response", producing an intentionally unreadable opaque response!',
        },
      ],
    },
    {
      id: 'u5-l4',
      unitId: 'unit-5',
      dayNumber: 28,
      kind: 'lesson',
      title: 'Debugging with Console, Network, and Server Logs',
      subtitle: 'Giving your AI exact evidence so bugs get solved in one turn instead of ten.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Replace "it is still broken" with three facts',
          body: 'When you paste "the save button still doesn’t work" into an AI chat, the model has zero visibility into your browser or live server, so it guesses blindly and rewrites working code. Ninety percent of web bugs collapse in one prompt if you supply three pieces of evidence: the Console error (if UI crashed), the Network request URL + status + response body, and the Server Log stack trace (if status was 500).',
        },
        {
          type: 'tradeoff',
          badge: 'Checklist',
          title: 'Which panel holds the truth?',
          options: [
            {
              name: 'DevTools Console',
              whenToUse: 'White screen, uncaught TypeError (`undefined is not an object`), or React hydration warnings.',
              watchOut: 'Read the very first red error at the top; later errors are often cascade fallout.',
            },
            {
              name: 'DevTools Network tab',
              whenToUse: 'Button clicks fail, infinite spinners, wrong data returned, or 400/401/403/404/CORS errors.',
              watchOut: 'Click the failing request and inspect both Payload (what you sent) and Response (what came back).',
            },
            {
              name: 'Host Function / Server Logs',
              whenToUse: 'Any 500/502/504 status in Network, or Stripe webhooks failing in the background.',
              watchOut: 'Webhooks never appear in your browser Network tab because Stripe calls your server directly.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'The high-signal bug prompt template',
          explanation: 'Share action, network status, and exact error text verbatim.',
          promptText:
            'Clicking "Save Note" sends `POST /api/notes` with payload `{"title":"Test"}` and returns HTTP 500. Vercel function log shows: `PostgresError: null value in column "user_id" violates not-null constraint at api/notes.ts:28`. Diagnose the root cause before editing.',
        },
      ],
      checks: [
        {
          id: 'u5-l4-q1',
          kind: 'match',
          topicTag: 'Debugging',
          prompt: 'Match each bug to the single best place to look first:',
          pairs: [
            { id: 'd1', left: 'Screen goes completely blank right after clicking a filter', right: 'Browser DevTools Console (uncaught React render error)' },
            { id: 'd2', left: 'Stripe customer paid, yet their account stayed on Free tier', right: 'Stripe Webhook delivery logs + Backend Server Logs' },
            { id: 'd3', left: 'Search dropdown shows empty results without crashing', right: 'Browser DevTools Network -> inspect GET /api/search Payload & Response' },
          ],
          explanation:
            'Render crashes live in Console, silent empty data lives in Network Payload/Response, and server-to-server webhooks live in Stripe + Backend Logs.',
        },
      ],
    },
    {
      id: 'u5-l5',
      unitId: 'unit-5',
      dayNumber: 29,
      kind: 'lesson',
      title: 'Refactoring before AI context degrades',
      subtitle: 'Why 1,500-line "god files" cause regressions, and how to split modules safely.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Signs your file outgrew clean edits',
          body: 'AI coding models are surgical on 150-line files with one job. Once `App.tsx` or `api.ts` balloons past 800–1,500 lines mixing UI markup, fetch calls, date formatting, and modal state, edits start breaking unrelated features or dropping edge cases. Pausing every few features for a behaviour-preserving refactor keeps velocity high.',
          analogy: {
            label: 'Analogy',
            text: 'Mise en place in a kitchen: taking five minutes to clean the chopping board and separate ingredients prevents ruining the next dish.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Separating UI, state, and API boundaries',
          diagram: {
            title: 'Decomposing a tangled monolith file',
            nodes: [
              {
                id: 'god',
                label: 'App.tsx (1,400 lines)',
                sublabel: 'UI + fetch + SQL',
                detail: 'Every edit risks clobbering unrelated state variables or event handlers.',
                kind: 'browser',
                col: 0,
                row: 1,
                highlight: 'danger',
              },
              {
                id: 'ui',
                label: 'Focused views',
                sublabel: 'NoteList, Editor',
                detail: 'Pure presentational components (~120 lines each) receiving typed props.',
                kind: 'browser',
                col: 2,
                row: 0,
                highlight: 'good',
              },
              {
                id: 'api',
                label: 'Data / API client',
                sublabel: 'notesApi.ts + types',
                detail: 'Centralised fetch helpers and TypeScript interfaces tested independently.',
                kind: 'server',
                col: 2,
                row: 2,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'god',
                to: 'ui',
                label: 'Extract UI',
                detail: 'Moves JSX markup and local UI state into isolated components.',
              },
              {
                from: 'god',
                to: 'api',
                label: 'Extract logic',
                detail: 'Moves data fetching and domain types into dedicated modules.',
              },
            ],
            caption: 'Never mix a structural refactor and a brand-new feature in the exact same prompt.',
          },
          takeaway: 'Refactor in a dedicated commit with zero feature changes, run `tsc` + tests, commit, and only then prompt for the next feature.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Run a pure behaviour-preserving refactor',
          explanation: 'Explicitly forbid feature changes during a file split.',
          promptText:
            '`NoteWorkspace.tsx` has grown past 600 lines. Refactor it into `SidebarList.tsx`, `NoteEditor.tsx`, and `useNotesSync.ts` with strict TypeScript props. Make ZERO behaviour or styling changes, and run `npx tsc --noEmit` and `npm test` afterwards.',
        },
      ],
      checks: [
        {
          id: 'u5-l5-q1',
          kind: 'mcq',
          topicTag: 'Refactoring',
          prompt: 'What is the safest rule when asking an AI assistant to break up a large, tangled file?',
          choices: [
            { id: 'a', text: 'Do a pure refactor with zero feature changes first, verify `tsc` and tests pass, commit to Git, and add new features in the next prompt' },
            { id: 'b', text: 'Combine splitting 6 files with adding Stripe billing and redesigning the UI in one prompt to save tokens' },
            { id: 'c', text: 'Disable TypeScript strict mode (`any` everywhere) so extracted files compile faster' },
            { id: 'd', text: 'Put every function into its own 5-line file across 200 folders' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Separating pure refactoring from new behaviour gives you a clean Git checkpoint: if anything breaks, you know immediately it came from moving code rather than new logic.',
        },
      ],
    },
    {
      id: 'u5-l6',
      unitId: 'unit-5',
      dayNumber: 30,
      kind: 'checkpoint',
      title: 'Part 5 checkpoint: shipping and debugging',
      subtitle: 'Test your instincts on runtimes, build-time config, CORS, and high-signal debugging.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint',
          title: 'Reviewing Part 5',
          body: 'Shipping calmly means knowing what runs at build time vs request time, which machine enforces CORS, and where each class of error logs its real cause.',
        },
      ],
      checks: [
        {
          id: 'u5-l6-q1',
          kind: 'mcq',
          topicTag: 'Hosting runtimes',
          prompt: 'You are building a collaborative whiteboard that keeps live WebSocket rooms in memory and converts recordings with `ffmpeg` over 90 seconds. Which hosting tier fits naturally?',
          choices: [
            { id: 'a', text: 'An always-on container/server (Railway, Fly.io, Render) plus background workers' },
            { id: 'b', text: 'GitHub Pages static hosting' },
            { id: 'c', text: 'Default 10-second serverless functions with no external state' },
            { id: 'd', text: 'A DNS CNAME record alone' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Stateful WebSockets and long binary jobs (`ffmpeg`) need long-lived processes rather than static CDNs or short-timeout serverless functions.',
        },
        {
          id: 'u5-l6-q2',
          kind: 'mcq',
          topicTag: 'CORS & third-party APIs',
          prompt: 'Your React frontend calls `https://api.notion.com/v1/pages` directly with a Notion token and gets blocked by CORS. What is the right architectural fix?',
          choices: [
            { id: 'a', text: 'Call Notion from your own backend `/api/notion` route (which hides your Notion secret AND bypasses browser CORS since server-to-server HTTP has no CORS restriction)' },
            { id: 'b', text: 'Add `mode: "no-cors"` to the browser `fetch` call' },
            { id: 'c', text: 'Ask Notion support to add `http://localhost:5173` to their CORS header' },
            { id: 'd', text: 'Prefix the Notion token with `VITE_` in `.env`' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Notion intentionally omits browser CORS headers so developers do not leak secret Notion tokens in frontend code! Server-to-server requests are not subject to browser CORS and keep the token private.',
        },
        {
          id: 'u5-l6-q3',
          kind: 'order',
          topicTag: 'Debugging workflow',
          prompt: 'Put the steps of diagnosing a failing production form submission in order:',
          correctOrder: [
            { id: '1', text: 'Inspect the failing request’s URL, Payload, Status, and Response in Browser Network tab' },
            { id: '2', text: 'If Status is 5xx, locate the matching timestamp and stack trace in Host Server Logs' },
            { id: '3', text: 'Give your AI the exact route, payload, status code, and log stack trace' },
          ],
          explanation:
            'Tracing from Network tab -> Server Logs -> exact prompt eliminates blind trial-and-error.',
        },
      ],
    },
  ],
};
