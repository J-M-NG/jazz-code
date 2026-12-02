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
          body: 'Imagine someone tries to import 300 notes into SparkNote or export their whole workspace as a PDF. That kind of job can easily take 30 to 60 seconds. Many builders assume the server can simply reply straight away to keep the screen feeling snappy and quietly finish the import afterwards, or else just hold the page open until it ends.\n\nNeither works reliably once your app goes live. If the server waits for the full job before replying, the hosting service assumes the page is stuck and cuts the connection off after a short limit, often 10 to 60 seconds, or the visitor closes the tab. On the other hand, if the server replies early to feel instant, cloud hosts freeze that temporary server space the moment the reply goes out. It looks fine on your laptop because your laptop stays awake, but online the job stops silently after two or three notes.\n\nTo handle slow chores reliably, separate taking the request from doing the work. When someone clicks import, your server checks they have permission, saves the task on a safe, persistent to-do list called a background queue, and replies in a fraction of a second with a tracking number. Your app can then display a calm progress bar instead of leaving the page frozen.\n\nA separate worker server picks jobs off that queue and runs them in the background without any short page timeout. Because the job was saved before the server replied, the queue can automatically retry after a short pause if the worker restarts or a service blips. Meanwhile, SparkNote checks that tracking number every few seconds until the finished notes or download link are ready.',
          symptom: {
            heading: 'What happens when a slow task runs inside an HTTP route',
            text: 'Either the hosting service cuts off the request with a timeout error while the import is still running, or a background task freezes halfway through the moment your app sends a reply.',
            snippet: 'POST /api/import   Status: 504 Gateway Timeout (Function execution timed out after 10s)',
          },
          analogy: {
            label: 'Analogy',
            text: 'Making a web request wait for a slow task is like standing at the pharmacy counter while your prescription is mixed from scratch. A background queue hands you a numbered ticket so you can sit down until your order is ready.',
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
          body: 'When SparkNote gets featured online and hundreds of people open the app at once, your hosting platform can spin up 200 copies of your web server in seconds. Most builders assume that if the web servers multiply automatically to handle the crowd, the database will scale along with them just as smoothly.\n\nIn practice, web servers and databases behave very differently under pressure. Running more copies of your app side by side (known as horizontal scaling) works easily as long as none of those copies hold login sessions or uploaded files in their own temporary memory. A database, however, is usually one central machine. Every open connection to it claims a real slice of working memory and takes up one of a small number of available slots, often only 50 to 100 on standard plans, even while sitting idle.\n\nThat mismatch causes a sudden bottleneck during a traffic spike. If 200 temporary app servers each open their own direct line to the database at the same time, they immediately use up every available slot. Your web servers still have plenty of spare power, yet the database begins turning visitors away and showing errors across the whole app. Upgrading the database to a larger machine with more memory (known as vertical scaling) raises that ceiling slightly, but it cannot fix hundreds of servers opening private lines at once.\n\nA connection pooler solves this by acting as a shared gatekeeper in front of your database. Instead of letting 200 app copies connect directly, every server sends its data requests through the pooler. The pooler keeps a small, fixed group of 15 or 20 real database lines open, lends one out for the split second each request takes, and immediately reuses it for the next person in line.',
          symptom: {
            heading: 'What Postgres reports when connection slots run out',
            text: 'During a traffic spike, extra copies of your app spin up normally, then start failing whenever they try to read or save data because every open slot on the database is already taken.',
            snippet: 'FATAL: remaining connection slots are reserved for non-replication superuser connections',
          },
          analogy: {
            label: 'Analogy',
            text: 'Adding more app servers opens 200 ticket booths; a connection pooler makes sure all 200 booths share 20 orderly phone lines into the vault instead of jamming the switchboard.',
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
          body: 'When you publish an update to a live app, it is easy to assume the new version simply swaps in behind the scenes without anyone noticing. Yet if SparkNote runs on a single server, restarting that server to load your new code drops everyone currently using the app and shows error pages until the restart finishes. Even worse, if the update has a missing setting and crashes on startup, your whole site goes offline until you manually undo the change.\n\nRunning two or more copies of your server behind a traffic director called a load balancer prevents that gap. Every visitor connects to the single public web address of the load balancer, and it quietly forwards each request to whichever server copy is healthy and ready. Because visitors never connect to individual servers directly, your hosting platform can add, swap, or remove servers behind the scenes while people keep taking notes.\n\nSmooth updates with zero downtime rely on quick check-in tests called health checks. When you deploy a new version of SparkNote, the host starts the new server copy alongside the existing ones without sending live visitors to it yet. The load balancer asks the new server if it is ready. Once it confirms it has started cleanly, the load balancer shifts traffic onto the new copy and lets the old copy finish any work already in flight before turning it off. If the new copy crashes, visitors stay safely on the working older version.\n\nThe load balancer also keeps running those health checks every few seconds while the app is live, so any server that freezes is quietly taken out of rotation. Because these check-ins happen constantly and decide whether your site stays online, keep the check lightweight and self-contained: confirm your app and database are awake, and never call paid external AI services inside a health check, or you will pay for constant check-ins and an AI outage will take your entire app down.',
          symptom: {
            heading: 'What happens when a bad deploy or external check breaks health routing',
            text: 'If a newly published update crashes on startup without a working health check, or if your health check waits on a slow third-party service that times out, the load balancer pulls your servers out of service and visitors see gateway errors.',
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
          body: 'When SparkNote contacts an outside service such as a payment provider or an AI tool, it is easy to assume there are only two outcomes: either the request worked, or it failed before anything happened. In reality, internet connections often stall or drop replies mid-trip. Without a clear waiting limit, called a timeout, your server can sit waiting on a stalled connection for minutes. Setting a timeout keeps your server moving, but it leaves an awkward blind spot when a reply goes missing.\n\nSuppose SparkNote asks your payment provider to charge a customer £10. The provider receives the instruction, charges the card, and sends back a confirmation, but a brief network blip loses that reply on the way back. From SparkNote’s point of view, the request simply timed out. If your code automatically retries the payment without a shared reference, the provider sees a brand-new order and charges the customer £20.\n\nAn idempotency key prevents that double charge. Before contacting the payment provider, your server creates a unique reference label for that specific checkout attempt and sends it along with the request. If the reply is lost and SparkNote tries again with the exact same key, the provider checks its records, sees that key was already completed, and returns the original receipt instead of taking a second payment.\n\nThe same mix-up happens in reverse when the payment provider sends notifications back to SparkNote. If your app replies slowly, the provider sends the message again, and two copies can arrive milliseconds apart. Simply checking a list of past messages before updating an account fails here, because both copies can check the list before either finishes saving. Instead, have your database enforce a strict no-duplicates rule on each notification label as part of the exact same save step as updating the account, so any repeat is safely ignored.',
          symptom: {
            heading: 'What duplicate deliveries look like in billing logs',
            text: 'When a retry goes out without a shared reference key, or two identical payment notices arrive at the exact same moment and race past a basic check, the customer is charged twice or given double credits.',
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
          body: 'It is easy to assume that keeping a live app reliable means writing complex infrastructure from scratch. In practice, your AI tools can write the code, while your job is to spot the hidden traps: knowing where sensitive keys belong, who is allowed to read each record, how busy traffic affects your database, and what happens when slow jobs or network calls go wrong.\n\nThese final four scenarios bring together everything from Parts 1 to 7: protecting private keys and user data, speeding up slow queries, keeping databases from running out of slots, moving heavy chores to background queues, checking server health, and stopping duplicate payments.',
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
