import type { Question } from '../types/curriculum';

export const DAILY_QUESTIONS: Question[] = [
  {
    id: 'dq-01',
    kind: 'mcq',
    topicTag: 'Architecture',
    context: 'You are building a personal Pomodoro and task timer that only you will use on your work laptop, with no paid APIs.',
    prompt: 'Which setup ships fastest with the fewest failure modes?',
    choices: [
      { id: 'a', text: 'Static frontend app persisting state in localStorage, plus JSON export/import' },
      { id: 'b', text: 'Next.js serverless API writing tasks to a local SQLite file on Vercel' },
      { id: 'c', text: 'React app connecting straight to Postgres from browser code' },
      { id: 'd', text: 'Separate frontend and Express API repos with custom JWT refresh rotation' },
    ],
    correctChoiceId: 'a',
    explanation:
      'For a single-device solo tool without secrets, static hosting + localStorage + JSON backup needs zero servers, zero logins, and cannot suffer backend outages.',
  },
  {
    id: 'dq-02',
    kind: 'mcq',
    topicTag: 'Secret boundaries',
    context: 'Your `.env` file is properly listed in `.gitignore`, and inside it you store `VITE_ANTHROPIC_API_KEY=sk-ant-...`.',
    prompt: 'Why will your key still leak the moment you deploy?',
    choices: [
      { id: 'a', text: 'Vite statically embeds any `VITE_*` variable directly into the public JavaScript bundle sent to every visitor’s browser' },
      { id: 'b', text: 'Hosting providers publish `.gitignore` files at `/.gitignore` in production' },
      { id: 'c', text: 'Anthropic keys only stay secret when prefixed with `NEXT_PUBLIC_`' },
      { id: 'd', text: 'Browsers transmit `.env` files automatically in CORS preflight headers' },
    ],
    correctChoiceId: 'a',
    explanation:
      '`.gitignore` only keeps `.env` off GitHub; `VITE_*` and `NEXT_PUBLIC_*` tell the bundler to inline the value into client-side JS.',
  },
  {
    id: 'dq-03',
    kind: 'order',
    topicTag: 'Incident response',
    prompt: 'You accidentally pushed `.env` containing a live OpenAI secret key to a public GitHub repository. Order your actions:',
    correctOrder: [
      { id: '1', text: 'Revoke the exposed key immediately in the OpenAI dashboard' },
      { id: '2', text: 'Check provider usage logs for unauthorised calls during the exposure window' },
      { id: '3', text: 'Add `.env` to `.gitignore`, untrack it (`git rm --cached .env`), and deploy a fresh key via host settings' },
    ],
    explanation:
      'Neutralise the live credential first (bots scrape public pushes in seconds), check for abuse second, and clean up Git third.',
  },
  {
    id: 'dq-04',
    kind: 'match',
    topicTag: 'HTTP status codes',
    prompt: 'Match each HTTP status code to what it actually tells you:',
    pairs: [
      { id: 'p1', left: '401 Unauthorised', right: 'Request lacks a valid login session or token' },
      { id: 'p2', left: '403 Forbidden', right: 'User is logged in, but lacks permission for this specific record' },
      { id: 'p3', left: '429 Too Many Requests', right: 'Caller exceeded the rate limit quota' },
      { id: 'p4', left: '500 Internal Server Error', right: 'Unhandled backend crash; inspect server logs' },
    ],
    explanation:
      'Reading 401 vs 403 vs 429 vs 500 tells you immediately whether to check auth state, RLS permissions, rate limiters, or server stack traces.',
  },
  {
    id: 'dq-05',
    kind: 'mcq',
    topicTag: 'Databases',
    context: 'You deploy an API route using a local SQLite database file (`./data.db`) to Netlify/Vercel serverless functions.',
    prompt: 'What happens to user records in production?',
    choices: [
      { id: 'a', text: 'Writes vanish unpredictably whenever serverless containers cold-start, scale across instances, or redeploy' },
      { id: 'b', text: 'SQLite automatically syncs local files across serverless containers using DNS' },
      { id: 'c', text: 'Records persist permanently as long as the file is outside `node_modules`' },
      { id: 'd', text: 'The build fails because TypeScript cannot import SQLite drivers' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Serverless functions have ephemeral filesystems. Use networked Postgres (Supabase/Neon) or hosted LibSQL (Turso), or run SQLite on a single VPS with a persistent volume.',
  },
  {
    id: 'dq-06',
    kind: 'mcq',
    topicTag: 'Authorisation',
    context: 'Your backend endpoint runs `const { noteId, userId } = await req.json(); await db.deleteNote(noteId, userId);` after checking that a valid login cookie exists.',
    prompt: 'How can a logged-in attacker still delete someone else’s note?',
    choices: [
      { id: 'a', text: 'By sending their own valid login cookie while passing the victim’s `userId` in the JSON request body' },
      { id: 'b', text: 'By disabling CORS in their browser settings' },
      { id: 'c', text: 'By changing the request method from `POST` to `GET`' },
      { id: 'd', text: 'By clearing `localStorage` before sending the request' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Never read `userId` from `req.body` or query params! Always derive the caller’s `userId` from the verified session token on the server.',
  },
  {
    id: 'dq-07',
    kind: 'mcq',
    topicTag: 'Stripe webhooks',
    context: 'When Stripe redirects a user back to `/billing?upgraded=true`, your React component calls `POST /api/mark-pro` to unlock paid features.',
    prompt: 'What are the two flaws in this billing design?',
    choices: [
      { id: 'a', text: 'Any non-paying user can call `/api/mark-pro` or visit `?upgraded=true` for free, AND paying users who close their tab before redirecting never get upgraded' },
      { id: 'b', text: 'Stripe redirects strip query parameters over HTTPS' },
      { id: 'c', text: 'React components cannot send `POST` requests on mount' },
      { id: 'd', text: 'Stripe Checkout only supports annual plans without webhooks' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Client redirects are both forgeable and unreliable. Always fulfil subscriptions from a signature-verified Stripe webhook on the backend.',
  },
  {
    id: 'dq-08',
    kind: 'mcq',
    topicTag: 'Webhook signatures',
    context: 'Your Express server runs `app.use(express.json())` globally, and `/api/webhooks/stripe` fails signature verification on every real Stripe event.',
    prompt: 'Why does `express.json()` break `stripe.webhooks.constructEvent()`?',
    choices: [
      { id: 'a', text: 'Stripe signs the exact raw request bytes; parsing into a JS object first alters formatting, so webhook routes need `express.raw({ type: "application/json" })`' },
      { id: 'b', text: 'Stripe sends webhooks encoded as `multipart/form-data` instead of JSON' },
      { id: 'c', text: '`express.json()` strips HTTP headers starting with `Stripe-`' },
      { id: 'd', text: 'Webhook verification must run in the browser before reaching Express' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Cryptographic HMAC verification requires the untouched raw payload bytes before any JSON body parser runs.',
  },
  {
    id: 'dq-09',
    kind: 'order',
    topicTag: 'Zero-downtime migrations',
    prompt: 'You want to rename `notes.text` to `notes.body` on a busy live app without causing brief 500 errors during deploy. Order the safe expand-and-contract steps:',
    correctOrder: [
      { id: '1', text: 'Add nullable `body` column and dual-write / backfill existing rows from `text`' },
      { id: '2', text: 'Deploy updated app code that reads and writes `body` exclusively' },
      { id: '3', text: 'Drop the legacy `text` column in a follow-up migration once no live code references it' },
    ],
    explanation:
      'Renaming a column in-place while old containers still query the old name causes 500s during rollout; expand-backfill-switch-contract avoids downtime.',
  },
  {
    id: 'dq-10',
    kind: 'mcq',
    topicTag: 'CORS',
    context: 'Your frontend on `app.sparknote.io` hits a CORS error calling `api.sparknote.io`. Your AI suggests adding `"Access-Control-Allow-Origin": "*"` inside the React `fetch()` headers.',
    prompt: 'Why will that fail (and likely make the error worse)?',
    choices: [
      { id: 'a', text: '`Access-Control-Allow-Origin` is a SERVER response header, not a browser request header; adding custom request headers in `fetch()` only triggers an extra CORS preflight rejection' },
      { id: 'b', text: 'Wildcard `*` only works on HTTP, not HTTPS' },
      { id: 'c', text: 'Subdomains cannot communicate over HTTP without WebSockets' },
      { id: 'd', text: 'React strips headers whose names contain hyphens' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Only the receiving backend server (`api.sparknote.io`) can grant CORS permission via response headers.',
  },
  {
    id: 'dq-11',
    kind: 'match',
    topicTag: 'Performance & caching',
    prompt: 'Match each performance symptom to its root fix:',
    pairs: [
      { id: 'm1', left: '40 sequential `await` calls inside a `for` loop', right: 'Batch into one `WHERE id = ANY($1)` SQL query or `Promise.all`' },
      { id: 'm2', left: 'Sidebar downloads 6 MB of markdown bodies just to show 20 note titles', right: 'Select only `id, title, updated_at` with `LIMIT 20`' },
      { id: 'm3', left: '`WHERE user_id = $1` scans 1,000,000 rows on every click', right: 'Create a composite index on `(user_id, updated_at DESC)`' },
    ],
    explanation:
      'Batching fixes N+1 hops, narrow column projection + pagination shrinks payload weight, and indexing eliminates sequential scans.',
  },
  {
    id: 'dq-12',
    kind: 'mcq',
    topicTag: 'Serverless lifecycle',
    context: 'Inside a Vercel serverless route, you write `sendWelcomeSequence(user.email); return Response.json({ ok: true });` (intentionally omitting `await` so the user does not wait).',
    prompt: 'What happens in production?',
    choices: [
      { id: 'a', text: 'The serverless container freezes CPU execution as soon as `Response.json` returns, cutting off `sendWelcomeSequence` mid-flight; use a background job queue (or platform `waitUntil` for tiny tasks)' },
      { id: 'b', text: 'Node automatically spawns a separate background server to finish the promise' },
      { id: 'c', text: 'The response blocks until `sendWelcomeSequence` finishes anyway' },
      { id: 'd', text: 'Vercel retries un-awaited promises 3 times automatically' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Never rely on fire-and-forget promises after returning a response in serverless environments.',
  },
  {
    id: 'dq-13',
    kind: 'mcq',
    topicTag: 'AI cost protection',
    context: 'You add a per-IP rate limiter using `const hits = new Map()` inside `api/chat.ts` on Netlify Functions.',
    prompt: 'Why is this insufficient to stop an automated script from draining your OpenAI credits?',
    choices: [
      { id: 'a', text: 'Concurrent serverless instances do not share in-memory `Map` variables (and cold starts reset them); quotas must live in shared storage like Redis/Postgres alongside a provider monthly spend cap' },
      { id: 'b', text: 'JavaScript `Map` keys cannot store IPv6 strings' },
      { id: 'c', text: 'Netlify strips client IP addresses from all incoming requests' },
      { id: 'd', text: 'OpenAI ignores rate limits unless returned with HTTP 200' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Stateless serverless functions need externalised rate-limit counters (Upstash Redis or Postgres) plus a hard billing cap at the AI provider.',
  },
  {
    id: 'dq-14',
    kind: 'mcq',
    topicTag: 'Caching bug',
    context: 'You add `Cache-Control: public, s-maxage=120` to `GET /api/dashboard` to reduce Postgres load. Immediately, users report seeing someone else’s email and notes!',
    prompt: 'Why did that single header leak private data?',
    choices: [
      { id: 'a', text: '`public, s-maxage` instructs shared CDN edge servers to cache the response by URL and serve User A’s response to User B; authenticated routes must use `private, no-store`' },
      { id: 'b', text: '`s-maxage` disables Row-Level Security inside Postgres' },
      { id: 'c', text: 'CDNs overwrite session cookies when `120` seconds is used' },
      { id: 'd', text: 'HTTPS encryption is bypassed for cached JSON responses' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Shared CDN caches key by URL by default: never mark personalised responses `public`!',
  },
  {
    id: 'dq-15',
    kind: 'mcq',
    topicTag: 'Idempotency',
    context: 'A user on patchy train Wi-Fi taps "Pay £19" twice because the first response dropped. How do payment APIs like Stripe prevent double-charging?',
    prompt: 'Which mechanism guarantees at-most-once charging across retries?',
    choices: [
      { id: 'a', text: 'Passing a deterministic Idempotency-Key (tied to the cart/attempt ID) to Stripe, plus disabling the submit button while in flight' },
      { id: 'b', text: 'Setting `Cache-Control: max-age=3600` on the `POST /api/pay` request' },
      { id: 'c', text: 'Waiting 60 seconds on the server before calling Stripe' },
      { id: 'd', text: 'Storing card numbers in `localStorage` to compare duplicates' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Button disabling prevents accidental UI double-taps; server-to-Stripe Idempotency Keys prevent network-retry double charges.',
  },
  {
    id: 'dq-16',
    kind: 'mcq',
    topicTag: 'Cloud regions',
    context: 'Your Neon Postgres database is in `us-east-1` (Virginia), while your backend server is deployed in `ap-southeast-1` (Singapore). Every page load runs 5 sequential SQL queries.',
    prompt: 'How much latency is region mismatch alone adding to every page load?',
    choices: [
      { id: 'a', text: 'Roughly ~1,000ms+ (5 sequential ~220ms ocean round-trips); co-locating your backend in `us-east-1` next to Postgres cuts those 5 DB hops to ~10ms total' },
      { id: 'b', text: 'Less than 1ms because cloud providers use private fibre' },
      { id: 'c', text: 'Zero latency once you add a B-tree index' },
      { id: 'd', text: 'Only the very first query after deploy pays cross-region latency' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Indexes cannot beat the speed of light across the Pacific! Always place your backend compute in the exact same region as your primary database.',
  },
  {
    id: 'dq-17',
    kind: 'mcq',
    topicTag: 'Supabase RLS',
    context: 'You create a new `invoices` table via raw SQL in Supabase and query it from the frontend with `supabase-js`. You forgot `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;`.',
    prompt: 'Who can read and delete rows in `invoices` right now?',
    choices: [
      { id: 'a', text: 'Anyone on the internet using your public `SUPABASE_ANON_KEY` visible in browser DevTools' },
      { id: 'b', text: 'Nobody, because tables created via SQL deny all access by default' },
      { id: 'c', text: 'Only logged-in users who own the matching `user_id` row' },
      { id: 'd', text: 'Only requests originating from your custom domain' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Tables created in the `public` schema via raw SQL in Supabase have RLS **off** unless you explicitly enable it, exposing full CRUD via the public PostgREST API!',
  },
  {
    id: 'dq-18',
    kind: 'mcq',
    topicTag: 'Build-time env vars',
    context: 'You rotate a public analytics key by updating `NEXT_PUBLIC_POSTHOG_KEY` in Vercel’s dashboard, yet live visitors still send events to the old key.',
    prompt: 'What step is still required?',
    choices: [
      { id: 'a', text: 'Trigger a new deployment/build so Next.js recompiles the client bundle with the updated `NEXT_PUBLIC_*` value' },
      { id: 'b', text: 'Flush your local laptop DNS cache' },
      { id: 'c', text: 'Restart Postgres' },
      { id: 'd', text: 'Ask every user to clear browser cookies' },
    ],
    correctChoiceId: 'a',
    explanation:
      '`NEXT_PUBLIC_*` and `VITE_*` values are frozen into static JS bundles during compilation, not read dynamically per page view.',
  },
  {
    id: 'dq-19',
    kind: 'mcq',
    topicTag: 'Connection pooling',
    context: 'During a traffic spike, 250 concurrent serverless functions connect directly to Postgres port `5432`, triggering `FATAL: sorry, too many clients already`.',
    prompt: 'What is the standard fix for serverless-to-Postgres traffic?',
    choices: [
      { id: 'a', text: 'Use your database provider’s transaction connection pooler URL (e.g. PgBouncer / Supavisor on port `6543`) for runtime traffic' },
      { id: 'b', text: 'Wrap every SQL query in a `setTimeout` of 5 seconds' },
      { id: 'c', text: 'Switch from `async/await` to synchronous XMLHttpRequests' },
      { id: 'd', text: 'Disable TLS on the database connection' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Connection poolers multiplex hundreds of short-lived serverless invocations across a small pool of persistent Postgres connections.',
  },
  {
    id: 'dq-20',
    kind: 'mcq',
    topicTag: 'LLM reliability',
    context: 'Your UI expects `{ sentiment: "positive" | "neutral" | "negative", score: number }` from an LLM, and occasionally crashes when the model replies `"Sentiment: positive (0.9)"`.',
    prompt: 'How do you eliminate format drift cleanly?',
    choices: [
      { id: 'a', text: 'Use API-level Structured Outputs (JSON Schema / Zod) so token sampling is constrained to your exact object shape' },
      { id: 'b', text: 'Set `temperature: 2.0` so the model explores better formats' },
      { id: 'c', text: 'Write a 40-line regex parser for every phrasing variation' },
      { id: 'd', text: 'Retry in a `while (true)` loop with no max attempts until `JSON.parse` succeeds' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Structured Outputs enforce valid schema-conforming JSON at generation time, avoiding brittle regexes or unbounded retry loops.',
  },
  {
    id: 'dq-21',
    kind: 'mcq',
    topicTag: 'Postgres indexes',
    context: 'You added `folder_id UUID REFERENCES folders(id)` to `notes`. Deleting a folder or querying `WHERE folder_id = $1` becomes unexpectedly slow at 300k notes.',
    prompt: 'Why did `REFERENCES folders(id)` not make `WHERE folder_id = $1` fast?',
    choices: [
      { id: 'a', text: 'Postgres does not automatically create an index on foreign key columns; adding `CREATE INDEX ON notes(folder_id)` fixes both queries and parent deletes' },
      { id: 'b', text: 'Foreign keys force Postgres to lock the entire database on `SELECT`' },
      { id: 'c', text: 'UUIDs are compared as images rather than bytes' },
      { id: 'd', text: 'Indexes only apply when `SELECT *` is used' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Always index foreign keys (`user_id`, `folder_id`) explicitly in Postgres.',
  },
  {
    id: 'dq-22',
    kind: 'mcq',
    topicTag: 'Health checks',
    prompt: 'What should a load balancer’s `GET /api/health` endpoint verify (and what should it avoid)?',
    choices: [
      { id: 'a', text: 'Verify the app process is responsive (and optionally a fast `SELECT 1` with a short timeout); avoid calling metered/flaky third-party APIs like OpenAI or Stripe' },
      { id: 'b', text: 'Run a full test charge on Stripe and a test completion on OpenAI every 5 seconds' },
      { id: 'c', text: 'Return `200 OK` hardcoded even when the process is deadlocked' },
      { id: 'd', text: 'Run pending SQL migrations inside `GET /api/health`' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Putting third-party APIs inside `/api/health` burns money 24/7 and causes total site outages whenever an optional external API blips.',
  },
  {
    id: 'dq-23',
    kind: 'order',
    topicTag: 'Safe refactoring',
    prompt: 'Your 1,300-line `Workspace.tsx` keeps breaking whenever your AI edits it. Order the cleanest way to split it:',
    correctOrder: [
      { id: '1', text: 'Commit current working state to Git so you have a clean rollback point' },
      { id: '2', text: 'Prompt for a pure file-splitting refactor with ZERO behaviour or visual changes' },
      { id: '3', text: 'Verify `npx tsc --noEmit`, `npm test`, and `npm run build` pass, then commit' },
      { id: '4', text: 'Implement your next new feature in a separate follow-up prompt' },
    ],
    explanation:
      'Never tangle structural file moves with brand-new feature logic in the same uncommitted diff.',
  },
  {
    id: 'dq-24',
    kind: 'match',
    topicTag: 'Hosting selection',
    prompt: 'Match each workload to the hosting runtime built for it:',
    pairs: [
      { id: 'h1', left: 'Client-only interactive manual with localStorage', right: 'Static CDN (GitHub Pages / Cloudflare Pages)' },
      { id: 'h2', left: 'Authenticated JSON CRUD + short AI streaming routes', right: 'Serverless functions + managed Postgres' },
      { id: 'h3', left: 'Stateful multiplayer WebSocket rooms + 5-min video transcode', right: 'Always-on container + background worker' },
    ],
    explanation:
      'Picking the simplest runtime that fits your state and duration needs avoids timeouts and wasted server spend.',
  },
  {
    id: 'dq-25',
    kind: 'mcq',
    topicTag: 'React effects & billing',
    context: 'You place `fetch("/api/translate", { body: text })` inside `useEffect(() => { ... }, [text, translated])` where the callback calls `setTranslated(...)`.',
    prompt: 'What is the immediate risk?',
    choices: [
      { id: 'a', text: 'Updating `translated` re-triggers the effect in a tight infinite loop, firing thousands of paid API calls from a single open tab' },
      { id: 'b', text: 'React blocks `fetch` inside `useEffect` in production builds' },
      { id: 'c', text: 'The browser caches `POST` requests forever by default' },
      { id: 'd', text: 'State updates inside `useEffect` wipe `localStorage`' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Drive paid AI calls from explicit user actions (clicks/submits), never from reactive state effects that mutate their own dependencies.',
  },
  {
    id: 'dq-26',
    kind: 'mcq',
    topicTag: 'OAuth deploys',
    context: 'Google login works locally, yet after deploying to `https://sparknote.app`, signing in redirects users to `http://localhost:3000/#access_token=...`.',
    prompt: 'What single setting fixes this?',
    choices: [
      { id: 'a', text: 'Update the Auth provider’s Site URL to `https://sparknote.app` and keep `http://localhost:3000` in the Allowed Redirect URLs list' },
      { id: 'b', text: 'Hardcode `window.location.href = "https://sparknote.app"` on localhost' },
      { id: 'c', text: 'Switch from OAuth to storing passwords in `localStorage`' },
      { id: 'd', text: 'Delete your DNS A record' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Supabase Auth and Clerk fall back to their configured Site URL (which defaults to localhost on new projects) unless updated for production.',
  },
  {
    id: 'dq-27',
    kind: 'mcq',
    topicTag: 'Outbound timeouts',
    context: 'An external enrichment API hangs without closing TCP connections during an outage, causing all your Node API workers to hang waiting on `await fetch(url)`.',
    prompt: 'How do you prevent a slow third-party API from hanging your backend?',
    choices: [
      { id: 'a', text: 'Pass `signal: AbortSignal.timeout(8000)` to outbound `fetch()` calls and degrade gracefully when it aborts' },
      { id: 'b', text: 'Remove `await` so errors are ignored' },
      { id: 'c', text: 'Add more CSS loading skeletons on the frontend' },
      { id: 'd', text: 'Retry immediately 50 times in a `for` loop with zero delay' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Always bound external network calls with an explicit timeout (`AbortSignal.timeout`) and avoid retry storms.',
  },
  {
    id: 'dq-28',
    kind: 'mcq',
    topicTag: 'File uploads',
    context: 'Users upload 15 MB PDF attachments in SparkNote. Your AI routes the raw file bytes through your Vercel serverless function (`POST /api/upload`), which fails with `413 FUNCTION_PAYLOAD_TOO_LARGE`.',
    prompt: 'What is the standard cloud pattern for user file uploads?',
    choices: [
      { id: 'a', text: 'Have `/api/upload-url` mint a short-lived pre-signed upload URL so the browser uploads the file directly to S3 / R2 / Supabase Storage' },
      { id: 'b', text: 'Base64-encode the 15 MB PDF (making it 20 MB) and send it as JSON' },
      { id: 'c', text: 'Put your master AWS S3 secret key in React so the browser uploads directly without a backend' },
      { id: 'd', text: 'Save the 15 MB PDF into browser `localStorage`' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Serverless functions cap request payloads (typically 4.5 MB on Vercel). Pre-signed URLs let the browser upload large files straight to object storage safely without exposing master storage keys!',
  },
];
