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
          body: 'When you ask an AI tool to build a simple notes app like SparkNote, it will often generate twenty files, a backend server, and a cloud database before you have typed a single note. Most early ideas do not need any of that. If you are still figuring out whether the editor feels good on your own laptop, extra infrastructure only gives you more things to configure and break.\n\nEvery web app is built from at most three pieces. The frontend is the code that runs inside your visitor’s browser to draw buttons, forms, and layouts. Because it runs on their machine, anyone can open browser DevTools and read every line of it. The backend is private code running on a server you control: it holds secret keys, checks who is allowed to do what, and talks to outside services. The database is where information is stored permanently on disk so accounts and notes survive restarts and sync across devices.\n\nAI models default to full-stack setups because most of the public code they learned from comes from large production apps. Give a broad prompt and the model assumes you want user accounts, an API server, and Postgres on day one. Worse, if you tell it to skip the server while keeping a cloud database, it will sometimes put database credentials straight into your frontend code, where any visitor can copy them.\n\nA cleaner habit is to start SparkNote v1 with the frontend alone and save notes in `localStorage`, the small storage area built into every browser. Add a backend and a database later, only when you actually need secret keys, logins, or multi-device sync.',
          symptom: {
            heading: 'What happens when you over-build too early',
            text: 'Instead of testing your note editor, you spend your first evening staring at a crashed terminal because the generated server refuses to start without a database password.',
            snippet: 'Error: Missing environment variable DATABASE_URL (server exited with code 1)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Picture a restaurant: the dining room is the frontend, the kitchen is the backend, and the pantry is the database. If you are only making toast at home, you do not need a commercial kitchen.',
          },
          goDeeper: {
            label: 'Go deeper: why browser code can never hold secrets',
            text: 'To show a web page, the browser has to download every JavaScript file from your host and run it locally on the visitor’s device. That means anything included in frontend code can be read in plain text inside DevTools.\n\nKeeping a small storage helper file in SparkNote v1 gives you the best of both worlds: your UI talks to one simple interface today, and you can swap `localStorage` for a real backend later without rewriting your screens.',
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
          body: 'SparkNote opens cleanly at `http://localhost:5173` on your laptop, so you copy the address and send it to a friend to try. A minute later they reply with a screenshot of an error page. Your code is fine; the problem is that the address itself only points to the machine you are sitting at.\n\n`localhost` is not a website on the public internet. It is a special shorthand that always means "this device right here". When you run `npm run dev`, Vite starts a temporary development server inside your laptop’s memory on port `5173`. It only listens on your machine, and the moment you close your terminal or shut your laptop, it disappears.\n\nA subtle version of this bug often survives deployment. During a local session, an AI tool may write a hardcoded address like `http://localhost:3000/api/notes` inside a `fetch` call. Once you deploy SparkNote to Vercel or GitHub Pages, that button still appears to work on your own laptop because your local terminal happens to be running in the background. On anyone else’s phone, the browser asks their phone for port `3000` and immediately fails.\n\nBefore you push, run `npm run build` locally so the production bundler catches broken paths and TypeScript errors that dev mode lets slide. Keep API calls on relative paths like `/api/notes`, or read the server address from environment variables so live builds never look back at your laptop.',
          symptom: {
            heading: 'What your friend sees in their browser',
            text: 'Opening a localhost link on another device, or clicking a button that still points to a local port, fails straight away with a refused connection.',
            snippet: 'ERR_CONNECTION_REFUSED: This site can’t be reached (localhost refused to connect)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Texting someone a localhost URL is like telling them to "look in the top kitchen drawer". They check their own kitchen, not yours.',
          },
          goDeeper: {
            label: 'Go deeper: what a port number and a build actually do',
            text: 'Under the hood, `localhost` always points to the loopback address `127.0.0.1`. The number after the colon, such as `:5173`, is the port: it tells your computer which local programme should answer that request.\n\nIn development mode, Vite translates your TypeScript files on the fly in memory. When you deploy, your host runs `npm run build` to compile everything into plain HTML, CSS, and JavaScript files inside a `dist/` folder that stays online whether your laptop is open or not.',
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
            'On your own laptop, a deployed page calling `http://localhost:3000` can quietly reach your still-running local terminal. On any other device, `localhost` points to that device and refuses the connection.',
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
          body: 'SparkNote is live on a long auto-generated hosting link, so you register `sparknote.app` to give it a proper home. Five minutes later you type `sparknote.app` into your browser and see a blank parking page. Buying a domain only reserves the name; until you point it at your host, the internet has no idea where your site actually lives.\n\nComputers do not route traffic by human names. Every server on the internet has a numeric IP address such as `76.76.21.21`, and DNS is the public directory that translates `sparknote.app` into that number before your browser loads a single file. Inside your registrar, such as Cloudflare or Namecheap, you usually add two entries: an `A` record pointing the root domain (`sparknote.app`) to your host’s IP address, and a `CNAME` record pointing `www.sparknote.app` to your host’s domain name.\n\nTwo small mistakes cause almost all custom-domain headaches. First, leaving the registrar’s default parking `A` record alongside your new one means some visitors hit your live app while others land on a dead page. Second, turning on a proxy option like Cloudflare’s orange cloud before your host verifies the domain can block your host from issuing the free HTTPS padlock certificate.\n\nCopy the exact `A` and `CNAME` values shown on your host’s domain screen, delete any leftover default records, and give the change a little time. Internet providers cache old DNS answers until each record’s TTL timer runs out.',
          symptom: {
            heading: 'What goes wrong during domain setup',
            text: 'While old records are still cached or conflicting records point to the wrong server, browsers either cannot find your site or warn that the HTTPS certificate does not match.',
            snippet: 'DNS_PROBE_FINISHED_NXDOMAIN  |  NET::ERR_CERT_COMMON_NAME_INVALID',
          },
          analogy: {
            label: 'Analogy',
            text: 'Your registrar is where you reserve your shop name; DNS records are the forwarding address you file so post reaches your actual building.',
          },
          goDeeper: {
            label: 'Go deeper: how DNS caching and HTTPS verification work',
            text: 'When you type a web address, your browser checks its own memory first, then your operating system, and finally your internet provider’s DNS resolver. Each layer remembers the previous answer for the number of seconds set in the record’s TTL (Time To Live).\n\nIf you plan to move a live site to a new host, lowering the TTL to 60 or 300 seconds a day beforehand makes the switch settle much faster. Once DNS points cleanly to the new host, the host proves you control the domain and issues an encrypted HTTPS certificate automatically.',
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
          body: 'You click Save in SparkNote and nothing happens, or a spinner keeps turning with no error on screen. Without looking at the network traffic, debugging feels like guessing in the dark. Opening the Network tab in browser DevTools shows every single message your page sends to the server and every reply that comes back.\n\nEach message is an HTTP request carrying a verb that states what the browser wants: `GET` reads data, `POST` creates something new, and `DELETE` removes it. The server replies with a three-digit status code that tells you who is at fault. Anything in the `200`s succeeded. Anything in the `400`s means the browser sent bad data, asked for a missing path, or lacked permission. Anything in the `500`s means your backend code crashed while trying to handle a valid request.\n\nAI-generated API routes often hide failures inside a `200 OK` response, returning `{ ok: false, error: "Not saved" }` under a green status badge. That makes DevTools look healthy when nothing was written. Another common quirk is returning `500` for a missing form field that should have been `400`, sending you hunting through server logs for a simple input mistake.\n\nMake the Network tab your first stop whenever a button fails. Read the status code before touching any code: a `4xx` points you to what the browser sent, while a `5xx` points you straight to your server logs.',
          symptom: {
            heading: 'Reading a failed save in DevTools Network',
            text: 'When saving a note fails, the Network tab shows the exact route, HTTP method, and status code. A red 401 or 500 tells you immediately which side broke.',
            snippet: 'POST /api/notes   Status: 500 Internal Server Error   (Payload: { "title": "Meeting notes" })',
          },
          analogy: {
            label: 'Analogy',
            text: 'A 4xx response means you filled in the form wrong or forgot your ID badge. A 5xx response means the back-office computer caught fire while processing your valid form.',
          },
          goDeeper: {
            label: 'Go deeper: headers and bodies inside an HTTP message',
            text: 'Every HTTP message has two parts: headers, which are short metadata lines such as `Content-Type: application/json` or `Authorization: Bearer ...`, and an optional body carrying the actual JSON data.\n\nIf a `POST` request omits the `Content-Type` header, many backend frameworks leave the request body empty and reply with `400 Bad Request`. Clicking a failed row in DevTools and checking both Request Headers and Response usually reveals the mismatch in seconds.',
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
          body: 'You deploy SparkNote, open the home screen, and click into a note at `/notes/42`. Everything looks fine, so you copy the link and send it to a colleague. When they open it, or when you press Refresh yourself, the browser shows a stark `404 Not Found` page.\n\nThis happens because React builds a single-page app: your host only stores one real HTML file, `index.html`, alongside your JavaScript bundle. When you click links inside SparkNote, React intercepts the click in memory, updates the address bar to `/notes/42`, and swaps the screen without ever asking the server for a new page. Pressing Refresh bypasses React completely. The browser sends a fresh `GET /notes/42` request to your static host, which looks inside your `dist/` folder for a file at `/notes/42/index.html`, finds nothing, and replies with `404`.\n\nYou rarely see this on your laptop because Vite’s local development server quietly serves `index.html` for every unknown page path. Most AI tools set up React Router without adding the matching production config file, and `npm run build` succeeds without warning, so the bug waits until someone shares or refreshes a sub-page on the live site.\n\nTo fix it on a static host like Vercel or Netlify, add a rewrite rule telling the host to serve `/index.html` with status `200` for any non-file route, while leaving `/api/*` paths untouched. On hosts that do not support custom rewrites, such as GitHub Pages, switch to hash URLs like `/#/notes/42` instead.',
          symptom: {
            heading: 'What appears after pressing F5 on a deep link',
            text: 'Clicking to `/notes/42` from the home page works, but refreshing the browser or opening the link directly hits the host’s 404 page.',
            snippet: '404: NOT_FOUND - This page could not be found (GET https://sparknote.app/notes/42 -> 404)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Clicking inside the app is like walking between rooms using internal doors. Refreshing the page knocks on an outside wall from the street: unless reception redirects every knock to the front entrance (`index.html`), the visitor gets turned away.',
          },
          goDeeper: {
            label: 'Go deeper: exact fallback rules for static hosts',
            text: 'On Vercel, add a `vercel.json` file at the root of your repo so every non-API path falls back to `/index.html`:\n`{ "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }] }`\n\nOn Netlify, add a `public/_redirects` file containing `/* /index.html 200`. Returning status `200` rather than `404` lets the browser boot React, which then reads `/notes/42` from the address bar and renders the right note.',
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
          title: 'Putting Part 1 together',
          body: 'Before moving into databases and user accounts, trace one full visit to `sparknote.app/notes/42` in your head. DNS translates the domain into a server IP address, the browser opens an HTTPS connection to your host, a rewrite rule hands back `index.html` with status `200`, and React boots in the browser to draw the page and send `GET` or `POST` requests.\n\nWhen something breaks in production, work from the outside in: check DNS and localhost first, then host rewrites (`404`), then the Network tab (`4xx` vs `5xx`). Test that instinct across the three scenarios below.',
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
            { id: 'm3', left: 'Storing notes durably across devices', right: 'Database' },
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
