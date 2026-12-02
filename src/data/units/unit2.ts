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
          body: 'You build the SparkNote editor, type three paragraphs, and press Refresh to check a layout tweak. The screen comes back empty. Most people assume that once words appear on the page, the app has saved them somewhere safe. Nothing crashed; the app simply cleared its temporary working memory when the page reloaded.\n\nWhen an app updates the screen as you type, it holds your words in your device’s working memory, often called RAM. Working memory is built for speed so every keystroke appears straight away without waiting on slower storage hardware, yet it is temporary by design. Whenever the browser reloads a page, closes a tab, or pauses a background tab on a phone to free up space, it wipes that working memory and starts fresh.\n\nTo keep information after a reload, your app has to copy it out of working memory and onto permanent storage. For a personal tool used on one device, the browser can save that copy inside a small storage area on your laptop or phone’s drive. Once you add user accounts or want notes on both a phone and a laptop, the app must send changes over the internet to a server that saves them in a database on its own drive.\n\nNot everything needs to be saved permanently, though. Temporary screen details, such as whether a delete popup is open or what is typed into a search box, belong in working memory because visitors expect a fresh page load to reset the view cleanly. Real user work, including notes, folders, and unsaved drafts, should be saved to permanent storage whenever it changes and loaded back when the app opens. AI tools often skip this step during early prototypes because keeping data in working memory takes one line of code, so ask your AI tool to save user data to storage and handle damaged saved text safely.',
          symptom: {
            heading: 'What happens when notes only live in working memory',
            text: 'Typing a note updates the screen straight away because the app holds it in temporary working memory, so pressing Refresh resets the list to empty.',
            snippet: 'Before F5: notes = [{ id: "1", title: "Meeting notes" }]  |  After F5: notes = []',
          },
          analogy: {
            label: 'Analogy',
            text: 'Temporary working memory is a whiteboard wiped clean every time someone closes the door. Saved storage is a bound ledger.',
          },
          goDeeper: {
            label: 'Go deeper: loading saved state without crashing on bad JSON',
            text: 'When an AI tool writes `const [notes, setNotes] = useState([])`, that list lives only in ephemeral browser memory. Passing a function to `useState(() => loadNotes())` tells React to read `localStorage` once when the component first mounts, rather than parsing JSON on every render.\n\nInside `loadNotes()`, wrap `JSON.parse` in a `try/catch` block and verify `Array.isArray(parsed)`. If an older build or manual edit left malformed JSON behind, SparkNote falls back cleanly to an empty array instead of throwing an uncaught error.',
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
          body: 'For a personal prototype like the first version of SparkNote, browser storage is hard to beat. It needs no server, no login screen, and no hosting bill, and it keeps working offline because every note stays on the visitor’s own machine. People often assume browser storage works like a small folder on their computer that can hold anything they drop in and follow them around.\n\nIn reality, browser storage is a simple notebook built into each web browser that only holds plain text. It is strictly locked to one exact website address inside one browser on one device. Notes saved on your laptop in Chrome will not appear in Safari, on your phone, or even when you test a local preview address instead of your live website link.\n\nThat simplicity comes with strict limits. Because reading and writing this storage pauses the page briefly while it runs, browsers cap every website at around 5 MB. Plain text notes take almost no space, so 5 MB easily holds thousands of written notes. Attaching screenshots or PDFs is a different story: browsers convert files into bulky text strings to store them there, filling the 5 MB allowance after just a few uploads until saving breaks. Clearing website data or closing a private browsing window also wipes everything saved there, and secrets should never be stored in it because scripts on the page can read it.\n\nAI tools often write code that saves to browser storage with no safety check, so hitting the 5 MB limit or using strict privacy settings crashes the save button. They also rarely add a way for people to move their notes out of one browser. Use browser storage for simple single-device tools, keep photos and passwords out of it, warn people cleanly if space runs out, and include an export and import button in settings so users always keep a backup.',
          symptom: {
            heading: 'What appears when localStorage hits its 5 MB limit',
            text: 'After saving a few large screenshots, adding another note fails and logs a storage quota error in the browser console.',
            snippet: 'DOMException: Failed to execute \'setItem\' on \'Storage\': Setting the value of \'sparknote_notes_v1\' exceeded the quota.',
          },
          goDeeper: {
            label: 'Go deeper: base64 limits, IndexedDB, and moving to a backend',
            text: 'Under the hood, `localStorage` converts arrays via `JSON.stringify` before calling `localStorage.setItem`. Binary files encoded as `base64` strings grow by roughly a third and quickly trigger a `QuotaExceededError` once the ~5 MB per-origin cap is reached.\n\nWhen a single-device app genuinely needs to store images, audio, or tens of thousands of records offline, browsers provide IndexedDB, which runs asynchronously without blocking typing and offers a much larger disk quota. Even IndexedDB stays locked to one browser on one device, though. The moment someone expects to open SparkNote on both their laptop and their phone, you need a server and a cloud database.',
          },
        },
        {
          type: 'comparison',
          badge: 'At a glance',
          title: 'Browser storage vs cloud database',
          columns: [
            {
              label: 'Browser storage',
              tag: 'Solo v1',
              tone: 'good',
              summary: 'Built into each browser with zero server setup or monthly bill.',
              points: [
                'Works offline straight away on one browser and device',
                'Capped at roughly 5 MB per website, so large files fail',
                'Wiped if someone clears site data or switches devices',
              ],
            },
            {
              label: 'Cloud database',
              tag: 'Multi-device',
              tone: 'neutral',
              summary: 'Lives on a remote server so notes follow people everywhere.',
              points: [
                'Syncs notes across laptops, phones, and shared links',
                'Stores large histories safely with automated backups',
                'Needs user logins, permission rules, and a backend server',
              ],
            },
          ],
          takeaway: 'Start with browser storage for solo tools with plain text, and move to a cloud database once people expect sync across devices.',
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
          body: 'Once SparkNote needs logins or multi-device sync, notes must leave the browser and live in a real database. At that point, an AI assistant will usually suggest SQLite or Postgres. Many builders assume that if saving accounts and notes works cleanly while testing on their laptop, the same database setup will behave the same way once the app goes live online.\n\nSQLite stores an entire database inside one ordinary file sitting alongside your app’s code. On your own laptop, or on a traditional always-on server with a permanent drive, reading and writing that single file is fast and reliable because the same machine stays running. Modern web hosts such as Vercel and Netlify work differently: they spin up temporary copies of your app only when someone visits, handle the request, and shut them down shortly after. Whenever a temporary workspace resets or a new update goes live, its local folder starts fresh again and wipes any notes written to that local file.\n\nHosted Postgres services such as Supabase and Neon avoid that trap by running the database on separate, dedicated servers. Every temporary copy of your app connects to that shared database over the internet using a single connection address. Because the Postgres server stays online with permanent storage and handles many visitors writing at the same time, a note saved during one visit is immediately available everywhere and survives every app update.\n\nAI templates often pick SQLite by default because a local file needs no cloud accounts or setup keys to run on your laptop. Everything passes in local testing, then breaks quietly after launch when test signups vanish fifteen minutes later. Use a hosted Postgres database for modern web hosts, and ask for a shared connection address so sudden bursts of visitors do not overload it. Keep single-file SQLite for desktop apps or single always-on servers with permanent drives.',
          symptom: {
            heading: 'What happens when SQLite runs on a serverless host',
            text: 'Signups and saved notes appear to succeed during one visit, then disappear minutes later or on the next update when the temporary host resets.',
            snippet: 'DATABASE_URL="file:./prod.db"  ->  Rows present at 10:02, table empty after container recycle at 10:18',
          },
          goDeeper: {
            label: 'Go deeper: connection pooling and DATABASE_URL',
            text: 'Local templates often default to `provider = "sqlite"` with `file:./dev.db`, which breaks on serverless hosts. Moving to Postgres uses a network `DATABASE_URL` instead. Because each direct connection to Postgres reserves memory on the database server, 200 serverless functions booting at once during a traffic spike can hit the server’s connection limit and fail with `too many clients already` errors.\n\nManaged Postgres hosts such as Supabase and Neon put a connection pooler like PgBouncer in front of the database. Your deployed API routes use the pooled URL at runtime, while schema migrations use the direct URL.',
          },
        },
        {
          type: 'comparison',
          badge: 'At a glance',
          title: 'Single-file SQLite vs managed Postgres',
          columns: [
            {
              label: 'SQLite (single file)',
              tag: 'Always-on only',
              tone: 'warn',
              summary: 'Saves the whole database inside one file next to your app.',
              points: [
                'Zero cloud setup on your laptop or a single permanent server',
                'Temporary serverless hosts wipe the local file on reset or deploy',
                'Struggles when many visitors write data at the same moment',
              ],
            },
            {
              label: 'Managed Postgres',
              tag: 'Works everywhere',
              tone: 'good',
              summary: 'Runs on a dedicated server reached over a network address.',
              points: [
                'Keeps saved data intact across every deploy and host restart',
                'Handles many concurrent visitors writing notes safely',
                'Built-in connection pooling prevents traffic spikes from failing',
              ],
            },
          ],
          takeaway: 'Pick managed Postgres whenever you deploy to serverless hosts like Vercel or Netlify, and save single-file SQLite for desktop apps or always-on servers with permanent disks.',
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
          body: 'Having a Postgres database does not automatically give you a tidy layout for your data. People often assume the simplest design is a single list of users where each person’s record holds one big bundle containing all the notes they have ever written. Ask an AI tool to add saving without describing your structure first, and it will sometimes build exactly that.\n\nThat shortcut works fine with five test notes and breaks as soon as real people start using the app. Editing a single word in one note forces the database to rewrite the whole bundle, so having two browser tabs open on different notes causes one tab to overwrite the other. Even loading a plain list of twenty recent note titles forces the server to pull every full note out of storage, and searching or sharing a single note becomes slow and awkward.\n\nA relational database avoids those problems by giving each type of thing its own table, much like separate sheets in a spreadsheet: one table for people, one for folders, and one for notes. Every row gets its own unique ID number, which the database indexes so lookups stay fast. To show who owns each note, the notes table includes an owner ID column that points to that person’s row in the users table. That link is called a foreign key: the database checks that every note points to a real user and lets you fetch, update, or share one note at a time.\n\nAI tools reach for a single giant bundle when asked only about screen features because it mimics how a page holds notes in temporary memory. Separate tables let you update one note safely, load notes a page at a time, and remove a person’s notes automatically if they delete their account. Before letting an AI tool build screens or saving routes, ask it to propose the tables and ID links first and check the layout yourself.',
          symptom: {
            heading: 'What breaks when notes sit inside one bundle',
            text: 'Two browser tabs overwrite each other’s edits, and loading just a list of titles still forces the app to fetch every full note.',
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
          body: 'Early in a build, changing what a note stores feels harmless because your tables only hold test notes you typed yourself. Many builders assume updating a live database works the same way: edit the layout and let the tool rebuild the tables. Once real people have saved accounts and notes, wiping and rebuilding a table destroys everyone’s work immediately.\n\nLive apps update their database structure through migrations. A migration is a small, numbered update script saved alongside your code, paired with a history list in the database showing which updates have already run. Instead of throwing tables away and starting over, each migration changes existing tables in place so every saved account and note stays intact.\n\nEven adding one new field takes care. Suppose SparkNote already holds 1,200 saved notes and you add a new required setting, such as whether a note is pinned, without giving older notes a starting value. The database rejects the update because it does not know what to put into that blank column for those 1,200 existing notes. Giving the column a starting default, such as not pinned, or allowing it to stay blank solves this safely. Update order matters just as much: if you publish new app code that looks for the pinned setting before running the database update, live visitors hit server errors straight away.\n\nWhen a database change hits an error during testing, AI tools often suggest a reset flag that clears the error in one step by wiping everything. That shortcut is only safe on an empty test database on your laptop, never on a live app. Before changing a live table, check that a recent backup exists, give new columns a starting default or allow blanks, run the database update before publishing code that uses it, and forbid reset commands on live data.',
          symptom: {
            heading: 'What fails when a migration or deploy runs out of order',
            text: 'Adding a required column without a starting value fails when rows already exist, while publishing new app code before the database update breaks live pages.',
            snippet: 'ERROR: column "folder_name" of relation "notes" contains null values  |  column "is_pinned" does not exist',
          },
          analogy: {
            label: 'Analogy',
            text: 'A migration adds a new shelf to an occupied study without throwing the books in the skip.',
          },
          goDeeper: {
            label: 'Go deeper: safe SQL syntax and renaming columns',
            text: 'For an additive change, run `ALTER TABLE notes ADD COLUMN is_pinned BOOLEAN NOT NULL DEFAULT false` rather than `prisma db push --force-reset` or `--accept-data-loss`, which wipe tables to clear schema conflicts.\n\nNever rename or drop a column in a single release on a busy app, because existing server instances still running old code will crash as soon as the old column name vanishes. Instead, use the expand-and-contract sequence: add the new column first, update the app to write both columns and read from the new one, backfill older rows, and drop the old column only once no deployed code uses it.',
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
          body: 'Before adding user accounts and logins, trace where a piece of SparkNote data lives from the moment someone types it. Temporary screen details stay in working memory, simple single-device tools can save locally in the browser with a backup export button, and shared multi-device notes belong in separate, linked database tables rather than a local file or one giant bundle.\n\nWhen updating a live database later, check that a recent backup exists, give new columns a starting default or allow blanks, run the database update before publishing code that reads it, and keep reset commands away from live data. Test your judgement across the three scenarios below.',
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
