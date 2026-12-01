import type { Unit } from '../../types/curriculum';

export const unit7: Unit = {
  id: 'unit-7',
  number: 7,
  title: 'Scaling & Reliability',
  description:
    'SparkNote goes viral on Product Hunt and needs to stay online under heavy traffic.',
  accentColor: 'indigo',
  lessons: [
    {
      id: 'u7-l1',
      unitId: 'unit-7',
      dayNumber: 36,
      kind: 'lesson',
      title: 'Background Jobs & Queues',
      subtitle: 'Moving slow work off the main request so users never stare at a spinner.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The 30-second PDF export timeout',
          body: 'You add "Export All Notes as PDF" to SparkNote. For users with 500 notes, generating the PDF takes 35 seconds — so Vercel times out and shows an error! Instead of making the HTTP request wait, put the task in a Background Queue and email them the download link when ready.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'At a dry cleaner, you drop off your coat and get a ticket (202 Accepted) instead of standing at the counter for 2 hours while they wash and press it.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Offloading slow tasks to a worker',
          diagram: {
            title: 'Queue + Background Worker',
            nodes: [
              { id: 'fe', label: 'Browser', sublabel: 'Clicks Export', kind: 'browser', col: 0, row: 1 },
              { id: 'api', label: 'API Route', sublabel: 'Replies in 50ms', kind: 'server', col: 1, row: 0, highlight: 'good' },
              { id: 'q', label: 'Job Queue', sublabel: 'Inngest / Trigger.dev', kind: 'queue', col: 1, row: 2, highlight: 'accent' },
              { id: 'wrk', label: 'Worker', sublabel: 'Builds PDF + Emails', kind: 'server', col: 2, row: 2 },
            ],
            edges: [
              { from: 'fe', to: 'api', label: 'POST /export' },
              { from: 'api', to: 'q', label: 'Enqueue job' },
              { from: 'q', to: 'wrk', label: 'Runs async' },
            ],
            caption: 'The API responds immediately while the background worker handles the slow export.',
          },
          takeaway: 'Any task taking >5 seconds (PDF exports, bulk emails, video/audio processing) belongs in a background job.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Move slow work to a background job',
          explanation: 'Use a developer-friendly queue like Inngest or Trigger.dev.',
          promptText:
            'Our /api/export-pdf route is timing out on large accounts. Move PDF generation into an Inngest (or Trigger.dev) background job so the API responds immediately with "Export started" and emails the link when done.',
        },
      ],
      checks: [
        {
          id: 'u7-l1-q1',
          kind: 'mcq',
          topicTag: 'Background Jobs',
          prompt: 'Which SparkNote feature is the best candidate for a background job queue?',
          choices: [
            { id: 'a', text: 'Toggling dark mode' },
            { id: 'b', text: 'Generating a 400-page PDF export of all notes and emailing it to the user' },
            { id: 'c', text: 'Fetching the user’s profile name' },
            { id: 'd', text: 'Checking if the user is logged in' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Slow, multi-second tasks should run asynchronously in a background worker so HTTP requests do not time out.',
        },
      ],
    },
    {
      id: 'u7-l2',
      unitId: 'unit-7',
      dayNumber: 37,
      kind: 'lesson',
      title: 'Vertical vs. Horizontal Scaling',
      subtitle: 'Buying a bigger kitchen vs. opening a second kitchen.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Product Hunt launch day!',
          body: 'SparkNote hits #1 on Product Hunt and 10,000 people sign up in one afternoon. Your single tiny server’s CPU hits 100%. You have two ways to scale: Vertical Scaling (upgrade to a bigger server with more RAM/CPU) or Horizontal Scaling (run 4 copies of your server side by side).',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Vertical scaling is hiring a faster chef with a bigger stove. Horizontal scaling is opening 3 identical food trucks so 3 lines of customers move at once.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'The Vibecoder Decision',
          title: 'Vertical vs. Horizontal scaling',
          options: [
            {
              name: 'Vertical Scaling (Bigger Machine)',
              whenToUse: 'Your database is slow or you want a 1-click upgrade on Railway/Supabase.',
              watchOut: 'Eventually hits a hardware ceiling and can require a brief restart.',
            },
            {
              name: 'Horizontal Scaling (More Copies)',
              whenToUse: 'Heavy web traffic across stateless API servers (serverless does this automatically!).',
              watchOut: 'Servers must be stateless — do not store user sessions or uploaded files in local server memory/disk.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Keep servers stateless',
          explanation: 'Stateless servers can scale horizontally without breaking user logins.',
          promptText:
            'Make sure our backend stores no user state or uploaded files in local server memory/disk. Store files in S3/Supabase Storage and sessions in Postgres/JWTs so we can scale to multiple server instances.',
        },
      ],
      checks: [
        {
          id: 'u7-l2-q1',
          kind: 'mcq',
          topicTag: 'Scaling',
          prompt: 'Why must servers be "stateless" to scale horizontally across multiple copies?',
          choices: [
            { id: 'a', text: 'Because each request from a user might land on a different server copy, so state must live in a shared DB/storage' },
            { id: 'b', text: 'Because stateless servers do not use electricity' },
            { id: 'c', text: 'Because horizontal scaling disables CSS' },
            { id: 'd', text: 'Because Postgres only works with one server' },
          ],
          correctChoiceId: 'a',
          explanation:
            'If Server A holds a user’s session in RAM and their next request hits Server B, they would be logged out. Shared DBs/caches solve this.',
        },
      ],
    },
    {
      id: 'u7-l3',
      unitId: 'unit-7',
      dayNumber: 38,
      kind: 'lesson',
      title: 'Load Balancers',
      subtitle: 'The restaurant host who routes traffic evenly across healthy servers.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Directing the lunch rush',
          body: 'If you run 3 copies of SparkNote’s backend, how does the user’s browser know which one to talk to? A Load Balancer sits in front of all 3 servers, checks which ones are healthy, and spreads incoming requests evenly.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'A load balancer is the host at a busy restaurant who sends the next party to whichever waiter’s section has an open table — and skips any section that is closed.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Distributing traffic safely',
          diagram: {
            title: 'Load Balancer Routing',
            nodes: [
              { id: 'usr', label: '1,000 Users', sublabel: 'sparknote.app', kind: 'user', col: 0, row: 1 },
              { id: 'lb', label: 'Load Balancer', sublabel: 'Health checks', kind: 'cdn', col: 1, row: 1, highlight: 'accent' },
              { id: 's1', label: 'Server #1', sublabel: 'Healthy', kind: 'server', col: 2, row: 0, highlight: 'good' },
              { id: 's2', label: 'Server #2', sublabel: 'Crashed!', kind: 'server', col: 2, row: 2, highlight: 'danger' },
            ],
            edges: [
              { from: 'usr', to: 'lb', label: 'Traffic' },
              { from: 'lb', to: 's1', label: 'Route here' },
              { from: 'lb', to: 's2', label: 'Skipped', danger: true, dashed: true },
            ],
            caption: 'If Server #2 crashes, the load balancer automatically routes users to healthy Server #1.',
          },
          takeaway: 'Expose a simple GET /api/health endpoint returning 200 OK so your host’s load balancer knows when your app is healthy.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Add a health check endpoint',
          explanation: 'Standard practice for zero-downtime deploys.',
          promptText:
            'Add a lightweight GET /api/health endpoint that verifies database connectivity and returns HTTP 200 { "ok": true } (or 503 if the DB is unreachable).',
        },
      ],
      checks: [
        {
          id: 'u7-l3-q1',
          kind: 'mcq',
          topicTag: 'Load Balancers',
          prompt: 'What happens when one of your 3 backend servers crashes behind a load balancer?',
          choices: [
            { id: 'a', text: 'The entire website goes offline for everyone' },
            { id: 'b', text: 'The load balancer detects the failed health check and routes traffic to the 2 healthy servers' },
            { id: 'c', text: 'Users’ localStorage is deleted' },
            { id: 'd', text: 'DNS stops resolving your domain' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Load balancers continuously run health checks and route around unhealthy instances.',
        },
      ],
    },
    {
      id: 'u7-l4',
      unitId: 'unit-7',
      dayNumber: 39,
      kind: 'lesson',
      title: 'Retries, Timeouts & Idempotency',
      subtitle: 'Making sure double-clicking "Pay $10" never charges a user twice.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The double-click disaster',
          body: 'A user’s subway Wi-Fi glitches right as they click "Pay $10". They click it again. Without protection, your server might charge them $20! Idempotency means safely repeating the same request (using a unique request ID) only executes the action once.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'An elevator button is idempotent: pressing "Floor 5" four times does not take you to Floor 20. It just takes you to Floor 5 once.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Reliability Trio',
          title: 'Three rules for flaky networks',
          options: [
            {
              name: 'Timeouts',
              whenToUse: 'Every external API call (OpenAI, Stripe).',
              watchOut: 'Without a timeout (e.g. 10s), a hung external service can freeze your entire server.',
            },
            {
              name: 'Retries (with backoff)',
              whenToUse: 'Temporary network blips on safe GET requests or background jobs.',
              watchOut: 'Never blindly retry a payment or email without an idempotency key!',
            },
            {
              name: 'Idempotency Keys',
              whenToUse: 'Payments, webhook handlers, and order creation.',
              watchOut: 'Track processed event/request IDs in your database so duplicates are ignored.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Make webhooks and payments idempotent',
          explanation: 'Prevent duplicate charges or duplicate emails when webhooks retry.',
          promptText:
            'Make our Stripe webhook handler idempotent by storing processed `event.id` values in a `webhook_events` table and ignoring duplicates. Also disable the Pay button while checkout is loading.',
        },
      ],
      checks: [
        {
          id: 'u7-l4-q1',
          kind: 'mcq',
          topicTag: 'Idempotency',
          prompt: 'Stripe sometimes sends the exact same webhook twice if the network blips. How do you avoid granting double credits?',
          choices: [
            { id: 'a', text: 'Record the unique Stripe event.id in your database and skip it if already processed (idempotency)' },
            { id: 'b', text: 'Turn off webhooks' },
            { id: 'c', text: 'Ask the user to refresh the page' },
            { id: 'd', text: 'Increase your CDN cache' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Checking and recording the unique event ID makes your handler idempotent — safe even if called multiple times.',
        },
      ],
    },
    {
      id: 'u7-l5',
      unitId: 'unit-7',
      dayNumber: 40,
      kind: 'checkpoint',
      title: 'Final Capstone: Staff Vibecoder Check',
      subtitle: 'Tie together frontend/backend, security, caching, queues, and reliability.',
      estimatedMinutes: 5,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Final Capstone',
          title: 'From weekend prototype to resilient SaaS',
          body: 'You took SparkNote from a single-page browser tool to a full-stack AI app handling thousands of users. Answer these 4 final architecture scenarios to earn your Staff Architect instincts.',
        },
      ],
      checks: [
        {
          id: 'u7-l5-q1',
          kind: 'mcq',
          topicTag: 'Security & Architecture',
          context: 'You are adding an AI feature to SparkNote that uses a paid Anthropic API key.',
          prompt: 'Where must the Anthropic API call happen?',
          choices: [
            { id: 'a', text: 'In React using VITE_ANTHROPIC_KEY' },
            { id: 'b', text: 'In a backend API route behind auth and rate limiting' },
            { id: 'c', text: 'Inside localStorage' },
            { id: 'd', text: 'In a public GitHub Gist' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Secret API keys must stay on the server, protected by user authentication and per-user rate limits.',
        },
        {
          id: 'u7-l5-q2',
          kind: 'mcq',
          topicTag: 'Performance & Caching',
          context: 'SparkNote’s dashboard is slow for users with 3,000 notes and re-runs an expensive AI summary on every refresh.',
          prompt: 'Which combination fixes both issues?',
          choices: [
            { id: 'a', text: 'Add pagination + a DB index on user_id, and cache the AI summary in Postgres' },
            { id: 'b', text: 'Switch from Postgres to React state' },
            { id: 'c', text: 'Disable CORS' },
            { id: 'd', text: 'Remove .gitignore' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Pagination + indexes speed up note loading, and caching the AI summary eliminates redundant LLM calls.',
        },
        {
          id: 'u7-l5-q3',
          kind: 'match',
          topicTag: 'Scaling Patterns',
          prompt: 'Match each scaling tool to its job:',
          pairs: [
            { id: 'f1', left: 'Background Queue', right: 'Runs slow 30-second PDF exports without timing out HTTP' },
            { id: 'f2', left: 'Load Balancer', right: 'Spreads traffic evenly across healthy server copies' },
            { id: 'f3', left: 'Idempotency Key', right: 'Ensures a retried payment or webhook only runs once' },
            { id: 'f4', left: 'CDN', right: 'Serves static JS/images from edge servers near users' },
          ],
          explanation:
            'Queues handle slow work, load balancers route traffic, idempotency prevents duplicates, and CDNs speed up static assets.',
        },
        {
          id: 'u7-l5-q4',
          kind: 'order',
          topicTag: 'Debugging & Shipping',
          prompt: 'Order the best response when a production feature returns HTTP 500:',
          correctOrder: [
            { id: '1', text: 'Check Browser Network tab to confirm the failing URL and 500 status' },
            { id: '2', text: 'Open your hosting provider’s Server Logs to read the real backend error' },
            { id: '3', text: 'Paste the exact log error and route into your AI to fix the root cause' },
          ],
          explanation:
            'Network tab confirms what failed; Server Logs reveal why it failed; pasting the exact log gives your AI everything it needs.',
        },
      ],
    },
  ],
};
