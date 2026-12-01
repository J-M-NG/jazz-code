import type { Unit } from '../../types/curriculum';

export const unit5: Unit = {
  id: 'unit-5',
  number: 5,
  title: 'Shipping & Debugging',
  description:
    'SparkNote works on your laptop, breaks in production, and needs clean debugging habits.',
  accentColor: 'rose',
  lessons: [
    {
      id: 'u5-l1',
      unitId: 'unit-5',
      dayNumber: 25,
      kind: 'lesson',
      title: 'Static vs. Serverless vs. Always-On',
      subtitle: 'Picking Vercel, Serverless Functions, or Railway/Fly.io without overpaying.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Where should SparkNote live?',
          body: 'You finish building SparkNote and see dozens of hosting options: Vercel, Netlify, Railway, Render, Fly.io, AWS. Choosing the right tier saves you hours of setup and avoids surprise server bills.',
        },
        {
          type: 'tradeoff',
          badge: 'The Vibecoder Decision',
          title: 'Choosing your hosting style',
          options: [
            {
              name: 'Static Hosting (Vercel / Netlify / GitHub Pages)',
              whenToUse: 'Frontend-only apps (like SparkNote v1 or Jazz Code). Free, instant, zero maintenance.',
              watchOut: 'Cannot hide secret keys or run backend code.',
            },
            {
              name: 'Serverless Functions (Vercel / Netlify API routes)',
              whenToUse: 'Short API calls like /api/summarize or Stripe webhooks.',
              watchOut: 'Functions usually time out after 10–60 seconds and have no permanent local disk.',
            },
            {
              name: 'Always-On Server (Railway / Render / Fly.io)',
              whenToUse: 'Long-running background tasks, WebSockets, or SQLite on a persistent disk.',
              watchOut: 'Usually costs a few dollars/month once free tiers end.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Match architecture to your host',
          explanation: 'Tell your AI where you plan to deploy before it writes backend code.',
          promptText:
            'We are deploying SparkNote to Vercel. Keep the frontend static and put secret API calls in Vercel serverless functions under /api.',
        },
      ],
      checks: [
        {
          id: 'u5-l1-q1',
          kind: 'mcq',
          topicTag: 'Hosting',
          prompt: 'Which hosting option is best for a 100% client-side app with no secret keys?',
          choices: [
            { id: 'a', text: 'Static hosting (Vercel, Netlify, or GitHub Pages)' },
            { id: 'b', text: 'Managing three custom AWS servers' },
            { id: 'c', text: 'Running it from your laptop 24/7' },
            { id: 'd', text: 'A Redis cluster' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Static hosting is free, fast, globally distributed, and requires zero server maintenance.',
        },
      ],
    },
    {
      id: 'u5-l2',
      unitId: 'unit-5',
      dayNumber: 26,
      kind: 'lesson',
      title: 'Production Environment Variables',
      subtitle: 'Why .env on your laptop is not automatically on Vercel.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Works locally, crashes on deploy',
          body: 'SparkNote’s AI summary works great on localhost, but after you deploy, clicking Summarize fails with "Missing OPENAI_API_KEY". Because .env is in .gitignore, your hosting provider never received your keys!',
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Two separate places for secrets',
          diagram: {
            title: 'Local .env vs. Production Dashboard',
            nodes: [
              { id: 'loc', label: 'Your Laptop', sublabel: 'Reads .env file', kind: 'secret', col: 0, row: 0 },
              { id: 'git', label: 'GitHub', sublabel: 'No secrets!', kind: 'external', col: 1, row: 1 },
              { id: 'prod', label: 'Vercel / Railway', sublabel: 'Dashboard Env Vars', kind: 'server', col: 2, row: 2, highlight: 'good' },
            ],
            edges: [
              { from: 'loc', to: 'git', label: 'Code only', dashed: true },
              { from: 'git', to: 'prod', label: 'Auto-deploys' },
            ],
            caption: 'You must paste your environment variables into your host’s Settings dashboard and redeploy.',
          },
          takeaway: 'After adding a new variable to your host’s dashboard, trigger a redeploy so the live app picks it up.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Fail loudly with clear missing-key errors',
          explanation: 'Make missing environment variables obvious in logs.',
          promptText:
            'At the top of our backend API routes, check that required environment variables (OPENAI_API_KEY, DATABASE_URL) exist and log a clear error naming the missing variable if not.',
        },
      ],
      checks: [
        {
          id: 'u5-l2-q1',
          kind: 'mcq',
          topicTag: 'Environment Variables',
          context: 'You added STRIPE_SECRET_KEY to your local .env, pushed to GitHub, and deployed to Vercel. Payments fail in production.',
          prompt: 'What did you forget to do?',
          choices: [
            { id: 'a', text: 'Commit .env to GitHub' },
            { id: 'b', text: 'Add STRIPE_SECRET_KEY in Vercel’s Project Settings -> Environment Variables and redeploy' },
            { id: 'c', text: 'Rename the key to VITE_STRIPE_SECRET_KEY' },
            { id: 'd', text: 'Delete package.json' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Because .env is ignored by Git, production hosts need their own copy of your variables in their dashboard settings.',
        },
      ],
    },
    {
      id: 'u5-l3',
      unitId: 'unit-5',
      dayNumber: 27,
      kind: 'lesson',
      title: 'CORS & "Works on My Machine"',
      subtitle: 'Why the browser blocks cross-origin requests and how to fix it cleanly.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The dreaded red CORS error',
          body: 'You host SparkNote’s frontend on sparknote.app and its backend on api.sparknote.app. Suddenly the browser console turns red: "Blocked by CORS policy". CORS is a browser security rule that blocks Website A from reading Website B unless Website B explicitly says "I trust Website A."',
          analogy: {
            label: 'Everyday Analogy',
            text: 'CORS is a bouncer on your browser. Even if the club (your API) is open, the bouncer blocks your frontend from talking to it unless your frontend’s domain is on the guest list.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Putting your frontend on the guest list',
          diagram: {
            title: 'How CORS Approval Works',
            nodes: [
              { id: 'fe', label: 'sparknote.app', sublabel: 'Frontend Origin', kind: 'browser', col: 0, row: 1 },
              { id: 'be', label: 'api.sparknote.app', sublabel: 'Allows sparknote.app', kind: 'server', col: 2, row: 1, highlight: 'good' },
            ],
            edges: [
              { from: 'fe', to: 'be', label: 'Origin: sparknote.app' },
              { from: 'be', to: 'fe', label: 'Access-Control-Allow-Origin', dashed: true },
            ],
            caption: 'CORS headers are configured on the BACKEND server, not in React.',
          },
          takeaway: 'If your frontend and backend live on the exact same domain (like Vercel /api routes), you avoid CORS errors completely!',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Fix CORS safely',
          explanation: 'Allow only your real frontend domains, not every site on earth if using cookies.',
          promptText:
            'Configure CORS on our backend to allow requests from http://localhost:5173 and https://sparknote.app.',
          antiPattern: 'Trying to fix a CORS error by changing React fetch code: CORS headers must be sent by the backend.',
        },
      ],
      checks: [
        {
          id: 'u5-l3-q1',
          kind: 'mcq',
          topicTag: 'CORS',
          prompt: 'Where do you fix a "Blocked by CORS policy" error?',
          choices: [
            { id: 'a', text: 'In your CSS file' },
            { id: 'b', text: 'On the backend server by sending Access-Control-Allow-Origin headers for your frontend domain' },
            { id: 'c', text: 'In your DNS registrar' },
            { id: 'd', text: 'By clearing browser bookmarks' },
          ],
          correctChoiceId: 'b',
          explanation:
            'The browser enforces CORS, and only the backend server receiving the request can grant permission via response headers.',
        },
      ],
    },
    {
      id: 'u5-l4',
      unitId: 'unit-5',
      dayNumber: 28,
      kind: 'lesson',
      title: 'Logs, Network Tab & Error Tracking',
      subtitle: 'Grabbing the exact error so your AI fixes bugs in 1 prompt instead of 10.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Stop saying "It doesn’t work"',
          body: 'When SparkNote breaks, telling your AI "the save button is broken" forces it to guess wildly. Instead, open Browser DevTools -> Console & Network tab (or your host’s Server Logs) and copy the exact red error message and HTTP status.',
        },
        {
          type: 'tradeoff',
          badge: 'Where to Look First',
          title: 'The 3-step bug detective checklist',
          options: [
            {
              name: '1. Browser Console',
              whenToUse: 'Blank white screen, frozen UI, or React crash.',
              watchOut: 'Copy the top red error and file/line number.',
            },
            {
              name: '2. Browser Network Tab',
              whenToUse: 'Clicking a button does nothing or shows a spinner forever.',
              watchOut: 'Look for red 4xx/5xx requests and inspect the Response tab.',
            },
            {
              name: '3. Host Server Logs',
              whenToUse: 'Network tab shows a 500 error.',
              watchOut: 'The real stack trace lives in Vercel/Railway logs, not the browser.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'The 1-shot bug report prompt',
          explanation: 'Give your AI the exact symptom, status code, and error text.',
          promptText:
            'When I click "Save Note", POST /api/notes returns 500. Server log says: `column "pinned" does not exist`. Fix the root cause and explain why it happened.',
        },
      ],
      checks: [
        {
          id: 'u5-l4-q1',
          kind: 'match',
          topicTag: 'Debugging',
          prompt: 'Match each symptom to the best place to inspect first:',
          pairs: [
            { id: 'd1', left: 'Blank white page on load', right: 'Browser Console tab' },
            { id: 'd2', left: 'Save button fails with 404', right: 'Browser Network tab (check URL)' },
            { id: 'd3', left: 'API request returns 500', right: 'Backend / Host Server Logs' },
          ],
          explanation:
            'Console shows frontend crashes, Network shows request URLs/statuses, and Server Logs show backend crashes.',
        },
      ],
    },
    {
      id: 'u5-l5',
      unitId: 'unit-5',
      dayNumber: 29,
      kind: 'lesson',
      title: 'When to Refactor (Before AI Gets Confused)',
      subtitle: 'Why 1,500-line files make AI models hallucinate, and when to split code.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The giant App.tsx problem',
          body: 'After 20 prompts, SparkNote’s App.tsx is 1,400 lines long. Every time you ask your AI to tweak the sidebar, it accidentally breaks the note editor! Large files overload context and make AIs lose track of details.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Keeping all your clothes, dishes, and tools in one giant pile on the living room floor makes finding or fixing anything slow and messy. Drawers (small files) keep things safe.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Clean modular structure',
          diagram: {
            title: 'Splitting a Monolith File',
            nodes: [
              { id: 'big', label: 'App.tsx (1,400 lines)', sublabel: 'Hard for AI to edit', kind: 'browser', col: 0, row: 1, highlight: 'danger' },
              { id: 'c1', label: 'Sidebar.tsx', sublabel: '~120 lines', kind: 'browser', col: 2, row: 0, highlight: 'good' },
              { id: 'c2', label: 'NoteEditor.tsx', sublabel: '~150 lines', kind: 'browser', col: 2, row: 1, highlight: 'good' },
              { id: 'c3', label: 'apiClient.ts', sublabel: '~80 lines', kind: 'server', col: 2, row: 2, highlight: 'good' },
            ],
            edges: [
              { from: 'big', to: 'c1', label: 'Split' },
              { from: 'big', to: 'c2', label: 'Split' },
              { from: 'big', to: 'c3', label: 'Split' },
            ],
            caption: 'Small, focused files (~100–250 lines) help your AI make surgical edits without regressions.',
          },
          takeaway: 'When a file passes ~300–400 lines, ask your AI to split it into focused components before adding new features.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Refactor without changing behaviour',
          explanation: 'Tell your AI to keep features identical while splitting.',
          promptText:
            'App.tsx is getting too large. Refactor it by extracting Sidebar, NoteEditor, and SettingsModal into separate files under src/components/ without changing any visual behaviour.',
        },
      ],
      checks: [
        {
          id: 'u5-l5-q1',
          kind: 'mcq',
          topicTag: 'Code Organization',
          prompt: 'Why should you ask your AI to split a 1,500-line file into smaller components?',
          choices: [
            { id: 'a', text: 'Browsers refuse to run files over 500 lines' },
            { id: 'b', text: 'Smaller, focused files reduce AI mistakes and keep unrelated features from breaking' },
            { id: 'c', text: 'It doubles your database speed' },
            { id: 'd', text: 'GitHub charges per line of code' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Focused files let your AI read and edit one concern at a time without accidentally breaking other parts of the app.',
        },
      ],
    },
    {
      id: 'u5-l6',
      unitId: 'unit-5',
      dayNumber: 30,
      kind: 'checkpoint',
      title: 'Unit 5 Checkpoint: Shipping & Debugging',
      subtitle: 'Hosting, prod env vars, CORS, logs, and clean refactoring.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint Briefing',
          title: 'Production-ready habits',
          body: 'You can now pick the right hosting model, configure production secrets, diagnose CORS, pull exact errors from DevTools/logs, and keep your codebase tidy.',
        },
      ],
      checks: [
        {
          id: 'u5-l6-q1',
          kind: 'mcq',
          topicTag: 'Hosting Tradeoffs',
          prompt: 'You need an app that runs a persistent WebSocket server and writes to a local SQLite file on disk. Which host fits best?',
          choices: [
            { id: 'a', text: 'GitHub Pages' },
            { id: 'b', text: 'An always-on server like Railway, Render, or Fly.io with a persistent volume' },
            { id: 'c', text: 'Static Vercel hosting only' },
            { id: 'd', text: 'Browser localStorage' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Always-on servers support persistent connections and disks, unlike static hosts or short-lived serverless functions.',
        },
        {
          id: 'u5-l6-q2',
          kind: 'order',
          topicTag: 'Debugging Workflow',
          prompt: 'Order the fastest workflow to fix a broken button in production:',
          correctOrder: [
            { id: '1', text: 'Open Browser DevTools Console & Network tab and reproduce the bug' },
            { id: '2', text: 'Check server logs if the Network tab shows a 500 error' },
            { id: '3', text: 'Paste the exact error message and status code into your AI' },
          ],
          explanation:
            'Exact error messages from DevTools and server logs turn 10-prompt guessing games into 1-prompt fixes.',
        },
        {
          id: 'u5-l6-q3',
          kind: 'mcq',
          topicTag: 'CORS',
          prompt: 'What is the easiest way to avoid CORS errors altogether on a new project?',
          choices: [
            { id: 'a', text: 'Serve your frontend and /api backend routes from the same domain' },
            { id: 'b', text: 'Disable HTTPS' },
            { id: 'c', text: 'Put all backend code inside React' },
            { id: 'd', text: 'Rename your project' },
          ],
          correctChoiceId: 'a',
          explanation:
            'Same-origin requests (same domain) never trigger CORS checks in the browser.',
        },
      ],
    },
  ],
};
