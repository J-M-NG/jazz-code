export interface GlossaryTerm {
  id: string;
  term: string;
  aliases: string[];
  caseSensitive?: boolean;
  inlineHighlight?: boolean;
  partNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  shortDefinition: string;
  explanation: string;
  relatedLessonIds: string[];
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // Part 1: How apps actually work
  {
    id: 'frontend',
    term: 'Frontend (Client)',
    aliases: ['frontend', 'client'],
    partNumber: 1,
    shortDefinition: 'The part of your app that runs inside the user’s browser or device.',
    explanation:
      'The frontend renders your interface, handles clicks and form inputs, and sends requests to your backend. Because anyone can inspect browser code using DevTools, anything sent to the frontend is public.',
    relatedLessonIds: ['u1-l1', 'u3-l2'],
  },
  {
    id: 'backend',
    term: 'Backend (Server)',
    aliases: ['backend'],
    partNumber: 1,
    shortDefinition: 'The private server-side layer that runs your business logic and holds secrets.',
    explanation:
      'Your backend validates requests, checks permissions, talks to the database, and calls third-party APIs with secret keys. Users never see backend source code or environment variables.',
    relatedLessonIds: ['u1-l1', 'u3-l2'],
  },
  {
    id: 'localhost',
    term: 'Localhost',
    aliases: ['localhost'],
    partNumber: 1,
    shortDefinition: 'A loopback address (127.0.0.1) that points back to your own computer.',
    explanation:
      'When you run a dev server on localhost, only your machine can reach it. Hardcoding localhost URLs in production code breaks your live app for every other user.',
    relatedLessonIds: ['u1-l2', 'u5-l2'],
  },
  {
    id: 'dns',
    term: 'DNS (Domain Name System)',
    aliases: ['DNS'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'The internet’s phonebook that translates domain names into IP addresses.',
    explanation:
      'When someone visits yourapp.com, DNS records tell the browser which server IP address or host handles the request. DNS changes propagate based on each record’s TTL.',
    relatedLessonIds: ['u1-l3'],
  },
  {
    id: 'cname',
    term: 'CNAME record',
    aliases: ['CNAME', 'CNAME record'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'A DNS record that aliases one domain name to another domain name.',
    explanation:
      'Hosting platforms commonly ask you to point a subdomain such as www or app to their hostname using a CNAME record, so they can manage underlying IP addresses automatically.',
    relatedLessonIds: ['u1-l3'],
  },
  {
    id: 'ip-address',
    term: 'IP address',
    aliases: ['IP address', 'IP addresses'],
    partNumber: 1,
    shortDefinition: 'A numerical network label identifying a device or server on the internet.',
    explanation:
      'Every server on the internet has an IP address (such as 203.0.113.10) that routers use to deliver traffic. Domain names and DNS exist so humans do not have to memorise raw IP addresses.',
    relatedLessonIds: ['u1-l2', 'u1-l3'],
  },
  {
    id: 'http-https',
    term: 'HTTP / HTTPS',
    aliases: ['HTTPS', 'HTTP'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'The request-response protocol used by browsers and servers, with HTTPS adding encryption.',
    explanation:
      'HTTP defines methods (GET, POST, PATCH, DELETE), headers, and status codes (200, 401, 404, 500). HTTPS wraps HTTP in TLS encryption so nobody on the network can read or tamper with requests in transit.',
    relatedLessonIds: ['u1-l4'],
  },
  {
    id: 'tls-ssl',
    term: 'TLS / SSL',
    aliases: ['TLS', 'SSL'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'Cryptographic protocols that encrypt traffic between a browser and a server.',
    explanation:
      'TLS (the modern successor to SSL) verifies a server’s identity using a certificate and encrypts all data sent over HTTPS. Without valid TLS, browsers show security warnings and block cookies or APIs.',
    relatedLessonIds: ['u1-l3', 'u1-l4'],
  },
  {
    id: 'url',
    term: 'URL (Uniform Resource Locator)',
    aliases: ['URL', 'URLs'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'The full web address specifying protocol, domain, path, and optional query parameters.',
    explanation:
      'A URL tells the browser how to connect (https://), where to go (domain), and what resource is requested (/notes?tag=work). Never put secrets or API keys in URL query strings, as they appear in logs and browser history.',
    relatedLessonIds: ['u1-l3', 'u1-l4'],
  },
  {
    id: 'spa',
    term: 'SPA (Single-Page Application)',
    aliases: ['SPA'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'A web app that loads one HTML shell and updates views in JavaScript without full reloads.',
    explanation:
      'SPAs use client-side routing to change the URL in the browser. If the hosting server is not configured to fall back to index.html for unknown paths, refreshing a sub-page returns a 404 error.',
    relatedLessonIds: ['u1-l5'],
  },
  {
    id: 'websocket',
    term: 'WebSocket',
    aliases: ['WebSocket', 'WebSockets'],
    partNumber: 1,
    shortDefinition: 'A persistent, two-way connection between browser and server for real-time updates.',
    explanation:
      'Unlike standard HTTP requests that close after one response, a WebSocket stays open so either side can push messages immediately. Useful for live collaboration, chat, or real-time dashboards.',
    relatedLessonIds: ['u5-l1'],
  },

  // Part 2: Data and state
  {
    id: 'local-storage',
    term: 'localStorage',
    aliases: ['localStorage'],
    partNumber: 2,
    shortDefinition: 'Browser key-value storage that persists across refreshes on a single device only.',
    explanation:
      'localStorage is synchronous, limited to roughly 5 MB, and never shared across devices or browsers. Never store secrets or sensitive tokens there because any script on the page can read it.',
    relatedLessonIds: ['u2-l2'],
  },
  {
    id: 'postgres',
    term: 'Postgres (PostgreSQL)',
    aliases: ['Postgres', 'PostgreSQL'],
    partNumber: 2,
    shortDefinition: 'A widely used open-source relational database built for concurrent production apps.',
    explanation:
      'Postgres stores structured data in tables with strict schemas, transactions, indexes, and built-in Row-Level Security. Platforms such as Supabase, Neon, and RDS run Postgres under the hood.',
    relatedLessonIds: ['u2-l3', 'u2-l4'],
  },
  {
    id: 'sql',
    term: 'SQL (Structured Query Language)',
    aliases: ['SQL'],
    caseSensitive: true,
    partNumber: 2,
    shortDefinition: 'The standard language for querying and modifying relational databases.',
    explanation:
      'SQL statements like SELECT, INSERT, UPDATE, and DELETE let you read and write rows reliably. Always use parameterised queries rather than string concatenation to prevent SQL injection.',
    relatedLessonIds: ['u2-l3', 'u2-l4'],
  },
  {
    id: 'schema',
    term: 'Schema',
    aliases: ['schema', 'schemas'],
    partNumber: 2,
    shortDefinition: 'The blueprint defining your database tables, columns, data types, and constraints.',
    explanation:
      'A well-defined schema enforces data integrity at the database level using NOT NULL, UNIQUE, and foreign key rules, so bugs in application code cannot corrupt stored records.',
    relatedLessonIds: ['u2-l4', 'u2-l5'],
  },
  {
    id: 'primary-key',
    term: 'Primary key',
    aliases: ['primary key', 'primary keys'],
    partNumber: 2,
    shortDefinition: 'A column (or set of columns) that uniquely identifies every row in a table.',
    explanation:
      'Every table should have a primary key, typically a UUID or auto-incrementing integer named id. Databases automatically index primary keys so lookups by ID stay fast.',
    relatedLessonIds: ['u2-l4'],
  },
  {
    id: 'foreign-key',
    term: 'Foreign key',
    aliases: ['foreign key', 'foreign keys'],
    partNumber: 2,
    shortDefinition: 'A column linking a row in one table to a primary key in another table.',
    explanation:
      'Foreign keys enforce referential integrity: for example, ensuring a note’s user_id always points to a real user, and optionally cascading deletes when a parent record is removed.',
    relatedLessonIds: ['u2-l4'],
  },
  {
    id: 'migration',
    term: 'Database migration',
    aliases: ['migration', 'migrations'],
    partNumber: 2,
    shortDefinition: 'A versioned script that safely evolves your database schema over time.',
    explanation:
      'Instead of editing production tables by hand, migrations track each schema change in git. Safe migrations avoid dropping populated columns or locking large tables during deploys.',
    relatedLessonIds: ['u2-l5'],
  },
  {
    id: 'rollback',
    term: 'Rollback',
    aliases: ['rollback', 'rollbacks'],
    partNumber: 2,
    shortDefinition: 'Reverting a failed deployment, migration, or database transaction back to a safe state.',
    explanation:
      'Planning for rollbacks means keeping schema changes backwards-compatible for at least one release so you can revert application code without breaking queries.',
    relatedLessonIds: ['u2-l5', 'u7-l3'],
  },
  {
    id: 'object-storage',
    term: 'Object storage (S3)',
    aliases: ['object storage', 'S3'],
    partNumber: 2,
    shortDefinition: 'Cloud storage designed for large files such as images, PDFs, and backups.',
    explanation:
      'Relational databases slow down and bloat when storing binary files. Store files in object storage (like Amazon S3, Cloudflare R2, or Supabase Storage) and save only the file key or URL in Postgres.',
    relatedLessonIds: ['u2-l1', 'u2-l3'],
  },
  {
    id: 'orm',
    term: 'ORM (Object-Relational Mapper)',
    aliases: ['ORM'],
    caseSensitive: true,
    partNumber: 2,
    shortDefinition: 'A library such as Prisma or Drizzle that lets you query SQL tables using typed code.',
    explanation:
      'ORMs map database rows to TypeScript objects and help prevent SQL injection. Watch out for hidden N+1 queries when an ORM fetches related rows inside a loop.',
    relatedLessonIds: ['u6-l1', 'u7-l2'],
  },

  // Part 3: Secrets, auth, and security
  {
    id: 'env-var',
    term: 'Environment variable',
    aliases: ['environment variable', 'environment variables', 'env var', 'env vars'],
    partNumber: 3,
    shortDefinition: 'A runtime configuration value injected outside your source code, often via .env.',
    explanation:
      'Environment variables hold database URLs, API keys, and mode flags separately from git. Prefixing a variable with VITE_ or NEXT_PUBLIC_ exposes it to the browser, so never use those prefixes for secrets.',
    relatedLessonIds: ['u3-l1', 'u5-l2'],
  },
  {
    id: 'secret',
    term: 'Secret / API key',
    aliases: ['API key', 'API keys', 'secret', 'secrets'],
    partNumber: 3,
    shortDefinition: 'A private credential that authenticates your server to an external service.',
    explanation:
      'Secrets grant billing and data access. Never commit .env files to git or bundle secrets into frontend JavaScript; rotate any exposed key immediately.',
    relatedLessonIds: ['u3-l1', 'u3-l2', 'u3-l5'],
  },
  {
    id: 'authentication',
    term: 'Authentication (AuthN)',
    aliases: ['authentication'],
    partNumber: 3,
    shortDefinition: 'Verifying who a user is, such as via password, magic link, or OAuth.',
    explanation:
      'Authentication answers "Who are you?" and issues a session or token once verified. Always pair it with authorisation checks on every protected route.',
    relatedLessonIds: ['u3-l3'],
  },
  {
    id: 'authorisation',
    term: 'Authorisation (AuthZ)',
    aliases: ['authorisation', 'authorization'],
    partNumber: 3,
    shortDefinition: 'Checking what an authenticated user is allowed to read or modify.',
    explanation:
      'Authorisation answers "Are you allowed to do this?". Always check ownership on the server or in database policies (like RLS) rather than trusting a user ID sent from the browser.',
    relatedLessonIds: ['u3-l4'],
  },
  {
    id: 'session',
    term: 'Session',
    aliases: ['session', 'sessions'],
    partNumber: 3,
    shortDefinition: 'Server-tracked state identifying a logged-in user across multiple HTTP requests.',
    explanation:
      'Because HTTP is stateless, apps store a session ID in a cookie or signed token so users stay logged in between page loads without re-entering credentials.',
    relatedLessonIds: ['u3-l3'],
  },
  {
    id: 'cookie',
    term: 'Cookie (HttpOnly)',
    aliases: ['HttpOnly', 'cookie', 'cookies'],
    partNumber: 3,
    shortDefinition: 'A small piece of browser data sent automatically with requests to a matching domain.',
    explanation:
      'Marking a session cookie HttpOnly, Secure, and SameSite prevents JavaScript from reading it (protecting against XSS) and ensures it is only sent over HTTPS.',
    relatedLessonIds: ['u3-l3', 'u5-l3'],
  },
  {
    id: 'oauth',
    term: 'OAuth',
    aliases: ['OAuth'],
    partNumber: 3,
    shortDefinition: 'An open standard for delegating login or permissions to providers like Google or GitHub.',
    explanation:
      'OAuth lets users sign in via a trusted provider without sharing their password with your app. The provider redirects back with a temporary code that your backend exchanges for a token.',
    relatedLessonIds: ['u3-l3'],
  },
  {
    id: 'jwt',
    term: 'JWT (JSON Web Token)',
    aliases: ['JWT', 'JWTs'],
    caseSensitive: true,
    partNumber: 3,
    shortDefinition: 'A digitally signed token carrying user claims that servers can verify without a DB lookup.',
    explanation:
      'Anyone can decode a JWT’s payload, so never put secrets inside it; its signature only proves it has not been tampered with. Keep JWT lifetimes short and verify signatures on the server.',
    relatedLessonIds: ['u3-l3', 'u3-l4'],
  },
  {
    id: 'rls',
    term: 'Row-Level Security (RLS)',
    aliases: ['RLS', 'Row-Level Security', 'Row Level Security'],
    partNumber: 3,
    shortDefinition: 'Database rules in Postgres that restrict which rows each user can read or write.',
    explanation:
      'RLS enforces authorisation inside the database itself (for example, auth.uid() = user_id). Even if frontend or API code forgets a WHERE clause, Postgres blocks unauthorised rows.',
    relatedLessonIds: ['u3-l4'],
  },
  {
    id: 'csrf',
    term: 'CSRF (Cross-Site Request Forgery)',
    aliases: ['CSRF'],
    caseSensitive: true,
    partNumber: 3,
    shortDefinition: 'An attack tricking a logged-in user’s browser into sending an unwanted request.',
    explanation:
      'Because browsers attach cookies automatically, malicious sites can submit hidden forms unless protected by SameSite cookies, CSRF tokens, or origin checks.',
    relatedLessonIds: ['u3-l3', 'u5-l3'],
  },

  // Part 4: APIs, AI, and external services
  {
    id: 'api',
    term: 'API (Application Programming Interface)',
    aliases: ['API', 'APIs'],
    caseSensitive: true,
    partNumber: 4,
    shortDefinition: 'A defined contract of endpoints and data formats that lets two programs communicate.',
    explanation:
      'Your frontend talks to your backend over an API, and your backend talks to services like Stripe or OpenAI over their APIs. Clear contracts prevent breaking changes between client and server.',
    relatedLessonIds: ['u4-l1'],
  },
  {
    id: 'rest',
    term: 'REST (Representational State Transfer)',
    aliases: ['REST', 'RESTful'],
    caseSensitive: true,
    partNumber: 4,
    shortDefinition: 'An API style mapping resources to URLs and standard HTTP methods like GET and POST.',
    explanation:
      'In a REST API, GET /notes reads notes, POST /notes creates one, PATCH /notes/:id updates it, and DELETE /notes/:id removes it, using HTTP status codes to report outcomes.',
    relatedLessonIds: ['u4-l1'],
  },
  {
    id: 'json',
    term: 'JSON (JavaScript Object Notation)',
    aliases: ['JSON'],
    caseSensitive: true,
    partNumber: 4,
    shortDefinition: 'A lightweight, human-readable text format for structured data exchange.',
    explanation:
      'Modern web APIs send and receive payloads as JSON objects and arrays. Always validate incoming JSON on the server (for example with Zod) rather than trusting client input.',
    relatedLessonIds: ['u4-l1'],
  },
  {
    id: 'crud',
    term: 'CRUD',
    aliases: ['CRUD'],
    caseSensitive: true,
    partNumber: 4,
    shortDefinition: 'The four basic data operations: Create, Read, Update, and Delete.',
    explanation:
      'Most web apps are built around CRUD workflows backed by HTTP methods (POST, GET, PATCH/PUT, DELETE) and SQL commands (INSERT, SELECT, UPDATE, DELETE).',
    relatedLessonIds: ['u4-l1', 'u2-l4'],
  },
  {
    id: 'webhook',
    term: 'Webhook',
    aliases: ['webhook', 'webhooks'],
    partNumber: 4,
    shortDefinition: 'An HTTP callback sent by an external service to your server when an event occurs.',
    explanation:
      'Instead of polling Stripe every second to ask if a payment succeeded, Stripe sends a POST request to your webhook endpoint as soon as the checkout completes.',
    relatedLessonIds: ['u4-l2'],
  },
  {
    id: 'hmac-signature',
    term: 'Webhook signature (HMAC)',
    aliases: ['HMAC', 'signature', 'signatures'],
    partNumber: 4,
    shortDefinition: 'A cryptographic header proving a webhook came from the real provider and was not forged.',
    explanation:
      'Always verify the raw request body against the provider’s signing secret before trusting a webhook payload; otherwise anyone on the internet could spoof a "payment succeeded" event.',
    relatedLessonIds: ['u4-l2'],
  },
  {
    id: 'streaming',
    term: 'Streaming (SSE)',
    aliases: ['SSE', 'streaming'],
    partNumber: 4,
    shortDefinition: 'Sending a response incrementally in chunks as data is generated rather than all at once.',
    explanation:
      'AI models can take 10+ seconds to finish a reply. Streaming over Server-Sent Events (SSE) displays tokens word-by-word so the app feels responsive and avoids proxy timeouts.',
    relatedLessonIds: ['u4-l3'],
  },
  {
    id: 'rate-limit',
    term: 'Rate limiting',
    aliases: ['rate limit', 'rate limits', 'rate limiting'],
    partNumber: 4,
    shortDefinition: 'Capping how many requests a user or IP can make within a time window.',
    explanation:
      'Rate limits protect login forms from brute-force guesses and stop a single user or bot from running up a massive AI or database bill overnight.',
    relatedLessonIds: ['u4-l4', 'u4-l5'],
  },
  {
    id: 'llm',
    term: 'LLM (Large Language Model)',
    aliases: ['LLM', 'LLMs'],
    caseSensitive: true,
    partNumber: 4,
    shortDefinition: 'An AI model trained on large text corpora to generate text, code, or structured data.',
    explanation:
      'LLM API calls are slow, probabilistic, and billed per token. Wrap them behind your own backend proxy with timeouts, rate limits, and schema validation.',
    relatedLessonIds: ['u4-l3', 'u4-l4'],
  },
  {
    id: 'structured-output',
    term: 'Structured output',
    aliases: ['structured output'],
    partNumber: 4,
    shortDefinition: 'Constraining an AI model to reply in a strict JSON schema rather than free-form prose.',
    explanation:
      'When your UI needs reliable fields (such as tags, scores, or action items), request structured output and validate it on the backend before rendering or saving.',
    relatedLessonIds: ['u4-l1', 'u4-l3'],
  },
  {
    id: 'circuit-breaker',
    term: 'Circuit breaker',
    aliases: ['circuit breaker'],
    partNumber: 4,
    shortDefinition: 'A safeguard that stops calling a failing external service temporarily to prevent cascading failure.',
    explanation:
      'If an upstream AI or payment API is down, a circuit breaker fails fast and returns a graceful fallback instead of piling up slow, timed-out requests.',
    relatedLessonIds: ['u4-l4', 'u7-l4'],
  },

  // Part 5: Shipping and debugging
  {
    id: 'serverless',
    term: 'Serverless',
    aliases: ['serverless'],
    partNumber: 5,
    shortDefinition: 'A hosting model where cloud functions spin up per request instead of running 24/7.',
    explanation:
      'Serverless platforms scale to zero when idle and spin up on demand, but they have execution timeouts, cold starts, and can exhaust database connections without a pooler.',
    relatedLessonIds: ['u5-l1', 'u7-l2'],
  },
  {
    id: 'cold-start',
    term: 'Cold start',
    aliases: ['cold start', 'cold starts'],
    partNumber: 5,
    shortDefinition: 'The extra startup delay when a serverless function or idle container boots from scratch.',
    explanation:
      'If no warm instance is waiting, the platform must allocate a container and load your runtime before handling the request, adding hundreds of milliseconds or more.',
    relatedLessonIds: ['u5-l1'],
  },
  {
    id: 'vps',
    term: 'VPS (Virtual Private Server)',
    aliases: ['VPS'],
    caseSensitive: true,
    partNumber: 5,
    shortDefinition: 'An always-on virtual machine where you manage the OS, processes, and networking.',
    explanation:
      'A VPS avoids serverless timeouts and cold starts and is great for background workers or WebSockets, though you are responsible for updates, restarts, and scaling.',
    relatedLessonIds: ['u5-l1'],
  },
  {
    id: 'container',
    term: 'Container (Docker)',
    aliases: ['Docker', 'container', 'containers'],
    partNumber: 5,
    shortDefinition: 'A lightweight, portable package bundling your app code with its exact runtime dependencies.',
    explanation:
      'Containers ensure your app runs the same way on your laptop, in CI, and in production, eliminating "it works on my machine" surprises.',
    relatedLessonIds: ['u5-l1', 'u7-l2'],
  },
  {
    id: 'cors',
    term: 'CORS (Cross-Origin Resource Sharing)',
    aliases: ['CORS'],
    caseSensitive: true,
    partNumber: 5,
    shortDefinition: 'A browser security rule controlling whether one origin can read responses from another.',
    explanation:
      'If your frontend on app.com calls api.other.com, the browser checks Access-Control-Allow-Origin headers from the server. Serving frontend and API behind the same origin avoids CORS issues.',
    relatedLessonIds: ['u5-l3'],
  },
  {
    id: 'reverse-proxy',
    term: 'Reverse proxy',
    aliases: ['reverse proxy', 'proxy'],
    partNumber: 5,
    shortDefinition: 'An intermediary server that receives client requests and forwards them to backend services.',
    explanation:
      'A reverse proxy handles TLS termination, routes /api requests to your backend while serving static assets, and hides internal server details from browsers.',
    relatedLessonIds: ['u5-l3', 'u3-l2'],
  },
  {
    id: 'staging',
    term: 'Staging environment',
    aliases: ['staging'],
    partNumber: 5,
    shortDefinition: 'A production-like test deployment used to verify changes before real users see them.',
    explanation:
      'Running migrations, auth flows, and webhooks in staging catches missing environment variables and broken builds before they hit production.',
    relatedLessonIds: ['u5-l2', 'u7-l3'],
  },
  {
    id: 'stateless',
    term: 'Stateless vs stateful',
    aliases: ['stateless', 'stateful'],
    partNumber: 5,
    shortDefinition: 'Stateless servers store no per-user memory between requests; stateful servers do.',
    explanation:
      'Keeping web servers stateless (storing sessions and files in Postgres, Redis, or S3) lets you run multiple identical servers behind a load balancer and restart any of them safely.',
    relatedLessonIds: ['u5-l1', 'u7-l2'],
  },

  // Part 6: Speed and caching
  {
    id: 'latency',
    term: 'Latency',
    aliases: ['latency'],
    partNumber: 6,
    shortDefinition: 'The time elapsed between sending a request and receiving the first or full response.',
    explanation:
      'High latency often comes from sequential network waterfalls, distant servers, or unindexed database queries. Measuring p95 latency reveals what your slower users experience.',
    relatedLessonIds: ['u6-l1'],
  },
  {
    id: 'n-plus-1',
    term: 'N+1 query',
    aliases: ['N+1'],
    partNumber: 6,
    shortDefinition: 'A performance bug where fetching a list of N items triggers N extra database queries.',
    explanation:
      'Instead of loading 50 notes in one query and then running 50 separate queries for each note’s author, use a SQL JOIN or batch query so the whole page loads in 1–2 round trips.',
    relatedLessonIds: ['u6-l1', 'u6-l5'],
  },
  {
    id: 'cdn',
    term: 'CDN (Content Delivery Network)',
    aliases: ['CDN', 'CDNs'],
    caseSensitive: true,
    partNumber: 6,
    shortDefinition: 'A global network of edge servers that cache static files close to your users.',
    explanation:
      'Serving JavaScript bundles, CSS, and images from a CDN cuts round-trip time dramatically and takes load off your origin server.',
    relatedLessonIds: ['u6-l2'],
  },
  {
    id: 'caching',
    term: 'Caching (Redis)',
    aliases: ['caching', 'cache', 'Redis'],
    partNumber: 6,
    shortDefinition: 'Storing the result of an expensive computation or query for fast reuse.',
    explanation:
      'In-memory stores such as Redis or HTTP cache headers serve repeated reads in milliseconds. Always decide how stale data is allowed to get and when it should be invalidated.',
    relatedLessonIds: ['u6-l3'],
  },
  {
    id: 'ttl',
    term: 'TTL (Time To Live)',
    aliases: ['TTL', 'TTLs'],
    caseSensitive: true,
    partNumber: 6,
    shortDefinition: 'The duration a cached value or DNS record remains valid before expiring.',
    explanation:
      'A short TTL (such as 60 seconds) keeps data fresh while absorbing traffic spikes; a long TTL (such as 1 year for hashed static assets) maximises cache hits.',
    relatedLessonIds: ['u6-l3', 'u1-l3'],
  },
  {
    id: 'stale-while-revalidate',
    term: 'Stale-while-revalidate',
    aliases: ['stale-while-revalidate'],
    partNumber: 6,
    shortDefinition: 'A caching strategy that serves a slightly outdated response immediately while refreshing in the background.',
    explanation:
      'Users get instant load times from cache while the server quietly fetches fresh data for the next visitor.',
    relatedLessonIds: ['u6-l3'],
  },
  {
    id: 'pagination',
    term: 'Pagination (Cursor vs Offset)',
    aliases: ['pagination', 'cursor'],
    partNumber: 6,
    shortDefinition: 'Splitting large lists into smaller pages instead of loading every row at once.',
    explanation:
      'Offset pagination (LIMIT/OFFSET) slows down on deep pages and can skip rows when new items arrive. Cursor pagination uses the last seen ID or timestamp to stay fast at any scale.',
    relatedLessonIds: ['u6-l4'],
  },
  {
    id: 'database-index',
    term: 'Database index (B-tree)',
    aliases: ['B-tree', 'database index', 'indexes'],
    partNumber: 6,
    shortDefinition: 'A sorted lookup structure that lets Postgres find matching rows without scanning the whole table.',
    explanation:
      'Adding an index on frequently filtered or sorted columns (such as user_id or created_at) turns slow full-table scans into sub-millisecond lookups, at a small cost to write speed.',
    relatedLessonIds: ['u6-l4', 'u6-l5'],
  },

  // Part 7: Scaling and reliability
  {
    id: 'background-job',
    term: 'Background job',
    aliases: ['background job', 'background jobs'],
    partNumber: 7,
    shortDefinition: 'Slow or retry-prone work executed asynchronously outside the user’s HTTP request.',
    explanation:
      'Tasks such as sending emails, generating PDFs, or importing files should be queued immediately (returning 202 Accepted) so users are not left waiting on a spinning loader.',
    relatedLessonIds: ['u7-l1'],
  },
  {
    id: 'queue-worker',
    term: 'Queue & Worker',
    aliases: ['queue', 'queues', 'worker', 'workers'],
    partNumber: 7,
    shortDefinition: 'A durable list of pending jobs (queue) processed by separate background processes (workers).',
    explanation:
      'Queues smooth out traffic spikes and persist jobs across restarts. Workers pull tasks from the queue, retry failures safely, and keep your web servers responsive.',
    relatedLessonIds: ['u7-l1'],
  },
  {
    id: 'vertical-scaling',
    term: 'Vertical scaling',
    aliases: ['vertical scaling'],
    partNumber: 7,
    shortDefinition: 'Increasing capacity by upgrading a single machine with more CPU, RAM, or disk.',
    explanation:
      'Vertical scaling is simple and requires no code changes, making it a great first step for databases, though every single machine eventually hits hardware limits.',
    relatedLessonIds: ['u7-l2'],
  },
  {
    id: 'horizontal-scaling',
    term: 'Horizontal scaling',
    aliases: ['horizontal scaling'],
    partNumber: 7,
    shortDefinition: 'Increasing capacity by running more identical server instances side by side.',
    explanation:
      'Horizontal scaling removes single-machine ceilings and improves fault tolerance, provided your app servers are stateless and sit behind a load balancer.',
    relatedLessonIds: ['u7-l2', 'u7-l3'],
  },
  {
    id: 'connection-pool',
    term: 'Connection pool (PgBouncer)',
    aliases: ['connection pool', 'pooler', 'PgBouncer'],
    partNumber: 7,
    shortDefinition: 'A shared pool of reusable database connections sitting in front of Postgres.',
    explanation:
      'Each Postgres connection consumes memory. Without a pooler such as PgBouncer, hundreds of serverless functions opening new connections at once can crash the database.',
    relatedLessonIds: ['u7-l2'],
  },
  {
    id: 'load-balancer',
    term: 'Load balancer',
    aliases: ['load balancer', 'load balancers'],
    partNumber: 7,
    shortDefinition: 'A traffic router that distributes incoming requests across multiple healthy servers.',
    explanation:
      'Load balancers stop sending requests to crashed or deploying instances, enabling zero-downtime deploys and horizontal scaling.',
    relatedLessonIds: ['u7-l3'],
  },
  {
    id: 'health-check',
    term: 'Health check',
    aliases: ['health check', 'health checks'],
    partNumber: 7,
    shortDefinition: 'A lightweight endpoint (such as /healthz) that tells a load balancer whether a server is ready.',
    explanation:
      'During a deploy, the load balancer waits for the new instance’s health check to return 200 OK before shifting live traffic over and draining the old instance.',
    relatedLessonIds: ['u7-l3'],
  },
  {
    id: 'idempotency',
    term: 'Idempotency',
    aliases: ['idempotency', 'idempotent'],
    partNumber: 7,
    shortDefinition: 'Ensuring an operation produces the same result even if retried multiple times.',
    explanation:
      'Using an idempotency key on payments, webhooks, or job handlers prevents duplicate charges or duplicate records when a network timeout triggers an automatic retry.',
    relatedLessonIds: ['u7-l4', 'u4-l2'],
  },
  {
    id: 'exponential-backoff',
    term: 'Exponential backoff',
    aliases: ['exponential backoff'],
    partNumber: 7,
    shortDefinition: 'Waiting progressively longer between retries (for example 1s, 2s, 4s) plus random jitter.',
    explanation:
      'Immediate retries hammer a struggling server and make outages worse. Exponential backoff with jitter gives downstream services breathing room to recover.',
    relatedLessonIds: ['u7-l4'],
  },
  {
    id: 'transaction',
    term: 'Database transaction',
    aliases: ['transaction', 'transactions'],
    partNumber: 7,
    shortDefinition: 'A group of database operations that succeed together or roll back completely.',
    explanation:
      'Wrapping multi-step updates (like debiting credits and recording a job) in a transaction guarantees you never end up with half-written, inconsistent state.',
    relatedLessonIds: ['u7-l1', 'u2-l5'],
  },

  // Foundational web, language, tooling & security terms
  {
    id: 'auth',
    term: 'Auth (Authentication & Authorisation)',
    aliases: ['auth'],
    partNumber: 3,
    shortDefinition: 'Shorthand for verifying who a user is (authentication) and what they can access (authorisation).',
    explanation:
      'In system design, "auth" covers both login/sessions and permission checks. Treating them as one blurry step often leads to bugs where logged-in users can read someone else’s data.',
    relatedLessonIds: ['u3-l3', 'u3-l4'],
  },
  {
    id: 'browser',
    term: 'Browser',
    aliases: ['browser', 'browsers'],
    partNumber: 1,
    shortDefinition: 'The application (Chrome, Safari, Firefox) that downloads and runs your frontend code.',
    explanation:
      'Browsers execute HTML, CSS, and JavaScript on the user’s device. Because users control their own browser, any data or code sent to it can be inspected or modified.',
    relatedLessonIds: ['u1-l1', 'u3-l2'],
  },
  {
    id: 'build',
    term: 'Build / Compile',
    aliases: [
      'build time',
      'build-time',
      'build step',
      'build tool',
      'production build',
      'fresh build',
      'cloud build',
      'compile',
      'compiled',
    ],
    partNumber: 5,
    shortDefinition: 'Transforming human-readable source code (like TypeScript and JSX) into browser-ready files.',
    explanation:
      'Tools like Vite type-check, bundle, and minify your code during a build step before deploying. A build catches syntax and type errors before users ever see them.',
    relatedLessonIds: ['u5-l1', 'u6-l2'],
  },
  {
    id: 'bundle',
    term: 'Bundle & Bundle splitting',
    aliases: ['bundle splitting', 'bundle', 'bundles'],
    partNumber: 6,
    shortDefinition: 'The compiled JavaScript file(s) sent to the browser, optionally split into smaller chunks.',
    explanation:
      'Large single bundles slow down initial page loads on mobile connections. Bundle splitting loads only the code needed for the current screen and fetches other pages on demand.',
    relatedLessonIds: ['u6-l2'],
  },
  {
    id: 'cli',
    term: 'CLI (Command-Line Interface)',
    aliases: ['CLI'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'A text-based tool you run in a terminal instead of clicking buttons in a graphical app.',
    explanation:
      'Developers use CLIs like git, npm, gh, or supabase to run builds, apply database migrations, and deploy apps reproducibly.',
    relatedLessonIds: ['u1-l2', 'u2-l5'],
  },
  {
    id: 'css',
    term: 'CSS (Cascading Style Sheets)',
    aliases: ['CSS'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'The language that controls visual layout, colours, typography, and spacing on a web page.',
    explanation:
      'CSS styles the HTML structure of your app. Heavy or unused CSS delays first paint, so keeping styles lean helps pages feel snappy.',
    relatedLessonIds: ['u1-l1', 'u6-l2'],
  },
  {
    id: 'dependency',
    term: 'Dependency / Package (npm)',
    aliases: ['dependency', 'dependencies', 'package', 'packages', 'npm'],
    partNumber: 5,
    shortDefinition: 'A third-party code library your project installs and relies on, managed via npm.',
    explanation:
      'Every dependency listed in package.json adds features quickly, but also adds bundle weight and security surface area. Audit and prune unused packages regularly.',
    relatedLessonIds: ['u5-l5', 'u6-l2'],
  },
  {
    id: 'dev-mode',
    term: 'Dev mode & Dev server',
    aliases: ['dev mode', 'dev server', 'development server', 'local server', 'development mode'],
    partNumber: 1,
    shortDefinition: 'Running your app locally with live-reloading and verbose errors while you build.',
    explanation:
      'In dev mode (such as npm run dev), a local dev server recompiles edits instantly and shows detailed stack traces. Never run dev mode in production because it is slower and can leak internal details.',
    relatedLessonIds: ['u1-l2', 'u5-l2'],
  },
  {
    id: 'domain',
    term: 'Domain, Subdomain & Registrar',
    aliases: ['domain', 'domains', 'subdomain', 'subdomains', 'registrar'],
    partNumber: 1,
    shortDefinition: 'Your human-readable web address (such as example.com), bought from a registrar.',
    explanation:
      'A domain registrar sells and manages your domain name, while subdomains (like api.example.com or app.example.com) let you split services under the same root domain.',
    relatedLessonIds: ['u1-l3', 'u5-l3'],
  },
  {
    id: 'dom',
    term: 'DOM (Document Object Model)',
    aliases: ['DOM'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'The live tree of page elements inside the browser that JavaScript reads and updates.',
    explanation:
      'When React renders a component, it updates the browser’s DOM so the user sees new text, buttons, or lists on screen.',
    relatedLessonIds: ['u1-l1', 'u5-l1'],
  },
  {
    id: 'html',
    term: 'HTML (HyperText Markup Language)',
    aliases: ['HTML'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'The structural markup language defining headings, paragraphs, links, and forms on a web page.',
    explanation:
      'Every web page starts as an HTML document. Semantic HTML elements (like button, nav, and main) make your app accessible to screen readers and search engines automatically.',
    relatedLessonIds: ['u1-l1', 'u1-l5'],
  },
  {
    id: 'javascript',
    term: 'JavaScript (JS)',
    aliases: ['JavaScript', 'JS'],
    partNumber: 1,
    shortDefinition: 'The programming language that makes web pages interactive in the browser and powers Node.js.',
    explanation:
      'JavaScript runs natively in every browser to handle clicks, fetch data, and update the UI, and also runs on servers via runtimes like Node.js.',
    relatedLessonIds: ['u1-l1', 'u5-l1'],
  },
  {
    id: 'nodejs',
    term: 'Node.js',
    aliases: ['Node.js', 'Node'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'A runtime that lets JavaScript and TypeScript execute on a backend server outside the browser.',
    explanation:
      'Node.js powers backend APIs, build tools like Vite, and serverless functions, letting you use one language across frontend and backend.',
    relatedLessonIds: ['u1-l1', 'u5-l1'],
  },
  {
    id: 'path',
    term: 'Path (URL & File path)',
    aliases: ['path', 'paths'],
    partNumber: 1,
    shortDefinition: 'The location segment after a domain (such as /notes/12) or a folder address on disk.',
    explanation:
      'In a URL like https://app.com/settings/billing, /settings/billing is the path that tells your router or server which screen or resource is requested.',
    relatedLessonIds: ['u1-l4', 'u1-l5'],
  },
  {
    id: 'port',
    term: 'Port',
    aliases: ['port', 'ports'],
    partNumber: 1,
    shortDefinition: 'A numbered communication channel (such as :3000 or :5432) on a computer or server.',
    explanation:
      'One machine can run a frontend dev server on port 5173, an API on port 3000, and Postgres on port 5432 simultaneously because each service listens on its own port.',
    relatedLessonIds: ['u1-l2'],
  },
  {
    id: 'react',
    term: 'React',
    aliases: ['React'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'A popular UI library for building interactive interfaces out of reusable components.',
    explanation:
      'React lets you describe what the UI should look like for a given state, and efficiently updates the browser DOM whenever data changes.',
    relatedLessonIds: ['u1-l1', 'u1-l5'],
  },
  {
    id: 'route',
    term: 'Route & Routing',
    aliases: ['route', 'routes', 'routing'],
    partNumber: 1,
    shortDefinition: 'Mapping a URL path and HTTP method to the screen or backend handler that responds to it.',
    explanation:
      'Frontend routing switches views inside the browser without reloading the page; backend routing maps endpoints like POST /api/notes to server functions.',
    relatedLessonIds: ['u1-l5', 'u4-l1'],
  },
  {
    id: 'status-code',
    term: 'HTTP status code',
    aliases: ['status code', 'status codes', '404', '401', '403', '429', '500', '502', '504'],
    partNumber: 1,
    shortDefinition: 'A 3-digit number returned by a server indicating whether a request succeeded or why it failed.',
    explanation:
      '2xx means success (200 OK, 201 Created, 202 Accepted), 4xx means a client issue (401 unauthenticated, 403 forbidden, 404 not found, 429 rate-limited), and 5xx means a server error (500 crash, 502 bad gateway, 504 timeout).',
    relatedLessonIds: ['u1-l4', 'u5-l4'],
  },
  {
    id: 'terminal',
    term: 'Terminal',
    aliases: ['terminal'],
    partNumber: 1,
    shortDefinition: 'The text window where you type commands to run tools, start dev servers, and inspect logs.',
    explanation:
      'Also called a command prompt or shell, the terminal lets you run git, install packages, and see build or server errors directly.',
    relatedLessonIds: ['u1-l2', 'u5-l4'],
  },
  {
    id: 'typescript',
    term: 'TypeScript (TS)',
    aliases: ['TypeScript'],
    partNumber: 1,
    shortDefinition: 'JavaScript with static type checking that catches mismatched data shapes before code runs.',
    explanation:
      'TypeScript checks that functions, API responses, and props match their expected types at build time, preventing common undefined and typo bugs in production.',
    relatedLessonIds: ['u5-l5', 'u4-l1'],
  },
  {
    id: 'ui-ux',
    term: 'UI & UX',
    aliases: ['UI', 'UX'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'UI is the visual interface you interact with; UX is how clear and effortless that experience feels.',
    explanation:
      'Good UI/UX includes fast feedback, clear loading and error states, accessible keyboard navigation, and predictable flows.',
    relatedLessonIds: ['u1-l1', 'u6-l1'],
  },
  {
    id: 'vite',
    term: 'Vite',
    aliases: ['Vite'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'A fast frontend dev server and build tool used by many modern React and TypeScript apps.',
    explanation:
      'Vite serves modules instantaneously in dev mode and bundles optimised static assets into dist/ for production.',
    relatedLessonIds: ['u1-l2', 'u6-l2'],
  },
  {
    id: 'constraint',
    term: 'Database constraint',
    aliases: ['constraint', 'constraints', 'UNIQUE'],
    partNumber: 2,
    shortDefinition: 'A rule enforced by the database (such as NOT NULL or UNIQUE) that rejects invalid rows.',
    explanation:
      'Constraints guarantee data integrity even if two requests arrive at the exact same millisecond or an AI-generated route forgets a validation check.',
    relatedLessonIds: ['u2-l4', 'u7-l4'],
  },
  {
    id: 'sql-null',
    term: 'NULL',
    aliases: ['NULL'],
    caseSensitive: true,
    partNumber: 2,
    shortDefinition: 'A special database marker meaning "no value" or "unknown", distinct from 0 or an empty string.',
    explanation:
      'Allowing NULL on optional columns is fine, but forgetting NOT NULL on required fields like user_id can leave orphaned records.',
    relatedLessonIds: ['u2-l4', 'u2-l5'],
  },
  {
    id: 'sqlite',
    term: 'SQLite',
    aliases: ['SQLite'],
    partNumber: 2,
    shortDefinition: 'A lightweight, file-based SQL database that runs inside your app without a separate server.',
    explanation:
      'SQLite is great for local prototypes, desktop apps, and single-server tools, though multi-instance cloud apps usually prefer Postgres for concurrent writes.',
    relatedLessonIds: ['u2-l3'],
  },
  {
    id: 'sql-join',
    term: 'SQL JOIN',
    aliases: ['JOIN'],
    caseSensitive: true,
    partNumber: 6,
    shortDefinition: 'A SQL operation that combines related rows from two tables in a single query.',
    explanation:
      'Using a JOIN lets you fetch notes and their authors in one round trip instead of triggering an N+1 query loop.',
    relatedLessonIds: ['u6-l1', 'u2-l4'],
  },
  {
    id: 'brute-force',
    term: 'Brute-force attack',
    aliases: ['brute force', 'brute-force'],
    partNumber: 3,
    shortDefinition: 'Automated guessing of passwords, PINs, or tokens by trying thousands of combinations.',
    explanation:
      'Protect login, signup, and password-reset endpoints with rate limiting and account lockouts so bots cannot guess credentials.',
    relatedLessonIds: ['u3-l3', 'u4-l4'],
  },
  {
    id: 'encryption',
    term: 'Encryption',
    aliases: ['encryption', 'encrypted'],
    partNumber: 3,
    shortDefinition: 'Scrambling data with a secret key so only authorised parties with the key can read it.',
    explanation:
      'HTTPS encrypts data in transit, and databases encrypt data at rest. Unlike one-way hashing, encrypted data can be decrypted back to its original form.',
    relatedLessonIds: ['u1-l4', 'u3-l1'],
  },
  {
    id: 'gitignore',
    term: '.gitignore',
    aliases: ['.gitignore', 'gitignore'],
    partNumber: 3,
    shortDefinition: 'A config file telling git which files (such as .env and node_modules) must never be committed.',
    explanation:
      'Adding .env to .gitignore keeps API keys and database passwords off GitHub, where bots scan public commits within seconds.',
    relatedLessonIds: ['u3-l1', 'u3-l5'],
  },
  {
    id: 'hashing',
    term: 'Hash / Hashing',
    aliases: ['hash', 'hashing', 'hashed'],
    partNumber: 3,
    shortDefinition: 'A one-way mathematical fingerprint of data that cannot be reversed back to the original input.',
    explanation:
      'Passwords should always be stored as salted hashes (using bcrypt or Argon2), never plaintext or reversible encryption.',
    relatedLessonIds: ['u3-l3', 'u4-l2'],
  },
  {
    id: 'magic-link',
    term: 'Magic link',
    aliases: ['magic link', 'magic links'],
    partNumber: 3,
    shortDefinition: 'A one-time, expiring sign-in link sent to a user’s email instead of a password.',
    explanation:
      'Magic links remove password-reuse risk, provided tokens expire quickly and are invalidated immediately after use.',
    relatedLessonIds: ['u3-l3'],
  },
  {
    id: 'sql-injection',
    term: 'SQL injection',
    aliases: ['SQL injection'],
    partNumber: 3,
    shortDefinition: 'An attack where untrusted user input alters a SQL query to read or destroy database data.',
    explanation:
      'Never build SQL strings with template interpolation; always use parameterised queries or a safe ORM query builder.',
    relatedLessonIds: ['u2-l3', 'u3-l4'],
  },
  {
    id: 'token',
    term: 'Token',
    aliases: ['token', 'tokens'],
    partNumber: 3,
    shortDefinition: 'Either a signed credential proving identity (auth token) or a unit of text billed by an LLM.',
    explanation:
      'In security, tokens replace passwords on subsequent API calls; in AI APIs, tokens are word-pieces (~4 characters) used to measure context limits and cost.',
    relatedLessonIds: ['u3-l3', 'u4-l4'],
  },
  {
    id: 'xss',
    term: 'XSS (Cross-Site Scripting)',
    aliases: ['XSS'],
    caseSensitive: true,
    partNumber: 3,
    shortDefinition: 'An attack where malicious JavaScript is injected into your page and runs in other users’ browsers.',
    explanation:
      'React escapes text automatically, so avoid raw HTML injection unless sanitised, and keep session cookies HttpOnly so scripts cannot steal them.',
    relatedLessonIds: ['u3-l3'],
  },
  {
    id: 'context-window',
    term: 'Context window',
    aliases: ['context window'],
    partNumber: 4,
    shortDefinition: 'The maximum amount of text (in tokens) an AI model can read and reason over in one request.',
    explanation:
      'As files grow huge, AI coding assistants lose track of earlier instructions inside their context window. Splitting bloated files keeps AI edits accurate.',
    relatedLessonIds: ['u5-l5', 'u4-l4'],
  },
  {
    id: 'embedding',
    term: 'Embedding',
    aliases: ['embedding', 'embeddings'],
    partNumber: 4,
    shortDefinition: 'A numeric vector representing the semantic meaning of text for similarity search.',
    explanation:
      'Embeddings let apps search notes or docs by meaning rather than exact keyword matches, powering semantic search and RAG.',
    relatedLessonIds: ['u4-l3', 'u6-l4'],
  },
  {
    id: 'endpoint',
    term: 'Endpoint',
    aliases: ['endpoint', 'endpoints'],
    partNumber: 4,
    shortDefinition: 'A specific URL path on your backend API where requests are received (such as POST /api/notes).',
    explanation:
      'Every endpoint should validate input, check authentication and authorisation, and return a clear status code.',
    relatedLessonIds: ['u4-l1', 'u3-l4'],
  },
  {
    id: 'http-header',
    term: 'HTTP header',
    aliases: ['header', 'headers'],
    partNumber: 4,
    shortDefinition: 'Key-value metadata sent alongside an HTTP request or response (such as Content-Type or Authorization).',
    explanation:
      'Headers carry auth tokens, caching directives (Cache-Control), CORS permissions, and webhook signatures separately from the JSON body.',
    relatedLessonIds: ['u1-l4', 'u4-l2', 'u5-l3'],
  },
  {
    id: 'payload',
    term: 'Payload',
    aliases: ['payload', 'payloads'],
    partNumber: 4,
    shortDefinition: 'The actual data body carried inside an API request, response, or webhook event.',
    explanation:
      'Keep payloads lean so responses stay fast, and validate incoming request payloads on the server before writing to the database.',
    relatedLessonIds: ['u4-l1', 'u4-l2'],
  },
  {
    id: 'prompt-injection',
    term: 'Prompt injection',
    aliases: ['prompt injection'],
    partNumber: 4,
    shortDefinition: 'Untrusted user or web text crafted to hijack an AI model’s instructions.',
    explanation:
      'Treat external text fed to an LLM as untrusted data, never instructions, and enforce permissions in backend code rather than trusting the model.',
    relatedLessonIds: ['u4-l4'],
  },
  {
    id: 'query-param',
    term: 'Query parameter',
    aliases: ['query parameter', 'query parameters', 'query string'],
    partNumber: 4,
    shortDefinition: 'Key-value pairs appended after ? in a URL (such as ?page=2&tag=work).',
    explanation:
      'Query parameters are ideal for filters, search terms, and pagination cursors, but must never contain passwords or API keys.',
    relatedLessonIds: ['u1-l4', 'u6-l4'],
  },
  {
    id: 'sdk',
    term: 'SDK (Software Development Kit)',
    aliases: ['SDK', 'SDKs'],
    caseSensitive: true,
    partNumber: 4,
    shortDefinition: 'An official wrapper library (such as the Stripe or Supabase SDK) that simplifies calling an API.',
    explanation:
      'SDKs handle request signing, types, and retries for you, saving you from crafting raw HTTP calls by hand.',
    relatedLessonIds: ['u4-l1', 'u4-l2'],
  },
  {
    id: 'system-prompt',
    term: 'System prompt',
    aliases: ['system prompt'],
    partNumber: 4,
    shortDefinition: 'The hidden server-side instructions that steer an AI model’s role, tone, and output format.',
    explanation:
      'Keep system prompts on your backend so users cannot see or bypass your business rules, and pair them with server-side validation.',
    relatedLessonIds: ['u4-l3', 'u4-l4'],
  },
  {
    id: 'deploy',
    term: 'Deploy / Deployment',
    aliases: ['deploy', 'deployed', 'deployment', 'deployments'],
    partNumber: 5,
    shortDefinition: 'Publishing a built version of your app to a live hosting server so users can access it.',
    explanation:
      'Deploying copies your compiled assets or server containers to platforms like Vercel, Fly.io, or GitHub Pages and switches live traffic onto them.',
    relatedLessonIds: ['u5-l1', 'u7-l3'],
  },
  {
    id: 'devtools',
    term: 'Browser DevTools',
    aliases: ['DevTools', 'Network tab', 'console'],
    partNumber: 5,
    shortDefinition: 'Built-in browser inspector showing Console errors, Network requests, and stored data.',
    explanation:
      'Opening DevTools (F12 or Cmd+Option+I) lets you see failed API status codes in the Network tab, JavaScript errors in Console, and localStorage contents.',
    relatedLessonIds: ['u5-l4', 'u3-l2'],
  },
  {
    id: 'git-github',
    term: 'Git & GitHub (Repo, Commit, Branch)',
    aliases: ['git', 'GitHub', 'commit', 'commits', 'branch', 'branches', 'repo', 'repository'],
    partNumber: 5,
    shortDefinition: 'Version control (git) that tracks code history via commits and branches, hosted on GitHub.',
    explanation:
      'Every commit is a snapshot you can revert to; branches let you test changes safely before merging; and GitHub stores the remote repository and runs CI.',
    relatedLessonIds: ['u3-l5', 'u5-l5'],
  },
  {
    id: 'cicd',
    term: 'CI/CD (GitHub Actions)',
    aliases: ['GitHub Actions', 'CI/CD'],
    caseSensitive: true,
    partNumber: 5,
    shortDefinition: 'Automated pipelines that run tests, builds, and deploys whenever code is pushed.',
    explanation:
      'A CI/CD workflow (such as GitHub Actions) catches broken builds before they reach users and deploys cleanly without manual steps.',
    relatedLessonIds: ['u5-l2', 'u7-l3'],
  },
  {
    id: 'hydration',
    term: 'Hydration',
    aliases: ['hydration'],
    partNumber: 5,
    shortDefinition: 'Attaching client-side JavaScript event listeners to server-rendered HTML so buttons become interactive.',
    explanation:
      'If server-rendered HTML differs from what React expects on the client, hydration warnings occur and components may flicker.',
    relatedLessonIds: ['u5-l1'],
  },
  {
    id: 'production',
    term: 'Production',
    aliases: ['production'],
    partNumber: 5,
    shortDefinition: 'The live environment serving real users, real payments, and real customer data.',
    explanation:
      'Unlike local dev mode or staging, production requires real HTTPS, production environment variables, database backups, and careful migrations.',
    relatedLessonIds: ['u5-l2', 'u1-l2'],
  },
  {
    id: 'runtime',
    term: 'Runtime',
    aliases: ['runtime'],
    partNumber: 5,
    shortDefinition: 'The execution environment (such as a browser, Node.js, or an edge worker) where your code runs.',
    explanation:
      'Different runtimes support different APIs: browsers have window and localStorage, while Node.js has filesystem access and process.env.',
    relatedLessonIds: ['u5-l1', 'u1-l1'],
  },
  {
    id: 'same-origin',
    term: 'Same-origin',
    aliases: ['same-origin'],
    partNumber: 5,
    shortDefinition: 'Two URLs sharing the exact same protocol, domain, and port (such as https://app.com).',
    explanation:
      'Serving your frontend and /api routes from the same origin avoids CORS preflight delays and simplifies cookie authentication.',
    relatedLessonIds: ['u5-l3'],
  },
  {
    id: 'server-logs',
    term: 'Server logs & Stack trace',
    aliases: ['server log', 'server logs', 'stack trace', 'error log'],
    partNumber: 5,
    shortDefinition: 'Diagnostic output recorded by your backend showing requests, errors, and the exact failing code line.',
    explanation:
      'When a user sees a generic 500 error, server logs and stack traces tell you which function threw and why, without exposing internals to the browser.',
    relatedLessonIds: ['u5-l4'],
  },
  {
    id: 'cpu-ram',
    term: 'CPU & RAM',
    aliases: ['CPU', 'RAM'],
    caseSensitive: true,
    partNumber: 7,
    shortDefinition: 'CPU is the processor executing instructions; RAM is fast temporary memory holding active state.',
    explanation:
      'Running out of RAM crashes a server (OOM), while saturating CPU slows down every request. Scaling vertically adds more CPU and RAM.',
    relatedLessonIds: ['u7-l2', 'u2-l1'],
  },
  {
    id: 'waterfall',
    term: 'Request waterfall',
    aliases: ['waterfall', 'waterfalls'],
    partNumber: 6,
    shortDefinition: 'When requests or queries wait to run one after another instead of running in parallel.',
    explanation:
      'A 5-step waterfall of 200ms requests takes a full second. Fetching independent data in parallel with Promise.all cuts wait time dramatically.',
    relatedLessonIds: ['u6-l1'],
  },
  {
    id: 'cron-job',
    term: 'Cron job',
    aliases: ['cron', 'cron job', 'cron jobs'],
    partNumber: 7,
    shortDefinition: 'A scheduled background task that runs automatically on a timer (such as every night at 02:00).',
    explanation:
      'Cron jobs handle recurring chores like sending daily digests, cleaning expired sessions, or syncing billing reports.',
    relatedLessonIds: ['u7-l1'],
  },
  {
    id: 'timeout',
    term: 'Timeout',
    aliases: ['timeout', 'timeouts'],
    partNumber: 7,
    shortDefinition: 'A maximum wait limit after which a slow request or database query is cancelled.',
    explanation:
      'Setting explicit timeouts stops a hung third-party API from tying up all your server connections indefinitely.',
    relatedLessonIds: ['u7-l4', 'u7-l1'],
  },
  {
    id: 'zero-downtime',
    term: 'Zero-downtime deploy',
    aliases: ['zero-downtime'],
    partNumber: 7,
    shortDefinition: 'Updating a live app by booting new servers and passing health checks before stopping old ones.',
    explanation:
      'With a load balancer and backwards-compatible migrations, users never see a maintenance page or dropped request during releases.',
    relatedLessonIds: ['u7-l3', 'u2-l5'],
  },

  // Additional curriculum phrases, runtime concepts & platforms
  {
    id: 'client-side',
    term: 'Client-side',
    aliases: ['client-side'],
    partNumber: 1,
    shortDefinition: 'Code or logic that runs inside the user’s browser rather than on your private server.',
    explanation:
      'Client-side routing, state, and rendering feel instantaneous because they happen locally, but client-side code can never be trusted for secrets or permission checks.',
    relatedLessonIds: ['u1-l1', 'u1-l5', 'u3-l2'],
  },
  {
    id: 'server-side',
    term: 'Server-side',
    aliases: ['server-side'],
    partNumber: 1,
    shortDefinition: 'Code or logic that runs privately on your backend server, hidden from the browser.',
    explanation:
      'Server-side routes are where you verify auth, call paid AI APIs with secret keys, and enforce rate limits so users cannot tamper with them.',
    relatedLessonIds: ['u1-l1', 'u3-l2'],
  },
  {
    id: 'in-memory',
    term: 'In-memory (Memory)',
    aliases: ['in-memory', 'in memory', 'memory'],
    partNumber: 2,
    shortDefinition: 'Fast temporary storage in RAM that disappears whenever the page refreshes or the server restarts.',
    explanation:
      'React state and JavaScript variables live in memory. They are instant to read and write, but anything that must survive a refresh or deploy needs persistent storage such as a database.',
    relatedLessonIds: ['u2-l1', 'u1-l5'],
  },
  {
    id: 'persistent-storage',
    term: 'Persistent storage / Disk',
    aliases: ['persistent storage', 'disk', 'filesystem'],
    partNumber: 2,
    shortDefinition: 'Storage that keeps data intact across browser refreshes, server restarts, and deploys.',
    explanation:
      'Databases (Postgres), object storage (S3), and browser localStorage are persistent. Serverless functions have ephemeral filesystems, so never save user data to local disk there.',
    relatedLessonIds: ['u2-l1', 'u5-l1'],
  },
  {
    id: 'server',
    term: 'Server',
    aliases: ['server', 'servers'],
    partNumber: 1,
    shortDefinition: 'A computer running continuously on a network that listens for requests and sends back responses.',
    explanation:
      'Your app’s servers might be static file hosts, serverless functions, or always-on containers. Every public URL ultimately points to one or more servers.',
    relatedLessonIds: ['u1-l1', 'u5-l1'],
  },
  {
    id: 'database',
    term: 'Database (DB)',
    aliases: ['database', 'databases', 'DB'],
    partNumber: 2,
    shortDefinition: 'A structured, persistent system for storing, querying, and updating application records safely.',
    explanation:
      'Unlike browser memory or localStorage, a cloud database like Postgres syncs data across all devices, handles concurrent users, and enforces schema rules.',
    relatedLessonIds: ['u1-l1', 'u2-l3'],
  },
  {
    id: 'http-methods',
    term: 'HTTP methods (GET, POST, PATCH, PUT, DELETE)',
    aliases: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    caseSensitive: true,
    partNumber: 1,
    shortDefinition: 'Verbs telling the server what action a request wants to perform on a resource.',
    explanation:
      'GET reads data without side effects, POST creates a new record or triggers an action, PATCH updates part of a record, PUT replaces it, and DELETE removes it.',
    relatedLessonIds: ['u1-l4', 'u4-l1'],
  },
  {
    id: 'state',
    term: 'App state (useState / useEffect)',
    aliases: ['state', 'useState', 'useEffect'],
    partNumber: 2,
    shortDefinition: 'The live data your UI currently holds in memory (such as form inputs, open modals, or loaded notes).',
    explanation:
      'In React, useState stores component state and useEffect runs side effects like fetching data. State resets when a user refreshes the tab unless saved to storage or a database.',
    relatedLessonIds: ['u2-l1', 'u4-l5'],
  },
  {
    id: 'static-host',
    term: 'Static host & Static assets',
    aliases: ['static host', 'static hosts', 'static site', 'static assets', 'dist/'],
    partNumber: 5,
    shortDefinition: 'Hosting that serves pre-built HTML, CSS, and JS files directly from a CDN with no backend process.',
    explanation:
      'Static hosts (like GitHub Pages, Cloudflare Pages, or Vercel static builds) are fast, cheap, and reliable, but require a rewrite rule to index.html for client-side SPA routes.',
    relatedLessonIds: ['u5-l1', 'u1-l5'],
  },
  {
    id: 'always-on',
    term: 'Always-on server',
    aliases: ['always-on'],
    partNumber: 5,
    shortDefinition: 'A continuously running backend process (container or VPS) that stays warm between requests.',
    explanation:
      'Unlike serverless functions that shut down when idle, always-on servers support long-running jobs, WebSockets, and zero cold starts.',
    relatedLessonIds: ['u5-l1'],
  },
  {
    id: 'full-stack',
    term: 'Full-stack',
    aliases: ['full-stack'],
    partNumber: 1,
    shortDefinition: 'An application or developer covering frontend UI, backend server logic, and database layers.',
    explanation:
      'Start with frontend-only when testing an idea, and expand to full-stack once you need accounts, secret API keys, or shared cloud data.',
    relatedLessonIds: ['u1-l1'],
  },
  {
    id: 'loopback',
    term: 'Loopback',
    aliases: ['loopback'],
    partNumber: 1,
    shortDefinition: 'A special network route (127.0.0.1 / localhost) that sends traffic right back to the same device.',
    explanation:
      'Loopback addresses never leave your machine, which is why localhost links work for you but fail on anyone else’s phone or laptop.',
    relatedLessonIds: ['u1-l2'],
  },
  {
    id: 'hardcode',
    term: 'Hardcoding',
    aliases: ['hardcode', 'hardcoded'],
    partNumber: 1,
    shortDefinition: 'Embedding fixed values (like localhost URLs or API keys) directly into source code.',
    explanation:
      'Hardcoded config breaks when moving from dev mode to production and leaks secrets if committed to git. Use environment variables or relative paths instead.',
    relatedLessonIds: ['u1-l2', 'u3-l1', 'u5-l2'],
  },
  {
    id: 'dns-records',
    term: 'A record & DNS resolver',
    aliases: ['A record', 'A records', 'DNS resolver', 'propagating', 'propagation'],
    partNumber: 1,
    shortDefinition: 'An A record maps a root domain to an IP address; DNS resolvers look it up and cache it.',
    explanation:
      'Because resolvers worldwide cache DNS answers until their TTL expires, DNS changes take minutes to hours to propagate everywhere.',
    relatedLessonIds: ['u1-l3'],
  },
  {
    id: 'rewrite-rule',
    term: 'Rewrite rule / SPA fallback',
    aliases: ['rewrite rule', 'SPA fallback', 'hash URLs'],
    partNumber: 1,
    shortDefinition: 'A host rule that serves index.html for unknown paths so client-side routing works on refresh.',
    explanation:
      'Without a rewrite rule (such as /* -> /index.html 200), refreshing /notes/42 on a static host returns a 404 because no physical file exists at that path.',
    relatedLessonIds: ['u1-l5'],
  },
  {
    id: 'fetch-api',
    term: 'fetch',
    aliases: ['fetch'],
    partNumber: 1,
    shortDefinition: 'The built-in browser and Node.js function used to make HTTP requests to APIs.',
    explanation:
      'Always check response.ok and handle network errors and timeouts when calling fetch, because HTTP 404 and 500 responses do not automatically throw exceptions.',
    relatedLessonIds: ['u1-l4', 'u4-l1'],
  },
  {
    id: 'key-value',
    term: 'Key-value store',
    aliases: ['key-value'],
    partNumber: 2,
    shortDefinition: 'A simple storage model that saves and looks up values by a unique string key.',
    explanation:
      'localStorage and Redis are key-value stores: fast for lookups by ID, but lacking relational joins and foreign-key guarantees.',
    relatedLessonIds: ['u2-l2', 'u6-l3'],
  },
  {
    id: 'round-trip',
    term: 'Round-trip',
    aliases: ['round-trip', 'round-trips'],
    partNumber: 6,
    shortDefinition: 'One complete network journey from client to server (or server to database) and back.',
    explanation:
      'Every extra sequential round-trip adds network latency. Batching queries and running independent fetches in parallel minimises round-trips.',
    relatedLessonIds: ['u6-l1'],
  },
  {
    id: 'cache-control',
    term: 'Cache-Control',
    aliases: ['Cache-Control', 's-maxage', 'no-store'],
    partNumber: 6,
    shortDefinition: 'An HTTP response header telling browsers and CDNs whether and how long to cache a response.',
    explanation:
      'Use public, s-maxage for shared public pages, and private, no-store on authenticated endpoints so a CDN never serves one user’s private data to another.',
    relatedLessonIds: ['u6-l3'],
  },
  {
    id: 'publishable-key',
    term: 'Publishable / Anon key vs Service role',
    aliases: ['publishable', 'anon key', 'service_role'],
    partNumber: 3,
    shortDefinition: 'Public client keys with restricted permissions versus full-admin server keys that bypass security.',
    explanation:
      'Publishable keys (Stripe pk_live_...) and Supabase anon keys are safe in browsers when backed by RLS. Admin keys (sk_..., service_role) must stay strictly on the server.',
    relatedLessonIds: ['u3-l2', 'u3-l4'],
  },
  {
    id: 'bundler',
    term: 'Bundler',
    aliases: ['bundler'],
    partNumber: 6,
    shortDefinition: 'A build tool (such as Vite or esbuild) that combines, compiles, and minifies your source files.',
    explanation:
      'Bundlers turn dozens of TypeScript and CSS modules into optimised static files ready for a CDN.',
    relatedLessonIds: ['u1-l2', 'u6-l2'],
  },
  {
    id: 'vercel-netlify',
    term: 'Vercel & Netlify',
    aliases: ['Vercel', 'Netlify'],
    caseSensitive: true,
    partNumber: 5,
    shortDefinition: 'Cloud hosting platforms specialising in static sites, frontend frameworks, and serverless API routes.',
    explanation:
      'Both connect to GitHub to build and deploy automatically on every push, with built-in CDN caching and preview URLs.',
    relatedLessonIds: ['u1-l2', 'u5-l1'],
  },
  {
    id: 'supabase',
    term: 'Supabase',
    aliases: ['Supabase'],
    caseSensitive: true,
    partNumber: 2,
    shortDefinition: 'An open-source backend platform built on Postgres, providing Auth, Row-Level Security, and Storage.',
    explanation:
      'Supabase lets frontend apps query Postgres safely when RLS policies are enabled, and includes connection pooling for serverless scale.',
    relatedLessonIds: ['u2-l3', 'u3-l4'],
  },
  {
    id: 'stripe',
    term: 'Stripe',
    aliases: ['Stripe'],
    caseSensitive: true,
    partNumber: 4,
    shortDefinition: 'A payment platform for checkouts and subscriptions, verified on your backend via signed webhooks.',
    explanation:
      'Never upgrade a user’s plan just because the browser reached a success URL; always wait for a verified Stripe webhook on your server.',
    relatedLessonIds: ['u4-l2', 'u7-l4'],
  },
  {
    id: 'cloudflare',
    term: 'Cloudflare',
    aliases: ['Cloudflare'],
    caseSensitive: true,
    partNumber: 6,
    shortDefinition: 'A global edge network offering DNS, CDN caching, DDoS protection, R2 object storage, and Workers.',
    explanation:
      'Putting Cloudflare in front of your app speeds up static asset delivery worldwide and absorbs malicious traffic before it hits your origin server.',
    relatedLessonIds: ['u1-l3', 'u6-l2'],
  },
  {
    id: 'indexeddb',
    term: 'IndexedDB',
    aliases: ['IndexedDB'],
    caseSensitive: true,
    partNumber: 2,
    shortDefinition: 'A built-in browser database for storing larger structured data or blobs locally on one device.',
    explanation:
      'Unlike localStorage (capped around 5 MB and synchronous), IndexedDB handles larger offline datasets asynchronously, though data still stays trapped on that single browser unless synced to a cloud database.',
    relatedLessonIds: ['u2-l2'],
  },
];

export const GLOSSARY_BY_ID = new Map<string, GlossaryTerm>(
  GLOSSARY_TERMS.map((t) => [t.id, t])
);
