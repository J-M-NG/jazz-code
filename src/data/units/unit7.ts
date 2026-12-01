import type { Unit } from '../../types/curriculum';

export const unit7: Unit = {
  id: 'unit-7',
  number: 7,
  title: 'Scaling and reliability',
  description:
    'Keeping SparkNote online and accurate under heavy traffic with background queues, stateless scaling, health checks, and idempotent retries.',
  accentColor: 'indigo',
  lessons: [
    {
      id: 'u7-l1',
      unitId: 'unit-7',
      dayNumber: 36,
      kind: 'lesson',
      title: 'Background jobs and queues',
      subtitle: 'Moving slow or retry-prone work out of the user’s HTTP request.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Do not make HTTP requests wait on slow chores',
          body: 'When a user imports 300 Notion pages or exports a workspace PDF, doing all that work inside `POST /api/import` holds an HTTP connection open for 45 seconds: until proxies time out or the user closes their tab mid-flight. Instead, write a `job` row (`status: "queued"`), push the event to a durable queue (like Inngest, Trigger.dev, or BullMQ), and return `202 Accepted` in 50ms while a background worker processes it reliably.',
          analogy: {
            label: 'Analogy',
            text: 'A synchronous HTTP route is waiting at the chemist counter while pills are compounded; a job queue hands you a numbered ticket so you can sit down until your number is called.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Asynchronous queue + worker pattern',
          diagram: {
            title: 'Decoupling web response from heavy work',
            nodes: [
              {
                id: 'fe',
                label: 'Browser UI',
                sublabel: 'Shows progress bar',
                detail: 'Receives jobId in 50ms and polls /api/jobs/:id (or subscribes) until status === "completed".',
                kind: 'browser',
                col: 0,
                row: 1,
              },
              {
                id: 'api',
                label: 'POST /api/export',
                sublabel: '202 Accepted (50ms)',
                detail: 'Validates permissions, enqueues the job payload, and returns immediately.',
                kind: 'server',
                col: 1,
                row: 0,
                highlight: 'good',
              },
              {
                id: 'q',
                label: 'Durable queue',
                sublabel: 'Retries on crash',
                detail: 'Persists pending jobs so work is never lost if a worker restarts mid-task.',
                kind: 'queue',
                col: 1,
                row: 2,
              },
              {
                id: 'wrk',
                label: 'Background worker',
                sublabel: 'Builds PDF + uploads',
                detail: 'Runs for 45s without HTTP timeout pressure, writes PDF to S3/Storage, and marks job completed.',
                kind: 'server',
                col: 2,
                row: 2,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'fe',
                to: 'api',
                label: '1. Request export',
                detail: 'Fast lightweight POST.',
              },
              {
                from: 'api',
                to: 'q',
                label: '2. Enqueue event',
                detail: 'Persists job before replying 202.',
              },
              {
                from: 'q',
                to: 'wrk',
                label: '3. Execute + retry',
                detail: 'Worker processes job asynchronously with automatic backoff.',
              },
            ],
            caption: 'Never use fire-and-forget promises (`doSlowWork()` without `await`) in serverless functions!',
          },
          takeaway: 'On Vercel/Lambda, if you return an HTTP response while an un-awaited background promise is still running, the runtime freezes CPU immediately and your background task silently dies halfway through.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Use a real queue instead of un-awaited promises',
          explanation: 'Prevent silent half-finished tasks in serverless functions.',
          promptText:
            'Do not run multi-step imports or bulk emails as un-awaited promises inside API routes. Enqueue them to a durable background job (Trigger.dev / Inngest, or `waitUntil` only for <5s logging) and track status in a `jobs` table.',
          antiPattern: 'Calling `generatePdfAndEmail(userId)` without `await` right before `return Response.json({ ok: true })` on serverless.',
        },
      ],
      checks: [
        {
          id: 'u7-l1-q1',
          kind: 'mcq',
          topicTag: 'Background work',
          context: 'To make `POST /api/import` feel instant on Vercel, your AI removes `await` in front of `importAll300Pages(userId)` and immediately returns `200 OK`. In production, imports stop randomly after 2 or 3 pages with zero errors.',
          prompt: 'Why did removing `await` break the import in production after working on localhost?',
          choices: [
            { id: 'a', text: 'Local Node keeps running after sending a response, whereas serverless runtimes freeze/terminate CPU execution the instant the HTTP response is returned' },
            { id: 'b', text: 'TypeScript strips un-awaited async functions during `npm run build`' },
            { id: 'c', text: 'Postgres rolls back queries that are not awaited on the client' },
            { id: 'd', text: 'HTTPS closes outbound sockets when status 200 is used instead of 201' },
          ],
          correctChoiceId: 'a',
          explanation:
            'This catches almost every developer moving from localhost to serverless! Once a serverless handler returns its HTTP response, the container CPU is frozen immediately unless managed by a durable queue/worker.',
        },
      ],
    },
    {
      id: 'u7-l2',
      unitId: 'unit-7',
      dayNumber: 37,
      kind: 'lesson',
      title: 'Vertical vs horizontal scaling (and connection pools)',
      subtitle: 'Keeping servers stateless and protecting Postgres when 500 instances spin up at once.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Web servers scale out easily; databases need a bouncer',
          body: 'When SparkNote hits the front page of Hacker News, horizontal scaling spins up 200 stateless API containers in seconds. Then your app crashes anyway with `FATAL: remaining connection slots are reserved`! Why? Postgres handles ~100 direct TCP connections cleanly, and 200 serverless instances just tried opening 200 direct connections. Using your DB host’s Connection Pooler URL (PgBouncer / Supavisor, usually port `6543`) multiplexes thousands of serverless requests safely.',
          analogy: {
            label: 'Analogy',
            text: 'Horizontal API scaling opens 200 ticket booths; a connection pooler makes sure all 200 booths share 20 orderly phone lines into the vault instead of jamming the switchboard.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Comparison',
          title: 'Scaling levers and where state lives',
          options: [
            {
              name: 'Vertical scaling (bigger CPU / RAM)',
              whenToUse: 'Simplest first lever for your primary Postgres database when CPU/memory climbs.',
              watchOut: 'Costs more per tier and has a single-machine ceiling.',
            },
            {
              name: 'Horizontal scaling (more stateless app instances)',
              whenToUse: 'Handling web/API traffic spikes automatically across multiple containers.',
              watchOut: 'Requires externalising uploads (S3/Storage), sessions, AND routing DB traffic through a connection pooler.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Configure pooled vs direct database URLs',
          explanation: 'ORMs like Prisma/Drizzle use the pooled URL at runtime and the direct URL for migrations.',
          promptText:
            'Configure our database setup for serverless scaling: use the pooled connection string (`DATABASE_URL` via PgBouncer/pooler) for runtime queries, and `DIRECT_URL` only when running schema migrations.',
        },
      ],
      checks: [
        {
          id: 'u7-l2-q1',
          kind: 'mcq',
          topicTag: 'Database scaling',
          context: 'SparkNote goes viral. Your Vercel functions scale effortlessly to 300 concurrent invocations, yet requests start failing with `too many clients already` from Postgres.',
          prompt: 'What is the immediate fix?',
          choices: [
            { id: 'a', text: 'Point runtime serverless functions at your Postgres provider’s pooled connection string (e.g. PgBouncer / Supavisor transaction pooler) instead of the direct database port' },
            { id: 'b', text: 'Move your database connection string into a `VITE_` variable so browsers connect directly' },
            { id: 'c', text: 'Create a new `PostgresClient` inside every component render' },
            { id: 'd', text: 'Switch all `SELECT` queries to `POST` requests' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Direct Postgres connections are heavy OS processes. A transaction pooler sits in front of Postgres and shares a small fixed pool of real DB connections across hundreds of ephemeral serverless functions.',
        },
      ],
    },
    {
      id: 'u7-l3',
      unitId: 'unit-7',
      dayNumber: 38,
      kind: 'lesson',
      title: 'Load balancers, health checks, and zero-downtime deploys',
      subtitle: 'Routing around unhealthy instances so deploys and single-node crashes go unnoticed.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'How traffic shifts cleanly during a deploy or crash',
          body: 'When you run multiple server containers on Railway, Fly.io, or Render, a Load Balancer sits at the front door. Before sending live user traffic to a newly deployed container, it pings your health check endpoint (`GET /api/health`). If the new build boots cleanly and returns `200 OK`, traffic shifts over seamlessly; if a startup bug crashes the new container, the load balancer keeps serving users on the previous healthy version!',
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Health-checked traffic routing',
          diagram: {
            title: 'Load balancer + /api/health',
            nodes: [
              {
                id: 'usr',
                label: 'Live traffic',
                sublabel: 'HTTPS requests',
                detail: 'Connects to a single public IP/domain managed by the load balancer.',
                kind: 'user',
                col: 0,
                row: 1,
              },
              {
                id: 'lb',
                label: 'Load balancer',
                sublabel: 'Pings /api/health',
                detail: 'Continuously checks instance health and drains connections gracefully during deploys.',
                kind: 'cdn',
                col: 1,
                row: 1,
                highlight: 'good',
              },
              {
                id: 's1',
                label: 'Instance A',
                sublabel: '200 OK (Healthy)',
                detail: 'Receives active user traffic.',
                kind: 'server',
                col: 2,
                row: 0,
                highlight: 'good',
              },
              {
                id: 's2',
                label: 'Instance B',
                sublabel: '503 Unhealthy',
                detail: 'Removed from rotation automatically until it recovers or rolls back.',
                kind: 'server',
                col: 2,
                row: 2,
                highlight: 'danger',
              },
            ],
            edges: [
              {
                from: 'usr',
                to: 'lb',
                label: 'sparknote.app',
                detail: 'All incoming traffic hits the load balancer first.',
              },
              {
                from: 'lb',
                to: 's1',
                label: 'Routed',
                detail: 'Healthy instance serves requests normally.',
              },
              {
                from: 'lb',
                to: 's2',
                label: 'Quarantined',
                detail: 'Failed health check prevents users from seeing 502 errors.',
                danger: true,
                dashed: true,
              },
            ],
            caption: 'Keep /api/health cheap: never call paid third-party AI APIs inside a health check!',
          },
          takeaway: 'Load balancers ping `/api/health` every few seconds from multiple nodes: if your health check calls OpenAI on every ping, your health check itself will rack up thousands of paid calls a day!',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Add a fast, free health check endpoint',
          explanation: 'Check basic process readiness and lightweight `SELECT 1` DB reachability, never paid external APIs.',
          promptText:
            'Add `GET /api/health` returning `200 { "status": "ok" }` after a fast `SELECT 1` database check with a 2-second timeout (returning 503 on failure). Do not call any paid external APIs inside `/api/health`.',
        },
      ],
      checks: [
        {
          id: 'u7-l3-q1',
          kind: 'mcq',
          topicTag: 'Health checks',
          context: 'An AI builds `GET /api/health` to verify "all systems operational" by running `SELECT 1` on Postgres AND sending a `"ping"` prompt to OpenAI every time `/api/health` is called. Your load balancer checks health every 5 seconds across 3 regions.',
          prompt: 'What goes wrong in production?',
          choices: [
            { id: 'a', text: 'The load balancer triggers ~50,000 paid OpenAI calls per day even with zero users, AND if OpenAI has a brief hiccup, your load balancer marks your entire app dead (503) even for non-AI note reading!' },
            { id: 'b', text: 'Load balancers only support `POST /api/health` requests' },
            { id: 'c', text: '`SELECT 1` deletes the first row of your database' },
            { id: 'd', text: 'Health checks fail unless they return HTML instead of JSON' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Health checks run constantly and control whether your entire server stays in rotation! Never put metered APIs or optional external dependencies in a liveness health check; degrade AI features gracefully instead of taking down the whole site.',
        },
      ],
    },
    {
      id: 'u7-l4',
      unitId: 'unit-7',
      dayNumber: 39,
      kind: 'lesson',
      title: 'Timeouts, retries, and idempotency',
      subtitle: 'Surviving flaky networks without hanging servers or charging customers twice.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Networks drop acknowledgements all the time',
          body: 'Imagine your server calls Stripe to charge £10, Stripe charges the card, and a network blip drops the response on the way back. If you retry blindly without an **Idempotency Key**, Stripe sees a brand-new charge and bills £20! Conversely, when Stripe sends webhooks to you, Stripe retries on timeouts: so your webhook handler must store each `event.id` in a `UNIQUE` column to guarantee each event only applies once.',
          analogy: {
            label: 'Analogy',
            text: 'Idempotency is writing cheque #1042 on the memo line: even if the bank receives a photocopy of cheque #1042 twice, they only cash #1042 once.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Reference',
          title: 'Three habits for resilient external calls',
          options: [
            {
              name: 'Explicit timeouts (`AbortSignal.timeout(10_000)`)',
              whenToUse: 'Every outbound `fetch` to third-party APIs (Node’s default timeout can hang for minutes!).',
              watchOut: 'Fail cleanly with a clear retry message instead of hanging workers.',
            },
            {
              name: 'Exponential backoff + jitter',
              whenToUse: 'Retrying transient `429` or `502/503` errors from external APIs or queues.',
              watchOut: 'Wait 1s, then 2s, then 4s (+ random jitter) so retries do not hammer a recovering service.',
            },
            {
              name: 'Idempotency keys (`UNIQUE` constraint)',
              whenToUse: 'Outbound charges/emails and inbound webhook/job handlers.',
              watchOut: 'Use `INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING` inside the same DB transaction as the state update!',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Make webhook and job handlers transactionally idempotent',
          explanation: 'Use a database `UNIQUE` constraint inside a transaction so concurrent duplicate deliveries cannot race.',
          promptText:
            'Make `/api/webhooks/stripe` transactionally idempotent: inside a single Postgres transaction, `INSERT INTO stripe_events (id) VALUES ($1) ON CONFLICT DO NOTHING`: if 0 rows were inserted, commit and return 200 immediately; otherwise apply the subscription update.',
        },
      ],
      checks: [
        {
          id: 'u7-l4-q1',
          kind: 'mcq',
          topicTag: 'Idempotency & race conditions',
          context: 'To prevent duplicate webhook processing, your AI writes: `const seen = await db.findEvent(id); if (seen) return 200; await grantCredits(userId, 100); await db.saveEvent(id);`. Two identical webhook deliveries arrive 5ms apart, and the user gets 200 credits!',
          prompt: 'Why did the `if (seen)` check fail to stop double credits?',
          choices: [
            { id: 'a', text: 'Classic check-then-act race condition: both concurrent requests ran `findEvent(id)` before either reached `saveEvent(id)`; an atomic `UNIQUE` insert inside a DB transaction prevents the race' },
            { id: 'b', text: 'Stripe changes `event.id` on every webhook retry' },
            { id: 'c', text: '`async/await` runs single-threaded across separate serverless containers' },
            { id: 'd', text: 'Returning HTTP 200 tells Stripe to retry the webhook again' },
          ],
          correctChoiceId: 'a',
          explanation:
            '`SELECT` followed later by `INSERT` has a race window when two requests arrive simultaneously (or if `grantCredits` succeeds and the server crashes before `saveEvent`). Atomic `INSERT ... ON CONFLICT DO NOTHING` inside one transaction closes both gaps.',
        },
      ],
    },
    {
      id: 'u7-l5',
      unitId: 'unit-7',
      dayNumber: 40,
      kind: 'checkpoint',
      title: 'Final capstone: staff vibecoder check',
      subtitle: 'Four end-to-end production scenarios combining security, data, speed, and reliability.',
      estimatedMinutes: 5,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Capstone',
          title: 'Putting all seven parts together',
          body: 'You do not need to write compilers from scratch to build serious software with AI. You just need to know where state lives, which boundaries are public, how costs and queries scale, and how distributed calls fail. Test your end-to-end instincts across these four scenarios.',
        },
      ],
      checks: [
        {
          id: 'u7-l5-q1',
          kind: 'mcq',
          topicTag: 'End-to-end security',
          context: 'You are launching SparkNote’s paid AI rewrite feature on Vercel + Supabase + Anthropic.',
          prompt: 'Which architecture is safe to put on the public internet?',
          choices: [
            { id: 'a', text: 'Supabase Auth + RLS on `notes`, calling a backend `/api/rewrite` route that verifies the session JWT, enforces a Postgres/Redis per-user rate limit, bounds input/output tokens, and reads `ANTHROPIC_API_KEY` server-side' },
            { id: 'b', text: 'Calling Anthropic from React using `VITE_ANTHROPIC_API_KEY` stored in a gitignored `.env` file, protected by hiding the button unless `user.isPro` is true in React state' },
            { id: 'c', text: 'Backend `/api/rewrite` using `SUPABASE_SERVICE_ROLE_KEY` that trusts `req.body.userId` and tracks rate limits in a global `new Map()`' },
            { id: 'd', text: 'Upgrading `user.isPro = true` when the browser lands on `/billing/success` and caching `/api/me` with `Cache-Control: public, s-maxage=300`' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Option A closes every boundary: secret key stays on the server, identity comes from a verified JWT (not `req.body` or React UI flags), RLS protects rows, and rate limits persist across serverless instances.',
        },
        {
          id: 'u7-l5-q2',
          kind: 'mcq',
          topicTag: 'Performance & scaling',
          context: 'SparkNote launches on Product Hunt: 400 concurrent serverless requests hit your app, power users complain the sidebar takes 5 seconds, and Postgres starts rejecting connections.',
          prompt: 'Which set of changes fixes both the connection errors and the 5-second sidebar?',
          choices: [
            { id: 'a', text: 'Switch runtime functions to the Postgres transaction pooler URL (co-located in the same region), index `notes(user_id, updated_at DESC)`, and paginate `GET /api/notes` selecting only lightweight metadata columns' },
            { id: 'b', text: 'Add `Cache-Control: public, s-maxage=600` to `GET /api/notes` and move API functions to global edge nodes far from Postgres' },
            { id: 'c', text: 'Move `notes` into a local SQLite file inside the Vercel function container' },
            { id: 'd', text: 'Fetch each note’s tags inside a sequential `for (... await ...)` loop so each query is smaller' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Connection pooling stops serverless connection exhaustion; co-locating compute with DB avoids cross-ocean chatter; indexing + slim paginated projections keeps power-user lists fast without leaking private caches.',
        },
        {
          id: 'u7-l5-q3',
          kind: 'match',
          topicTag: 'Reliability patterns',
          prompt: 'Match each production failure to the architectural pattern that prevents it:',
          pairs: [
            { id: 'f1', left: 'Un-awaited 40-second import silently dies after HTTP 200 on Vercel', right: 'Durable background job queue + worker' },
            { id: 'f2', left: 'Concurrent duplicate Stripe webhooks grant 2x subscription credits', right: 'Transactional idempotency (`INSERT ... ON CONFLICT DO NOTHING`)' },
            { id: 'f3', left: 'Bad deploy crashes on startup and serves 502s to live visitors', right: 'Load balancer gating rollouts on a lightweight `/api/health` check' },
            { id: 'f4', left: 'Hung third-party API freezes backend request handlers indefinitely', right: 'Explicit outbound request timeout (`AbortSignal.timeout`)' },
          ],
          explanation:
            'Queues outlive HTTP lifecycles, transactional idempotency prevents duplicate side effects, health checks gate bad rollouts, and timeouts bound hung dependencies.',
        },
        {
          id: 'u7-l5-q4',
          kind: 'order',
          topicTag: 'Disciplined vibecoding',
          prompt: 'Order the workflow for shipping a new database-backed feature safely on a live app:',
          correctOrder: [
            { id: '1', text: 'Review the schema + RLS policies first, and apply an additive migration after confirming backups' },
            { id: '2', text: 'Implement stateless, authenticated, rate-limited API routes and verify `tsc`, tests, and `npm run build` locally' },
            { id: '3', text: 'Configure any new server environment variables in the host dashboard and deploy' },
            { id: '4', text: 'Verify live behaviour via Network tab and Server Logs' },
          ],
          explanation:
            'Schema & permissions first -> verified build -> production env config -> post-deploy verification keeps live apps calm and reliable.',
        },
      ],
    },
  ],
};
