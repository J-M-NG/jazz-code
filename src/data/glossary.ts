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
    inlineHighlight: false,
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
    inlineHighlight: false,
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
    aliases: ['URL'],
    caseSensitive: true,
    inlineHighlight: false,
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
];

export const GLOSSARY_BY_ID = new Map<string, GlossaryTerm>(
  GLOSSARY_TERMS.map((t) => [t.id, t])
);
