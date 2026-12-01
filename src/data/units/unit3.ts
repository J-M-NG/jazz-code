import type { Unit } from '../../types/curriculum';

export const unit3: Unit = {
  id: 'unit-3',
  number: 3,
  title: 'Secrets, Auth & Security',
  description:
    'You add AI summaries and user accounts to SparkNote — and learn how not to get hacked.',
  accentColor: 'violet',
  lessons: [
    {
      id: 'u3-l1',
      unitId: 'unit-3',
      dayNumber: 13,
      kind: 'lesson',
      title: 'What Are API Keys & .env Files?',
      subtitle: 'House keys vs. public address, and why .env stays off GitHub.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Adding AI summaries',
          body: 'To summarize notes, SparkNote needs an OpenAI or Anthropic API key. That key is tied to your credit card. You store it in a hidden file called .env on your computer and list .env inside .gitignore so GitHub never uploads it.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Your domain name is your street address (public). Your API key is your house key and credit card PIN (strictly private).',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Where .env belongs',
          diagram: {
            title: 'Protecting Your Secrets',
            nodes: [
              { id: 'env', label: '.env file', sublabel: 'OPENAI_API_KEY=...', kind: 'secret', col: 0, row: 1, highlight: 'accent' },
              { id: 'git', label: 'Git / GitHub', sublabel: 'Code only', kind: 'external', col: 2, row: 0 },
              { id: 'ign', label: '.gitignore', sublabel: 'Blocks .env', kind: 'server', col: 1, row: 0, highlight: 'good' },
            ],
            edges: [
              { from: 'env', to: 'ign', label: 'Ignored' },
              { from: 'ign', to: 'git', label: 'Blocked!', danger: true, dashed: true },
            ],
            caption: '.gitignore tells Git to never upload your .env file to GitHub.',
          },
          takeaway: 'Always check that .env is inside .gitignore before your very first git push.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Set up safe environment files',
          explanation: 'Have your AI create a safe template file without real secrets.',
          promptText:
            'Make sure .env is in .gitignore, and create a .env.example file with placeholder names (no real keys) so I know which variables are needed.',
        },
      ],
      checks: [
        {
          id: 'u3-l1-q1',
          kind: 'mcq',
          topicTag: 'Secrets',
          prompt: 'Why do developers create a .env.example file instead of committing .env to GitHub?',
          choices: [
            { id: 'a', text: 'GitHub cannot read .env files' },
            { id: 'b', text: '.env.example documents the needed key names without exposing your real secret keys' },
            { id: 'c', text: '.env files are too large for GitHub' },
            { id: 'd', text: 'OpenAI requires .env.example to work' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Bots scan public GitHub repos every second for leaked keys. .env.example shares the structure safely without real secrets.',
        },
      ],
    },
    {
      id: 'u3-l2',
      unitId: 'unit-3',
      dayNumber: 14,
      kind: 'lesson',
      title: 'Never Put Secrets in the Frontend',
      subtitle: 'Why anything in browser code is visible to anyone with DevTools.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The "VITE_OPENAI_KEY" trap',
          body: 'You ask your AI to call OpenAI directly from React. It puts your key in VITE_OPENAI_API_KEY. Danger! Any variable bundled into the frontend is sent to every visitor’s browser. Anyone can open DevTools -> Network and steal your key in 5 seconds.',
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'The right way to call AI APIs',
          diagram: {
            title: 'Hide Secrets Behind a Backend Route',
            nodes: [
              { id: 'fe', label: 'Frontend', sublabel: 'No keys here', kind: 'browser', col: 0, row: 1 },
              { id: 'be', label: 'Backend Route', sublabel: '/api/summarize', kind: 'server', col: 1, row: 1, highlight: 'good' },
              { id: 'ai', label: 'AI Provider', sublabel: 'OpenAI / Claude', kind: 'ai', col: 2, row: 1 },
            ],
            edges: [
              { from: 'fe', to: 'be', label: 'Note text' },
              { from: 'be', to: 'ai', label: 'Secret Key + Text' },
            ],
            caption: 'Only your backend server touches the secret API key.',
          },
          takeaway: 'Variables prefixed with VITE_ or NEXT_PUBLIC_ are public to the world. Never put secret keys in them.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Move API calls to a server route',
          explanation: 'Keep your secret keys strictly on the server.',
          promptText:
            'Do NOT call the OpenAI API from the browser or use a VITE_ prefix for the key. Create a backend API route /api/summarize that reads process.env.OPENAI_API_KEY on the server.',
          antiPattern: 'Using dangerouslyAllowBrowser: true in the OpenAI SDK.',
        },
      ],
      checks: [
        {
          id: 'u3-l2-q1',
          kind: 'mcq',
          topicTag: 'Frontend vs. Backend',
          prompt: 'Why is putting your Stripe or OpenAI secret key in a VITE_ environment variable dangerous?',
          choices: [
            { id: 'a', text: 'Vite variables are slower than normal variables' },
            { id: 'b', text: 'Vite embeds VITE_ variables directly into the public browser JavaScript anyone can inspect' },
            { id: 'c', text: 'It breaks dark mode' },
            { id: 'd', text: 'It only works on Windows' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Anything shipped to the browser is public. Secret keys must stay on a backend server or serverless function.',
        },
      ],
    },
    {
      id: 'u3-l3',
      unitId: 'unit-3',
      dayNumber: 15,
      kind: 'lesson',
      title: 'Auth 101: Login, Sessions & OAuth',
      subtitle: 'Why you should never roll your own password system.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Don’t build a vault from scratch',
          body: 'SparkNote needs user accounts. Storing passwords safely requires hashing, salting, password resets, email verification, and session cookies. One tiny bug leaks user passwords. Instead, use an Auth provider like Supabase Auth, Clerk, or Google OAuth.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Using OAuth ("Continue with Google") is like checking IDs with a trusted passport rather than printing your own ID cards.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'The Vibecoder Decision',
          title: 'Choosing an Auth approach',
          options: [
            {
              name: 'Managed Auth (Clerk / Supabase Auth / Google OAuth)',
              whenToUse: 'Almost every app that needs user logins.',
              watchOut: 'Make sure your redirect URLs include both localhost and your production domain.',
            },
            {
              name: 'Custom Email + Password from scratch',
              whenToUse: 'Almost never for a vibecoded app.',
              watchOut: 'High risk of storing plain-text passwords or broken session tokens.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Use managed auth',
          explanation: 'Steer your AI away from hand-rolling password tables.',
          promptText:
            'Use Supabase Auth (with Google OAuth and Magic Link) for SparkNote login instead of building custom password hashing.',
        },
      ],
      checks: [
        {
          id: 'u3-l3-q1',
          kind: 'mcq',
          topicTag: 'Authentication',
          prompt: 'What is the safest way for a solo vibecoder to add login to SparkNote?',
          choices: [
            { id: 'a', text: 'Store passwords in plain text in a users table' },
            { id: 'b', text: 'Use a managed auth provider like Supabase Auth or Clerk' },
            { id: 'c', text: 'Save the user’s password in localStorage' },
            { id: 'd', text: 'Ask users to type their email without verifying it' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Managed auth providers handle hashing, tokens, and OAuth securely so you do not have to maintain security-critical code.',
        },
      ],
    },
    {
      id: 'u3-l4',
      unitId: 'unit-3',
      dayNumber: 16,
      kind: 'lesson',
      title: 'Authorization & Row-Level Security',
      subtitle: 'Who are you? vs. Are you allowed to read THIS note?',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The sneaky URL change',
          body: 'Alice logs into SparkNote (Authentication). She notices her note URL is /notes/42, so she changes it to /notes/43 — and sees Bob’s private note! Your app checked IF she was logged in, but forgot to check IF she owned note 43 (Authorization).',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Authentication is the hotel front desk checking your ID to give you a keycard. Authorization is the door lock making sure your keycard only opens YOUR room, not Room 43.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Enforcing ownership on every query',
          diagram: {
            title: 'Authentication vs. Authorization',
            nodes: [
              { id: 'u', label: 'Alice (id: 7)', sublabel: 'Logged in', kind: 'user', col: 0, row: 1 },
              { id: 'api', label: 'Backend / RLS', sublabel: 'Checks user_id == 7', kind: 'server', col: 1, row: 1, highlight: 'good' },
              { id: 'db', label: 'Note #43', sublabel: 'Owner: Bob (id: 9)', kind: 'database', col: 2, row: 1, highlight: 'danger' },
            ],
            edges: [
              { from: 'u', to: 'api', label: 'GET Note 43' },
              { from: 'api', to: 'db', label: 'Blocked!', danger: true, dashed: true },
            ],
            caption: 'Row-Level Security (RLS) or backend ownership checks block access to other users’ rows.',
          },
          takeaway: 'Every query for private data must filter by the logged-in user’s ID on the server or database (RLS).',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Enforce ownership checks',
          explanation: 'Never trust a user_id sent from the frontend; get it from the verified session.',
          promptText:
            'Enable Row-Level Security (RLS) on the notes table so users can only SELECT, INSERT, UPDATE, and DELETE rows where user_id equals auth.uid().',
        },
      ],
      checks: [
        {
          id: 'u3-l4-q1',
          kind: 'mcq',
          topicTag: 'Authorization',
          context: 'A logged-in user can view another user’s private note by guessing its ID in the URL.',
          prompt: 'Which security layer is missing?',
          choices: [
            { id: 'a', text: 'Authorization (checking that the logged-in user owns that specific note)' },
            { id: 'b', text: 'DNS resolution' },
            { id: 'c', text: 'Dark mode' },
            { id: 'd', text: 'A CDN' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Authentication proves who you are; Authorization proves you are allowed to access that specific resource.',
        },
      ],
    },
    {
      id: 'u3-l5',
      unitId: 'unit-3',
      dayNumber: 17,
      kind: 'incident',
      title: 'Incident: Leaked OpenAI Key',
      subtitle: 'You pushed .env to a public GitHub repo and got a security alert.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Production Incident',
          title: 'The midnight GitGuardian alert',
          body: 'You accidentally committed .env to a public GitHub repo. Two minutes later, you get an email saying your OpenAI key was exposed. Deleting the file in a new commit is NOT enough — Git history still holds the old commit!',
        },
        {
          type: 'diagram',
          badge: 'Emergency Response',
          title: 'Why deleting the file is not enough',
          diagram: {
            title: 'Leaked Key Incident Flow',
            nodes: [
              { id: 'gh', label: 'Public GitHub', sublabel: 'Old commit has key', kind: 'external', col: 0, row: 1, highlight: 'danger' },
              { id: 'rev', label: '1. Revoke Key', sublabel: 'Kill old key now', kind: 'secret', col: 1, row: 1, highlight: 'good' },
              { id: 'rot', label: '2. New Key', sublabel: 'Put in .env + ignore', kind: 'server', col: 2, row: 1, highlight: 'good' },
            ],
            edges: [
              { from: 'gh', to: 'rev', label: 'Exposed!' },
              { from: 'rev', to: 'rot', label: 'Replace' },
            ],
            caption: 'Revoking the leaked key immediately stops attackers from spending your money.',
          },
          takeaway: 'Step 1 is ALWAYS revoke/delete the leaked key in your provider dashboard. Then generate a new one and fix .gitignore.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Clean up .gitignore',
          explanation: 'After revoking the key yourself, have your AI untrack .env.',
          promptText:
            'Add .env to .gitignore and run `git rm --cached .env` so Git stops tracking it without deleting my local file.',
        },
      ],
      checks: [
        {
          id: 'u3-l5-q1',
          kind: 'order',
          topicTag: 'Incident Response',
          prompt: 'You accidentally pushed your .env file with a live API key to a public GitHub repo. Order your emergency steps:',
          correctOrder: [
            { id: '1', text: 'Revoke / delete the exposed key in the provider dashboard immediately' },
            { id: '2', text: 'Generate a brand-new API key' },
            { id: '3', text: 'Add .env to .gitignore and untrack it from Git' },
            { id: '4', text: 'Save the new key in your local .env and host dashboard' },
          ],
          explanation:
            'Always revoke the exposed key first because bots scrape GitHub in seconds. Fixing Git alone leaves the old key active.',
        },
      ],
    },
    {
      id: 'u3-l6',
      unitId: 'unit-3',
      dayNumber: 18,
      kind: 'checkpoint',
      title: 'Unit 3 Checkpoint: Secrets & Security',
      subtitle: 'Lock down keys, logins, and user permissions.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint Briefing',
          title: 'Security fundamentals',
          body: 'You know how .env and .gitignore protect secrets, why secret keys belong on the backend, why managed auth beats custom passwords, and how authorization protects each user’s data.',
        },
      ],
      checks: [
        {
          id: 'u3-l6-q1',
          kind: 'mcq',
          topicTag: 'Secrets',
          prompt: 'Where should your OpenAI API key live in a production web app?',
          choices: [
            { id: 'a', text: 'Inside src/App.tsx' },
            { id: 'b', text: 'In a VITE_ environment variable' },
            { id: 'c', text: 'In your hosting provider’s server-side environment variables, read only by backend routes' },
            { id: 'd', text: 'In README.md' },
          ],
          correctChoiceId: 'c',
          explanation:
            'Only backend routes should read secret environment variables so they never reach the user’s browser.',
        },
        {
          id: 'u3-l6-q2',
          kind: 'match',
          topicTag: 'Security Concepts',
          prompt: 'Match each security term to its job:',
          pairs: [
            { id: 'sec1', left: 'Authentication', right: 'Verifying who the user is (login)' },
            { id: 'sec2', left: 'Authorization (RLS)', right: 'Checking if this user owns this specific note' },
            { id: 'sec3', left: '.gitignore', right: 'Preventing .env secrets from being pushed to GitHub' },
          ],
          explanation:
            'Authentication = identity, Authorization = permissions, .gitignore = keeping local secrets out of Git.',
        },
        {
          id: 'u3-l6-q3',
          kind: 'mcq',
          topicTag: 'Incident Response',
          prompt: 'If you accidentally commit a secret key to a public repo, why is just deleting the file in a new commit not enough?',
          choices: [
            { id: 'a', text: 'GitHub does not allow deleting files' },
            { id: 'b', text: 'The key is still visible in earlier Git commits, so you must revoke it' },
            { id: 'c', text: 'Deleting the file deletes your local .env' },
            { id: 'd', text: 'OpenAI blocks your account forever' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Git preserves history, so anyone can view past commits. Revoking the key immediately is mandatory.',
        },
      ],
    },
  ],
};
