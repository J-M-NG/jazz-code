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
          body: 'When you deploy SparkNote, your hosting platform decides what your code is allowed to do. Many builders pick a host because it deploys quickly from Git, then run into surprises when a scheduled email fails to send or uploaded files disappear overnight. Most cloud hosts follow one of three runtime models: static hosts, serverless functions, or always-on containers.\n\nStatic hosts such as GitHub Pages, Cloudflare Pages, or Vercel’s static tier serve pre-built HTML, CSS, and JavaScript files from a global content delivery network (CDN). During deployment, your host runs `npm run build` once and copies the resulting files to edge servers close to your visitors. When someone opens SparkNote, the host simply hands over those files. No Node or Python server code runs at request time, which makes static hosting fast, cheap, and free of cold starts, though it cannot hold secret API keys or talk to a private database directly.\n\nServerless platforms such as Vercel API routes, Netlify Functions, and Cloudflare Workers add backend execution without managing a machine. Instead of leaving a server running continuously, the host starts a tiny, short-lived instance only when an HTTP request arrives. If nobody visits for a few minutes, the host shuts that instance down. The next caller hits a cold start while a new runtime boots, adding hundreds of milliseconds or more. Serverless functions also enforce strict execution timeouts, commonly 10 to 60 seconds, reset memory between isolated runs, and wipe any files written to the temporary local disk.\n\nAlways-on containers, offered by platforms like Railway, Render, Fly.io, or a virtual private server (VPS), keep your Node or Python process running in memory 24 hours a day. Because the process stays alive, there are no cold starts, WebSocket rooms stay open, long-running jobs such as video conversion can finish without timing out, and you can attach a persistent disk volume. The trade-off is predictable monthly billing and occasional restarts you must handle cleanly.\n\nAI assistants often write `fs.writeFile` uploads, in-memory caches, or `node-cron` timers without asking where your app will live. Match the host to the job: use static hosting for client-only prototypes, serverless functions for short API requests backed by Postgres, and always-on containers for WebSockets or background workers.',
          symptom: {
            heading: 'What happens when serverless code assumes a permanent server',
            text: 'Writing an uploaded file to local disk or running an in-memory timer works on your laptop, then silently fails or times out in production.',
            snippet:
              'FUNCTION_INVOCATION_TIMEOUT: Task timed out after 10.01 seconds  |  ENOENT: no such file or directory, open \'/tmp/uploads/export.pdf\'',
          },
          analogy: {
            label: 'Analogy',
            text: 'A static host is a printed brochure rack, a serverless function is a pop-up desk that opens only when a visitor walks up, and an always-on container is a staffed office that stays open all day and night.',
          },
          goDeeper: {
            label: 'Go deeper: why stateless functions need external storage',
            text: 'Serverless platforms run multiple copies of your code across different machines depending on traffic. A user’s first request might hit one container, and their next request might hit a completely different one, or a freshly started copy after the old one scaled to zero.\n\nStoring session state, uploaded images, or database rows in Postgres, Redis, or object storage such as S3 ensures every instance sees the exact same data regardless of restarts.',
          },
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
          body: 'SparkNote connects to Supabase and OpenAI without trouble on your laptop, yet the moment you deploy it, sign-in breaks and API routes crash with errors about missing values. The code itself has not changed; the configuration values it relies on stayed behind on your machine.\n\nOn your laptop, those values live in a `.env` file. Because `.env` holds sensitive credentials such as `DATABASE_URL` and `OPENAI_API_KEY`, `.gitignore` excludes it from Git commits so you never publish secrets to GitHub. Pushing code to your repository therefore never copies `.env` to your cloud host. You have to add every required variable separately in your hosting dashboard, and remember to configure them for both Production and Preview deployments if you test pull requests on preview URLs.\n\nEven after you enter every variable in the dashboard, frontend variables behave differently from backend variables. When Vite or Next.js runs `npm run build`, it compiles your frontend TypeScript into static JavaScript files for the browser. During that build step, the bundler replaces any variable starting with `VITE_` or `NEXT_PUBLIC_` with its literal text value inside the compiled JavaScript.\n\nThat build-time substitution has two important consequences. First, anyone who opens browser DevTools can read `VITE_` and `NEXT_PUBLIC_` values in plain text, so you must never use those prefixes for private keys. Second, editing a `VITE_` variable in your hosting dashboard does nothing to your live site until you trigger a fresh build so the bundler can inline the updated value. Backend API routes work the opposite way: they read `process.env` at request time on the server, keep values hidden from browsers, and pick up changes on restart or redeploy.\n\nAI tools frequently introduce new environment variable names in code without reminding you to add them in your host settings, or assume `process.env.OPENAI_API_KEY` is always present. Validate required server variables at startup so a missing key throws a clear error naming the exact variable, and always redeploy after changing build-time frontend config.',
          symptom: {
            heading: 'What a missing or stale environment variable looks like',
            text: 'Server routes crash with vague undefined errors when a key was never added to the host, while frontend builds keep pointing at an old URL until redeployed.',
            snippet:
              'TypeError: Cannot read properties of undefined (reading \'startsWith\') at api/notes.ts:12  // process.env.DATABASE_URL was undefined',
          },
          analogy: {
            label: 'Analogy',
            text: 'Build-time variables are printed onto a paper poster before it goes on the wall: changing the source document later does nothing until you print a new poster. Runtime variables are read from a whiteboard inside the back office every time an order arrives.',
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
          body: 'You deploy SparkNote’s React frontend to `https://sparknote.app` and your backend API to `https://api.sparknote.io`. Testing the API endpoint with `curl` returns valid JSON, yet in the browser every `fetch` call fails with a red CORS error. Nothing is wrong with your network connection; the browser is enforcing a built-in security boundary.\n\nImagine you are signed in to your bank in one browser tab and open an untrusted blog in another tab. When the blog sends a request to `bank.com`, the browser attaches your bank session cookies automatically unless restricted. Without a safeguard, any script on the blog could fetch `bank.com/balance` and read your account details. To prevent this, browsers enforce the Same-Origin Policy: JavaScript running on one origin cannot read responses from a different origin unless the remote server explicitly allows it. Even a mismatch in scheme, subdomain, or port counts as a different origin.\n\nCross-Origin Resource Sharing, known as CORS, is the system servers use to grant exceptions to that rule. When `https://sparknote.app` calls `https://api.sparknote.io`, the browser attaches an `Origin: https://sparknote.app` header automatically. For requests carrying JSON payloads or custom headers, the browser first sends an `OPTIONS` preflight request to ask which origins, methods, and headers the server permits.\n\nThe browser only lets your React code read the response if the target server replies with a matching `Access-Control-Allow-Origin` header, such as `Access-Control-Allow-Origin: https://sparknote.app`. Because the browser enforces this check to protect the visitor, frontend JavaScript cannot grant itself permission. Adding `Access-Control-Allow-Origin` to your React `fetch` headers does nothing, and adding `mode: "no-cors"` only suppresses the console error by making the response body unreadable.\n\nWhen you control the backend, fix CORS in your server middleware by allowing your frontend origins and handling `OPTIONS` preflight requests. Better still, serve your frontend and `/api` routes from the same origin so CORS never applies. When you need data from third-party APIs such as Notion or OpenAI that block browser CORS, call them from your own backend route instead of from React.',
          symptom: {
            heading: 'What a blocked cross-origin request looks like in DevTools',
            text: 'The server may even receive the request, yet the browser refuses to let your React code read the response unless the server returns matching CORS headers.',
            snippet:
              'Access to fetch at \'https://api.sparknote.io/notes\' from origin \'https://sparknote.app\' has been blocked by CORS policy: No \'Access-Control-Allow-Origin\' header is present on the requested resource.',
          },
          analogy: {
            label: 'Analogy',
            text: 'Adding CORS headers to your frontend `fetch()` is writing your own permission slip. The browser only accepts a permission slip signed by the server you are calling.',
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
          body: 'Pasting "the save button still does not work" into an AI chat rarely solves a bug. Your AI assistant cannot see your browser tab, your network requests, or your hosting logs. Without real observations, it has to guess what went wrong, which leads to circular suggestions and unwanted rewrites of code that already worked.\n\nEvery user action in SparkNote crosses three places, and each one records its own evidence. Browser rendering and React event handlers run in your tab and log to the DevTools Console. HTTP requests and responses travelling between the browser and your server appear in the DevTools Network tab. Private server code, database queries, and incoming webhooks run on your host and write to your Server Logs.\n\nBefore asking an AI for help, gather three concrete facts from those panels. First, check the DevTools Console if the page went blank, froze, or failed to update; copy the very first red error along with its file name and line number, because later errors are usually knock-on effects from that initial failure. Second, open the DevTools Network tab, filter by Fetch/XHR, and repeat the action. Click the failing request to inspect both Payload (the exact JSON your browser sent) and Response (what the server sent back), noting the HTTP method, URL, and status code.\n\nThird, whenever the Network tab shows a `500`, `502`, or `504` status, or when an external service such as Stripe calls your server via a webhook that never touches your browser, open your host’s Function or Server Logs at that timestamp. Browsers hide backend stack traces for security, so the real database constraint or missing key error only appears in those server logs.\n\nAI coding tools become dramatically more accurate when you replace vague symptom reports with exact logs. Paste the user action, the Network request and status code, and the verbatim Console or Server Log trace, and ask the model to diagnose the root cause before editing any files. Most bugs resolve in a single pass once the evidence is on the table.',
          symptom: {
            heading: 'Comparing a vague bug report with actionable log evidence',
            text: 'The browser only reports that the server returned 500; the actual database constraint error appears in your hosting platform’s server logs.',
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
          body: 'Early in a project, keeping SparkNote inside one `App.tsx` file feels convenient because every screen, state variable, and helper sits in plain sight. Twenty features later, that file has grown past 1,400 lines, mixing JSX layout, `fetch` calls, modal flags, and formatting utilities. At that point, asking an AI tool to tweak a sidebar button often breaks note saving or drops validation rules elsewhere in the file.\n\nLarge multi-purpose files, often called god files, degrade AI edits because of how language models read context. When one file contains a thousand lines of intertwined state and handlers, the model has to track dozens of variables and side effects at once to predict what a change affects. If it summarises part of the file or misses a distant dependency, it can accidentally delete a working callback, duplicate state, or misplace a closing tag.\n\nBreaking a monolith into focused 100 to 200 line modules gives both you and your AI clean boundaries. UI components such as `NoteEditor.tsx` and `SidebarList.tsx` handle layout and local display state from typed props. A data module such as `notesApi.ts` holds `fetch` calls and error handling, while shared TypeScript interfaces define the note shape in one place. When a file has one job, an AI tool can read the entire file cleanly and edit it without unintended side effects.\n\nThe safest way to split a large file is a dedicated, behaviour-preserving refactor. Commit your working code to Git first so you have an instant rollback point. Then ask the AI to extract one module at a time, instructing it explicitly to keep behaviour and styling identical rather than adding new features in the same pass. Mixing a file split with a new feature hides where a bug came from if something stops working afterwards.\n\nAfter each extraction, run `npx tsc --noEmit` and your tests, click through the affected screen once, and commit the tidy structure on its own. Separating structural clean-up from new features keeps velocity high and makes any regression easy to spot immediately.',
          symptom: {
            heading: 'What happens when edits land in an oversized file',
            text: 'Asking for a small layout tweak in a 1,400-line component leads the model to drop an existing prop or rewrite an unrelated handler.',
            snippet:
              'src/App.tsx(842,19): error TS2304: Cannot find name \'handleArchiveNote\'.  // Deleted during an unrelated sidebar edit',
          },
          analogy: {
            label: 'Analogy',
            text: 'Mise en place in a kitchen: taking five minutes to clean the chopping board and separate ingredients prevents ruining the next dish.',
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
          body: 'Before moving on to performance and caching, review how code behaves once it leaves your laptop. Your hosting tier determines whether processes stay alive or shut down between requests, environment variables behave differently at build time and runtime, and browsers enforce CORS on cross-origin reads regardless of what your React code requests.\n\nWhen production breaks, replace guesswork with evidence. Check the Console, Network tab, and server logs to pinpoint which layer failed, and keep files focused so fixes do not introduce regressions elsewhere. Test those instincts across the three scenarios below.',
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
