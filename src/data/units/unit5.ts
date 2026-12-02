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
          body: 'When you put SparkNote online, the hosting platform you choose decides what your app is allowed to do. Many builders pick a host simply because it is quick to set up, then run into surprises when daily reminder emails never send or uploaded files vanish overnight. Most cloud hosts work in one of three ways: static hosting, serverless hosting, or always-on servers.\n\nStatic hosts, such as GitHub Pages or Cloudflare Pages, work like a digital noticeboard. When you publish your app, the host builds your pages once and copies them to servers around the world. When someone opens SparkNote, the host simply hands over those finished files. No backend code runs at all when a visitor arrives, which makes static hosting fast and often free, though it cannot hold secret keys or talk to a private database directly.\n\nServerless hosts, such as Vercel API routes or Netlify Functions, run backend tasks without keeping a computer switched on all day. Instead, the host wakes up a tiny worker only when a request arrives and shuts it back down a moment later. If nobody visits for a few minutes, the next visitor waits briefly while a fresh worker starts up. Serverless workers also cut off jobs that run past a short time limit, usually 10 to 60 seconds, and wipe any temporary files or timers when they shut down.\n\nAlways-on servers, such as Railway, Render, or Fly.io, keep your backend running in memory day and night. Because the server never goes to sleep, there are no wake-up delays, live chat connections stay open, and slower tasks can finish without timing out, in exchange for a predictable monthly bill starting around £5. AI tools often assume your app runs on an always-on server and write daily timers or local file saves by default, so tell your AI which hosting model you use before it writes backend features.',
          symptom: {
            heading: 'What happens when serverless code assumes a permanent server',
            text: 'Saving an uploaded file to the server’s temporary folder or running a scheduled timer works fine on your laptop, then quietly fails or cuts off once the app is live.',
            snippet:
              'FUNCTION_INVOCATION_TIMEOUT: Task timed out after 10.01 seconds  |  ENOENT: no such file or directory, open \'/tmp/uploads/export.pdf\'',
          },
          analogy: {
            label: 'Analogy',
            text: 'A static host is a printed brochure rack, a serverless host is a pop-up desk that opens only when a visitor walks up, and an always-on server is a staffed office that stays open all day and night.',
          },
          goDeeper: {
            label: 'Go deeper: why stateless functions need external storage',
            text: 'Serverless platforms run multiple copies of your code across different machines depending on traffic. A user’s first request might hit one container, and their next request might hit a completely different one, or a freshly started copy after the old one scaled to zero.\n\nStoring session state, uploaded images, or database rows in Postgres, Redis, or object storage such as S3 ensures every instance sees the exact same data regardless of restarts.',
          },
        },
        {
          type: 'comparison',
          badge: 'Comparison',
          title: 'Three ways to host your app',
          columns: [
            {
              label: 'Static host',
              tag: 'Frontend only',
              tone: 'good',
              summary: 'Serves pre-built files directly from a global network.',
              points: [
                'Fast to load and often free on GitHub Pages or Cloudflare Pages.',
                'No backend runs on arrival, so there are zero wake-up delays.',
                'Cannot keep secret API keys or run private database code.',
              ],
            },
            {
              label: 'Serverless',
              tag: 'Short API calls',
              tone: 'neutral',
              summary: 'Wakes up a tiny worker only when a request arrives.',
              points: [
                'Scales down to zero when idle and keeps secret keys on the server.',
                'Cuts off slow jobs after 10 to 60 seconds with a timeout error.',
                'Wipes temporary files and timers when the worker shuts down.',
              ],
            },
            {
              label: 'Always-on server',
              tag: 'Long jobs',
              tone: 'warn',
              summary: 'Keeps a backend running in memory day and night.',
              points: [
                'Handles live WebSockets, daily schedules, and slow video or AI tasks.',
                'No cold-start pause because the process stays warm.',
                'Costs a steady monthly fee starting around £5 even when traffic is quiet.',
              ],
            },
          ],
          takeaway:
            'Match your host to your slowest job: static for pure frontends, serverless for quick API calls, and an always-on server for long tasks or timers.',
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
              watchOut: 'Execution timeouts (10–60s), temporary disk that wipes on restart, stateless memory across requests.',
            },
            {
              name: 'Always-on server (Railway / Render / Fly.io)',
              whenToUse: 'WebSockets, long-running AI agents, ffmpeg/Playwright workers, or persistent-volume SQLite.',
              watchOut: 'Billed continuously (around £5+ a month) rather than scaling to zero.',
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
            { id: 'a', text: 'Serverless functions sleep between requests; scheduled jobs need a Cron trigger' },
            { id: 'b', text: '`node-cron` only schedules jobs inside browser tabs and ignores Node.js servers' },
            { id: 'c', text: 'Vercel blocks all outbound email and SMTP calls unless CORS headers are enabled' },
            { id: 'd', text: 'Cron schedules default to your laptop timezone rather than UTC, so 8am is skipped' },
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
          body: 'SparkNote connects to your database and AI service without trouble on your laptop, yet the moment you put it online, sign-in stops working and pages crash. Nothing is wrong with your code. The private settings your app needs to connect to those services simply stayed behind on your laptop.\n\nOn your laptop, those settings live in a private `.env` file. Because that file holds sensitive details like your database address and AI API keys, your project is set up to keep it out of GitHub so you never publish secrets by mistake. Pushing your code therefore never copies your settings to your hosting provider. You have to enter each setting yourself in your hosting dashboard, for both your main live site and any test preview links.\n\nEven once every setting is saved in the dashboard, frontend settings behave differently from backend settings. When your host prepares your website for visitors, it stamps any public frontend settings, such as names starting with `VITE_` or `NEXT_PUBLIC_`, straight into the browser files. That brings two catches: anyone inspecting your site can read those values, so never store private keys there, and editing one in your dashboard does nothing until you trigger a fresh deploy.\n\nBackend settings work the opposite way. Your server reads them privately on the back end whenever a request arrives, so visitors can never see them in the browser. AI assistants often add new setting names to your code without reminding you to copy them into your hosting dashboard. Ask your AI to check for missing backend settings as soon as the server starts, so a missing value gives a clear message naming what you forgot to add.',
          symptom: {
            heading: 'What a missing or stale environment variable looks like',
            text: 'Backend pages crash with confusing missing-value errors when a key was never added to your host, while your live website keeps pointing at an old web address until you redeploy.',
            snippet:
              'TypeError: Cannot read properties of undefined (reading \'startsWith\') at api/notes.ts:12  // process.env.DATABASE_URL was undefined',
          },
          analogy: {
            label: 'Analogy',
            text: 'Frontend settings are printed onto a paper poster before it goes on the wall: editing your notes later changes nothing until you print a new poster. Backend settings are written on a whiteboard in the back office, where staff check the latest version every time an order arrives.',
          },
          goDeeper: {
            label: 'Go deeper: preview vs production environments',
            text: 'Most hosting platforms let you store separate values for Production (your live domain) and Preview (temporary URLs created for pull requests). If a variable is only saved under Production, every preview deployment will launch without it.\n\nKeep a `.env.example` file committed in Git listing every variable name with blank placeholder values so you always have an accurate checklist for new hosts and teammates.',
          },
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
            { id: 'a', text: '`VITE_*` variables are baked in at build time, so you must trigger a new deploy' },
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
          body: 'Suppose your website lives at `sparknote.app`, and your backend server lives at a different address, `api.sparknote.io`. When your website tries to fetch a user’s notes from that second address, the browser blocks it and prints a CORS error in the console.\n\nBecause the error shows up in your browser, it is tempting to try fixing it in your website’s frontend code. That does not work, because the browser is blocking the request on purpose to protect the user.\n\nThink about what would happen without this rule. Imagine you are logged in to your bank in one browser tab, and you open an untrusted website in another tab. Without browser protection, the untrusted website could ask your bank’s website for your account balance, and your browser would send your bank login automatically. To stop that, browsers enforce a simple rule: a website at one web address is not allowed to read data from a different web address unless that second server explicitly says it is okay.\n\nThat permission system is called CORS. Your frontend cannot give itself permission; only the backend server receiving the request can say \'yes, `sparknote.app` is allowed to read my replies\'. To fix a CORS error, tell your AI to allow your website’s address in your backend settings. Even simpler, host your website and its `/api` routes on the same web address so the browser never treats them as two different sites in the first place. If you need data from an outside service you do not control, such as Notion or OpenAI, call it from your own backend instead.',
          symptom: {
            heading: 'What a blocked cross-origin request looks like in DevTools',
            text: 'The backend server may still receive the request, yet the browser stops your website from reading the reply unless the server explicitly permits your web address.',
            snippet:
              'Access to fetch at \'https://api.sparknote.io/notes\' from origin \'https://sparknote.app\' has been blocked by CORS policy: No \'Access-Control-Allow-Origin\' header is present on the requested resource.',
          },
          analogy: {
            label: 'Analogy',
            text: 'Trying to fix CORS in your frontend code is like writing your own permission slip. The browser only accepts a permission slip signed by the server you are calling.',
          },
          goDeeper: {
            label: 'Go deeper: what counts as the same origin, and why curl ignores CORS',
            text: 'Two URLs share an origin only when the scheme (`https`), domain (`sparknote.app`), and port (`443`) all match. `http://localhost:5173` and `http://localhost:3000` are different origins because the port differs, and `sparknote.app` and `api.sparknote.io` are different origins because the subdomain differs.\n\nTools like `curl`, Postman, and backend servers do not enforce CORS because they do not hold a human’s logged-in browser cookies across open tabs. That is why an endpoint can work in `curl` and still fail in React.',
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
            { id: 'a', text: '`no-cors` hides the response body by design; CORS must be set on the backend' },
            { id: 'b', text: '`no-cors` requires XML instead of JSON' },
            { id: 'c', text: 'You also need `"Access-Control-Allow-Origin": "*"` inside the `fetch` request headers' },
            { id: 'd', text: 'Browsers strip JSON bodies over HTTP/2 when `no-cors` is set' },
          ],
          correctChoiceId: 'a',
          explanation:
            '`mode: "no-cors"` is a classic LLM trap: it tells the browser "send the request, I promise I do not need to read the response", producing an intentionally unreadable opaque response.',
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
          body: 'Typing \'the save button still does not work\' into an AI chat rarely solves a bug. Your AI assistant cannot see your browser tab, the messages passing between your page and your server, or your hosting logs. Without real clues, it has to guess what went wrong, which often leads to circular fixes and unwanted changes to parts of your app that already worked.\n\nEvery action in SparkNote crosses three places, and each one records its own evidence. Everything that draws the page and handles clicks runs in your browser tab and writes errors to the DevTools Console. Every message sent between your browser and your server appears in the DevTools Network tab. Private backend tasks, database saves, and incoming payment alerts from services like Stripe run on your host and write to your Server Logs.\n\nBefore asking your AI to fix a bug, gather three clear facts from those panels. First, if the screen goes blank or freezes, open the Console and copy the very first red error at the top, because later errors are usually knock-on effects. Second, open the Network tab, repeat the action, and click the failing request to see what your browser sent, what came back, and what status number appeared.\n\nThird, whenever the Network tab shows a status in the 500s, or an outside payment alert never reaches your app, open your hosting dashboard’s Server Logs at that exact time. Browsers hide private server error details for security, so the true cause only appears there. Replace vague messages with the button you clicked, the Network status, and the exact error lines copied from those logs, and your AI will usually fix the bug in one go.',
          symptom: {
            heading: 'Comparing a vague bug report with actionable log evidence',
            text: 'The browser only tells you that the server hit an internal error; the real database problem only shows up in your hosting platform’s server logs.',
            snippet:
              'Browser Network: POST /api/notes -> 500 Internal Server Error\nHost Server Log: PostgresError: null value in column "user_id" violates not-null constraint at api/notes.ts:28',
          },
          analogy: {
            label: 'Analogy',
            text: 'Telling an AI "the car will not start" forces a mechanic to guess blindly. Handing over the dashboard warning code, whether the battery turned over, and the smell under the bonnet points straight to the fault.',
          },
          goDeeper: {
            label: 'Go deeper: reading the Network tab without getting lost',
            text: 'A busy web page fires dozens of requests for scripts, fonts, and images. Filter the DevTools Network tab to `Fetch/XHR` so you only see your app’s API calls, and turn on `Preserve log` if a form submission reloads the page.\n\nIf a request shows `(failed)` with no HTTP status code at all, the request never completed: check for a CORS block, an offline local server, or a cancelled navigation.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Where each clue lives',
          diagram: {
            title: 'Tracing a bug from browser to server',
            nodes: [
              {
                id: 'con',
                label: 'Browser Console',
                sublabel: 'UI errors show here',
                detail: 'Shows page crashes, blank-screen errors, and the very first red message at the top.',
                kind: 'browser',
                col: 0,
                row: 1,
              },
              {
                id: 'net',
                label: 'Network Tab',
                sublabel: 'Request & status code',
                detail: 'Records every API call, what your browser sent, what came back, and the HTTP status code.',
                kind: 'browser',
                col: 1,
                row: 1,
              },
              {
                id: 'log',
                label: 'Server Logs',
                sublabel: '500 crash details',
                detail: 'Reveals private backend errors, database failures, and Stripe webhooks when Network returns a 500 status.',
                kind: 'server',
                col: 2,
                row: 1,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'con',
                to: 'net',
                label: '1. Check request',
                detail: 'If no UI crash appears in Console, check the Network tab for failed requests and status codes.',
              },
              {
                from: 'net',
                to: 'log',
                label: '2. Trace 500 error',
                detail: 'When Network shows a 500 status, open Server Logs at that timestamp for the real backend cause.',
              },
            ],
            caption: 'Copy the button clicked, Network status code, and exact log line before asking your AI.',
          },
          takeaway: 'Check Console for screen crashes, Network for failed requests and status codes, and Server Logs whenever a 500 error hides the backend cause.',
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
          body: 'Early in a project, keeping all of SparkNote inside one main file feels convenient because every screen and button sits in one place. Twenty features later, that single file can grow past 1,400 lines, mixing page layout, server requests, pop-up controls, and text helpers together. At that point, asking your AI to tweak a small sidebar button often breaks note saving or validation somewhere else in the file.\n\nOversized multi-purpose files, sometimes called god files, trip up AI tools because of how they read your project. When one file packs over a thousand lines of tangled code together, the AI has to track dozens of connected pieces at once to guess what an edit will affect. If it overlooks a distant section, it can quietly delete a working feature or break an unrelated screen.\n\nBreaking one giant file into focused files of around 100 to 200 lines gives both you and your AI clear boundaries. One file looks after the note editor on screen, another handles the sidebar list, and a separate file manages fetching and saving data. When every file has one clear job, your AI can read the entire file cleanly and make changes without accidental side effects.\n\nThe safest way to split a large file is a dedicated tidy-up with no new features attached. Save your working code in Git first so you always have a safe undo point. Then ask your AI to extract one piece at a time while keeping behaviour and appearance identical, and check that your app still builds and runs before moving on. Mixing a file clean-up with a new feature hides where a bug came from if something stops working.',
          symptom: {
            heading: 'What happens when edits land in an oversized file',
            text: 'Asking for a small layout change in a 1,400-line file leads the AI to accidentally remove an existing feature or rewrite an unrelated button.',
            snippet:
              'src/App.tsx(842,19): error TS2304: Cannot find name \'handleArchiveNote\'.  // Deleted during an unrelated sidebar edit',
          },
          analogy: {
            label: 'Analogy',
            text: 'Preparing ingredients before cooking: taking five minutes to clear the chopping board and separate bowls stops you from ruining the next dish.',
          },
          goDeeper: {
            label: 'Go deeper: how to split a large file in small steps',
            text: 'Do not ask an AI to reorganise ten files at once. Pick one seam, such as moving `fetch` functions and TypeScript interfaces out of `NoteWorkspace.tsx` into `notesApi.ts`, and verify the build passes before touching the JSX components.\n\nIf you see a diff deleting lines you did not ask to change, revert that file with Git and ask for a narrower extraction.',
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
            '`NoteWorkspace.tsx` has grown past 600 lines. Refactor it into `SidebarList.tsx`, `NoteEditor.tsx`, and `useNotesSync.ts` with strict TypeScript props. Make zero behaviour or styling changes, and run `npx tsc --noEmit` and `npm test` afterwards.',
        },
      ],
      checks: [
        {
          id: 'u5-l5-q1',
          kind: 'mcq',
          topicTag: 'Refactoring',
          prompt: 'What is the safest rule when asking an AI assistant to break up a large, tangled file?',
          choices: [
            { id: 'a', text: 'Run a pure refactor with no feature changes, pass tests, then add new features' },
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
          body: 'Before moving on, take a moment to review how your app behaves once it leaves your laptop. Your hosting setup decides whether your server stays awake or sleeps between visits, frontend and backend settings update in different ways, and browsers block cross-address requests with CORS unless the receiving server gives permission.\n\nWhen your live app breaks, swap guesswork for real clues. Check the browser Console, the Network tab, and your Server Logs to find the exact cause, and keep your files small so fixes stay safe. Test what you have learned across the three scenarios below.',
        },
      ],
      checks: [
        {
          id: 'u5-l6-q1',
          kind: 'mcq',
          topicTag: 'Hosting runtimes',
          prompt: 'You are building a collaborative whiteboard that keeps live WebSocket rooms in memory and converts recordings with `ffmpeg` over 90 seconds. Which hosting tier fits naturally?',
          choices: [
            { id: 'a', text: 'An always-on container (Railway / Fly.io) plus a worker' },
            { id: 'b', text: 'GitHub Pages static CDN hosting with client-only JavaScript' },
            { id: 'c', text: 'Default 10-second serverless functions with no external state' },
            { id: 'd', text: 'Static object storage (such as S3) behind a DNS CNAME record' },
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
            { id: 'a', text: 'Call Notion from your own backend `/api/notion` route' },
            { id: 'b', text: 'Add `mode: "no-cors"` to the browser `fetch` call' },
            { id: 'c', text: 'Ask Notion support to add `http://localhost:5173` to their CORS header' },
            { id: 'd', text: 'Prefix the Notion token with `VITE_` in `.env`' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Notion intentionally omits browser CORS headers so developers do not leak secret Notion tokens in frontend code. Server-to-server requests are not subject to browser CORS and keep the token private.',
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
