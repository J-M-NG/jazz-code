import type { Question } from '../types/curriculum';

export const DAILY_QUESTIONS: Question[] = [
  {
    id: 'dq-01',
    kind: 'mcq',
    topicTag: 'Architecture',
    context: 'You want to build a personal habit tracker that only you will use on your laptop.',
    prompt: 'Which architecture saves you the most time and money?',
    choices: [
      { id: 'a', text: 'Frontend-only React app saving to localStorage' },
      { id: 'b', text: 'Separate backend API + Postgres + Redis' },
      { id: 'c', text: 'Three microservices behind a load balancer' },
      { id: 'd', text: 'A custom OAuth server' },
    ],
    correctChoiceId: 'a',
    explanation:
      'For a solo single-device tool, localStorage gives you instant persistence with zero backend setup or monthly hosting bills.',
  },
  {
    id: 'dq-02',
    kind: 'mcq',
    topicTag: 'Secrets',
    context: 'Your AI assistant suggests putting your Gemini API key in `.env` as `VITE_GEMINI_KEY`.',
    prompt: 'Why should you tell your AI to stop and change this?',
    choices: [
      { id: 'a', text: 'Gemini keys cannot contain underscores' },
      { id: 'b', text: 'VITE_ variables are bundled into public browser code where anyone can steal your key' },
      { id: 'c', text: 'Vite only supports 3 environment variables' },
      { id: 'd', text: 'It slows down CSS animations' },
    ],
    correctChoiceId: 'b',
    explanation:
      'Any VITE_ or NEXT_PUBLIC_ variable is visible in the browser bundle. Put secret API keys in a backend route instead.',
  },
  {
    id: 'dq-03',
    kind: 'order',
    topicTag: 'Incident Response',
    prompt: 'You accidentally pushed `.env` with a live Stripe secret key to a public GitHub repo. Order your response:',
    correctOrder: [
      { id: '1', text: 'Revoke/roll the exposed key in Stripe immediately' },
      { id: '2', text: 'Add .env to .gitignore and untrack it from Git' },
      { id: '3', text: 'Put the new key in your local .env and host dashboard' },
    ],
    explanation:
      'Revoking the exposed key first stops attackers immediately. Fixing Git afterwards prevents future leaks.',
  },
  {
    id: 'dq-04',
    kind: 'match',
    topicTag: 'HTTP',
    prompt: 'Match each HTTP status code to what you should check first:',
    pairs: [
      { id: 'p1', left: '200 OK', right: 'Request succeeded — check if returned data is empty' },
      { id: 'p2', left: '404 Not Found', right: 'Check for a typo in the URL path or missing rewrite rule' },
      { id: 'p3', left: '500 Server Error', right: 'Open your backend server logs for the crash message' },
    ],
    explanation:
      'Status codes immediately narrow down whether a bug is a URL mismatch (404) or a backend crash (500).',
  },
  {
    id: 'dq-05',
    kind: 'mcq',
    topicTag: 'Databases',
    context: 'You are deploying SparkNote to Vercel serverless functions and need user accounts.',
    prompt: 'Why is Postgres (like Supabase or Neon) better here than a local SQLite file?',
    choices: [
      { id: 'a', text: 'Serverless containers have temporary disks that wipe local SQLite files on deploy' },
      { id: 'b', text: 'SQLite cannot store user emails' },
      { id: 'c', text: 'Postgres does not require a connection string' },
      { id: 'd', text: 'SQLite only runs on Safari' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Serverless platforms spin up fresh temporary instances, so local files disappear. An external Postgres DB persists safely.',
  },
  {
    id: 'dq-06',
    kind: 'mcq',
    topicTag: 'Authorization',
    context: 'Users are logged into SparkNote, but changing `/notes/10` to `/notes/11` in the URL shows someone else’s note.',
    prompt: 'What is missing?',
    choices: [
      { id: 'a', text: 'A CDN' },
      { id: 'b', text: 'Authorization / Row-Level Security checking `user_id` ownership' },
      { id: 'c', text: 'DNS propagation' },
      { id: 'd', text: 'Streaming responses' },
    ],
    correctChoiceId: 'b',
    explanation:
      'Authentication checks who you are; Authorization checks if you own that specific row.',
  },
  {
    id: 'dq-07',
    kind: 'mcq',
    topicTag: 'Webhooks',
    prompt: 'Why should SparkNote grant Pro status from a verified Stripe webhook instead of the `/checkout-success` page?',
    choices: [
      { id: 'a', text: 'Anyone can type `/checkout-success` into their browser without paying' },
      { id: 'b', text: 'React cannot render `/checkout-success` pages' },
      { id: 'c', text: 'Webhooks make the checkout page prettier' },
      { id: 'd', text: 'Stripe requires React Router' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Frontend URLs can be visited by anyone. Only a signature-verified Stripe webhook proves payment succeeded.',
  },
  {
    id: 'dq-08',
    kind: 'mcq',
    topicTag: 'AI UX',
    context: 'SparkNote’s AI summary takes 9 seconds to generate, and users keep clicking the button twice.',
    prompt: 'Which two changes fix both the waiting feel and duplicate calls?',
    choices: [
      { id: 'a', text: 'Stream the AI response and disable the button while generating' },
      { id: 'b', text: 'Hide the summary behind a 404 page' },
      { id: 'c', text: 'Store the API key in localStorage' },
      { id: 'd', text: 'Remove HTTPS' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Streaming shows words in <1 second, and disabling the button during loading prevents accidental double-clicks.',
  },
  {
    id: 'dq-09',
    kind: 'order',
    topicTag: 'Safe Migrations',
    prompt: 'You have 200 live users and want to add an `archived` boolean column to `notes`. Order the safest steps:',
    correctOrder: [
      { id: '1', text: 'Create a database backup/snapshot' },
      { id: '2', text: 'Run an ALTER TABLE migration adding `archived` with default false' },
      { id: '3', text: 'Deploy the updated UI that uses the `archived` field' },
    ],
    explanation:
      'Always back up first, add the column non-destructively, then ship code that reads it.',
  },
  {
    id: 'dq-10',
    kind: 'mcq',
    topicTag: 'CORS',
    context: 'Your frontend at `sparknote.app` gets a "Blocked by CORS policy" error calling `api.sparknote.app`.',
    prompt: 'Where do you tell your AI to fix this?',
    choices: [
      { id: 'a', text: 'In the backend server’s CORS configuration' },
      { id: 'b', text: 'In index.html CSS styles' },
      { id: 'c', text: 'In your local .env.example file' },
      { id: 'd', text: 'In browser localStorage' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Only the backend server can send the Access-Control-Allow-Origin headers that satisfy the browser’s CORS check.',
  },
  {
    id: 'dq-11',
    kind: 'match',
    topicTag: 'Speed & Caching',
    prompt: 'Match each speed bottleneck to the right fix:',
    pairs: [
      { id: 'm1', left: 'Users in Tokyo load images slowly', right: 'Serve static assets through a CDN' },
      { id: 'm2', left: 'Dashboard loads 10,000 notes at once', right: 'Add pagination (limit 25)' },
      { id: 'm3', left: 'AI summary recomputes on every refresh', right: 'Cache the summary in Postgres with a timestamp' },
    ],
    explanation:
      'CDNs bring static assets closer, pagination shrinks query results, and caching avoids repeat AI calls.',
  },
  {
    id: 'dq-12',
    kind: 'mcq',
    topicTag: 'Background Jobs',
    context: 'Generating a full workspace PDF export takes 40 seconds and causes Vercel serverless timeouts.',
    prompt: 'What is the clean architectural fix?',
    choices: [
      { id: 'a', text: 'Move PDF generation to a background job queue and email/notify the user when ready' },
      { id: 'b', text: 'Tell users to never export more than 1 note' },
      { id: 'c', text: 'Move the PDF generator into React useEffect' },
      { id: 'd', text: 'Disable CORS' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Long-running tasks belong in a background worker queue so the HTTP request can return immediately.',
  },
  {
    id: 'dq-13',
    kind: 'mcq',
    topicTag: 'Cost Control',
    prompt: 'What is the #1 reason vibecoded AI apps get hit with surprise $100+ API bills overnight?',
    choices: [
      { id: 'a', text: 'Using dark mode' },
      { id: 'b', text: 'Unauthenticated / un-rate-limited AI endpoints or infinite React useEffect loops' },
      { id: 'c', text: 'Having too many CSS files' },
      { id: 'd', text: 'Using a custom domain' },
    ],
    correctChoiceId: 'b',
    explanation:
      'Always pair auth + server-side rate limits + a provider monthly spend cap.',
  },
  {
    id: 'dq-14',
    kind: 'mcq',
    topicTag: 'Code Health',
    context: 'Your `App.tsx` has grown to 1,600 lines and your AI keeps breaking old buttons whenever it adds a new one.',
    prompt: 'What should you ask your AI to do next?',
    choices: [
      { id: 'a', text: 'Refactor App.tsx into smaller focused components without changing behavior' },
      { id: 'b', text: 'Delete all CSS' },
      { id: 'c', text: 'Switch from TypeScript to plain HTML' },
      { id: 'd', text: 'Add more features into App.tsx anyway' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Smaller modular files keep AI context focused and prevent accidental regressions.',
  },
  {
    id: 'dq-15',
    kind: 'mcq',
    topicTag: 'Idempotency',
    prompt: 'Why should your Stripe webhook handler store processed `event.id` values?',
    choices: [
      { id: 'a', text: 'So if Stripe retries the same webhook, you do not grant Pro credits twice' },
      { id: 'b', text: 'To speed up DNS lookups' },
      { id: 'c', text: 'To compress images into WebP' },
      { id: 'd', text: 'To replace user passwords' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Storing processed event IDs makes webhook handling idempotent across network retries.',
  },
  {
    id: 'dq-16',
    kind: 'order',
    topicTag: 'Debugging',
    prompt: 'Order the best way to debug a failing "Save" button in production:',
    correctOrder: [
      { id: '1', text: 'Open Browser Network tab and click Save to see the HTTP status' },
      { id: '2', text: 'If status is 500, open your host’s Server Logs for the exact error' },
      { id: '3', text: 'Paste the route, status, and exact error log into your AI' },
    ],
    explanation:
      'Exact status codes and server logs eliminate guesswork for your AI.',
  },
  {
    id: 'dq-17',
    kind: 'mcq',
    topicTag: 'Auth',
    prompt: 'Why is using Clerk, Supabase Auth, or Google OAuth strongly recommended over building your own login?',
    choices: [
      { id: 'a', text: 'Password hashing, resets, and session security are easy to get dangerously wrong' },
      { id: 'b', text: 'Custom passwords do not work in Chrome' },
      { id: 'c', text: 'OAuth makes your database free' },
      { id: 'd', text: 'Managed auth removes the need for a frontend' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Managed auth handles security-critical flows like hashing, tokens, and email verification out of the box.',
  },
  {
    id: 'dq-18',
    kind: 'match',
    topicTag: '3-Box Model',
    prompt: 'Match each SparkNote responsibility to the right layer:',
    pairs: [
      { id: 'b1', left: 'Rendering Markdown preview', right: 'Frontend (Browser)' },
      { id: 'b2', left: 'Calling OpenAI with secret key', right: 'Backend (Server)' },
      { id: 'b3', left: 'Storing user notes permanently', right: 'Database (Postgres)' },
    ],
    explanation:
      'UI rendering happens in the browser, secret API calls happen on the server, and persistent records live in the database.',
  },
  {
    id: 'dq-19',
    kind: 'mcq',
    topicTag: 'Production Config',
    prompt: 'Your app works on localhost but says "Missing DATABASE_URL" on Vercel. Why?',
    choices: [
      { id: 'a', text: 'Your local .env file is gitignored, so you must add DATABASE_URL in Vercel’s dashboard' },
      { id: 'b', text: 'Vercel does not support Postgres' },
      { id: 'c', text: 'You need to rename .env to .txt' },
      { id: 'd', text: 'Your domain DNS is broken' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Production hosts do not read your laptop’s .env file; you configure production secrets in the host’s settings UI.',
  },
  {
    id: 'dq-20',
    kind: 'mcq',
    topicTag: 'Latency',
    prompt: 'A page runs 4 independent `await fetch(...)` calls sequentially, taking 2 seconds. How do you speed it up?',
    choices: [
      { id: 'a', text: 'Run them concurrently with `Promise.all()`' },
      { id: 'b', text: 'Add a longer timeout' },
      { id: 'c', text: 'Move them to .gitignore' },
      { id: 'd', text: 'Use a bigger font' },
    ],
    correctChoiceId: 'a',
    explanation:
      '`Promise.all()` fires independent requests at the same time instead of waiting for each one in a line.',
  },
  {
    id: 'dq-21',
    kind: 'mcq',
    topicTag: 'Scaling',
    prompt: 'Why should horizontally scaled servers avoid storing uploaded images on their local disk?',
    choices: [
      { id: 'a', text: 'Other server copies cannot see files saved on one server’s local disk' },
      { id: 'b', text: 'Servers cannot store PNG files' },
      { id: 'c', text: 'Local disks delete files every 5 seconds' },
      { id: 'd', text: 'It breaks DNS' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Stateless servers share object storage like S3 or Supabase Storage so every instance can access the same files.',
  },
  {
    id: 'dq-22',
    kind: 'mcq',
    topicTag: 'Load Balancers',
    prompt: 'What is the main job of a `GET /api/health` endpoint?',
    choices: [
      { id: 'a', text: 'Letting the load balancer know this server instance is healthy and ready for traffic' },
      { id: 'b', text: 'Tracking user calories' },
      { id: 'c', text: 'Resetting the database' },
      { id: 'd', text: 'Compiling TypeScript' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Load balancers ping health endpoints to avoid sending users to crashed or booting servers.',
  },
  {
    id: 'dq-23',
    kind: 'mcq',
    topicTag: 'Database Indexes',
    prompt: 'When does adding a database index on `notes(user_id)` help most?',
    choices: [
      { id: 'a', text: 'When the table has thousands/millions of rows and you query by `user_id` often' },
      { id: 'b', text: 'When your app has 0 database tables' },
      { id: 'c', text: 'When you want to change button colors' },
      { id: 'd', text: 'When you use localStorage only' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Indexes let Postgres jump directly to a user’s rows instead of scanning the entire table.',
  },
  {
    id: 'dq-24',
    kind: 'match',
    topicTag: 'Hosting Choices',
    prompt: 'Match each project need to the best hosting tier:',
    pairs: [
      { id: 'h1', left: 'Static React portfolio or client-side tool', right: 'Vercel / Netlify Static / GitHub Pages' },
      { id: 'h2', left: 'Short AI proxy & Stripe webhook routes', right: 'Serverless Functions' },
      { id: 'h3', left: 'Persistent WebSocket server + local disk', right: 'Always-on server (Railway / Fly.io)' },
    ],
    explanation:
      'Matching your hosting tier to your workload keeps costs low and avoids platform surprises.',
  },
  {
    id: 'dq-25',
    kind: 'mcq',
    topicTag: 'Deployment',
    prompt: 'Refreshing `/notes/42` on a deployed static React app returns 404, even though clicking into it worked. Why?',
    choices: [
      { id: 'a', text: 'The static host needs a rewrite rule sending all paths to `index.html`' },
      { id: 'b', text: 'React cannot render numbers in URLs' },
      { id: 'c', text: 'Your API key expired' },
      { id: 'd', text: 'You forgot to install lucide-react' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Client-side routers rely on `index.html` being served for all routes.',
  },
  {
    id: 'dq-26',
    kind: 'mcq',
    topicTag: 'Data Modeling',
    prompt: 'In a relational database, how should you connect `notes` to `users`?',
    choices: [
      { id: 'a', text: 'Store a `user_id` foreign key column on each row in `notes`' },
      { id: 'b', text: 'Copy the user’s password into every note' },
      { id: 'c', text: 'Create a brand new database table for every individual user' },
      { id: 'd', text: 'Put all users and notes into one single text column' },
    ],
    correctChoiceId: 'a',
    explanation:
      'A `user_id` foreign key keeps tables clean, queryable, and easy to protect with RLS.',
  },
  {
    id: 'dq-27',
    kind: 'mcq',
    topicTag: 'Caching',
    prompt: 'You cache a public SparkNote leaderboard for 5 minutes (TTL = 300s). What is the tradeoff?',
    choices: [
      { id: 'a', text: 'It loads almost instantly and saves DB queries, but updates can lag by up to 5 minutes' },
      { id: 'b', text: 'Users can never log in again' },
      { id: 'c', text: 'It deletes old database rows' },
      { id: 'd', text: 'It exposes your .env file' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Caching trades a tiny bit of freshness for huge speed and cost savings.',
  },
  {
    id: 'dq-28',
    kind: 'mcq',
    topicTag: 'DNS',
    prompt: 'You just pointed `sparknote.app` to Vercel, and it works on your Wi-Fi but not on your phone’s cellular data yet. Why?',
    choices: [
      { id: 'a', text: 'DNS propagation takes a few minutes to update across different networks worldwide' },
      { id: 'b', text: 'Cellular networks block .app domains' },
      { id: 'c', text: 'Vercel only works on Wi-Fi' },
      { id: 'd', text: 'You need to clear localStorage' },
    ],
    correctChoiceId: 'a',
    explanation:
      'Different DNS resolvers cache old records briefly until their TTL expires.',
  },
];
