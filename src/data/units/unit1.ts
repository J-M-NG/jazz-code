import type { Unit } from '../../types/curriculum';

export const unit1: Unit = {
  id: 'unit-1',
  number: 1,
  title: 'How apps actually work',
  description:
    'Building the first version of SparkNote on your laptop and putting it on the public internet.',
  accentColor: 'emerald',
  lessons: [
    {
      id: 'u1-l1',
      unitId: 'unit-1',
      dayNumber: 1,
      kind: 'lesson',
      title: 'The 3-box mental model',
      subtitle: 'Frontend, backend, and database: what each one does and when to skip two of them.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Start with fewer moving parts',
          body: 'Ask an AI to build a notes app like SparkNote and it will happily generate twenty files, a server, and a database before you have typed a single note. Most prototypes do not need all that. If you are testing an idea for yourself on one laptop, extra machinery slows you down before you know whether the interface works.\n\nEvery web app comes down to three parts: the frontend (what runs inside the visitor’s browser), the backend (private code on a server you control), and the database (where records live permanently on disk). The frontend draws buttons, shortcuts, and layouts, and anyone can inspect its code in browser DevTools. The backend holds secret API keys (private passwords for external services) and checks permissions before asking the database to save or fetch rows.\n\nAI coding tools love generating full-stack boilerplate because they are trained on large production apps. Give a vague prompt and the AI assumes you need user logins, an API server, and Postgres on day one. Worse, if it skips the backend while keeping a cloud database, it sometimes places database keys straight inside frontend code where visitors can copy them.\n\nStart SparkNote v1 with the frontend alone and save notes in `localStorage` (a small storage space built into your browser). Add a backend and a database only when you genuinely need secret API keys, user accounts, or multi-device sync.',
          symptom: {
            heading: 'What breaks when you over-build too early',
            text: 'Instead of editing a note in SparkNote, you spend your first evening staring at a crashed terminal because the app refuses to boot without a database connection string.',
            snippet: 'Error: Missing environment variable DATABASE_URL (server exited with code 1)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Picture a restaurant: the dining room is the frontend, the kitchen is the backend, and the pantry is the database. If you are just making toast at home, you do not need a commercial kitchen.',
          },
          goDeeper: {
            label: 'Go deeper: why browser code can never hold secrets',
            text: 'To show your page, the browser downloads every JavaScript file from your host and runs it locally on the visitor’s device. Anything sent to the browser can be read in plain text inside the Sources or Network tab of DevTools.\n\nIf you place an OpenAI key or database password in frontend code, automated scanners reading public bundles can copy it quickly. Keeping a clean storage helper in SparkNote v1 lets you swap `localStorage` for a real backend API later without rewriting your UI.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'How the three boxes divide work',
          diagram: {
            title: 'The three-box web architecture',
            nodes: [
              {
                id: 'fe',
                label: 'Frontend',
                sublabel: 'Browser UI',
                detail: 'Renders buttons, forms, and layouts inside the visitor’s browser. Every line of code here is visible to anyone using browser DevTools.',
                kind: 'browser',
                col: 0,
                row: 1,
                highlight: 'good',
              },
              {
                id: 'be',
                label: 'Backend',
                sublabel: 'Private server',
                detail: 'Checks permissions, hides secret API keys, and enforces rules on a machine you control.',
                kind: 'server',
                col: 1,
                row: 1,
              },
              {
                id: 'db',
                label: 'Database',
                sublabel: 'Persistent tables',
                detail: 'Stores structured rows safely on disk so user accounts and notes survive restarts and sync across devices.',
                kind: 'database',
                col: 2,
                row: 1,
              },
            ],
            edges: [
              {
                from: 'fe',
                to: 'be',
                label: 'HTTP request',
                detail: 'The browser sends user input over the network to an API route such as POST /api/notes.',
              },
              {
                from: 'be',
                to: 'db',
                label: 'SQL query',
                detail: 'After verifying who the user is, the backend reads or writes rows in the database.',
              },
            ],
            caption: 'Select any box or step through the flow to inspect what crosses each boundary.',
          },
          takeaway: 'Every extra box adds things to deploy and debug. Add a backend and database only when you need secret keys, logins, or multi-device sync.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Keep v1 frontend-only',
          explanation: 'Constrain your AI up front so it does not scaffold servers and auth before you have tested your core idea.',
          promptText:
            'Build SparkNote v1 as a static frontend-only React and TypeScript app with no backend server or external database yet. Save notes in browser localStorage behind a clean storage helper module so we can swap in an API later.',
          antiPattern: 'Asking for "a production-ready full-stack SaaS" on prompt one when you just want to test a note editor.',
        },
      ],
      checks: [
        {
          id: 'u1-l1-q1',
          kind: 'mcq',
          topicTag: '3-box model',
          context: 'You are prototyping SparkNote v1 to test note-taking shortcuts on your own laptop, with no paid AI calls or shared links yet.',
          prompt: 'Which architecture is the cleanest starting point?',
          choices: [
            { id: 'a', text: 'A frontend-only app that saves notes to browser localStorage' },
            { id: 'b', text: 'A frontend that connects directly to cloud Postgres from browser JavaScript' },
            { id: 'c', text: 'A frontend, Express backend, and Postgres database running in Docker' },
            { id: 'd', text: 'Serverless API routes writing notes to a local JSON file on the host' },
          ],
          correctChoiceId: 'a',
          explanation:
            'With no secrets or cross-device accounts yet, a frontend-only app with localStorage ships in minutes and costs nothing to host. Connecting browsers straight to raw Postgres exposes credentials, and serverless filesystems wipe local JSON files.',
        },
      ],
    },
    {
      id: 'u1-l2',
      unitId: 'unit-1',
      dayNumber: 2,
      kind: 'lesson',
      title: 'Localhost vs the real internet',
      subtitle: 'Why localhost:5173 only works on your machine, and what deploying actually moves.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Why your localhost link failed for your friend',
          body: 'SparkNote runs smoothly at `http://localhost:5173` on your laptop, so you copy the link and message it to a friend for feedback. Seconds later, they send back a screenshot showing a dead page. Nothing is wrong with your code; the address itself only makes sense on the machine where you started it.\n\n`localhost` is not a place on the public internet. It is a reserved loopback name (an internal address that loops straight back to your own device) pointing to whichever computer or phone is opening the link. When you run `npm run dev`, Vite starts a temporary development server in your laptop’s memory on port `5173`, and the moment you close your lid, that server stops.\n\nAI assistants often hardcode `http://localhost:3000` or `http://localhost:5173` inside `fetch` calls (code that requests data over the network) because everything works during your local session. Even after you deploy SparkNote to a public host like Vercel, those hardcoded links keep working on your laptop while your terminal stays open. On anyone else’s phone, the browser looks for port `3000` on their own phone and fails.\n\nRun `npm run build` locally before pushing, because the production bundler catches TypeScript and path mistakes that dev mode forgives. Use relative paths such as `/api/notes` or environment variables (per-environment settings stored outside your code) so live builds point to your public host.',
          symptom: {
            heading: 'What your friend sees in their browser',
            text: 'Opening a localhost URL on another device, or clicking a button that still calls a hardcoded localhost API, fails immediately with a connection refusal.',
            snippet: 'ERR_CONNECTION_REFUSED: This site can’t be reached (localhost refused to connect)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Sending someone a localhost URL is like texting them "look in the top kitchen drawer." They look in their own kitchen, not yours.',
          },
          goDeeper: {
            label: 'Go deeper: what a port number and a build actually do',
            text: 'Every `localhost` address resolves to the loopback IP `127.0.0.1`. The number after the colon (such as `:5173`) is the port, which identifies which local application on your machine should answer.\n\nIn development, Vite compiles TypeScript files on the fly in memory. When you deploy, your host runs `npm run build` to bundle everything into a static `dist/` folder of plain HTML, CSS, and JavaScript files that stay online 24/7.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'From dev server to public host',
          diagram: {
            title: 'Local development vs public deployment',
            nodes: [
              {
                id: 'lap',
                label: 'Your laptop',
                sublabel: 'npm run dev',
                detail: 'Runs Vite’s local development server in memory. Stops the moment you close your lid or quit the terminal.',
                kind: 'browser',
                col: 0,
                row: 0,
              },
              {
                id: 'host',
                label: 'Cloud host',
                sublabel: 'Vercel / Pages',
                detail: 'Stores the compiled HTML, CSS, and JS files from npm run build on public servers that stay online 24/7.',
                kind: 'cdn',
                col: 2,
                row: 0,
                highlight: 'good',
              },
              {
                id: 'friend',
                label: 'Friend’s phone',
                sublabel: 'Public URL',
                detail: 'Fetches the built files over HTTPS from the cloud host from anywhere in the world.',
                kind: 'user',
                col: 2,
                row: 2,
              },
            ],
            edges: [
              {
                from: 'lap',
                to: 'host',
                label: 'Push + build',
                detail: 'GitHub or your CLI uploads your source code, runs npm run build, and publishes the dist/ folder.',
                dashed: true,
              },
              {
                from: 'friend',
                to: 'host',
                label: 'HTTPS GET',
                detail: 'Visitors connect to the public host URL rather than your laptop.',
              },
            ],
            caption: 'Deploying compiles your source files into static assets on an always-on host.',
          },
          takeaway: 'Never hardcode http://localhost:... inside fetch calls or links; use relative paths (/api/...) or environment variables so deployed builds point to production.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Verify a clean production build',
          explanation: 'Dev mode (`npm run dev`) forgives TypeScript and path mistakes that break `npm run build` on your host.',
          promptText:
            'Check the codebase for any hardcoded localhost URLs, replace them with relative paths or environment config, and run `npm run build` locally to confirm zero TypeScript or bundler errors before we push.',
          antiPattern: 'Pushing untested code that only ran under `npm run dev` and wondering why the cloud build fails.',
        },
      ],
      checks: [
        {
          id: 'u1-l2-q1',
          kind: 'mcq',
          topicTag: 'Deployment',
          context: 'You deploy SparkNote to Vercel, open it on your phone, and notice clicking "Load templates" fails with `ERR_CONNECTION_REFUSED` to `http://localhost:3000/templates`. It still works on your laptop.',
          prompt: 'Why did it work on your laptop even on the live Vercel site, yet fail on your phone?',
          choices: [
            { id: 'a', text: 'Your laptop still had the local server running, while the phone called port 3000 on itself' },
            { id: 'b', text: 'Mobile browsers block custom port numbers in URLs without an SSL certificate' },
            { id: 'c', text: 'Vercel pauses static sites on cellular connections until DNS finishes propagating' },
            { id: 'd', text: 'React state only syncs across mobile devices when WebSockets are enabled' },
          ],
          correctChoiceId: 'a',
          explanation:
            'This is a classic trap: on your own laptop, adeployed page calling `http://localhost:3000` can accidentally reach your still-running local terminal! On any other device, localhost points to that device and refuses the connection.',
        },
      ],
    },
    {
      id: 'u1-l3',
      unitId: 'unit-1',
      dayNumber: 3,
      kind: 'lesson',
      title: 'Finding your app: domains and DNS',
      subtitle: 'How sparknote.app resolves to a server IP address, and why DNS changes take time.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Connecting a custom domain',
          body: 'Your SparkNote deploy works on a long random host URL, so you buy `sparknote.app` to share something memorable. Right after buying the domain, typing `sparknote.app` into a browser still shows a parking page or an error. Owning a name only reserves it; you still need to tell the internet which server holds your app.\n\nComputers route network traffic using numeric IP addresses (unique numbered street addresses for servers, such as `76.76.21.21`), not words. DNS (Domain Name System) is the public directory that translates `sparknote.app` into that IP address before the browser fetches a single byte. Inside your registrar (where you bought the domain, like Cloudflare or Namecheap), you point the root domain with an `A` record (mapping a name to an IP) and point `www` with a `CNAME` record (aliasing one name to another).\n\nAI tools often give generic DNS advice from memory, leaving default registrar records in place alongside your new ones. When two conflicting `A` records exist, some requests hit your app while others land on an old parking page. Switching on proxy clouds before your host verifies the domain can also block the free TLS certificate (the padlock encryption for HTTPS) from issuing.\n\nFollow your host’s exact domain screen for the required `A` and `CNAME` values, and delete any leftover defaults. Give changes time to settle, because resolvers cache old answers until their TTL (Time To Live, the expiry timer on a DNS record) reaches zero.',
          symptom: {
            heading: 'What goes wrong during domain setup',
            text: 'While old records remain cached or conflicting A records point to the wrong server, the browser fails to locate your host or rejects an unissued HTTPS certificate.',
            snippet: 'DNS_PROBE_FINISHED_NXDOMAIN  |  NET::ERR_CERT_COMMON_NAME_INVALID',
          },
          analogy: {
            label: 'Analogy',
            text: 'Your registrar is where you reserve your business name; DNS records are the forwarding address you file with the post office so mail reaches your actual building.',
          },
          goDeeper: {
            label: 'Go deeper: how DNS caching and TLS verification work',
            text: 'Your browser checks its own cache first, then your operating system, and then your internet provider’s recursive DNS resolver. Each layer holds onto the previous answer for the number of seconds set in the record’s TTL.\n\nLowering TTL to 60 or 300 seconds before moving hosts makes cutovers much faster. Once DNS points cleanly to your host’s IP, the host proves domain ownership and automatically issues an HTTPS TLS certificate.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'How a browser resolves sparknote.app',
          diagram: {
            title: 'DNS lookup before HTTP connection',
            nodes: [
              {
                id: 'usr',
                label: 'Browser',
                sublabel: 'Types sparknote.app',
                detail: 'Checks its local cache first; if unknown, asks a DNS resolver for the domain’s IP address.',
                kind: 'browser',
                col: 0,
                row: 1,
              },
              {
                id: 'dns',
                label: 'DNS resolver',
                sublabel: 'A / CNAME records',
                detail: 'Reads the A or CNAME record you configured at your domain registrar and returns the target IP.',
                kind: 'external',
                col: 1,
                row: 0,
              },
              {
                id: 'srv',
                label: 'Cloud host',
                sublabel: '76.76.21.21 + TLS',
                detail: 'Receives the HTTPS request for sparknote.app, provisions a free TLS certificate, and serves your build.',
                kind: 'server',
                col: 2,
                row: 1,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'usr',
                to: 'dns',
                label: '1. Lookup name',
                detail: 'Browser asks: "Which IP address handles sparknote.app?"',
              },
              {
                from: 'dns',
                to: 'usr',
                label: '2. Return IP',
                detail: 'Resolver replies with 76.76.21.21 and caches the answer for its TTL duration.',
                dashed: true,
              },
              {
                from: 'usr',
                to: 'srv',
                label: '3. HTTPS GET',
                detail: 'Browser opens an encrypted connection directly to the host IP.',
              },
            ],
            caption: 'DNS only looks up the address; your actual traffic goes straight from browser to host.',
          },
          takeaway: 'Old DNS records stay cached across ISP resolvers until their TTL expires, and HTTPS certificates only issue once DNS points cleanly to your host.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Configure apex and www records cleanly',
          explanation: 'Avoid conflicting A records when pointing a custom domain to a host.',
          promptText:
            'I registered sparknote.app on Cloudflare and deployed my app on Vercel. Tell me the exact A record for `@` and CNAME record for `www`, and remind me whether Cloudflare’s orange-cloud proxy should be DNS-only while Vercel issues the SSL certificate.',
        },
      ],
      checks: [
        {
          id: 'u1-l3-q1',
          kind: 'order',
          topicTag: 'DNS',
          prompt: 'Order what happens the first time a visitor opens https://sparknote.app:',
          correctOrder: [
            { id: '1', text: 'Visitor enters sparknote.app in the browser address bar' },
            { id: '2', text: 'Browser queries a DNS resolver for sparknote.app’s A/CNAME record' },
            { id: '3', text: 'DNS resolver returns the hosting provider’s IP address' },
            { id: '4', text: 'Browser establishes an HTTPS connection to that IP and requests the page' },
          ],
          explanation:
            'Name resolution happens first so the browser knows which IP address to open an HTTPS connection against.',
        },
      ],
    },
    {
      id: 'u1-l4',
      unitId: 'unit-1',
      dayNumber: 4,
      kind: 'lesson',
      title: 'HTTP: requests, methods, and status codes',
      subtitle: 'Reading GET, POST, 200, 401, 404, and 500 so error messages tell you where to look.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Every network action is an envelope',
          body: 'You click Save in SparkNote and nothing happens, or a loading spinner freezes forever. Without a way to inspect network traffic, every bug feels like guesswork. Opening the Network tab in browser DevTools (the built-in inspector inside Chrome, Firefox, or Safari) reveals every conversation between your page and the server.\n\nWhenever SparkNote loads notes or saves a new one, the browser sends an HTTP request (a structured network message) with a method describing the action, such as `GET` to read data or `POST` to create something new. The server replies with an HTTP response stamped with a three-digit status code. Codes in the `2xx` range mean success, `4xx` means the browser sent invalid input or lacked permission, and `5xx` means the backend crashed.\n\nAI-generated API routes frequently wrap failures inside a `200 OK` response, returning `{ ok: false, error: "Not saved" }` under a green status badge. That hides errors from your browser code and makes DevTools look healthy when nothing was saved. Elsewhere, an AI may return `500` for a missing form field that was actually a `400` input mistake, sending you into server logs for no reason.\n\nOpen the DevTools Network tab first whenever a button fails, and read the status code before editing code. A `4xx` tells you to inspect what the browser sent (URL, body, or login header); a `5xx` tells you to open your server logs and read the crash.',
          symptom: {
            heading: 'Reading a failed save in DevTools Network',
            text: 'When saving a note fails, the Network tab lists the exact route, HTTP method, and status code. A red 401 or 500 immediately tells you which side failed.',
            snippet: 'POST /api/notes   Status: 500 Internal Server Error   (Payload: { "title": "Meeting notes" })',
          },
          analogy: {
            label: 'Analogy',
            text: '4xx means "you filled out the form wrong or forgot your ID badge." 5xx means "our back-office computer caught fire while processing your valid form."',
          },
          goDeeper: {
            label: 'Go deeper: headers and bodies inside an HTTP message',
            text: 'Every HTTP request and response has two parts: headers (key-value metadata lines like `Content-Type: application/json` or `Authorization: Bearer ...`) and an optional body carrying JSON data.\n\nIf you forget the `Content-Type` header on a `POST` request, many backend frameworks leave the parsed body empty and reply with `400 Bad Request`. Checking Request Headers and Response in DevTools confirms both sides in seconds.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Reference',
          title: 'Status codes you will meet every week',
          options: [
            {
              name: '200 OK / 201 Created',
              whenToUse: 'The request succeeded at the network level.',
              watchOut: 'A 200 response can still contain an empty array `[]` or an error field if your API wraps errors in 200s.',
            },
            {
              name: '400 / 401 / 403 (Client errors)',
              whenToUse: '400 = malformed body; 401 = not logged in; 403 = logged in, but forbidden from touching this row.',
              watchOut: 'Inspect the request payload and auth headers in the browser Network tab.',
            },
            {
              name: '404 Not Found',
              whenToUse: 'Wrong URL path, missing API route, or unconfigured SPA rewrite rule.',
              watchOut: 'Compare the exact URL and HTTP method (GET vs POST) against your route file.',
            },
            {
              name: '500 Internal Server Error',
              whenToUse: 'Unhandled exception, missing prod env var, or failed DB query on the server.',
              watchOut: 'The browser hides server stack traces for security; read your host’s server logs.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Return honest HTTP status codes',
          explanation: 'Make sure your AI does not return HTTP 200 when an operation actually failed.',
          promptText:
            'Audit our /api routes so validation failures return 400, unauthenticated requests return 401, forbidden access returns 403, and unexpected server errors log the error server-side and return a clean 500 JSON message.',
        },
      ],
      checks: [
        {
          id: 'u1-l4-q1',
          kind: 'match',
          topicTag: 'HTTP',
          prompt: 'Match each HTTP response code to its real meaning:',
          pairs: [
            { id: 'p1', left: '401 Unauthorised', right: 'Missing or expired login session' },
            { id: 'p2', left: '403 Forbidden', right: 'Logged in, but not allowed to access this user’s resource' },
            { id: 'p3', left: '404 Not Found', right: 'No route or record exists at this URL path' },
            { id: 'p4', left: '500 Internal Server Error', right: 'Backend code threw an unhandled crash' },
          ],
          explanation:
            'Separating 401 (not logged in), 403 (wrong permissions), 404 (wrong path), and 500 (server crash) cuts debugging time in half.',
        },
      ],
    },
    {
      id: 'u1-l5',
      unitId: 'unit-1',
      dayNumber: 5,
      kind: 'incident',
      title: 'Incident: refreshing a sub-page returns 404',
      subtitle: 'Clicking around SparkNote works, but refreshing sparknote.app/notes/42 breaks in production.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Incident',
          title: 'Works when clicking, 404s on refresh',
          body: 'You deploy SparkNote to production and test it by clicking from the home screen into a note at `/notes/42`. Everything renders smoothly, so you copy that link and send it to a teammate. The moment they open the link, or the moment you press Refresh on that page, the live site throws a stark `404 Not Found` screen.\n\nSingle-page apps (web apps that load one `index.html` file and swap views in JavaScript) use client-side routing to change the address bar without contacting the server. Clicking a link inside SparkNote is handled in memory by React Router, so the server never hears about `/notes/42`. Press Refresh, however, and the browser sends a real `GET /notes/42` request to your static host, which looks inside your built `dist/` folder for a file at `/notes/42/index.html` and finds nothing.\n\nDuring local development, Vite’s dev server includes an automatic SPA fallback (a rule that serves `index.html` for unknown page paths), so this bug stays invisible on your laptop. Most AI tools build React Router pages without adding the matching production hosting config, because `npm run build` succeeds without warning. The failure only surfaces once a visitor refreshes or bookmarks a sub-page.\n\nWhenever you use clean sub-page URLs on a static host, add a rewrite rule (a server rule that maps unknown paths to a fallback file) returning `/index.html` with status `200`, while keeping `/api/*` routes separate. If your host does not support rewrites, use hash routing such as `/#/notes/42` instead.',
          symptom: {
            heading: 'What appears after pressing F5 on a deep link',
            text: 'Clicking to `/notes/42` from the home page works, but refreshing the browser or opening the URL directly triggers the hosting provider’s 404 error page.',
            snippet: '404: NOT_FOUND - This page could not be found (GET https://sparknote.app/notes/42 -> 404)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Client-side routing is like walking between rooms inside a building using internal doors. Refreshing the page knocks on an outside wall from the street: unless the concierge redirects every knock to the main reception (`index.html`), the visitor gets turned away.',
          },
          goDeeper: {
            label: 'Go deeper: exact fallback rules for static hosts',
            text: 'On Vercel, add a `vercel.json` file at the project root that rewrites every path except real files or `/api/*` routes to `/index.html`:\n`{ "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }] }`\n\nOther static hosts use their own config files (such as a `_redirects` rule) to serve `/index.html` with HTTP `200`. Returning `200` rather than `404` lets React Router boot and read `/notes/42` from the address bar.',
          },
        },
        {
          type: 'diagram',
          badge: 'Root cause',
          title: 'Why static hosts 404 on deep links',
          diagram: {
            title: 'Single-page app (SPA) refresh behaviour',
            nodes: [
              {
                id: 'usr',
                label: 'Browser',
                sublabel: 'GET /notes/42',
                detail: 'On a hard refresh or shared link, the browser requests /notes/42 directly from the hosting server.',
                kind: 'browser',
                col: 0,
                row: 1,
              },
              {
                id: 'host',
                label: 'Static host',
                sublabel: 'Checks dist/ folder',
                detail: 'Only has dist/index.html and dist/assets/*. Without a fallback rule, it returns 404 when /notes/42 is missing.',
                kind: 'cdn',
                col: 1,
                row: 1,
                highlight: 'danger',
              },
              {
                id: 'spa',
                label: 'Rewrite fallback',
                sublabel: '/* -> /index.html',
                detail: 'Serves index.html with HTTP 200 so React Router can boot and render the /notes/42 view.',
                kind: 'server',
                col: 2,
                row: 1,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'usr',
                to: 'host',
                label: 'Hard refresh',
                detail: 'Browser bypasses client router and asks the server for /notes/42.',
                danger: true,
              },
              {
                from: 'host',
                to: 'spa',
                label: 'With rewrite rule',
                detail: 'Host falls back to index.html so client routing takes over.',
              },
            ],
            caption: 'Either add a host rewrite rule to index.html, or use hash URLs (#/notes/42) on hosts like GitHub Pages.',
          },
          takeaway: 'Vite’s local dev server includes an automatic SPA fallback, which is why you only discover this bug after deploying.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Add a SPA fallback rule for your host',
          explanation: 'Tell your AI which static host you are deploying to so it adds the right config file.',
          promptText:
            'Hard-refreshing client routes like /notes/42 returns 404 on Vercel. Add a vercel.json rewrite rule so non-asset paths fall back to /index.html without breaking /api/* routes.',
        },
      ],
      checks: [
        {
          id: 'u1-l5-q1',
          kind: 'mcq',
          topicTag: 'SPA routing',
          context: 'SparkNote is deployed on Netlify. Navigating from `/` to `/archive` via the sidebar works, but pressing F5 on `/archive` shows Netlify’s 404 page.',
          prompt: 'What is the cleanest fix?',
          choices: [
            { id: 'a', text: 'Add a `public/_redirects` rule (`/* /index.html 200`) so Netlify serves `index.html` for client routes' },
            { id: 'b', text: 'Update `base` in `vite.config.ts` to `"/archive"` so Netlify resolves static page routes from that subpath' },
            { id: 'c', text: 'Create a DNS CNAME record in your domain settings to forward `/archive` requests straight to `index.html`' },
            { id: 'd', text: 'Move `/archive` state into `localStorage` and call `window.location.reload()` inside each route component' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Static hosts look for physical files matching the URL path. A `/* /index.html 200` rewrite tells Netlify to hand `index.html` to the browser so your client router can render `/archive`.',
        },
      ],
    },
    {
      id: 'u1-l6',
      unitId: 'unit-1',
      dayNumber: 6,
      kind: 'checkpoint',
      title: 'Part 1 checkpoint: app anatomy',
      subtitle: 'Test your instincts across boundaries, localhost, DNS, HTTP codes, and SPA deploys.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint',
          title: 'Reviewing Part 1',
          body: 'You now have the full mental map for how SparkNote travels from your laptop to someone else’s browser. Before moving into databases and user accounts, connect every piece into one end-to-end story. When a live app breaks, knowing which box owns each step stops you from editing the wrong file.\n\nTrace a single visit to `sparknote.app/notes/42` from start to finish. First, the browser asks a DNS resolver for the IP address behind `sparknote.app`, then opens an encrypted HTTPS connection to your host. Your host matches the path (using a SPA rewrite rule if it is a client route) and replies with `200 OK` plus `index.html` and your JavaScript bundle, which runs React in the browser to draw SparkNote and send `GET` or `POST` requests.\n\nWhen you paste a vague complaint like "SparkNote is broken" into an AI chat, the model often guesses blindly. It might rewrite React components when the real problem is a missing rewrite rule, or tell you to wait for DNS when your backend actually crashed with `500`. Guessing wastes prompts and layers new bugs onto the original fault.\n\nDebug in order from outside to inside: check whether DNS found your host, whether the host returned `200` or `404` for the page, and what status code your API calls returned in DevTools Network. Once you can tell a browser mistake (`4xx`) apart from a backend crash (`5xx`), you are ready for Part 2.',
          symptom: {
            heading: 'How to narrow down any Part 1 failure',
            text: 'Each failure leaves a distinct fingerprint: an unreachable domain points to DNS or localhost, a 404 on refresh points to missing SPA rewrites, and a 500 points to your server logs.',
            snippet: 'NXDOMAIN -> check DNS  |  Refresh 404 -> check host rewrite  |  API 500 -> check server logs',
          },
          analogy: {
            label: 'Analogy',
            text: 'Tracing a web request is like tracking a parcel: first check the address book (DNS), then check whether the front door exists (host rewrite and 404), and only then inspect what happened inside the warehouse (500 server logs).',
          },
          goDeeper: {
            label: 'Go deeper: your pre-deploy Part 1 checklist',
            text: 'Before sharing any new build of SparkNote, run three quick checks: confirm `npm run build` passes locally with no hardcoded `localhost` URLs, verify that refreshing a sub-page on your live URL loads cleanly instead of returning `404`, and watch the Network tab while saving one item.\n\nIf all three pass, your frontend, domain, hosting rewrites, and HTTP boundaries are solid.',
          },
        },
      ],
      checks: [
        {
          id: 'u1-l6-q1',
          kind: 'match',
          topicTag: '3-box model',
          prompt: 'Assign each SparkNote responsibility to the right architectural box:',
          pairs: [
            { id: 'm1', left: 'Keyboard shortcuts and note editor layout', right: 'Frontend (Browser)' },
            { id: 'm2', left: 'Verifying who owns a note and calling OpenAI', right: 'Backend (Server)' },
            { id: 'm3', left: 'Storing notes durability across devices', right: 'Database' },
          ],
          explanation:
            'Interactive UI belongs in the browser, secrets and permission checks belong on the server, and durable shared state belongs in the database.',
        },
        {
          id: 'u1-l6-q2',
          kind: 'order',
          topicTag: 'Request lifecycle',
          prompt: 'Put the full lifecycle of loading SparkNote in order:',
          correctOrder: [
            { id: 'o1', text: 'DNS resolves sparknote.app to the host IP address' },
            { id: 'o2', text: 'Browser sends an HTTPS GET request to the host' },
            { id: 'o3', text: 'Host responds with 200 OK and index.html + JS bundle' },
            { id: 'o4', text: 'Browser executes React to render the interface' },
          ],
          explanation:
            'DNS finds the server IP, HTTPS downloads the HTML and JS assets, and React mounts the UI in the browser.',
        },
        {
          id: 'u1-l6-q3',
          kind: 'mcq',
          topicTag: 'HTTP debugging',
          prompt: 'Clicking "Save note" fails. DevTools Network shows `POST /api/notes` returned `500 Internal Server Error`. What is your very next move?',
          choices: [
            { id: 'a', text: 'Check your backend server logs for the crash stack trace' },
            { id: 'b', text: 'Add a SPA fallback rewrite rule in `vercel.json`' },
            { id: 'c', text: 'Wait 24 hours for DNS records to finish propagating' },
            { id: 'd', text: 'Inspect CSS media queries in the Elements panel' },
          ],
          correctChoiceId: 'a',
          explanation:
            'A 500 proves the request already found your server and route (ruling out DNS and 404 rewrites), and crashed inside backend execution. Server logs hold the exact line that threw.',
        },
      ],
    },
  ],
};
