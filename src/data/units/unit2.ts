import type { Unit } from '../../types/curriculum';

export const unit2: Unit = {
  id: 'unit-2',
  number: 2,
  title: 'Data and state',
  description:
    'Choosing between temporary UI memory, browser localStorage, and a real cloud database without losing user data.',
  accentColor: 'sky',
  lessons: [
    {
      id: 'u2-l1',
      unitId: 'unit-2',
      dayNumber: 7,
      kind: 'lesson',
      title: 'Memory vs persistent storage',
      subtitle: 'Why React state vanishes on refresh, and what belongs in memory vs storage.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Why your notes vanished on refresh',
          body: 'You build the note editor in SparkNote, type three paragraphs, and press Refresh to check a layout tweak. The screen comes back empty. Nothing crashed; the app simply cleared its working memory when the page reloaded.\n\nWhen your AI writes `const [notes, setNotes] = useState([])`, that array lives in your device’s working memory, or RAM, inside the browser tab’s JavaScript session. RAM is built for speed so React can redraw the screen on every keystroke without waiting for storage hardware, yet it is temporary by design. Each time the browser reloads the page, closes the tab, or suspends a background tab on a phone to reclaim memory, it tears down that JavaScript environment and starts again from the initial empty array.\n\nTo keep information across reloads, your code has to copy it out of RAM onto disk. In a browser-only app, that means writing to local browser storage, which the browser saves inside a profile folder on your laptop or phone’s drive. Once you add user accounts or multi-device access, it means sending changes over HTTPS to a backend server that writes them to a database on its own persistent disk.\n\nNot everything belongs in storage, though. Temporary UI state, such as whether a confirmation dialog is open, which filter pill is active, or what is currently typed in a search box, belongs in RAM because visitors expect a fresh page load to reset the view cleanly. User work, including notes, settings, folders, and unsaved drafts, must be synced to persistent storage whenever it changes and read back into React state once on startup.\n\nAI assistants often stop at `useState` during prototyping because in-memory state takes one line and needs no serialisation or error handling. Keep visual state in `useState`, write user data to `localStorage` under a versioned key such as `sparknote_notes_v1` via a save helper, and read it back lazily inside a `try/catch` block so damaged stored text never leaves the screen blank.',
          symptom: {
            heading: 'What happens when notes only live in React state',
            text: 'Typing a note updates the screen immediately because React holds the array in RAM, but pressing Refresh resets the list to empty.',
            snippet: 'Before F5: notes = [{ id: "1", title: "Meeting notes" }]  |  After F5: notes = []',
          },
          analogy: {
            label: 'Analogy',
            text: 'React state is a whiteboard wiped clean every time someone closes the door. Persistent storage is a bound ledger.',
          },
          goDeeper: {
            label: 'Go deeper: loading saved state without crashing on bad JSON',
            text: 'Passing a function to `useState(() => loadNotes())` tells React to read `localStorage` once when the component first mounts, rather than parsing JSON on every render.\n\nInside `loadNotes()`, wrap `JSON.parse` in a `try/catch` block and verify `Array.isArray(parsed)`. If an older build or manual edit left malformed JSON behind, SparkNote falls back cleanly to an empty array instead of throwing an uncaught error.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Where state goes when the page reloads',
          diagram: {
            title: 'Volatile memory vs persistent storage',
            nodes: [
              {
                id: 'ram',
                label: 'React state (RAM)',
                sublabel: 'Reset on reload',
                detail: 'Fast in-memory state used to render the screen right now. Destroyed on tab close or page refresh.',
                kind: 'browser',
                col: 0,
                row: 1,
                highlight: 'danger',
              },
              {
                id: 'ls',
                label: 'localStorage',
                sublabel: 'This browser’s disk',
                detail: 'Key-value string storage inside this specific browser profile. Survives reloads and restarts.',
                kind: 'cache',
                col: 2,
                row: 0,
                highlight: 'good',
              },
              {
                id: 'db',
                label: 'Cloud database',
                sublabel: 'Remote disk',
                detail: 'Central database accessed via API. Survives reloads, browser resets, and switching devices.',
                kind: 'database',
                col: 2,
                row: 2,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'ram',
                to: 'ls',
                label: 'JSON.stringify',
                detail: 'Converts state into a versioned localStorage key on change.',
              },
              {
                from: 'ram',
                to: 'db',
                label: 'POST / PUT API',
                detail: 'Sends changes over HTTPS to your backend and database.',
                dashed: true,
              },
            ],
            caption: 'Anything you want to survive F5 must be written out of RAM.',
          },
          takeaway: 'Do not mirror purely visual state (like "is modal open") into localStorage or Postgres; keep storage strictly for data users expect to keep.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Persist user data with versioned keys',
          explanation: 'Version your localStorage key (`_v1`) and wrap `JSON.parse` in `try/catch` so corrupted local data never white-screens the app.',
          promptText:
            'Persist SparkNote’s notes array in localStorage under `sparknote_notes_v1`. Load initial state lazily with a try/catch fallback to an empty array if the stored JSON is missing or malformed.',
        },
      ],
      checks: [
        {
          id: 'u2-l1-q1',
          kind: 'mcq',
          topicTag: 'State vs storage',
          prompt: 'Which piece of SparkNote state should stay strictly in ephemeral React memory (`useState`) rather than being saved to a database?',
          choices: [
            { id: 'a', text: 'Whether the "Confirm delete" dialog is currently open on screen' },
            { id: 'b', text: 'An unsaved 400-word draft note the user is actively writing' },
            { id: 'c', text: 'Which notes the user has pinned to the top of their workspace' },
            { id: 'd', text: 'Whether the user has upgraded to the paid Pro plan' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Transient UI chrome like an open confirmation dialog should reset cleanly on reload. Drafts, pinned items, and billing status represent real user state worth preserving.',
        },
      ],
    },
    {
      id: 'u2-l2',
      unitId: 'unit-2',
      dayNumber: 8,
      kind: 'lesson',
      title: 'localStorage: strengths and hard limits',
      subtitle: 'Why browser storage is unbeatable for solo tools, and exactly where it breaks.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'One browser, one origin, ~5 MB',
          body: 'For a solo prototype like SparkNote v1, browser `localStorage` is hard to beat. It needs no backend server, no login screen, and no hosting bill, and it keeps working offline because every note stays on the visitor’s own machine.\n\nUnder the hood, `localStorage` is a simple key-value dictionary built into the browser that only stores plain text strings, which you can inspect directly under the Application tab in DevTools. To save a JavaScript array of notes, your code must serialise it into a JSON string using `JSON.stringify` before calling `localStorage.setItem`, then turn that text back into objects with `JSON.parse` when the app opens. Each stored area is strictly scoped to one origin, meaning the exact combination of protocol, domain, and port. Notes saved at `https://sparknote.app` cannot be read by `http://localhost:5173`, by any other website, or even by another browser profile on the same laptop.\n\nThat simplicity comes with hard limits. Because `localStorage` runs synchronously on the browser’s main thread, each read or write pauses JavaScript execution until it finishes, so browsers cap every origin at around 5 MB. Plain text notes take almost no room, meaning 5 MB holds thousands of written notes, yet attaching screenshots or PDFs encoded as base64 text strings uses up that allowance after just a few files because base64 inflates binary files by roughly a third. Once the quota is full, any write throws a `QuotaExceededError`. Clearing browser site data or closing a private browsing window wipes everything stored there, and any script running on the page can read its values, so secrets never belong in it.\n\nAI tools frequently generate `localStorage.setItem(...)` with no `try/catch` wrapper, so hitting the 5 MB ceiling or running under strict privacy settings crashes the save button with an uncaught exception. They also rarely give users a way to move their data out of a single browser.\n\nUse `localStorage` for single-device tools, keep images and secrets out of it, wrap every write in `try/catch` to warn cleanly when space runs out, and add a JSON export and import button in settings so people always keep a portable backup.',
          symptom: {
            heading: 'What appears when localStorage hits its 5 MB limit',
            text: 'After saving a few large screenshots as base64 strings, adding another note fails and logs a storage quota error in browser DevTools.',
            snippet: 'DOMException: Failed to execute \'setItem\' on \'Storage\': Setting the value of \'sparknote_notes_v1\' exceeded the quota.',
          },
          goDeeper: {
            label: 'Go deeper: when to move to IndexedDB or a backend',
            text: 'When a single-device app genuinely needs to store images, audio, or tens of thousands of records offline, browsers provide IndexedDB. Unlike `localStorage`, IndexedDB runs asynchronously without blocking typing and offers a much larger disk quota.\n\nEven IndexedDB stays locked to one browser on one device, though. The moment someone expects to open SparkNote on both their laptop and their phone, you need a server and a cloud database.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Comparison',
          title: 'localStorage vs cloud database',
          options: [
            {
              name: 'Browser localStorage',
              whenToUse: 'Personal utilities, calculators, interactive manuals, and v1 prototypes with no login.',
              watchOut: ' ~5 MB quota, synchronous API, isolated per browser/device, wiped if user clears browser data.',
            },
            {
              name: 'IndexedDB (Browser)',
              whenToUse: 'Offline-first single-device apps that need to store larger blobs or thousands of records locally.',
              watchOut: 'Still trapped on one device unless you also build cloud sync.',
            },
            {
              name: 'Cloud Postgres (Supabase / Neon)',
              whenToUse: 'Multi-device access, shared links, team collaboration, or paid subscriptions.',
              watchOut: 'Requires authentication and row-level permission rules.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Add JSON export/import to localStorage apps',
          explanation: 'Give users an escape hatch so their work is never trapped in one browser profile.',
          promptText:
            'Since SparkNote v1 uses localStorage, add Export JSON and Import JSON actions in Settings that validate the schema before overwriting existing notes, and catch QuotaExceededError when saving.',
        },
      ],
      checks: [
        {
          id: 'u2-l2-q1',
          kind: 'mcq',
          topicTag: 'localStorage',
          context: 'You let users attach screenshots to notes in SparkNote by converting PNGs to base64 strings and saving them in `localStorage`. After 4 screenshots, saving silently stops working.',
          prompt: 'What limit did SparkNote hit?',
          choices: [
            { id: 'a', text: 'Browsers cap `localStorage` at ~5 MB per site, triggering `QuotaExceededError`' },
            { id: 'b', text: '`localStorage` automatically expires keys larger than 100 KB after five minutes' },
            { id: 'c', text: '`JSON.stringify` strips base64 image strings over 512 KB for browser CORS security' },
            { id: 'd', text: 'React truncates `useState` arrays once they contain more than four large items' },
          ],
          correctChoiceId: 'a',
          explanation:
            '`localStorage` has a ~5 MB ceiling per domain. Large files belong in IndexedDB (for local-only apps) or object storage like S3 / Supabase Storage (for cloud apps).',
        },
      ],
    },
    {
      id: 'u2-l3',
      unitId: 'unit-2',
      dayNumber: 9,
      kind: 'lesson',
      title: 'Picking a database: SQLite vs Postgres',
      subtitle: 'How to answer when your AI asks which database to set up.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Match your database to your hosting model',
          body: 'Once SparkNote needs logins or multi-device sync, notes must leave the browser and live in a real database. At that point, an AI assistant will usually suggest SQLite or Postgres, and picking the wrong one for your hosting setup can silently erase user work.\n\nSQLite keeps an entire database inside one ordinary file on disk, such as `dev.db`. On your laptop, or on a traditional always-on virtual server with a persistent disk attached, reading and writing that single file is fast and straightforward because the same machine stays running between requests and one process owns the file. Modern web hosts such as Vercel and Netlify run backend routes differently. Their serverless functions spin up inside temporary containers on demand, handle incoming requests, and shut down shortly afterwards. When a container recycles or a new build deploys, its temporary local filesystem resets to a blank copy of your build output, wiping any local SQLite file written during earlier requests.\n\nManaged Postgres services such as Supabase and Neon solve this by running the database on dedicated servers separate from your web host. Your API routes connect over the network using a `DATABASE_URL` environment variable. Because the Postgres server stays online with durable storage disks and handles many simultaneous writers without single-file locking bottlenecks, a note saved by one short-lived function instance is immediately visible to every other instance and survives every deployment.\n\nAI templates frequently default to Prisma with `provider = "sqlite"` and `file:./dev.db` because it starts locally with zero cloud accounts or environment variables. Everything passes on your laptop, then breaks quietly after deploying when test signups vanish fifteen minutes later. Even with Postgres, sudden serverless traffic spikes can open too many simultaneous connections, so managed providers give you a pooled connection URL that reuses open connections safely.\n\nUse managed Postgres with connection pooling for serverless web apps, and reserve single-file SQLite for desktop software, command-line tools, or single-server hosts with a mounted persistent volume.',
          symptom: {
            heading: 'What happens when SQLite runs on a serverless host',
            text: 'Signups and saved notes appear to succeed during one session, then disappear minutes later or on the next deploy when containers recycle.',
            snippet: 'DATABASE_URL="file:./prod.db"  ->  Rows present at 10:02, table empty after container recycle at 10:18',
          },
          goDeeper: {
            label: 'Go deeper: connection pooling in serverless environments',
            text: 'Each direct connection to Postgres reserves memory on the database server. If 200 serverless functions boot at once during a traffic spike, they can hit the server’s connection limit and fail with `too many clients already` errors.\n\nManaged Postgres hosts such as Supabase and Neon put a connection pooler like PgBouncer in front of the database. Your deployed API routes use the pooled URL at runtime, while schema migrations use the direct URL.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Comparison',
          title: 'SQLite vs managed Postgres',
          options: [
            {
              name: 'Managed Postgres (Supabase / Neon)',
              whenToUse: 'Default choice for web SaaS, serverless API routes (Vercel/Netlify), and multi-user apps.',
              watchOut: 'Use connection pooling (provided by Supabase/Neon) so serverless traffic spikes do not exhaust DB connections.',
            },
            {
              name: 'Local SQLite file',
              whenToUse: 'Desktop apps, CLI tools, or single-VPS apps (Fly.io/Railway) with an attached persistent volume.',
              watchOut: 'Never store a SQLite `.db` file on a temporary serverless disk: every deploy or restart wipes user data.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Pick Postgres for serverless deployments',
          explanation: 'Tell your AI both your host and your database so they do not clash.',
          promptText:
            'We are deploying SparkNote on Vercel serverless functions. Use managed Postgres (via DATABASE_URL) rather than a local SQLite file so data stays saved across deployments and function cold starts.',
          antiPattern: 'Letting an AI scaffold Prisma + `file:./dev.db` SQLite and deploying straight to Vercel.',
        },
      ],
      checks: [
        {
          id: 'u2-l3-q1',
          kind: 'mcq',
          topicTag: 'Databases',
          context: 'You deploy a Next.js app using Prisma with `provider = "sqlite"` (`file:./prod.db`) to Vercel. Signups appear to work, then vanish 15 minutes later.',
          prompt: 'Why did the rows disappear?',
          choices: [
            { id: 'a', text: 'Serverless containers use temporary disks that wipe when instances recycle' },
            { id: 'b', text: 'SQLite purges unindexed tables automatically after 15 minutes of inactivity' },
            { id: 'c', text: 'Prisma discards SQLite writes after 15 minutes without a paid production licence' },
            { id: 'd', text: 'Vercel resets local database files automatically whenever a user session ends' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Serverless functions spin up and tear down temporary containers on demand. Unless you use a networked database (like Postgres or hosted LibSQL/Turso), disk writes disappear.',
        },
      ],
    },
    {
      id: 'u2-l4',
      unitId: 'unit-2',
      dayNumber: 10,
      kind: 'lesson',
      title: 'Tables, rows, and foreign keys',
      subtitle: 'Modelling users, folders, and notes cleanly so queries stay simple.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'One table per noun, linked by IDs',
          body: 'Having a Postgres database does not guarantee a sound data model. If you ask an AI assistant to add database persistence without describing your tables first, it will sometimes create a `users` table with one giant `notes_json` column holding an array of every note that person has ever written.\n\nThat shortcut works with five sample notes and then breaks down as soon as real usage begins. Editing one word in a single note forces the server to read, rewrite, and overwrite the whole array, so two open browser tabs saving different notes will overwrite each other’s changes. Loading page two of a list or fetching only the twenty newest titles is also awkward, because Postgres has to pull the entire blob off disk rather than querying individual rows. Searching across notes, sorting by update time, or sharing one note with a colleague becomes slow and fragile because Postgres cannot use standard row indexes or per-note permission checks inside an unindexed blob.\n\nA relational database avoids those traps by giving each core noun its own table: one table for `users`, one for `folders`, and one for `notes`. Every row has a unique primary key, usually an auto-generated UUID or integer in an `id` column, which Postgres indexes automatically for fast lookups. To show who owns each note, the `notes` table stores a `user_id` column pointing to `users.id`. That link is a foreign key: Postgres checks that every `user_id` matches a real row in `users`, preventing orphan records and keeping queries like `WHERE user_id = ...` simple.\n\nAI tools reach for a single JSON blob when prompted only about screens because a nested array mirrors React component state. Yet separate tables let you update one note at a time, paginate cleanly, attach `ON DELETE CASCADE` so deleting an account removes its notes, and add optional `folder_id` links later without rewriting old records.\n\nBefore letting an AI write API routes or UI components, ask it to propose the tables, primary keys, and foreign keys first and review the structure yourself.',
          symptom: {
            heading: 'What breaks when notes sit inside one JSON column',
            text: 'Two browser tabs overwrite each other’s edits, and loading just a list of titles still forces the server to fetch every full note body.',
            snippet: 'Tab A writes users.notes_json -> overwrites Tab B’s concurrent edit to a different note',
          },
          analogy: {
            label: 'Analogy',
            text: 'A foreign key is writing a customer’s account number on each invoice rather than stapling all their invoices into one giant envelope.',
          },
          goDeeper: {
            label: 'Go deeper: indexing foreign keys and cascading deletes',
            text: 'Postgres automatically indexes every primary key column (`id`), so looking up one note by its ID stays fast. Foreign key columns such as `notes.user_id` are not indexed automatically in Postgres, so adding an index on `user_id` stops `WHERE user_id = ...` queries from scanning the whole table as it grows.\n\nAdding `ON DELETE CASCADE` to the foreign key tells Postgres to delete a user’s notes automatically inside the same transaction if that user row is deleted.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'One-to-many relationship with a foreign key',
          diagram: {
            title: 'Relational schema: users and notes',
            nodes: [
              {
                id: 'users',
                label: 'users table',
                sublabel: 'id (PK), email',
                detail: 'Each person has exactly one row identified by a unique primary key (id).',
                kind: 'user',
                col: 0,
                row: 1,
              },
              {
                id: 'notes',
                label: 'notes table',
                sublabel: 'id, user_id (FK), body',
                detail: 'Each note is its own row. user_id references users.id with ON DELETE CASCADE so deleting an account cleans up its notes.',
                kind: 'database',
                col: 2,
                row: 1,
                highlight: 'good',
              },
            ],
            edges: [
              {
                from: 'users',
                to: 'notes',
                label: '1 user -> many notes',
                detail: 'Querying WHERE user_id = $1 fetches only that user’s notes cleanly.',
              },
            ],
            caption: 'Separate rows let you update, paginate, or permission-check one note at a time.',
          },
          takeaway: 'Review your database schema before letting your AI write 15 UI components on top of a messy data model.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Design the schema before the UI',
          explanation: 'Ask to review the tables and columns first.',
          promptText:
            'Propose the Postgres schema for SparkNote (`users`, `folders`, `notes`) showing primary keys, foreign keys (`user_id`, `folder_id`), and timestamps before writing any application code. Wait for my sign-off.',
        },
      ],
      checks: [
        {
          id: 'u2-l4-q1',
          kind: 'mcq',
          topicTag: 'Data modelling',
          context: 'Your AI proposes storing all of a user’s notes as a JSON array inside a single `users.notes_json` column.',
          prompt: 'What will hurt most if you accept this design?',
          choices: [
            { id: 'a', text: 'Editing one note overwrites the whole array, making pagination and sharing awkward' },
            { id: 'b', text: 'Postgres truncates JSON array columns once their total size exceeds 255 characters' },
            { id: 'c', text: 'Adding a JSON column prevents foreign keys from working anywhere else in Postgres' },
            { id: 'd', text: 'TypeScript cannot infer or parse nested arrays returned from standard SQL queries' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Storing unbounded collections inside one JSON column causes race conditions when two tabs save at once and prevents clean SQL indexing, pagination, and per-row permissions.',
        },
      ],
    },
    {
      id: 'u2-l5',
      unitId: 'unit-2',
      dayNumber: 11,
      kind: 'lesson',
      title: 'Migrations and zero-data-loss changes',
      subtitle: 'Adding columns safely after real people have already signed up.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Context',
          title: 'Never reset a live database',
          body: 'Early in a build, changing a column feels trivial because the tables only hold test data you typed yourself. Once real people have saved accounts and notes, changing a live database table takes more care because every existing row already sits on disk.\n\nDuring local prototyping, database tools offer reset commands such as `prisma db push --force-reset` or `DROP TABLE` that wipe every table and rebuild them to match your latest schema file. Running those against a live database destroys every user’s work immediately. Production apps evolve their schema through migrations: small, numbered SQL scripts committed to git alongside a history table in the database that records which scripts have already run, so each change applies once in place while preserving existing rows.\n\nEven an additive migration needs the right defaults and rollout order. Suppose your `notes` table already holds 1,200 rows and you run `ALTER TABLE notes ADD COLUMN is_pinned BOOLEAN NOT NULL` without a default value. Postgres rejects the command because it has no value to put into `is_pinned` for those 1,200 existing rows. Adding `DEFAULT false` or allowing `NULL` lets Postgres fill in existing rows safely without rewriting the rest of the application data. Deploy order matters just as much: if you deploy new backend code that queries `is_pinned` before running the migration, live requests fail with HTTP `500` errors because the column does not exist yet.\n\nWhen a migration hits a constraint error during development, AI assistants often suggest `--force-reset` or `--accept-data-loss` because it clears the error in one step. That shortcut is safe only against an empty local database that you are happy to wipe, never on a shared or live environment.\n\nBefore changing a live table, verify a recent backup exists, test the migration against a staging copy with real-shaped data, write additive migrations with a `DEFAULT` or nullable column, apply the migration before deploying code that reads the new column, and forbid reset flags against production.',
          symptom: {
            heading: 'What fails when a migration or deploy runs out of order',
            text: 'Adding a required column without a default fails against populated tables, while deploying code before the migration breaks live SQL queries.',
            snippet: 'ERROR: column "folder_name" of relation "notes" contains null values  |  column "is_pinned" does not exist',
          },
          analogy: {
            label: 'Analogy',
            text: 'A migration adds a new shelf to an occupied study without throwing the books in the skip.',
          },
          goDeeper: {
            label: 'Go deeper: renaming or removing columns safely',
            text: 'Never rename or drop a column in a single release on a busy app, because existing server instances still running old code will crash as soon as the old column name vanishes.\n\nInstead, use the expand-and-contract sequence: add the new column first, update the app to write both columns and read from the new one, backfill older rows, and drop the old column only once no deployed code uses it.',
          },
        },
        {
          type: 'diagram',
          badge: 'Architecture',
          title: 'Safe production schema rollout',
          diagram: {
            title: 'Expand-first migration order',
            nodes: [
              {
                id: 'bak',
                label: '1. Snapshot',
                sublabel: 'Point-in-time backup',
                detail: 'Verify automated backups or take a manual snapshot before altering production tables.',
                kind: 'database',
                col: 0,
                row: 1,
              },
              {
                id: 'mig',
                label: '2. Safe SQL',
                sublabel: 'ADD COLUMN + default',
                detail: 'Adds the new nullable or defaulted column so both old and new app code continue working.',
                kind: 'server',
                col: 1,
                row: 1,
                highlight: 'good',
              },
              {
                id: 'app',
                label: '3. Deploy code',
                sublabel: 'Reads/writes column',
                detail: 'Once the column exists in Postgres, deploy the frontend and API build that uses it.',
                kind: 'browser',
                col: 2,
                row: 1,
              },
            ],
            edges: [
              {
                from: 'bak',
                to: 'mig',
                label: 'Backup ready',
                detail: 'Guarantees a 1-click rollback if anything surprises you.',
              },
              {
                from: 'mig',
                to: 'app',
                label: 'Column live',
                detail: 'Deploying code after adding the column avoids "column does not exist" 500s.',
              },
            ],
            caption: 'Add new columns with defaults before deploying code that queries them.',
          },
          takeaway: 'If you add a required (`NOT NULL`) column to a table that already has 500 rows without specifying a `DEFAULT`, the migration will fail.',
        },
        {
          type: 'ai-prompt',
          badge: 'Prompt',
          title: 'Forbid destructive DB resets',
          explanation: 'State clearly that production rows exist whenever asking for schema edits.',
          promptText:
            'Write an safe SQL migration that adds a column without deleting rows to add `is_pinned boolean NOT NULL DEFAULT false` to `notes`. Production data exists: do NOT use DROP TABLE, TRUNCATE, or prisma migrate reset.',
          antiPattern: 'Approving a terminal command from an AI agent that contains `--force-reset` or `--accept-data-loss` against a prod URL.',
        },
      ],
      checks: [
        {
          id: 'u2-l5-q1',
          kind: 'mcq',
          topicTag: 'Migrations',
          context: 'Your `notes` table already has 1,200 live rows. You run `ALTER TABLE notes ADD COLUMN folder_name TEXT NOT NULL;` with no default, and the migration errors out.',
          prompt: 'Why did Postgres reject the migration, and how do you fix it?',
          choices: [
            { id: 'a', text: 'Existing rows have no value for `folder_name`; make the column nullable (`TEXT`) or provide a `DEFAULT` value' },
            { id: 'b', text: 'Postgres blocks `ALTER TABLE` on tables with over 1,000 rows unless you stop the web server during migration' },
            { id: 'c', text: 'Postgres requires running `TRUNCATE notes` to clear existing rows before altering column constraints' },
            { id: 'd', text: 'Unbounded `TEXT` columns cannot be added after table creation; you must use a fixed `VARCHAR(10)` instead' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Postgres protects data integrity: you cannot demand `NOT NULL` on 1,200 existing rows without telling Postgres what value those existing rows should get (via `DEFAULT`) or allowing `NULL`.',
        },
      ],
    },
    {
      id: 'u2-l6',
      unitId: 'unit-2',
      dayNumber: 12,
      kind: 'checkpoint',
      title: 'Part 2 checkpoint: data and state',
      subtitle: 'Verify your judgement on storage tiers, relational modelling, and safe migrations.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint',
          title: 'Reviewing Part 2',
          body: 'Before adding user accounts and logins, trace where a piece of SparkNote data lives from the moment someone types it. Temporary UI state stays in React memory, single-device prototypes can use `localStorage` with a JSON export backup, and shared multi-device records belong in normalised Postgres tables rather than a local SQLite file or one large JSON column.\n\nWhen evolving a live database later, verify a recent backup exists, apply additive migrations with defaults or nullable columns before deploying code that queries them, and keep reset flags out of production. Test that judgement across the three scenarios below.',
        },
      ],
      checks: [
        {
          id: 'u2-l6-q1',
          kind: 'match',
          topicTag: 'Storage tiers',
          prompt: 'Match each storage choice to the job it fits best:',
          pairs: [
            { id: 's1', left: 'React useState', right: 'Whether a filter menu is currently expanded' },
            { id: 's2', left: 'localStorage + JSON export', right: 'Single-device personal tool with zero backend' },
            { id: 's3', left: 'Managed Postgres', right: 'Multi-device workspace with accounts and shared links' },
          ],
          explanation:
            'Match persistence to lifespan: memory for temporary UI, localStorage for solo browser tools, Postgres for shared/multi-device records.',
        },
        {
          id: 'u2-l6-q2',
          kind: 'order',
          topicTag: 'Safe rollout',
          prompt: 'Order the steps to add a new column to a live production app without 500 errors:',
          correctOrder: [
            { id: '1', text: 'Confirm a recent database snapshot/backup exists' },
            { id: '2', text: 'Run a safe migration that adds a column adding the nullable or defaulted column' },
            { id: '3', text: 'Deploy the updated API and frontend code that uses the new column' },
          ],
          explanation:
            'If you deploy code querying a column before the migration runs, production requests throw HTTP 500.',
        },
        {
          id: 'u2-l6-q3',
          kind: 'mcq',
          topicTag: 'Relational schema',
          prompt: 'Users want to organise SparkNote notes into optional folders. What is the cleanest relational design?',
          choices: [
            { id: 'a', text: 'Create a `folders` table (`id`, `user_id`, `name`) and add a nullable `folder_id` foreign key on `notes`' },
            { id: 'b', text: 'Create a separate `notes_<foldername>` table dynamically whenever a user creates a folder' },
            { id: 'c', text: 'Prefix every note’s title string with `[FolderName]` and parse it with regex in React' },
            { id: 'd', text: 'Duplicate the user row in `users` once per folder' },
          ],
          correctChoiceId: 'a',
          explanation:
            'A `folders` table plus a nullable `folder_id` foreign key on `notes` lets notes remain unfiled (`NULL`) or move cleanly between folders by updating one ID.',
        },
      ],
    },
  ],
};
