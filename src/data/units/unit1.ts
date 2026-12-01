import type { Unit } from '../../types/curriculum';

export const unit1: Unit = {
  id: 'unit-1',
  number: 1,
  title: 'How Apps Actually Work',
  description:
    'You vibecode the first version of SparkNote on your laptop and put it on the real internet.',
  accentColor: 'emerald',
  lessons: [
    {
      id: 'u1-l1',
      unitId: 'unit-1',
      dayNumber: 1,
      kind: 'lesson',
      title: 'The 3-Box Mental Model',
      subtitle: 'Frontend, Backend, and Database — and when you can skip two of them.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Your first weekend build',
          body: 'You open your AI coding tool and ask it to build SparkNote, a clean notes app. Before writing a single feature, it helps to picture every web app as three boxes: the Frontend (what users see), the Backend (the private kitchen), and the Database (the filing cabinet).',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Think of a restaurant: the dining room is the Frontend, the kitchen is the Backend, and the walk-in pantry is the Database. Customers never walk into the pantry themselves.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'The 3 boxes in action',
          diagram: {
            title: 'Basic Web App Architecture',
            nodes: [
              { id: 'fe', label: 'Frontend', sublabel: 'Browser UI', kind: 'browser', col: 0, row: 1, highlight: 'good' },
              { id: 'be', label: 'Backend', sublabel: 'Server Logic', kind: 'server', col: 1, row: 1 },
              { id: 'db', label: 'Database', sublabel: 'Saved Data', kind: 'database', col: 2, row: 1 },
            ],
            edges: [
              { from: 'fe', to: 'be', label: 'Request' },
              { from: 'be', to: 'db', label: 'Query' },
            ],
            caption: 'For a personal solo tool, SparkNote can start as just the Frontend box.',
          },
          takeaway: 'You do not always need all three boxes on day one. Starting frontend-only keeps SparkNote simple and free to host.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Keep v1 frontend-only',
          explanation: 'Stop your AI from over-engineering a server and database before you even validate your idea.',
          promptText:
            'Build SparkNote v1 as a frontend-only React app with no backend or database yet. Save notes in browser localStorage so I can test the UI immediately.',
          antiPattern: 'Asking for "a full-stack app with auth and Postgres" when you only want a personal prototype.',
        },
      ],
      checks: [
        {
          id: 'u1-l1-q1',
          kind: 'mcq',
          topicTag: '3-Box Model',
          context: 'You are building SparkNote v1 just for yourself to jot down ideas on your laptop.',
          prompt: 'Which setup is the smartest starting point?',
          choices: [
            { id: 'a', text: 'Frontend-only app using browser storage' },
            { id: 'b', text: 'Frontend + Backend + Postgres + Redis cache' },
            { id: 'c', text: 'Database-only with no user interface' },
            { id: 'd', text: 'Three separate backends for future scale' },
          ],
          correctChoiceId: 'a',
          explanation:
            'A frontend-only app is fast to build, free to host, and has zero server setup. You can add a backend later when you need accounts or shared data.',
        },
      ],
    },
    {
      id: 'u1-l2',
      unitId: 'unit-1',
      dayNumber: 2,
      kind: 'lesson',
      title: 'Localhost vs. The Real Internet',
      subtitle: 'Why localhost:3000 only works on your laptop, and what deploying moves.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The link that broke for your friend',
          body: 'SparkNote looks great on your screen at http://localhost:5173. You text that exact link to a friend to show it off, and they get an error. That is because "localhost" literally means "this exact computer right here."',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Telling someone to visit "localhost" is like telling them "come to my kitchen." It only works if they are already standing inside your house.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'What deploying actually does',
          diagram: {
            title: 'Laptop vs. Public Hosting',
            nodes: [
              { id: 'lap', label: 'Your Laptop', sublabel: 'localhost:5173', kind: 'browser', col: 0, row: 0 },
              { id: 'host', label: 'Cloud Host', sublabel: 'Vercel / Netlify', kind: 'cdn', col: 2, row: 0, highlight: 'good' },
              { id: 'friend', label: "Friend's Phone", sublabel: 'sparknote.app', kind: 'user', col: 2, row: 2 },
            ],
            edges: [
              { from: 'lap', to: 'host', label: 'Deploy (dist/)', dashed: true },
              { from: 'friend', to: 'host', label: 'Visits URL' },
            ],
            caption: 'Deploying copies your built files to a computer that stays online 24/7.',
          },
          takeaway: 'When you close your laptop, localhost stops. A hosting provider keeps a copy running around the clock.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Prepare SparkNote for deployment',
          explanation: 'Ask your AI to verify the production build before you upload.',
          promptText:
            'Run the production build command and make sure all asset paths work on static hosting like Vercel or Netlify without hardcoding localhost.',
          antiPattern: 'Leaving http://localhost:3000 hardcoded inside your fetch calls.',
        },
      ],
      checks: [
        {
          id: 'u1-l2-q1',
          kind: 'mcq',
          topicTag: 'Deployment',
          prompt: 'Why can your friend not open http://localhost:5173 on their phone?',
          choices: [
            { id: 'a', text: 'Port 5173 is blocked on mobile phones' },
            { id: 'b', text: 'localhost always points to the device making the request, not your laptop' },
            { id: 'c', text: 'Phones cannot run JavaScript' },
            { id: 'd', text: 'You forgot to add https://' },
          ],
          correctChoiceId: 'b',
          explanation:
            'localhost is a private loopback address that means "this machine". Your friend needs a public URL hosted on a server.',
        },
      ],
    },
    {
      id: 'u1-l3',
      unitId: 'unit-1',
      dayNumber: 3,
      kind: 'lesson',
      title: 'Finding Your App: Domains & DNS',
      subtitle: 'How typing sparknote.app finds the right server.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'From ugly numbers to a real name',
          body: 'Every computer on the internet has a numeric street address called an IP address, like 76.76.21.21. Nobody wants to memorize numbers, so you buy sparknote.app and connect it using DNS (Domain Name System).',
          analogy: {
            label: 'Everyday Analogy',
            text: 'DNS is your phone Contacts app. You tap "Mom" (sparknote.app), and your phone dials her actual number (76.76.21.21).',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'The DNS lookup',
          diagram: {
            title: 'How a Domain Resolves',
            nodes: [
              { id: 'usr', label: 'Browser', sublabel: 'sparknote.app', kind: 'browser', col: 0, row: 1 },
              { id: 'dns', label: 'DNS Resolver', sublabel: 'Phonebook', kind: 'external', col: 1, row: 0, highlight: 'accent' },
              { id: 'srv', label: 'Host Server', sublabel: '76.76.21.21', kind: 'server', col: 2, row: 1, highlight: 'good' },
            ],
            edges: [
              { from: 'usr', to: 'dns', label: 'Where is it?' },
              { from: 'dns', to: 'usr', label: '76.76.21.21', dashed: true },
              { from: 'usr', to: 'srv', label: 'Load app' },
            ],
            caption: 'DNS translates the human name into an IP address before loading your app.',
          },
          takeaway: 'DNS changes can take a few minutes to propagate worldwide, so do not panic if a brand-new domain does not work for 10 minutes.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Walk through DNS records',
          explanation: 'When connecting a custom domain, ask your AI for exact DNS record values.',
          promptText:
            'I bought sparknote.app on Namecheap and want to point it to my Vercel project. List the exact A and CNAME records I should add.',
        },
      ],
      checks: [
        {
          id: 'u1-l3-q1',
          kind: 'order',
          topicTag: 'DNS',
          prompt: 'Put the steps of visiting sparknote.app in the correct order:',
          correctOrder: [
            { id: '1', text: 'User types sparknote.app into the browser' },
            { id: '2', text: 'Browser asks DNS for the server IP address' },
            { id: '3', text: 'DNS returns the IP address (e.g. 76.76.21.21)' },
            { id: '4', text: 'Browser connects to that IP and loads SparkNote' },
          ],
          explanation:
            'The browser cannot connect to a server until DNS translates the domain name into an IP address.',
        },
      ],
    },
    {
      id: 'u1-l4',
      unitId: 'unit-1',
      dayNumber: 4,
      kind: 'lesson',
      title: 'HTTP: How Apps Talk',
      subtitle: 'Requests, responses, GET vs. POST, and status codes 200, 404, 500.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Reading error numbers without fear',
          body: 'When SparkNote fetches a page or saves a note, the browser sends an HTTP Request and gets back an HTTP Response with a 3-digit status code. Knowing 200 (OK), 404 (Not Found), and 500 (Server Crashed) tells you immediately where a bug lives.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'GET is asking a librarian for a book. POST is handing the librarian a form to file. A 404 means the book is not on the shelf; a 500 means the library printer jammed.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'Status Code Cheat Sheet',
          title: 'What the numbers mean',
          options: [
            {
              name: '200 / 201 (Success)',
              whenToUse: 'Everything worked as expected.',
              watchOut: 'A 200 can still contain an empty list if your database has no rows yet.',
            },
            {
              name: '404 (Not Found)',
              whenToUse: 'Wrong URL, typo in route, or missing file.',
              watchOut: 'Check the exact URL path and spelling first.',
            },
            {
              name: '500 (Server Error)',
              whenToUse: 'Your backend code crashed.',
              watchOut: 'Browser DevTools will only say 500; check your server logs for the real reason.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Debug by status code',
          explanation: 'Always include the HTTP status code when pasting an error into your AI chat.',
          promptText:
            'My POST request to /api/notes returned HTTP 500. Help me add clear try/catch error logging on the server route so I can see what failed.',
        },
      ],
      checks: [
        {
          id: 'u1-l4-q1',
          kind: 'match',
          topicTag: 'HTTP',
          prompt: 'Match each HTTP status code or method to what it means:',
          pairs: [
            { id: 'p1', left: 'GET', right: 'Fetch or read data' },
            { id: 'p2', left: 'POST', right: 'Send new data to create something' },
            { id: 'p3', left: '404', right: 'The requested URL or item does not exist' },
            { id: 'p4', left: '500', right: 'The server crashed while handling the request' },
          ],
          explanation:
            'GET reads, POST creates, 404 means missing resource, and 500 means a backend crash.',
        },
      ],
    },
    {
      id: 'u1-l5',
      unitId: 'unit-1',
      dayNumber: 5,
      kind: 'incident',
      title: 'Incident: SparkNote Won\'t Load',
      subtitle: 'You deployed SparkNote, clicked the link, and got a 404 page.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Production Incident',
          title: 'Blank page after deploy',
          body: 'You deployed SparkNote to static hosting. The home page loads, but when you refresh /notes/123, you get a 404 Not Found error. Why did it work on localhost and break in production?',
        },
        {
          type: 'diagram',
          badge: 'Root Cause',
          title: 'Single-Page App routing trap',
          diagram: {
            title: 'Why /notes/123 Returns 404',
            nodes: [
              { id: 'usr', label: 'Browser', sublabel: 'GET /notes/123', kind: 'browser', col: 0, row: 1 },
              { id: 'host', label: 'Static Host', sublabel: 'Looks for file', kind: 'cdn', col: 2, row: 1, highlight: 'danger' },
            ],
            edges: [
              { from: 'usr', to: 'host', label: 'Refresh /notes/123', danger: true },
            ],
            caption: 'The host looks for a folder named /notes/123 instead of handing index.html to React.',
          },
          takeaway: 'Static hosts need a rewrite rule sending unknown paths back to index.html, OR use hash/state navigation.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Fix SPA 404s on refresh',
          explanation: 'Tell your AI to add a fallback rewrite rule for your host.',
          promptText:
            'Refreshing sub-routes on my deployed Vite React app returns 404. Add a vercel.json (or _redirects) rewrite so all routes serve index.html.',
        },
      ],
      checks: [
        {
          id: 'u1-l5-q1',
          kind: 'mcq',
          topicTag: 'Deployment Debugging',
          context: 'SparkNote loads at sparknote.app, but refreshing sparknote.app/settings gives a 404.',
          prompt: 'What is the most likely cause?',
          choices: [
            { id: 'a', text: 'Your domain expired' },
            { id: 'b', text: 'The static host is looking for a literal /settings file instead of serving index.html' },
            { id: 'c', text: 'React does not support settings pages' },
            { id: 'd', text: 'Your CSS failed to load' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Single-page apps handle routes in JavaScript inside index.html. The static host must be configured to serve index.html for all routes.',
        },
      ],
    },
    {
      id: 'u1-l6',
      unitId: 'unit-1',
      dayNumber: 6,
      kind: 'checkpoint',
      title: 'Unit 1 Checkpoint: App Anatomy',
      subtitle: 'Prove you have mastered the 3-box model, DNS, and HTTP.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint Briefing',
          title: 'Ready to ship SparkNote v1',
          body: 'You now understand the three boxes of a web app, why localhost stays on your laptop, how DNS finds your host, and what HTTP status codes mean. Let us test your instincts with three quick scenarios.',
        },
      ],
      checks: [
        {
          id: 'u1-l6-q1',
          kind: 'match',
          topicTag: '3-Box Model',
          prompt: 'Match each SparkNote piece to its box in the 3-box model:',
          pairs: [
            { id: 'm1', left: 'The note editor buttons and layout', right: 'Frontend' },
            { id: 'm2', left: 'The secret AI summary endpoint', right: 'Backend' },
            { id: 'm3', left: 'The permanent table of saved notes', right: 'Database' },
          ],
          explanation:
            'UI lives in the Frontend, private logic lives in the Backend, and permanent records live in the Database.',
        },
        {
          id: 'u1-l6-q2',
          kind: 'order',
          topicTag: 'Request Lifecycle',
          prompt: 'Order what happens when a user opens SparkNote on a custom domain:',
          correctOrder: [
            { id: 'o1', text: 'Browser asks DNS for sparknote.app IP' },
            { id: 'o2', text: 'Browser sends an HTTP GET request to the host' },
            { id: 'o3', text: 'Host replies with 200 OK and index.html' },
            { id: 'o4', text: 'React renders the SparkNote UI on screen' },
          ],
          explanation:
            'DNS resolves the address first, then HTTP fetches the HTML, and finally the browser renders the UI.',
        },
        {
          id: 'u1-l6-q3',
          kind: 'mcq',
          topicTag: 'HTTP Status',
          prompt: 'You click "Save Note" and Network DevTools shows a red 500 error. Where should you look next?',
          choices: [
            { id: 'a', text: 'Your CSS stylesheet' },
            { id: 'b', text: 'Your DNS registrar settings' },
            { id: 'c', text: 'Your backend server logs' },
            { id: 'd', text: 'Your browser bookmarks' },
          ],
          correctChoiceId: 'c',
          explanation:
            'A 500 error means the backend crashed. The server logs hold the exact error message to paste into your AI.',
        },
      ],
    },
  ],
};
