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
          body: 'Ask an AI tool to build a notes app like SparkNote, and it will often generate twenty files, a server, and a cloud database before you have typed a single note. Most people assume you need all of those pieces from day one just to build a proper app. In reality, if you are only testing whether the note editor feels right on your own laptop, all that extra machinery adds setup and maintenance without helping you test your idea.\n\nEvery web app comes down to three parts. The frontend is what runs inside your visitor’s web browser, drawing buttons, menus, and text boxes. Because it runs on their device, anyone can open their browser tools and read its code. The backend is private code running on a server you control, where you keep secret keys, check permissions, and talk to paid services. The database is permanent storage where notes and accounts live safely so they sync across devices.\n\nAI tools default to building all three parts at once because most public code examples come from large, finished products. Unless you tell them otherwise, they assume you want user logins, a private server, and a cloud database straight away. Worse, if you ask an AI to skip the server while keeping a cloud database, it may put your database password inside the browser code where any visitor can read it.\n\nFor the first version of SparkNote, start with the frontend alone and save notes directly inside the browser’s built-in storage on your laptop. You can add a backend and a database later, when you genuinely need user accounts, secret keys, or notes that sync between your laptop and your phone.',
          symptom: {
            heading: 'What happens when you add a database too early',
            text: 'Before you can even type a test note, the app refuses to start because it is waiting for a database address and password you have not set up yet.',
            snippet: 'Error: Missing environment variable DATABASE_URL (server exited with code 1)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Think of a restaurant: the dining room is the frontend, the kitchen is the backend, and the pantry is the database. If you are only making toast at home, you do not need a commercial kitchen.',
          },
          goDeeper: {
            label: 'Go deeper: why browser code cannot hold secrets',
            text: 'To display a web page, the browser downloads every JavaScript file from your host and runs it on the visitor’s device. Anything included in frontend code can be read in plain text inside DevTools.\n\nPutting storage behind one small helper file in SparkNote v1 keeps your UI decoupled: you can use `localStorage` today and swap in a backend API later without rewriting your screens.',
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
          body: 'When you preview SparkNote on your laptop, it opens in your normal web browser with an address at the top that begins with localhost. Because it looks like any other website, it is natural to assume it is already on the internet and that you can copy the link for a friend to try. When they tap it on their phone, however, they see an error screen saying the site cannot be reached.\n\nNothing is wrong with your app. Localhost is not a public website; it is a special address that always means "this exact device right here". When you start a local preview, your laptop runs a temporary server inside its own memory on a specific port number. It only listens for connections from your own computer, and it vanishes the moment you close your terminal or shut your laptop lid.\n\nA sneaky version of this problem shows up even after you publish SparkNote online. While building locally, an AI tool will sometimes hardcode that local address inside a button or data request. Once you upload the site to a public host, clicking the button still seems to work on your laptop while your terminal is open in the background. On anyone else’s phone, the browser tries to connect to their own phone and fails.\n\nTo put SparkNote on the real internet, you run a build step that packages your app into finished files and uploads them to an always-on hosting provider. Always run that build check on your laptop first to catch broken paths, and make sure your app uses relative web addresses or hosting settings instead of pointing back to your own computer.',
          symptom: {
            heading: 'What your friend sees in their browser',
            text: 'Opening a local preview link on another device, or tapping a button that still points back to your laptop, fails with a refused connection error.',
            snippet: 'ERR_CONNECTION_REFUSED: This site can’t be reached (localhost refused to connect)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Sending someone a localhost link is like telling them to look in the top kitchen drawer. They check their own kitchen, not yours.',
          },
          goDeeper: {
            label: 'Go deeper: what a port number and a build do',
            text: '`localhost` resolves to the loopback IP address `127.0.0.1`. The number after the colon, such as `:5173`, is the port: it identifies which local process on your machine should handle the request.\n\nIn development mode, Vite compiles your TypeScript files on the fly in memory. When you deploy, your host runs `npm run build` to output static HTML, CSS, and JavaScript files into a `dist/` folder that stays online independently of your laptop.',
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
          body: 'Once SparkNote is hosted online under a long, random web address, you buy a proper domain name such as sparknote.app. Five minutes later you type it into your browser and see a blank parking page. Most people assume that buying a domain name automatically points it to their app, and that any setting change appears everywhere at once. In fact, buying a name only reserves it; until you update its forwarding instructions, the internet does not know where your app lives.\n\nComputers do not find websites by human names. Every server on the internet has a numeric label called an IP address, and a public directory called DNS translates your domain name into that number before your browser loads a single file. At your domain provider, you set up two main records: one pointing your main domain name to your host’s numeric address, and another pointing the "www" version to your host’s own web address.\n\nTwo small mistakes cause almost every domain setup headache. First, if you leave the domain provider’s old default record sitting next to your new one, half your visitors reach SparkNote while the other half land on a blank parking page. Second, turning on an extra traffic-shielding proxy too early can block your hosting provider from checking that you own the domain, which stops it from issuing the free encrypted HTTPS padlock.\n\nCopy the exact address records shown on your hosting screen, delete any leftover default entries, and wait a little while for the change to settle. Internet providers remember old directory answers until a built-in expiry timer runs down, so a brand-new domain can take a few minutes or a few hours to work everywhere.',
          symptom: {
            heading: 'What goes wrong during domain setup',
            text: 'While old records are still remembered or conflicting records point to the wrong server, browsers either cannot find your site or warn that the security padlock certificate does not match.',
            snippet: 'DNS_PROBE_FINISHED_NXDOMAIN  |  NET::ERR_CERT_COMMON_NAME_INVALID',
          },
          analogy: {
            label: 'Analogy',
            text: 'Your domain registrar is where you reserve your shop name; DNS records are the forwarding address you file so post reaches your actual building.',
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
          body: 'When you click Save in SparkNote and nothing happens, the screen rarely tells you why. It is tempting to assume the app is broken at random and start rewriting code by guesswork. Instead, you can open the Network panel inside your browser’s developer tools to watch every message your page sends to the server and every reply that comes back.\n\nEvery network message states what the browser wants to do, such as reading existing notes, saving a new one, or deleting an old one. The server always replies with a three-digit status number showing how things went. Numbers in the 200s mean the request succeeded. Numbers in the 400s mean the browser sent bad details, asked for a page that does not exist, or lacked permission. Numbers in the 500s mean your browser sent a valid request, but the server itself crashed while handling it.\n\nAI tools sometimes confuse these signals in ways that slow you down. For example, an AI-written server route might reply with a 200 success number even when saving failed, tucking an error note inside the message body so your browser tools show green while your note disappears. Other times it returns a 500 server error simply because a user left a form box blank, sending you hunting through server logs for a simple input mistake.\n\nMake the Network panel your first stop whenever a button stops working. A 400-level status tells you to inspect what the browser sent, such as missing fields or an expired login. A 500-level status tells you the problem happened on the server, so you should read your hosting provider’s server logs next.',
          symptom: {
            heading: 'Reading a failed save in DevTools Network',
            text: 'When saving a note fails, the Network panel shows which action ran and the status number that came back, telling you whether to check the browser or the server.',
            snippet: 'POST /api/notes   Status: 500 Internal Server Error   (Payload: { "title": "Meeting notes" })',
          },
          analogy: {
            label: 'Analogy',
            text: 'A 400-level reply means the form was filled in wrong or your ID badge was missing. A 500-level reply means your form was valid, but the back-office system broke while processing it.',
          },
          goDeeper: {
            label: 'Go deeper: headers and bodies inside an HTTP message',
            text: 'Every HTTP message has two parts: headers, which are short metadata lines such as `Content-Type: application/json` or `Authorization: Bearer ...`, and an optional body carrying the JSON data.\n\nIf a `POST` request omits the `Content-Type` header, many backend frameworks leave the request body empty and reply with `400 Bad Request`. Selecting a failed row in DevTools and checking Request Headers and Response usually shows the mismatch.',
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
          body: 'You publish SparkNote, open the home screen, and click into one of your notes. Everything looks great, so you copy the web address from the top of the browser and send it to a colleague. When they open that link, or when you press refresh yourself, the screen suddenly shows a 404 page-not-found error. Naturally, people assume that if a page works when you click to it, that same web address will always load the page directly.\n\nMost modern web apps do not store a separate web page file for every single note. Instead, your hosting provider holds one single main page file alongside your app’s JavaScript code. When you click a note inside SparkNote, the app swaps what you see on screen inside the browser and updates the address bar without asking the server for a new file. Pressing refresh skips that in-app navigation: the browser asks your hosting server for a physical file matching that note’s address, finds nothing there, and returns a 404 error.\n\nYou almost never catch this mistake while building on your laptop. Your local preview tool automatically sends every page address back to that single main page file behind the scenes, so refreshing works fine at home. AI tools often set up multi-page links without adding the matching redirect rule for your live host, and your final build passes with zero warnings.\n\nOn hosts such as Vercel or Netlify, add a rewrite rule telling the server to hand back your main page file for any normal page address while leaving your backend data routes alone. On simpler hosts that do not allow custom rewrite rules, such as GitHub Pages, switch your links to use hash-based addresses instead.',
          symptom: {
            heading: 'What appears after refreshing a deep link',
            text: 'Clicking into a note from the home screen works as expected, but refreshing the page or opening the note link directly shows the host’s page-not-found error.',
            snippet: '404: NOT_FOUND - This page could not be found (GET https://sparknote.app/notes/42 -> 404)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Clicking inside the app is like moving between rooms through internal doors. Refreshing is like arriving from the street: unless reception routes every visitor through the main entrance, they are turned away.',
          },
          goDeeper: {
            label: 'Go deeper: fallback rules for static hosts',
            text: 'On Vercel, add a `vercel.json` file at the root of your repo so non-API paths fall back to `/index.html`:\n`{ "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }] }`\n\nOn Netlify, add a `public/_redirects` file containing `/* /index.html 200`. Returning status `200` lets the browser load React, which reads `/notes/42` from the address bar and renders the note.',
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
          body: 'Before moving into databases and user accounts, trace one full visit to a SparkNote page in your head. First, DNS translates your domain name into your host’s server address, and the browser opens an encrypted connection. Next, your host’s rewrite rule hands back the main app page with a 200 success status, and the app starts up in the browser to draw the screen and send requests to your server.\n\nWhen something breaks on a live site, work from the outside in. Check local links and domain settings first, then check whether a page refresh is hitting a missing host rewrite rule, and finally look at the browser Network panel to tell a browser input mistake apart from a server crash. Test that habit across the three scenarios below.',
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
