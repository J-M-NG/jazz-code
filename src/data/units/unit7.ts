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
          body: 'When a user imports 300 notes into SparkNote or exports an entire workspace as a PDF, the work can easily take 30 to 60 seconds. If your backend tries to finish the whole job inside `POST /api/import` before sending a response, that single HTTP connection stays open the entire time. Proxies and serverless hosts enforce strict request timeouts, often 10 to 60 seconds, so the gateway cuts the request off or the user closes their browser tab before the work completes.\n\nAI coding tools often try to make a slow route feel instant by removing `await` in front of a helper such as `importAll300Pages(userId)` and returning `200 OK` straight away. That shortcut appears to work on your laptop because your local Node process stays alive in the background. On serverless platforms such as Vercel or AWS Lambda, the runtime freezes the container CPU the moment your handler returns an HTTP response, so the background work stops silently after two or three notes.\n\nTo handle slow work reliably, separate accepting the request from doing the work. When the browser sends `POST /api/import`, the API route validates the user’s permissions, inserts a row into a `jobs` table with `status: "queued"`, and pushes the job payload onto a durable queue such as Inngest, Trigger.dev, or BullMQ. The route then replies within about 50 milliseconds with `202 Accepted` and the new `jobId`.\n\nA separate background worker pulls jobs from the queue and runs outside HTTP request timeouts. Because the job payload is stored durably before the API replies, the queue can automatically retry the task with a delay if the worker restarts or an external service fails mid-way. Meanwhile, the SparkNote frontend displays a progress indicator and polls `GET /api/jobs/:id` every few seconds until the job row changes to `"completed"` or `"failed"`, then loads the finished notes or download link.\n\nKeep standard API routes for actions that finish in a second or two. Any task that loops over hundreds of records, generates PDFs, calls AI models in bulk, or needs automatic retries belongs in a background queue.',
          symptom: {
            heading: 'What happens when a slow task runs inside an HTTP route',
            text: 'Either the hosting proxy cuts off the request with a gateway timeout while the import is still running, or an un-awaited promise freezes mid-task the moment the response is sent.',
            snippet: 'POST /api/import   Status: 504 Gateway Timeout (Function execution timed out after 10s)',
          },
          analogy: {
            label: 'Analogy',
            text: 'A synchronous HTTP route is waiting at the chemist counter while pills are compounded; a job queue hands you a numbered ticket so you can sit down until your number is called.',
          },
          goDeeper: {
            label: 'Go deeper: waitUntil vs a durable queue',
            text: 'Some serverless platforms provide a `waitUntil` helper that keeps a function alive briefly after sending its HTTP response. That suits short side effects such as writing an analytics log that takes under five seconds, because it still shares the function’s short timeout and does not retry if the container crashes.\n\nA durable queue writes the job payload to persistent storage or Redis before the API replies, tracks attempt counts, and hands work to a dedicated worker that can run for minutes and retry automatically on transient errors.',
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
            caption: 'Never use fire-and-forget promises (`doSlowWork()` without `await`) in serverless functions.',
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
            { id: 'a', text: 'Serverless runtimes freeze CPU the moment an HTTP response is returned' },
            { id: 'b', text: 'TypeScript strips un-awaited async functions during `npm run build`' },
            { id: 'c', text: 'Postgres rolls back queries that are not awaited on the client' },
            { id: 'd', text: 'HTTPS closes outbound sockets when status 200 is used instead of 201' },
          ],
          correctChoiceId: 'a',
          explanation:
            'This catches almost every developer moving from localhost to serverless. Once a serverless handler returns its HTTP response, the container CPU is frozen immediately unless managed by a durable queue or worker.',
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
          body: 'Every open connection to a Postgres database carries real cost on the database server. Rather than being a lightweight pointer, each active connection spawns its own backend process and reserves a slice of working memory, even while sitting idle between queries. Because a single server has finite memory, managed Postgres plans cap simultaneous direct connections at roughly 50 to 100.\n\nWhen SparkNote needs more capacity, there are two scaling levers. Vertical scaling means upgrading a machine to a faster CPU and more RAM, which is the simplest first step for your primary database until you reach a single server’s hardware ceiling. Horizontal scaling means running multiple copies of your web or API server side by side. That works smoothly as long as your servers are stateless, meaning they keep no uploaded files or login sessions in local container memory and instead store shared state in Postgres, Redis, or object storage.\n\nThat difference creates a common failure mode during traffic spikes. When SparkNote gets busy, horizontal scaling on a serverless platform can spin up 200 API containers in seconds. If every container opens its own direct TCP connection to Postgres, 200 instances try to claim 200 connection slots at once. Postgres runs out of slots and rejects queries across the entire app, even though your web servers have plenty of spare CPU.\n\nA connection pooler solves this by sitting directly in front of Postgres as a shared gatekeeper. Instead of letting 200 app instances connect straight to the database, every instance sends its queries to the pooler. The pooler maintains a small, fixed pool of real database connections, such as 15 or 20, and lends one out for the few milliseconds each query takes before reusing it for the next waiting request.\n\nKeep your web handlers stateless so they can scale out safely without losing user state, and point your runtime `DATABASE_URL` at your provider’s connection pooler rather than a direct database port.',
          symptom: {
            heading: 'What Postgres reports when connection slots run out',
            text: 'During a traffic spike, serverless API routes spin up normally, then fail on database queries because every available Postgres connection slot is already taken.',
            snippet: 'FATAL: remaining connection slots are reserved for non-replication superuser connections',
          },
          analogy: {
            label: 'Analogy',
            text: 'Horizontal API scaling opens 200 ticket booths; a connection pooler makes sure all 200 booths share 20 orderly phone lines into the vault instead of jamming the switchboard.',
          },
          goDeeper: {
            label: 'Go deeper: PgBouncer, Supavisor, and port 6543',
            text: 'Managed Postgres hosts such as Supabase and Neon place a pooler such as Supavisor or PgBouncer in front of your database. On Supabase, direct connections run on port `5432`, while transaction-mode pooling runs on port `6543`.\n\nIn transaction mode, the pooler assigns a real database connection only for the duration of a single SQL transaction and returns it to the pool immediately afterwards. Set `DATABASE_URL` to the pooled port `6543` URL for runtime serverless queries, and keep a separate `DIRECT_URL` on port `5432` for schema migrations that require a session-level connection.',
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
              watchOut: 'Requires externalising uploads (S3/Storage), sessions, and routing DB traffic through a connection pooler.',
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
            { id: 'a', text: 'Switch runtime functions to the Postgres transaction pooler URL (port `6543`)' },
            { id: 'b', text: 'Move your database connection string into a `VITE_` variable so browsers connect directly' },
            { id: 'c', text: 'Instantiate a fresh `PostgresClient` inside every serverless request handler' },
            { id: 'd', text: 'Route every `SELECT` query through `POST` endpoints to avoid connection limits' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Direct Postgres connections are heavy OS processes. A transaction pooler sits in front of Postgres and shares a small fixed pool of real DB connections across hundreds of temporary serverless functions.',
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
          body: 'If SparkNote runs on a single server container and you deploy a new version, restarting that process drops active connections and leaves visitors looking at error pages until the new code finishes booting. Even worse, if the new build has a missing environment variable or a startup crash, your entire site stays offline until you manually revert the deploy.\n\nWhen you run two or more server containers on a host such as Railway, Fly.io, or Render, a load balancer sits in front of them at a single public address. Every visitor connects to the load balancer, and it forwards each request to whichever healthy container is ready to handle it. Because browsers never talk to individual containers directly, you can add, replace, or remove containers behind the scenes without interrupting traffic.\n\nZero-downtime deploys rely on this layer together with a health check endpoint, usually `GET /api/health`. When you push a new version of SparkNote, the host starts the new container alongside the existing ones without sending it live traffic yet. The load balancer sends test requests to `GET /api/health` on the new container. Once the new build boots cleanly and replies with `200 OK`, the load balancer begins routing user requests to it and lets the old container finish any in-flight requests before shutting down. If the new container crashes or returns `503`, traffic stays on the previous healthy version.\n\nThe load balancer also keeps pinging `/api/health` every few seconds while the app is live so an instance that hangs or runs out of memory is pulled out of rotation automatically. Because those pings run constantly and decide whether your servers stay online, keep `/api/health` fast and self-contained: verify the process is responding and run a lightweight database check such as `SELECT 1` with a two-second timeout. Never call OpenAI or other paid external APIs inside `/api/health`, or health checks will spend money every few seconds and an external outage will take your whole app offline.',
          symptom: {
            heading: 'What happens when a bad deploy or external check breaks health routing',
            text: 'If a newly deployed container fails startup without a working health check, or if `/api/health` depends on a slow third-party API that times out, the load balancer removes instances from rotation and serves gateway errors.',
            snippet: '502 Bad Gateway - Upstream instance failed health check on GET /api/health (503 Service Unavailable)',
          },
          analogy: {
            label: 'Analogy',
            text: 'A load balancer with health checks is like a restaurant host checking that a newly opened kitchen station has power and water before seating diners there, rather than walking guests into an unlit room.',
          },
          goDeeper: {
            label: 'Go deeper: connection draining and liveness vs readiness',
            text: 'During a rolling deploy, the host sends the old container a `SIGTERM` shutdown signal rather than killing it mid-request. The load balancer stops sending new requests to that container and gives active requests a short grace window to finish, known as connection draining.\n\nLarger systems sometimes separate liveness checks (is the process still responsive?) from readiness checks (can it reach the database and accept traffic?). For most SparkNote-sized apps, a single `GET /api/health` route running `SELECT 1` with a two-second timeout serves both roles.',
          },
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
            caption: 'Keep /api/health cheap: never call paid third-party AI APIs inside a health check.',
          },
          takeaway: 'Load balancers ping `/api/health` every few seconds from multiple nodes: if your health check calls OpenAI on every ping, your health check itself will rack up thousands of paid calls a day.',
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
          context: 'An AI builds `GET /api/health` to verify "all systems operational" by running `SELECT 1` on Postgres and sending a `"ping"` prompt to OpenAI every time `/api/health` is called. Your load balancer checks health every 5 seconds across 3 regions.',
          prompt: 'What goes wrong in production?',
          choices: [
            { id: 'a', text: 'Health pings rack up OpenAI bills, and an OpenAI blip takes the whole site down' },
            { id: 'b', text: 'Load balancers reject `GET /api/health` and require `POST` requests with a JSON body' },
            { id: 'c', text: 'Running `SELECT 1` repeatedly locks the first row of Postgres against user writes' },
            { id: 'd', text: 'Load balancers fail health checks unless `/api/health` returns rendered HTML' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Health checks run constantly and control whether your entire server stays in rotation. Never put metered APIs or optional external dependencies in a liveness health check; degrade AI features gracefully instead of taking down the whole site.',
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
          body: 'When your backend calls an external service such as Stripe or OpenAI, the network can stall without closing the connection cleanly. Without an explicit timeout such as `AbortSignal.timeout(10_000)`, an outbound `fetch` call can hang for minutes and tie up your server. Timeouts keep failures bounded, yet they also create an awkward ambiguity: you cannot always tell whether a request failed before arriving or succeeded just before the reply was lost.\n\nSuppose SparkNote calls Stripe to charge a customer £10. Stripe receives the request, charges the card, and sends back a confirmation, but a brief network drop loses that reply on the way back to your server. From your backend’s point of view, the call simply timed out. If your code retries blindly without a shared reference, Stripe treats the second request as a brand-new purchase and bills the customer £20.\n\nAn idempotency key prevents that double charge. Before calling Stripe, your server generates a unique key for that checkout attempt and sends it in the request header. If the reply is lost and your server retries with the exact same idempotency key, Stripe checks its records, sees that the key has already been processed, and returns the original receipt without charging the card a second time.\n\nThe same problem happens in reverse with inbound webhooks. When Stripe sends an event to `/api/webhooks/stripe` and your server takes too long to reply or drops the acknowledgement, Stripe assumes delivery failed and sends the same event again. If your handler checks for duplicates using a `SELECT` query, grants credits, and only saves the event ID afterwards, two retries arriving milliseconds apart can both pass the check before either writes to the database.\n\nTo make webhook handlers safe, store every processed `event.id` in a `UNIQUE` database column inside the same transaction as the state change. Running `INSERT INTO processed_events (event_id) VALUES (...) ON CONFLICT DO NOTHING` lets Postgres enforce uniqueness atomically: the first request inserts the row and applies the update, while any concurrent or retried copy inserts zero rows and returns `200 OK` without duplicating the work.',
          symptom: {
            heading: 'What duplicate deliveries look like in billing logs',
            text: 'When a retry arrives without an idempotency key, or two concurrent webhook deliveries race past a non-atomic check, the customer is charged twice or receives duplicate credits.',
            snippet: 'POST /api/webhooks/stripe  event=evt_1Qx9  -> 200 OK (14:02:11.004)\nPOST /api/webhooks/stripe  event=evt_1Qx9  -> 200 OK (14:02:11.009)  [Duplicate credits granted]',
          },
          analogy: {
            label: 'Analogy',
            text: 'Idempotency is writing cheque #1042 on the memo line: even if the bank receives a photocopy of cheque #1042 twice, they only cash #1042 once.',
          },
          goDeeper: {
            label: 'Go deeper: exponential backoff with jitter',
            text: 'When an external API returns a temporary `429 Too Many Requests` or `503 Service Unavailable`, retrying immediately often makes the outage worse because every failing server sends its retry at the exact same moment.\n\nInstead, increase the wait between attempts, such as 1 second, then 2 seconds, then 4 seconds, and add a small random delay known as jitter. Spreading retries out gives the upstream service room to recover while still completing the work automatically.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Reference',
          title: 'Three habits for resilient external calls',
          options: [
            {
              name: 'Explicit timeouts (`AbortSignal.timeout(10_000)`)',
              whenToUse: 'Every outbound `fetch` to third-party APIs (Node’s default timeout can hang for minutes).',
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
              watchOut: 'Use `INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING` inside the same DB transaction as the state update.',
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
          context: 'To prevent duplicate webhook processing, your AI writes: `const seen = await db.findEvent(id); if (seen) return 200; await grantCredits(userId, 100); await db.saveEvent(id);`. Two identical webhook deliveries arrive 5ms apart, and the user gets 200 credits.',
          prompt: 'Why did the `if (seen)` check fail to stop double credits?',
          choices: [
            { id: 'a', text: 'Both requests ran `findEvent` before `saveEvent`; use an atomic `UNIQUE` insert' },
            { id: 'b', text: 'Stripe generates a brand-new `event.id` string on every automatic webhook retry' },
            { id: 'c', text: 'Postgres caches `findEvent` `SELECT` results across serverless containers for 30s' },
            { id: 'd', text: 'Returning HTTP `200` early signals Stripe to keep retrying the same webhook event' },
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
          body: 'You do not need to write compilers or distributed databases from scratch to build reliable software with AI. What matters is knowing where state lives, which boundaries are public, how database queries and API costs scale under load, and how network calls fail in production.\n\nAcross these final four scenarios, bring together everything from Parts 1 to 7: server-side secrets, row-level permissions, indexing and connection pooling, background queues, health checks, and idempotent retries.',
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
            { id: 'b', text: 'Supabase Auth + RLS on `notes`, calling Anthropic straight from React with `VITE_ANTHROPIC_API_KEY` in a gitignored `.env` file while gating the rewrite button behind `user.isPro` in client state' },
            { id: 'c', text: 'Backend `/api/rewrite` using `SUPABASE_SERVICE_ROLE_KEY` that skips RLS, trusts `req.body.userId` from the client payload, bounds token counts, and stores per-user rate limits in an in-memory `new Map()`' },
            { id: 'd', text: 'Backend `/api/rewrite` reading `ANTHROPIC_API_KEY` server-side, upgrading `user.isPro = true` when the browser visits `/billing/success`, and speeding up `/api/me` with `Cache-Control: public, s-maxage=300`' },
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
            { id: 'a', text: 'Use a same-region DB pooler, index `notes(user_id, updated_at)`, and paginate metadata' },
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
            { id: '1', text: 'Review the schema + RLS policies first, and apply a safe migration that adds a column after confirming backups' },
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
