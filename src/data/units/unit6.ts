import type { Unit } from '../../types/curriculum';

export const unit6: Unit = {
  id: 'unit-6',
  number: 6,
  title: 'Speed & Caching',
  description:
    '2,000 people are using SparkNote, and the dashboard is starting to feel sluggish.',
  accentColor: 'teal',
  lessons: [
    {
      id: 'u6-l1',
      unitId: 'unit-6',
      dayNumber: 31,
      kind: 'lesson',
      title: 'Latency: Where Does the Time Go?',
      subtitle: 'Network round-trips, slow DB queries, and big images — measure before guessing.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Why is the dashboard taking 4 seconds?',
          body: 'SparkNote used to feel instant. Now that 2,000 people are using it, opening the home screen takes 4 seconds. Before rewriting everything, look at where time actually goes: huge unoptimized images, sequential network waterfalls, or a slow database query.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'If your morning commute takes 45 minutes, buying a faster toaster will not help if 40 of those minutes are spent sitting at one traffic light.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Sequential waterfall vs. parallel loading',
          diagram: {
            title: 'Spotting Latency Bottlenecks',
            nodes: [
              { id: 'fe', label: 'Browser', sublabel: 'Loads UI', kind: 'browser', col: 0, row: 1 },
              { id: 'api', label: 'API Route', sublabel: 'Takes 200ms', kind: 'server', col: 1, row: 1 },
              { id: 'db', label: 'Slow Query', sublabel: 'Takes 3,500ms!', kind: 'database', col: 2, row: 1, highlight: 'danger' },
            ],
            edges: [
              { from: 'fe', to: 'api', label: 'Wait' },
              { from: 'api', to: 'db', label: '3.5s bottleneck', danger: true },
            ],
            caption: 'Always measure which step is slowest in the Network tab before optimizing.',
          },
          takeaway: 'Use the Browser Network tab to see which request is huge or slow before asking your AI to optimize.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Parallelize independent requests',
          explanation: 'Stop waiting for Request A to finish before starting Request B when they do not depend on each other.',
          promptText:
            'In our dashboard loader, we are awaiting fetchUser(), fetchNotes(), and fetchStats() one by one. Run independent queries in parallel with Promise.all().',
        },
      ],
      checks: [
        {
          id: 'u6-l1-q1',
          kind: 'mcq',
          topicTag: 'Latency',
          prompt: 'SparkNote’s dashboard makes 3 independent API calls that each take 400ms. Running them one-by-one takes 1,200ms. What is the fastest fix?',
          choices: [
            { id: 'a', text: 'Run all 3 in parallel using Promise.all() so it takes ~400ms total' },
            { id: 'b', text: 'Add a nicer loading spinner' },
            { id: 'c', text: 'Move the app to a different domain name' },
            { id: 'd', text: 'Switch from dark mode to light mode' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Running independent requests in parallel cuts total wait time from the sum of all requests down to the slowest single request.',
        },
      ],
    },
    {
      id: 'u6-l2',
      unitId: 'unit-6',
      dayNumber: 32,
      kind: 'lesson',
      title: 'CDNs: Putting Files Closer to Users',
      subtitle: 'Why serving static assets from an edge near Tokyo makes SparkNote instant worldwide.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Fast in New York, slow in Tokyo',
          body: 'Your server is in Virginia. Users in New York load SparkNote in 50ms, but users in Tokyo wait 400ms for every icon, font, and JavaScript bundle to cross the Pacific Ocean. A CDN (Content Delivery Network) copies your static files to hundreds of cities worldwide.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Instead of shipping every cup of coffee from one roastery in Seattle, a coffee chain keeps local shops in every neighborhood.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Edge caching with a CDN',
          diagram: {
            title: 'Origin Server vs. Edge CDN',
            nodes: [
              { id: 'tok', label: 'User in Tokyo', sublabel: '20ms away', kind: 'user', col: 0, row: 1 },
              { id: 'cdn', label: 'Tokyo CDN Edge', sublabel: 'Cached JS/Images', kind: 'cdn', col: 1, row: 1, highlight: 'good' },
              { id: 'ori', label: 'Virginia Origin', sublabel: 'Database + API', kind: 'server', col: 2, row: 1 },
            ],
            edges: [
              { from: 'tok', to: 'cdn', label: 'Static files (20ms)' },
              { from: 'cdn', to: 'ori', label: 'API calls only', dashed: true },
            ],
            caption: 'Modern hosts like Vercel and Cloudflare put a CDN in front of your static files automatically.',
          },
          takeaway: 'Compress large images (WebP) and let your host’s CDN cache static assets so users worldwide get instant loads.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Optimize static assets for CDN',
          explanation: 'Keep bundle sizes small and images compressed.',
          promptText:
            'Audit our public/ images and Vite build bundle. Convert large PNGs to WebP and lazy-load heavy components that are not needed on the initial screen.',
        },
      ],
      checks: [
        {
          id: 'u6-l2-q1',
          kind: 'mcq',
          topicTag: 'CDNs',
          prompt: 'What does a CDN (Content Delivery Network) do for SparkNote?',
          choices: [
            { id: 'a', text: 'Stores your secret OpenAI API key' },
            { id: 'b', text: 'Caches static files like JS, CSS, and images on servers physically close to users worldwide' },
            { id: 'c', text: 'Writes SQL migrations automatically' },
            { id: 'd', text: 'Replaces user authentication' },
          ],
          correctChoiceId: 'b',
          explanation:
            'CDNs shorten the physical distance static files have to travel, cutting load times globally.',
        },
      ],
    },
    {
      id: 'u6-l3',
      unitId: 'unit-6',
      dayNumber: 33,
      kind: 'lesson',
      title: 'Caching & TTL Expiration',
      subtitle: 'Saving expensive answers for 5 minutes so you do not recompute them on every click.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Stop paying to summarize the same note twice',
          body: 'Every time a user opens a shared SparkNote link, your app calls the AI to generate a summary — costing money and 4 seconds! Instead, save the summary in the database (or a fast cache like Redis) with a TTL (Time To Live) or only regenerate when the note text actually changes.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Caching is writing down the answer to a hard math problem on a sticky note so you can read it in 1 second next time instead of recalculating it.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'The Vibecoder Decision',
          title: 'When to cache vs. compute fresh',
          options: [
            {
              name: 'Cache with TTL (or hash check)',
              whenToUse: 'AI summaries, public dashboards, leaderboards, or expensive analytics.',
              watchOut: 'Users might see slightly older data until the TTL expires or you clear the cache on edit.',
            },
            {
              name: 'Always Fresh (no cache)',
              whenToUse: 'Bank balances, checkout totals, or live collaborative editing.',
              watchOut: 'Every view hits the database or external API.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Cache AI summaries in the database',
          explanation: 'Save AI outputs so repeat views are instant and free.',
          promptText:
            'Store the generated AI summary on the `notes` row along with `summarized_at`. When the user opens the note, return the cached summary unless the note content was edited after `summarized_at`.',
        },
      ],
      checks: [
        {
          id: 'u6-l3-q1',
          kind: 'mcq',
          topicTag: 'Caching',
          prompt: 'What does TTL (Time To Live) mean in caching?',
          choices: [
            { id: 'a', text: 'How long a cached value stays valid before it expires and is refreshed' },
            { id: 'b', text: 'The maximum length of a user’s password' },
            { id: 'c', text: 'How many tables are in Postgres' },
            { id: 'd', text: 'The total cost of your hosting plan' },
          ],
          correctChoiceId: 'a',
          explanation:
            'TTL sets an expiration timer on cached data so it stays fast without becoming permanently stale.',
        },
      ],
    },
    {
      id: 'u6-l4',
      unitId: 'unit-6',
      dayNumber: 34,
      kind: 'lesson',
      title: 'Pagination & Database Indexes',
      subtitle: 'Why loading 50,000 notes at once crashes the page, and how indexes speed up search.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Power users with 10,000 notes',
          body: 'Your biggest fan has written 10,000 notes in SparkNote. When they open the app, `SELECT * FROM notes` tries to download all 10,000 notes at once — freezing their browser! Meanwhile, Postgres has to scan every single row to find theirs.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Pagination is reading a book 20 pages at a time instead of photocopying the whole library. A Database Index is the index at the back of a textbook so you jump straight to page 214 without reading every page.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Pagination + Index working together',
          diagram: {
            title: 'Fast Queries at Scale',
            nodes: [
              { id: 'fe', label: 'UI Request', sublabel: 'Page 1 (limit 25)', kind: 'browser', col: 0, row: 1 },
              { id: 'idx', label: 'DB Index', sublabel: 'INDEX on (user_id)', kind: 'cache', col: 1, row: 1, highlight: 'good' },
              { id: 'db', label: '100k Notes', sublabel: 'Returns 25 rows', kind: 'database', col: 2, row: 1 },
            ],
            edges: [
              { from: 'fe', to: 'idx', label: 'user_id=7, limit=25' },
              { from: 'idx', to: 'db', label: 'Instant lookup' },
            ],
            caption: 'An index lets Postgres find a user’s 25 newest notes in milliseconds even with millions of rows.',
          },
          takeaway: 'Always paginate list endpoints (e.g. 20–50 items per page) and add a database index on columns you filter or sort by (like user_id).',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Add pagination and indexes',
          explanation: 'Prevent full-table scans and giant payloads.',
          promptText:
            'Update GET /api/notes to support pagination (limit=25, offset or cursor) sorted by updated_at DESC, and add a Postgres index on notes(user_id, updated_at DESC).',
        },
      ],
      checks: [
        {
          id: 'u6-l4-q1',
          kind: 'match',
          topicTag: 'Database Performance',
          prompt: 'Match each performance fix to the problem it solves:',
          pairs: [
            { id: 'p1', left: 'Pagination (limit 25)', right: 'Stops the browser from freezing on 10,000 notes' },
            { id: 'p2', left: 'Database Index', right: 'Lets Postgres find matching rows without scanning every row' },
            { id: 'p3', left: 'Caching', right: 'Avoids re-running an expensive AI summary on repeat views' },
          ],
          explanation:
            'Pagination shrinks payload size, indexes speed up DB lookups, and caching avoids repeated work.',
        },
      ],
    },
    {
      id: 'u6-l5',
      unitId: 'unit-6',
      dayNumber: 35,
      kind: 'incident',
      title: 'Incident: The 6-Second Dashboard',
      subtitle: 'Diagnose why SparkNote’s home screen crawls for power users.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Production Incident',
          title: 'Power users are churning',
          body: 'New users say SparkNote is super fast, but anyone with 500+ notes waits 6 seconds for the home dashboard to load. You inspect the code: the dashboard fetches ALL notes with no limit, has no index on user_id, and re-runs a fresh AI "Daily Digest" call on every page load.',
        },
        {
          type: 'diagram',
          badge: 'Root Cause',
          title: 'Three bottlenecks stacked together',
          diagram: {
            title: 'The 6-Second Dashboard',
            nodes: [
              { id: 'q', label: 'No Index + No Limit', sublabel: 'Loads 2,000 rows', kind: 'database', col: 0, row: 0, highlight: 'danger' },
              { id: 'ai', label: 'Uncached AI Digest', sublabel: '4s LLM call per load', kind: 'ai', col: 0, row: 2, highlight: 'danger' },
              { id: 'fix', label: 'Paginate + Cache', sublabel: 'Loads in 120ms!', kind: 'server', col: 2, row: 1, highlight: 'good' },
            ],
            edges: [
              { from: 'q', to: 'fix', label: 'Add index + limit 25' },
              { from: 'ai', to: 'fix', label: 'Cache 1hr TTL' },
            ],
            caption: 'Fixing the unindexed query and caching the AI digest drops load time from 6s to ~120ms.',
          },
          takeaway: 'Slow dashboards for power users are almost always missing pagination, missing indexes, or uncached AI/aggregation calls.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Fix the 6-second dashboard',
          explanation: 'Combine all three speed wins in one clear prompt.',
          promptText:
            'Optimize the SparkNote dashboard: 1) Add an index on notes(user_id, updated_at DESC) and paginate to 20 notes. 2) Cache the AI Daily Digest in the database for 1 hour instead of calling the LLM on every page load.',
        },
      ],
      checks: [
        {
          id: 'u6-l5-q1',
          kind: 'mcq',
          topicTag: 'Performance Diagnosis',
          context: 'New users with 3 notes load SparkNote in 200ms. Power users with 2,000 notes wait 6 seconds.',
          prompt: 'Which two fixes directly address why it gets slower as a user adds more notes?',
          choices: [
            { id: 'a', text: 'Adding pagination (limit 20) and a database index on user_id' },
            { id: 'b', text: 'Changing the brand logo color and adding a footer' },
            { id: 'c', text: 'Switching from HTTPS to HTTP' },
            { id: 'd', text: 'Moving secrets into VITE_ variables' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Data-dependent slowdowns happen when you fetch unbounded rows without pagination or scan tables without an index.',
        },
      ],
    },
  ],
};
