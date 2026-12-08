import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, Wrench } from 'lucide-react';
import type { DiagramEdge, DiagramNode, DiagramSpec, Lesson } from '../types/curriculum';
import { LESSON_BY_ID } from '../data/units';
import { ArchitectureDiagram } from './ArchitectureDiagram';

export interface SandboxState {
  traffic: 'solo' | 'growing' | 'viral';
  cloudDb: boolean;
  auth: boolean;
  aiSummaries: boolean;
  stripeBilling: boolean;
  pdfExports: boolean;
  // Guardrails
  backendProxy: boolean;
  rls: boolean;
  rateLimits: boolean;
  cacheAndIndex: boolean;
  dbPooler: boolean;
  bgQueue: boolean;
}

interface SandboxAlert {
  id: string;
  severity: 'error' | 'warning';
  title: string;
  detail: string;
  chapterId: string;
  chapterDay: number;
  fixLabel: string;
  applyFix: (prev: SandboxState) => SandboxState;
}

const PRESETS: Record<string, { label: string; state: SandboxState }> = {
  weekend: {
    label: 'Weekend prototype',
    state: {
      traffic: 'solo',
      cloudDb: false,
      auth: false,
      aiSummaries: false,
      stripeBilling: false,
      pdfExports: false,
      backendProxy: false,
      rls: false,
      rateLimits: false,
      cacheAndIndex: false,
      dbPooler: false,
      bgQueue: false,
    },
  },
  saas: {
    label: 'First paying users',
    state: {
      traffic: 'growing',
      cloudDb: true,
      auth: true,
      aiSummaries: true,
      stripeBilling: true,
      pdfExports: false,
      backendProxy: false, // Intentionally unguarded so reader sees live alerts!
      rls: false,
      rateLimits: false,
      cacheAndIndex: false,
      dbPooler: false,
      bgQueue: false,
    },
  },
  viral: {
    label: 'Viral launch (10k)',
    state: {
      traffic: 'viral',
      cloudDb: true,
      auth: true,
      aiSummaries: true,
      stripeBilling: true,
      pdfExports: true,
      backendProxy: true,
      rls: true,
      rateLimits: true,
      cacheAndIndex: false,
      dbPooler: false,
      bgQueue: false,
    },
  },
};

export function evaluateSparkNote(state: SandboxState): {
  spec: DiagramSpec;
  alerts: SandboxAlert[];
  monthlyCost: string;
  latencyMs: number;
} {
  const alerts: SandboxAlert[] = [];
  const needsBackend =
    state.cloudDb ||
    state.auth ||
    state.aiSummaries ||
    state.stripeBilling ||
    state.pdfExports ||
    state.backendProxy;

  // Check 1: AI without backend proxy -> leaked key!
  if (state.aiSummaries && !state.backendProxy) {
    alerts.push({
      id: 'leaked-ai-key',
      severity: 'error',
      title: 'Exposed AI billing key in browser bundle',
      detail:
        'Calling an LLM directly from React puts your secret key in public JavaScript where anyone can copy it.',
      chapterId: 'u3-l2',
      chapterDay: 14,
      fixLabel: 'Enable Backend Proxy',
      applyFix: (p) => ({ ...p, backendProxy: true }),
    });
  }

  // Check 2: Cloud DB + Auth without RLS
  if (state.cloudDb && state.auth && !state.rls) {
    alerts.push({
      id: 'missing-rls',
      severity: 'error',
      title: 'Cross-account data leak (missing RLS)',
      detail:
        'Users are logged in, but without Row-Level Security or ownership checks, anyone can read or delete another account’s notes.',
      chapterId: 'u3-l4',
      chapterDay: 16,
      fixLabel: 'Enable RLS',
      applyFix: (p) => ({ ...p, rls: true }),
    });
  }

  // Check 3: AI without rate limits on multi-user traffic
  if (state.aiSummaries && !state.rateLimits && state.traffic !== 'solo') {
    alerts.push({
      id: 'missing-rate-limits',
      severity: 'error',
      title: 'Unbounded AI bill risk',
      detail:
        'Without per-user server rate limits and a spend cap, a bot or buggy frontend loop can burn hundreds of pounds overnight.',
      chapterId: 'u4-l4',
      chapterDay: 22,
      fixLabel: 'Enable Rate Limits',
      applyFix: (p) => ({ ...p, rateLimits: true }),
    });
  }

  // Check 4: Stripe billing without backend proxy
  if (state.stripeBilling && !state.backendProxy) {
    alerts.push({
      id: 'stripe-no-webhook',
      severity: 'error',
      title: 'Unverified payment upgrades',
      detail:
        'Granting Pro access from a frontend redirect URL lets anyone unlock Pro without paying. Verify signed Stripe webhooks on the backend.',
      chapterId: 'u4-l2',
      chapterDay: 20,
      fixLabel: 'Enable Backend Proxy',
      applyFix: (p) => ({ ...p, backendProxy: true }),
    });
  }

  // Check 5: PDF exports without background queue
  if (state.pdfExports && !state.bgQueue) {
    alerts.push({
      id: 'pdf-timeout',
      severity: 'warning',
      title: 'HTTP 504 timeouts on workspace PDF exports',
      detail:
        'Building a 300-note PDF inside a serverless API route exceeds request timeouts and fails mid-download.',
      chapterId: 'u7-l1',
      chapterDay: 36,
      fixLabel: 'Enable Background Queue',
      applyFix: (p) => ({ ...p, bgQueue: true }),
    });
  }

  // Check 6: Growing/Viral traffic on Cloud DB without cache & indexes
  if (state.cloudDb && state.traffic !== 'solo' && !state.cacheAndIndex) {
    alerts.push({
      id: 'slow-queries',
      severity: 'warning',
      title: '4-second dashboard loads for active users',
      detail:
        'Unindexed `user_id` lookups and unpaginated `SELECT *` queries crawl once accounts pass a few hundred notes.',
      chapterId: 'u6-l4',
      chapterDay: 34,
      fixLabel: 'Add Cache & Indexes',
      applyFix: (p) => ({ ...p, cacheAndIndex: true }),
    });
  }

  // Check 7: Viral traffic on Cloud DB without Connection Pooler
  if (state.cloudDb && state.traffic === 'viral' && !state.dbPooler) {
    alerts.push({
      id: 'db-connections',
      severity: 'error',
      title: 'Postgres connection limit exhausted',
      detail:
        'Hundreds of concurrent serverless containers opening direct DB connections trigger `too many clients already`.',
      chapterId: 'u7-l2',
      chapterDay: 37,
      fixLabel: 'Enable DB Pooler',
      applyFix: (p) => ({ ...p, dbPooler: true }),
    });
  }

  // Build live SVG architecture diagram
  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];

  nodes.push({
    id: 'browser',
    label: 'SparkNote UI',
    sublabel: state.cloudDb ? 'Browser app' : 'Browser + localStorage',
    detail: state.cloudDb
      ? 'Static React interface served from a CDN. Sends authenticated requests to your backend.'
      : 'Frontend-only build storing notes directly in browser localStorage. Free and instant for solo use.',
    kind: 'browser',
    col: 0,
    row: 1,
    highlight: !needsBackend ? 'good' : undefined,
  });

  if (needsBackend) {
    const apiBad =
      (state.aiSummaries && !state.backendProxy) ||
      (state.stripeBilling && !state.backendProxy) ||
      (state.aiSummaries && !state.rateLimits && state.traffic !== 'solo');
    nodes.push({
      id: 'api',
      label: state.backendProxy ? 'Backend API' : 'Client-only calls',
      sublabel: state.rateLimits ? 'Auth + rate limits' : state.auth ? 'Auth checks' : 'Unprotected',
      detail: state.backendProxy
        ? 'Private server routes keep secret keys off the browser and enforce auth and rate limits.'
        : 'Danger: secret keys or payment checks are running in public browser code instead of a backend route.',
      kind: state.backendProxy ? 'server' : 'browser',
      col: 1,
      row: 1,
      highlight: apiBad ? 'danger' : 'good',
    });

    edges.push({
      from: 'browser',
      to: 'api',
      label: state.traffic === 'viral' ? '10k users' : state.traffic === 'growing' ? '500 users' : 'HTTPS',
      danger: !state.backendProxy && (state.aiSummaries || state.stripeBilling),
      detail: 'Incoming requests from visitor browsers.',
    });
  }

  if (state.cloudDb) {
    const dbDanger =
      (state.auth && !state.rls) || (state.traffic === 'viral' && !state.dbPooler);
    nodes.push({
      id: 'db',
      label: state.dbPooler ? 'Pooled Postgres' : 'Postgres DB',
      sublabel: state.rls
        ? state.cacheAndIndex
          ? 'RLS + indexed'
          : 'RLS enabled'
        : 'No RLS!',
      detail: dbDanger
        ? 'Risk detected: check Row-Level Security and connection pooling.'
        : 'Managed Postgres with row-level permissions and indexed lookups.',
      kind: 'database',
      col: 2,
      row: 0,
      highlight: dbDanger ? 'danger' : 'good',
    });

    edges.push({
      from: 'api',
      to: 'db',
      label: state.cacheAndIndex ? 'Indexed SQL' : 'Full scan',
      danger: dbDanger,
      detail: state.dbPooler
        ? 'Queries pass through PgBouncer/Supavisor transaction pooling.'
        : 'Direct connections from serverless functions to Postgres.',
    });
  }

  if (state.aiSummaries) {
    const aiDanger = !state.backendProxy || (!state.rateLimits && state.traffic !== 'solo');
    nodes.push({
      id: 'ai',
      label: 'LLM API',
      sublabel: state.rateLimits ? 'Capped + streamed' : 'Unthrottled $$$',
      detail: aiDanger
        ? 'Secret key exposure or uncapped token spend risk.'
        : 'Called privately from your backend with per-user rate limits and a hard monthly spend cap.',
      kind: 'ai',
      col: 2,
      row: 1,
      highlight: aiDanger ? 'danger' : 'good',
    });

    edges.push({
      from: 'api',
      to: 'ai',
      label: state.backendProxy ? 'Private key' : 'Exposed key!',
      danger: aiDanger,
      detail: 'Requests to generate note summaries.',
    });
  }

  if (state.stripeBilling) {
    const stripeDanger = !state.backendProxy;
    nodes.push({
      id: 'stripe',
      label: 'Stripe',
      sublabel: state.backendProxy ? 'Signed webhooks' : 'Redirect only!',
      detail: state.backendProxy
        ? 'Sends cryptographically signed webhooks to your backend to grant Pro access reliably.'
        : 'Relying on frontend redirect URLs lets anyone unlock Pro without paying.',
      kind: 'external',
      col: 2,
      row: 2,
      highlight: stripeDanger ? 'danger' : 'good',
    });

    edges.push({
      from: 'stripe',
      to: 'api',
      label: state.backendProxy ? 'Verified POST' : 'Spoofable!',
      dashed: true,
      danger: stripeDanger,
      detail: 'Payment confirmation returning to SparkNote.',
    });
  }

  if (state.pdfExports) {
    nodes.push({
      id: 'queue',
      label: state.bgQueue ? 'Job Queue' : 'Sync PDF route',
      sublabel: state.bgQueue ? 'Async worker' : '45s timeout!',
      detail: state.bgQueue
        ? 'Processes large workspace PDFs asynchronously and notifies the user when ready.'
        : 'Running 45-second PDF generation inside an HTTP route causes serverless timeouts.',
      kind: state.bgQueue ? 'queue' : 'server',
      col: 3,
      row: 1,
      highlight: state.bgQueue ? 'good' : 'danger',
    });

    edges.push({
      from: 'api',
      to: 'queue',
      label: state.bgQueue ? '202 Queued' : 'Blocks 45s',
      danger: !state.bgQueue,
      detail: 'Handling workspace PDF generation.',
    });
  }

  // Estimate latency & monthly cost
  let latencyMs = 35;
  if (state.cloudDb) latencyMs += state.cacheAndIndex ? 65 : state.traffic === 'solo' ? 110 : 1850;
  if (state.aiSummaries && !state.cacheAndIndex) latencyMs += 450;
  if (state.pdfExports && !state.bgQueue) latencyMs += 2400;
  if (state.cloudDb && state.traffic === 'viral' && !state.dbPooler) latencyMs += 1500;

  let monthlyCost = '£0 / month';
  if (state.aiSummaries && !state.rateLimits && state.traffic !== 'solo') {
    monthlyCost = '£200+ / mo (unbounded risk)';
  } else if (state.traffic === 'viral') {
    monthlyCost = state.aiSummaries ? '£65 to £120 / month' : '£25 to £45 / month';
  } else if (state.traffic === 'growing') {
    monthlyCost = state.aiSummaries ? '£15 to £35 / month' : '£0 to £15 / month';
  } else if (state.aiSummaries) {
    monthlyCost = '£1 to £3 / month';
  }

  const spec: DiagramSpec = {
    title: 'Live SparkNote architecture',
    nodes,
    edges,
    caption:
      alerts.length === 0
        ? 'All active features have matching guardrails. Toggle more features or raise traffic to test where it breaks.'
        : `${alerts.length} architectural ${alerts.length === 1 ? 'issue' : 'issues'} detected below. Apply a fix or read the chapter.`,
  };

  return { spec, alerts, monthlyCost, latencyMs };
}

function matchesPreset(current: SandboxState, preset: SandboxState): boolean {
  return (
    current.traffic === preset.traffic &&
    current.cloudDb === preset.cloudDb &&
    current.auth === preset.auth &&
    current.aiSummaries === preset.aiSummaries &&
    current.stripeBilling === preset.stripeBilling &&
    current.pdfExports === preset.pdfExports &&
    current.backendProxy === preset.backendProxy &&
    current.rls === preset.rls &&
    current.rateLimits === preset.rateLimits &&
    current.cacheAndIndex === preset.cacheAndIndex &&
    current.dbPooler === preset.dbPooler &&
    current.bgQueue === preset.bgQueue
  );
}

interface SparkNoteMapProps {
  compact?: boolean;
  onOpenLesson: (lesson: Lesson) => void;
  onOpenFullMap?: () => void;
}

export const SparkNoteMap: React.FC<SparkNoteMapProps> = ({
  compact = false,
  onOpenLesson,
  onOpenFullMap,
}) => {
  const [state, setState] = useState<SandboxState>(PRESETS.saas.state);

  const { spec, alerts, monthlyCost, latencyMs } = useMemo(
    () => evaluateSparkNote(state),
    [state]
  );

  const activePresetKey = useMemo(
    () => Object.entries(PRESETS).find(([, p]) => matchesPreset(state, p.state))?.[0] ?? null,
    [state]
  );

  const toggle = (key: keyof SandboxState) => {
    setState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="jc-sandbox" aria-label="Interactive SparkNote architecture sandbox">
      <header className="jc-sandbox__head">
        <div>
          {compact ? (
            <h2>SparkNote architecture sandbox</h2>
          ) : (
            <h1>Interactive SparkNote architecture map</h1>
          )}
          <p className="jm-secondary-text jc-sandbox__lead">
            Toggle features, traffic, and guardrails to see what breaks in production and which
            chapter fixes it.
          </p>
        </div>

        <div className="jm-cluster">
          <div className="jm-tabs__list jc-segment-tabs" role="group" aria-label="Architecture presets">
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                type="button"
                className="jm-tabs__tab"
                aria-pressed={activePresetKey === key}
                onClick={() => setState(preset.state)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          {compact && onOpenFullMap && (
            <button
              type="button"
              className="jm-button jm-button--ghost jc-btn-compact"
              onClick={onOpenFullMap}
            >
              Full view <ArrowRight size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      <div className="jc-sandbox__controls">
        <div className="jc-sandbox__group">
          <div className="jc-sandbox__label">Features</div>
          <div className="jm-cluster">
            {(
              [
                ['cloudDb', 'Cloud DB'],
                ['auth', 'User Accounts'],
                ['aiSummaries', 'AI Summaries'],
                ['stripeBilling', 'Stripe Pro'],
                ['pdfExports', 'PDF Exports'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={state[key]}
                className={`jc-toggle-chip ${state[key] ? 'jc-toggle-chip--on' : ''}`}
                onClick={() => toggle(key)}
              >
                {state[key] && <Check size={13} aria-hidden="true" />}
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="jc-sandbox__group">
          <div className="jc-sandbox__label">Guardrails</div>
          <div className="jm-cluster">
            {(
              [
                ['backendProxy', 'Backend Proxy'],
                ['rls', 'Row-Level Security'],
                ['rateLimits', 'Rate Limits'],
                ['cacheAndIndex', 'Cache & Indexes'],
                ['dbPooler', 'DB Pooler'],
                ['bgQueue', 'Job Queue'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={state[key]}
                className={`jc-toggle-chip ${state[key] ? 'jc-toggle-chip--guard' : ''}`}
                onClick={() => toggle(key)}
              >
                {state[key] && (
                  <Check size={13} className="jc-toggle-chip__guard-icon" aria-hidden="true" />
                )}
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="jc-sandbox__group">
          <div className="jc-sandbox__label">Traffic</div>
          <div className="jm-tabs__list jc-segment-tabs" role="group" aria-label="Traffic level">
            {(
              [
                ['solo', '1 user'],
                ['growing', '500 users'],
                ['viral', '10,000 users'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className="jm-tabs__tab"
                aria-pressed={state.traffic === val}
                onClick={() => setState((prev) => ({ ...prev, traffic: val }))}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ArchitectureDiagram spec={spec} />

      <dl className="jm-figures jc-sandbox__figures">
        <div>
          <dt>Estimated cost</dt>
          <dd className="jm-num">{monthlyCost}</dd>
        </div>
        <div>
          <dt>Typical page load</dt>
          <dd className="jm-num">
            {latencyMs >= 1000 ? `${(latencyMs / 1000).toFixed(1)} s` : `${latencyMs} ms`}
          </dd>
        </div>
        <div>
          <dt>Architecture health</dt>
          <dd>
            {alerts.length === 0 ? (
              <span className="jm-status jm-status--success">Healthy</span>
            ) : (
              <span className="jm-status jm-status--error jm-num">
                {alerts.length} {alerts.length === 1 ? 'risk' : 'risks'}
              </span>
            )}
          </dd>
        </div>
      </dl>

      {alerts.length === 0 ? (
        <p className="jm-secondary-text jc-prose" role="status">
          Solid architecture for this traffic level. Try turning on AI Summaries, PDF Exports, or
          switching Traffic to 10,000 users to see what breaks next.
        </p>
      ) : (
        <section aria-labelledby="jc-sandbox-alerts-heading">
          <h2 id="jc-sandbox-alerts-heading" className="jc-sandbox__alerts-heading">
            Architectural risks ({alerts.length})
          </h2>
          <ul className="jm-list jc-alert-list">
            {alerts.map((alert) => {
              const lesson = LESSON_BY_ID.get(alert.chapterId);
              return (
                <li key={alert.id} role="alert">
                  <div className="jc-alert-row">
                    <div className="jc-alert-row__copy">
                      <div className="jc-alert-row__head">
                        <span
                          className={`jm-status ${
                            alert.severity === 'error'
                              ? 'jm-status--error'
                              : 'jm-status--warning'
                          }`}
                        >
                          {alert.severity === 'error' ? 'Critical' : 'Warning'}
                        </span>
                        <span className="jc-alert-row__title">{alert.title}</span>
                      </div>
                      <p className="jc-alert-row__detail">{alert.detail}</p>
                    </div>
                    <div className="jm-cluster">
                      <button
                        type="button"
                        className="jm-button jm-button--tonal jc-btn-compact"
                        onClick={() => setState((prev) => alert.applyFix(prev))}
                      >
                        <Wrench size={13} aria-hidden="true" /> {alert.fixLabel}
                      </button>
                      {lesson && (
                        <button
                          type="button"
                          className="jm-button jm-button--ghost jc-btn-compact"
                          onClick={() => onOpenLesson(lesson)}
                        >
                          <BookOpen size={13} aria-hidden="true" /> Chapter {alert.chapterDay}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </section>
  );
};
