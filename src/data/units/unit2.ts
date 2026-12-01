import type { Unit } from '../../types/curriculum';

export const unit2: Unit = {
  id: 'unit-2',
  number: 2,
  title: 'Data & State',
  description:
    'Your SparkNote notes keep disappearing on refresh, so you decide where data should live.',
  accentColor: 'sky',
  lessons: [
    {
      id: 'u2-l1',
      unitId: 'unit-2',
      dayNumber: 7,
      kind: 'lesson',
      title: 'Memory vs. Storage',
      subtitle: 'Why React state vanishes on Refresh, and what actually persists.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The disappearing note',
          body: 'You type a brilliant idea into SparkNote, hit Refresh, and it is gone. Your AI stored the notes in React state (RAM/memory), which resets to empty every time the page reloads.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Memory (React state) is a whiteboard you wipe clean when you leave the room. Storage (localStorage or a database) is a notebook you keep in your bag.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Short-term memory vs. saved storage',
          diagram: {
            title: 'What Happens on Page Refresh',
            nodes: [
              { id: 'ram', label: 'React State', sublabel: 'Wiped on refresh', kind: 'browser', col: 0, row: 0, highlight: 'danger' },
              { id: 'ls', label: 'localStorage', sublabel: 'Survives refresh', kind: 'cache', col: 2, row: 0, highlight: 'good' },
              { id: 'db', label: 'Database', sublabel: 'Survives devices', kind: 'database', col: 2, row: 2, highlight: 'good' },
            ],
            edges: [
              { from: 'ram', to: 'ls', label: 'Save locally' },
              { from: 'ram', to: 'db', label: 'Save to cloud', dashed: true },
            ],
            caption: 'To survive a refresh, state must be written to storage.',
          },
          takeaway: 'Use React state for UI things like "is this modal open?" and storage for user content like notes.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Persist state across reloads',
          explanation: 'Tell your AI explicitly what should survive a refresh.',
          promptText:
            'Sync the SparkNote notes array to localStorage whenever it changes, and load it on startup with a safe JSON.parse fallback.',
        },
      ],
      checks: [
        {
          id: 'u2-l1-q1',
          kind: 'mcq',
          topicTag: 'State vs. Storage',
          prompt: 'Which data belongs ONLY in temporary React state (not saved to a database)?',
          choices: [
            { id: 'a', text: 'The user’s saved notes' },
            { id: 'b', text: 'Whether the "Settings" popup modal is currently open' },
            { id: 'c', text: 'The user’s subscription status' },
            { id: 'd', text: 'The user’s folder list' },
          ],
          correctChoiceId: 'b',
          explanation:
            'UI toggles like an open modal do not need to be saved permanently. Everything else should live in storage.',
        },
      ],
    },
    {
      id: 'u2-l2',
      unitId: 'unit-2',
      dayNumber: 8,
      kind: 'lesson',
      title: 'localStorage: The Free Starter Database',
      subtitle: 'When browser storage is awesome — and when it breaks.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Great on your laptop, invisible on your phone',
          body: 'With localStorage, SparkNote saves notes across refreshes for free! Then you open SparkNote on your phone and see zero notes. Why? localStorage lives inside one browser on one device.',
        },
        {
          type: 'tradeoff',
          badge: 'The Vibecoder Decision',
          title: 'Should you use localStorage?',
          options: [
            {
              name: 'localStorage',
              whenToUse: 'Personal tools, prototypes, offline-first apps, and learning apps like Jazz Code.',
              watchOut: 'Data stays on one browser, has ~5 MB limit, and disappears if the user clears site data.',
            },
            {
              name: 'Cloud Database',
              whenToUse: 'Users log in from multiple devices, share links, or pay for accounts.',
              watchOut: 'Requires a backend or BaaS (like Supabase) and user authentication.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Add JSON export as a safety net',
          explanation: 'If you ship a localStorage app, always give users a backup button.',
          promptText:
            'Add Export JSON and Import JSON buttons in Settings so users can back up their localStorage data before clearing browser cache.',
        },
      ],
      checks: [
        {
          id: 'u2-l2-q1',
          kind: 'mcq',
          topicTag: 'localStorage',
          context: 'A user writes 20 notes in SparkNote on Chrome at work, then opens SparkNote on Safari at home.',
          prompt: 'Why are their notes missing on Safari?',
          choices: [
            { id: 'a', text: 'Safari deletes localStorage every hour' },
            { id: 'b', text: 'localStorage is isolated to the specific browser and device where it was saved' },
            { id: 'c', text: 'JSON only works in Chrome' },
            { id: 'd', text: 'Notes over 10 items are auto-deleted' },
          ],
          correctChoiceId: 'b',
          explanation:
            'localStorage never leaves the browser. Cross-device sync requires a central cloud database.',
        },
      ],
    },
    {
      id: 'u2-l3',
      unitId: 'unit-2',
      dayNumber: 9,
      kind: 'lesson',
      title: 'Real Databases: SQLite vs. Postgres',
      subtitle: 'Plain-English guide when your AI asks "What DB should we use?"',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Moving SparkNote to the cloud',
          body: 'You want SparkNote users to log in from both their laptop and phone. Your AI asks: "Should we use SQLite, Postgres, or Supabase?" You do not need to memorize database internals — just pick the right fit.',
        },
        {
          type: 'tradeoff',
          badge: 'The Vibecoder Decision',
          title: 'Picking your first real database',
          options: [
            {
              name: 'Postgres (via Supabase or Neon)',
              whenToUse: '90% of web apps with user accounts, SaaS dashboards, and serverless hosting like Vercel.',
              watchOut: 'Needs a connection string in your .env file.',
            },
            {
              name: 'SQLite (single file)',
              whenToUse: 'Local desktop tools or apps running on a single always-on server (VPS/Fly.io).',
              watchOut: 'Resets on serverless hosts like Vercel because their filesystem is temporary.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Choose Postgres for cloud apps',
          explanation: 'Give your AI a clear database choice so it does not guess.',
          promptText:
            'Set up SparkNote with Postgres (Supabase) instead of SQLite because we are deploying to Vercel serverless functions.',
          antiPattern: 'Using a local SQLite file on Vercel and wondering why all data disappears on every deploy.',
        },
      ],
      checks: [
        {
          id: 'u2-l3-q1',
          kind: 'mcq',
          topicTag: 'Databases',
          prompt: 'Why is Postgres (like Supabase or Neon) safer than a local SQLite file on Vercel?',
          choices: [
            { id: 'a', text: 'SQLite cannot store text' },
            { id: 'b', text: 'Serverless hosts wipe local files between deploys and requests, whereas Postgres lives externally' },
            { id: 'c', text: 'Postgres does not need internet access' },
            { id: 'd', text: 'SQLite only works with Python' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Serverless platforms spin up fresh temporary containers, so local files are lost. An external Postgres database persists safely.',
        },
      ],
    },
    {
      id: 'u2-l4',
      unitId: 'unit-2',
      dayNumber: 10,
      kind: 'lesson',
      title: 'Tables, Rows & Relationships',
      subtitle: 'Modeling Users and Notes cleanly so your AI stays organized.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Spreadsheets with superpowers',
          body: 'A relational database is just a set of spreadsheets called Tables. Each Table has Columns (fields like title, body) and Rows (each individual note). To connect a Note to its owner, you store a user_id column on the Note.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Instead of copying a customer’s full name and address onto every receipt, you put their Customer ID on the receipt and look up their details in the Customers sheet.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Linking Users to Notes',
          diagram: {
            title: 'One-to-Many Relationship',
            nodes: [
              { id: 'users', label: 'users table', sublabel: 'id, email, name', kind: 'user', col: 0, row: 1, highlight: 'accent' },
              { id: 'notes', label: 'notes table', sublabel: 'id, user_id, title', kind: 'database', col: 2, row: 1, highlight: 'good' },
            ],
            edges: [
              { from: 'users', to: 'notes', label: '1 user -> many notes' },
            ],
            caption: 'Each note row holds a user_id pointing back to its owner.',
          },
          takeaway: 'Keep separate things in separate tables linked by IDs rather than stuffing everything into one giant JSON blob.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Ask for a clean schema first',
          explanation: 'Have your AI design the tables before writing UI forms.',
          promptText:
            'Design a clean Postgres schema with a users table and a notes table where every note has a user_id foreign key, created_at, and updated_at.',
        },
      ],
      checks: [
        {
          id: 'u2-l4-q1',
          kind: 'match',
          topicTag: 'Data Modeling',
          prompt: 'Match each database term to its plain-English meaning:',
          pairs: [
            { id: 't1', left: 'Table', right: 'A spreadsheet for one type of thing (like Notes)' },
            { id: 't2', left: 'Row', right: 'One single item (like one specific note)' },
            { id: 't3', left: 'Foreign Key (user_id)', right: 'An ID link connecting a note to its owner' },
          ],
          explanation:
            'Tables hold categories, rows hold individual records, and foreign keys link tables together.',
        },
      ],
    },
    {
      id: 'u2-l5',
      unitId: 'unit-2',
      dayNumber: 11,
      kind: 'lesson',
      title: 'Migrations & Backups',
      subtitle: 'How to add a new column without wiping out existing users.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Adding tags without breaking old notes',
          body: '50 people are already using SparkNote. You want to add a "pinned" boolean to every note. If your AI drops and recreates the table, everyone’s notes vanish! Instead, you run a Migration — a safe step that alters the existing table.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'A migration is renovating a house while people still live in it, rather than bulldozing it and rebuilding from scratch.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Safe schema evolution',
          diagram: {
            title: 'Adding a Column Safely',
            nodes: [
              { id: 'bak', label: '1. Backup', sublabel: 'Snapshot DB', kind: 'database', col: 0, row: 1 },
              { id: 'mig', label: '2. Migration', sublabel: 'ADD COLUMN pinned', kind: 'server', col: 1, row: 1, highlight: 'good' },
              { id: 'app', label: '3. Deploy UI', sublabel: 'Use new field', kind: 'browser', col: 2, row: 1 },
            ],
            edges: [
              { from: 'bak', to: 'mig', label: 'Safe' },
              { from: 'mig', to: 'app', label: 'Then ship' },
            ],
            caption: 'Always migrate the database before deploying code that expects the new column.',
          },
          takeaway: 'Never let an AI run destructive commands like "DROP TABLE" or "reset database" on production.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Request non-destructive migrations',
          explanation: 'Explicitly forbid data-wiping commands when changing your schema.',
          promptText:
            'Write a non-destructive SQL migration to add a `pinned` boolean column (default false) to the `notes` table. Do NOT drop or reset existing data.',
        },
      ],
      checks: [
        {
          id: 'u2-l5-q1',
          kind: 'mcq',
          topicTag: 'Migrations',
          prompt: 'You want to add a "folder_name" field to SparkNote when users already have saved notes. What should you ask your AI for?',
          choices: [
            { id: 'a', text: 'Drop the notes table and recreate it' },
            { id: 'b', text: 'Run a non-destructive migration that adds the new column with a default value' },
            { id: 'c', text: 'Delete all users and start fresh' },
            { id: 'd', text: 'Switch from Postgres to React state' },
          ],
          correctChoiceId: 'b',
          explanation:
            'A non-destructive migration adds the column to existing rows without deleting any user data.',
        },
      ],
    },
    {
      id: 'u2-l6',
      unitId: 'unit-2',
      dayNumber: 12,
      kind: 'checkpoint',
      title: 'Unit 2 Checkpoint: Data & State',
      subtitle: 'Choose the right storage tier and protect user data.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint Briefing',
          title: 'Data decisions locked in',
          body: 'You know why React state resets on refresh, when localStorage shines, why cloud apps use Postgres, how tables link by IDs, and how migrations protect live data. Let us put it to the test.',
        },
      ],
      checks: [
        {
          id: 'u2-l6-q1',
          kind: 'mcq',
          topicTag: 'Storage Choice',
          prompt: 'A user wants to open SparkNote on their laptop and edit the same notes on their iPad. What do you need?',
          choices: [
            { id: 'a', text: 'React state' },
            { id: 'b', text: 'localStorage' },
            { id: 'c', text: 'A cloud database like Postgres' },
            { id: 'd', text: 'A faster CSS file' },
          ],
          correctChoiceId: 'c',
          explanation:
            'Only a cloud database lets multiple devices read and write the same shared data.',
        },
        {
          id: 'u2-l6-q2',
          kind: 'order',
          topicTag: 'Safe Migrations',
          prompt: 'Put these steps in the safest order when adding a new column to production:',
          correctOrder: [
            { id: '1', text: 'Take a database backup or snapshot' },
            { id: '2', text: 'Run the non-destructive ADD COLUMN migration' },
            { id: '3', text: 'Deploy the updated app code that reads the new column' },
          ],
          explanation:
            'Back up first, add the column safely, and then deploy code that uses it.',
        },
        {
          id: 'u2-l6-q3',
          kind: 'match',
          topicTag: 'Storage Tiers',
          prompt: 'Match each storage option to its best use case:',
          pairs: [
            { id: 's1', left: 'React State', right: 'Temporary UI state like an open dropdown' },
            { id: 's2', left: 'localStorage', right: 'Single-device personal app with zero backend' },
            { id: 's3', left: 'Postgres', right: 'Multi-user SaaS with accounts and cross-device sync' },
          ],
          explanation:
            'Each tier has a sweet spot: React state for UI, localStorage for solo browser tools, Postgres for multi-device apps.',
        },
      ],
    },
  ],
};
