import type { Unit } from '../../types/curriculum';

export const unit4: Unit = {
  id: 'unit-4',
  number: 4,
  title: 'APIs, AI & External Services',
  description:
    'SparkNote connects to an LLM API for smart summaries and Stripe for paid plans.',
  accentColor: 'amber',
  lessons: [
    {
      id: 'u4-l1',
      unitId: 'unit-4',
      dayNumber: 19,
      kind: 'lesson',
      title: 'REST APIs & JSON',
      subtitle: 'How SparkNote talks to external services using structured JSON envelopes.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Speaking the universal language',
          body: 'When SparkNote asks OpenAI to summarize a note or Stripe to create a checkout link, they do not send messy paragraphs — they send JSON: tidy key-value pairs inside curly braces like { "title": "Meeting", "summary": "..." }.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'JSON is a standardized shipping label. No matter which company receives the box, they know exactly where to read "To", "From", and "Weight".',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Requesting an AI summary',
          diagram: {
            title: 'JSON Over REST API',
            nodes: [
              { id: 'be', label: 'SparkNote API', sublabel: 'POST /summarize', kind: 'server', col: 0, row: 1 },
              { id: 'ai', label: 'LLM API', sublabel: 'Returns JSON', kind: 'ai', col: 2, row: 1, highlight: 'accent' },
            ],
            edges: [
              { from: 'be', to: 'ai', label: '{ text: "..." }' },
              { from: 'ai', to: 'be', label: '{ summary: "..." }', dashed: true },
            ],
            caption: 'Structured JSON makes it easy for your frontend to display the exact fields you want.',
          },
          takeaway: 'When you want an AI response to fit into cards or tags in your UI, ask for Structured JSON output.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Request structured JSON from the LLM',
          explanation: 'Prevent unpredictable paragraphs when your UI expects specific fields.',
          promptText:
            'Update /api/summarize to request JSON mode from the LLM returning { "summary": string, "actionItems": string[] }, and validate the shape before sending it to the frontend.',
        },
      ],
      checks: [
        {
          id: 'u4-l1-q1',
          kind: 'mcq',
          topicTag: 'APIs & JSON',
          prompt: 'Why is JSON the standard format for APIs?',
          choices: [
            { id: 'a', text: 'It only works with JavaScript' },
            { id: 'b', text: 'It is lightweight, human-readable, and every language can parse key-value pairs easily' },
            { id: 'c', text: 'It encrypts your API key automatically' },
            { id: 'd', text: 'It makes images load faster' },
          ],
          correctChoiceId: 'b',
          explanation:
            'JSON gives both humans and code a predictable key-value structure to exchange data across any language.',
        },
      ],
    },
    {
      id: 'u4-l2',
      unitId: 'unit-4',
      dayNumber: 20,
      kind: 'lesson',
      title: "Webhooks: Don't Call Us, We'll Call You",
      subtitle: 'How Stripe tells SparkNote a payment succeeded without polling.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Upgrading a user to Pro',
          body: 'A user clicks "Upgrade to SparkNote Pro" and pays on Stripe’s checkout page. How does your database know they paid? Instead of your app asking Stripe every 2 seconds ("Did they pay yet?"), Stripe sends a Webhook — an automatic POST request to your backend.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Polling is calling the pizza shop every 30 seconds to ask "Is it ready?". A webhook is giving them your number so they text you the moment it comes out of the oven.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Stripe webhook flow',
          diagram: {
            title: 'How Payments Unlock Pro Features',
            nodes: [
              { id: 'usr', label: 'User', sublabel: 'Pays on Stripe', kind: 'user', col: 0, row: 0 },
              { id: 'str', label: 'Stripe', sublabel: 'Payment OK', kind: 'external', col: 1, row: 0, highlight: 'accent' },
              { id: 'wh', label: 'Your Webhook', sublabel: '/api/stripe-webhook', kind: 'server', col: 2, row: 1, highlight: 'good' },
              { id: 'db', label: 'Postgres', sublabel: 'plan = "pro"', kind: 'database', col: 2, row: 2, highlight: 'good' },
            ],
            edges: [
              { from: 'usr', to: 'str', label: 'Card' },
              { from: 'str', to: 'wh', label: 'POST event' },
              { from: 'wh', to: 'db', label: 'Update user' },
            ],
            caption: 'Always verify the webhook signature so nobody can fake a "paid" request.',
          },
          takeaway: 'Never mark a user as "Pro" just because they visited /thank-you! Wait for the verified Stripe webhook.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Verify webhook signatures',
          explanation: 'Ensure attackers cannot spoof a fake payment webhook.',
          promptText:
            'Create a /api/webhooks/stripe route that verifies the Stripe-Signature header using STRIPE_WEBHOOK_SECRET before updating the user’s plan in Postgres.',
          antiPattern: 'Updating the user to Pro inside the frontend /success page useEffect.',
        },
      ],
      checks: [
        {
          id: 'u4-l2-q1',
          kind: 'mcq',
          topicTag: 'Webhooks',
          context: 'A clever user notices your checkout redirects to sparknote.app/success, so they type that URL directly without paying.',
          prompt: 'How do you prevent them from getting SparkNote Pro for free?',
          choices: [
            { id: 'a', text: 'Hide the /success URL' },
            { id: 'b', text: 'Only grant Pro access inside a signature-verified Stripe webhook on the backend' },
            { id: 'c', text: 'Ask the user to confirm they paid' },
            { id: 'd', text: 'Store their credit card in localStorage' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Anyone can visit a frontend URL. Only a verified server-to-server webhook from Stripe proves payment actually succeeded.',
        },
      ],
    },
    {
      id: 'u4-l3',
      unitId: 'unit-4',
      dayNumber: 21,
      kind: 'lesson',
      title: 'Streaming AI Responses',
      subtitle: 'Why waiting 12 seconds feels broken, and how streaming fixes it.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'The frozen spinner problem',
          body: 'When SparkNote summarizes a long meeting note, the AI takes 10 seconds to finish writing. If you wait for the entire answer before showing anything, users think the app froze and click "Summarize" three more times! Streaming sends words to the screen as they are generated.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Waiting for a full response is like waiting for an author to mail you a whole finished book. Streaming is watching them type live on a shared doc.',
          },
        },
        {
          type: 'tradeoff',
          badge: 'The Vibecoder Decision',
          title: 'Streaming vs. Standard JSON response',
          options: [
            {
              name: 'Streaming (Server-Sent Events)',
              whenToUse: 'Chat, long summaries, or any AI text generation taking >2 seconds.',
              watchOut: 'Harder to parse as strict JSON mid-stream; best for readable text.',
            },
            {
              name: 'Standard Request (wait for full reply)',
              whenToUse: 'Quick <1s tasks like generating 3 tags or classifying a note.',
              watchOut: 'If it takes >10s, serverless functions may time out.',
            },
          ],
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Stream tokens to the UI',
          explanation: 'Ask for streaming when generating long text.',
          promptText:
            'Stream the AI summary from /api/summarize using Server-Sent Events (or the Vercel AI SDK) so tokens appear in the note card immediately, and disable the Summarize button while streaming.',
        },
      ],
      checks: [
        {
          id: 'u4-l3-q1',
          kind: 'mcq',
          topicTag: 'Streaming',
          prompt: 'What is the biggest benefit of streaming LLM responses to the user?',
          choices: [
            { id: 'a', text: 'It makes the LLM free' },
            { id: 'b', text: 'Users see words appear in <1 second instead of staring at a frozen spinner for 10+ seconds' },
            { id: 'c', text: 'It removes the need for an API key' },
            { id: 'd', text: 'It automatically saves the text to Postgres' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Streaming dramatically improves perceived speed and prevents impatient double-clicks.',
        },
      ],
    },
    {
      id: 'u4-l4',
      unitId: 'unit-4',
      dayNumber: 22,
      kind: 'lesson',
      title: 'Rate Limits & LLM Cost Control',
      subtitle: 'Stopping one user or bug loop from burning $200 overnight.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'SparkNote Story',
          title: 'Your credit card is on the line',
          body: 'Every time someone clicks "AI Summarize" in SparkNote, OpenAI charges you a fraction of a cent. If a bot discovers your open /api/summarize endpoint and calls it 50,000 times, you pay the bill. Rate limiting caps how many requests one user can make.',
          analogy: {
            label: 'Everyday Analogy',
            text: 'Rate limiting is a "limit 2 free samples per customer" sign at a bakery so one person cannot clear out the entire tray.',
          },
        },
        {
          type: 'diagram',
          badge: 'How It Connects',
          title: 'Guarding expensive AI routes',
          diagram: {
            title: 'Auth + Rate Limit + Spend Cap',
            nodes: [
              { id: 'usr', label: 'User', sublabel: 'Clicks Summarize', kind: 'user', col: 0, row: 1 },
              { id: 'rl', label: 'Auth + Rate Limit', sublabel: 'Max 20/hour', kind: 'server', col: 1, row: 1, highlight: 'good' },
              { id: 'ai', label: 'LLM API', sublabel: 'Provider Spend Cap', kind: 'ai', col: 2, row: 1 },
            ],
            edges: [
              { from: 'usr', to: 'rl', label: 'Request' },
              { from: 'rl', to: 'ai', label: 'If under limit' },
            ],
            caption: 'Always combine per-user rate limits in your app with a hard monthly spend cap in your AI dashboard.',
          },
          takeaway: 'Set a hard monthly budget limit in OpenAI/Anthropic billing settings on day one.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Add rate limiting and input caps',
          explanation: 'Protect both request count and note length.',
          promptText:
            'Require an authenticated user on /api/summarize, limit each user to 20 summaries per day, and reject notes longer than 10,000 characters.',
        },
      ],
      checks: [
        {
          id: 'u4-l4-q1',
          kind: 'mcq',
          topicTag: 'Cost Control',
          prompt: 'Which combination best protects you from a surprise $500 AI bill?',
          choices: [
            { id: 'a', text: 'Hiding the Summarize button in CSS' },
            { id: 'b', text: 'Requiring login + per-user rate limits + a hard monthly spend cap in your AI provider dashboard' },
            { id: 'c', text: 'Using a longer domain name' },
            { id: 'd', text: 'Putting the API key in localStorage' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Defense in depth: auth + rate limits stop abuse in your app, and a provider spend cap is your ultimate financial safety net.',
        },
      ],
    },
    {
      id: 'u4-l5',
      unitId: 'unit-4',
      dayNumber: 23,
      kind: 'incident',
      title: 'Incident: Runaway AI Bill',
      subtitle: 'SparkNote’s OpenAI usage spiked 20x overnight from a single React bug.',
      estimatedMinutes: 3,
      xpReward: 25,
      cards: [
        {
          type: 'story',
          badge: 'Production Incident',
          title: 'The infinite useEffect loop',
          body: 'You wake up to a $180 OpenAI usage alert, even though only 5 people visited SparkNote yesterday! Checking the logs, one user’s browser sent 12,000 requests to /api/summarize in 10 minutes. Why? An infinite React useEffect loop kept re-triggering the fetch.',
        },
        {
          type: 'diagram',
          badge: 'Root Cause',
          title: 'The infinite retry loop',
          diagram: {
            title: 'How a Frontend Bug Burns Money',
            nodes: [
              { id: 'fx', label: 'React useEffect', sublabel: 'Updates state -> re-runs', kind: 'browser', col: 0, row: 1, highlight: 'danger' },
              { id: 'api', label: '/api/summarize', sublabel: 'No rate limit!', kind: 'server', col: 1, row: 1, highlight: 'danger' },
              { id: 'ai', label: 'OpenAI', sublabel: '$$$ per call', kind: 'ai', col: 2, row: 1 },
            ],
            edges: [
              { from: 'fx', to: 'api', label: '1,000x / min', danger: true },
              { from: 'api', to: 'ai', label: 'Charged!', danger: true },
            ],
            caption: 'Never trigger paid AI calls automatically inside useEffect without strict guards and rate limits.',
          },
          takeaway: 'Trigger expensive AI calls on explicit user clicks, and enforce rate limits on the server so a frontend bug cannot drain your wallet.',
        },
        {
          type: 'ai-prompt',
          badge: 'What to Tell Your AI',
          title: 'Fix runaway AI triggers',
          explanation: 'Keep AI calls tied to explicit button clicks plus server-side rate limits.',
          promptText:
            'Audit our codebase for any AI API calls inside useEffect. Move summary generation to an explicit button click handler, and add a server-side rate limit of 5 requests per minute per user.',
        },
      ],
      checks: [
        {
          id: 'u4-l5-q1',
          kind: 'mcq',
          topicTag: 'AI Reliability',
          prompt: 'Why is triggering a paid AI call inside a React useEffect risky?',
          choices: [
            { id: 'a', text: 'useEffect cannot make HTTP requests' },
            { id: 'b', text: 'A missing dependency or state update can cause useEffect to loop infinitely and burn API credits' },
            { id: 'c', text: 'useEffect only runs in Safari' },
            { id: 'd', text: 'OpenAI blocks requests from React' },
          ],
          correctChoiceId: 'b',
          explanation:
            'If state updated by the fetch is also in the useEffect dependency array, it loops endlessly. Always pair explicit triggers with server rate limits.',
        },
      ],
    },
    {
      id: 'u4-l6',
      unitId: 'unit-4',
      dayNumber: 24,
      kind: 'checkpoint',
      title: 'Unit 4 Checkpoint: APIs & AI',
      subtitle: 'Master JSON, webhooks, streaming, and AI cost protection.',
      estimatedMinutes: 4,
      xpReward: 50,
      cards: [
        {
          type: 'story',
          badge: 'Checkpoint Briefing',
          title: 'External services under control',
          body: 'SparkNote now speaks JSON, listens for verified Stripe webhooks, streams AI responses smoothly, and guards against runaway bills. Let us check your mastery.',
        },
      ],
      checks: [
        {
          id: 'u4-l6-q1',
          kind: 'match',
          topicTag: 'APIs & AI',
          prompt: 'Match each pattern to the problem it solves:',
          pairs: [
            { id: 'a1', left: 'Webhook', right: 'Stripe notifies your server when a payment completes' },
            { id: 'a2', left: 'Streaming', right: 'Showing AI words immediately instead of a 10s spinner' },
            { id: 'a3', left: 'Rate Limit', right: 'Stopping one user or bug loop from draining AI credits' },
          ],
          explanation:
            'Webhooks push events, streaming improves perceived speed, and rate limits cap usage.',
        },
        {
          id: 'u4-l6-q2',
          kind: 'order',
          topicTag: 'Stripe Payments',
          prompt: 'Order the secure flow for upgrading a SparkNote user to Pro:',
          correctOrder: [
            { id: '1', text: 'User completes checkout on Stripe' },
            { id: '2', text: 'Stripe sends a signed webhook event to your backend' },
            { id: '3', text: 'Backend verifies the Stripe signature' },
            { id: '4', text: 'Backend updates the user’s plan to Pro in Postgres' },
          ],
          explanation:
            'Only after verifying Stripe’s signature on the backend should you unlock Pro in your database.',
        },
        {
          id: 'u4-l6-q3',
          kind: 'mcq',
          topicTag: 'Structured Output',
          prompt: 'You want the AI to return a short summary AND a list of 3 tags that your UI renders as separate pills. What should you ask for?',
          choices: [
            { id: 'a', text: 'A long poem' },
            { id: 'b', text: 'Structured JSON with explicit `summary` and `tags` fields' },
            { id: 'c', text: 'A PNG image' },
            { id: 'd', text: 'A SQL migration' },
          ],
          correctChoiceId: 'b',
          explanation:
            'Structured JSON lets your frontend reliably read `data.summary` and map over `data.tags`.',
        },
      ],
    },
  ],
};
