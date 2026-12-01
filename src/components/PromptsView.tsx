import React, { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { ALL_UNITS } from '../data/units';

interface PromptEntry {
  id: string;
  unitNumber: number;
  unitTitle: string;
  dayNumber: number;
  lessonTitle: string;
  promptTitle: string;
  explanation: string;
  promptText: string;
}

export const PromptsView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allPrompts = useMemo<PromptEntry[]>(() => {
    const list: PromptEntry[] = [];
    for (const unit of ALL_UNITS) {
      for (const lesson of unit.lessons) {
        lesson.cards.forEach((card, idx) => {
          if (card.type === 'ai-prompt') {
            list.push({
              id: `${lesson.id}-p${idx}`,
              unitNumber: unit.number,
              unitTitle: unit.title,
              dayNumber: lesson.dayNumber,
              lessonTitle: lesson.title,
              promptTitle: card.title,
              explanation: card.explanation,
              promptText: card.promptText,
            });
          }
        });
      }
    }
    return list;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPrompts.filter((p) => {
      if (unitFilter !== 'all' && String(p.unitNumber) !== unitFilter) return false;
      if (!q) return true;
      return (
        p.promptTitle.toLowerCase().includes(q) ||
        p.lessonTitle.toLowerCase().includes(q) ||
        p.promptText.toLowerCase().includes(q) ||
        p.explanation.toLowerCase().includes(q)
      );
    });
  }, [allPrompts, query, unitFilter]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  return (
    <div className="jc-animate-in jm-stack">
      <div>
        <h1>AI prompt library</h1>
        <p className="jm-secondary-text" style={{ marginTop: 'var(--jm-space-1)' }}>
          Copy-paste rules from all 40 lessons to guide your AI coding assistant.
        </p>
      </div>

      <div className="jm-filters">
        <div className="jm-field" style={{ flex: 1, minWidth: '14rem' }}>
          <label className="jm-label" htmlFor="jc-prompt-search">
            Search prompts
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="jc-prompt-search"
              type="search"
              className="jm-input"
              placeholder="Search Stripe, RLS, CORS, Postgres..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div className="jm-field" style={{ minWidth: '12rem' }}>
          <label className="jm-label" htmlFor="jc-prompt-unit">
            Filter by unit
          </label>
          <select
            id="jc-prompt-unit"
            className="jm-select"
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
          >
            <option value="all">All 7 units ({allPrompts.length})</option>
            {ALL_UNITS.map((u) => (
              <option key={u.id} value={String(u.number)}>
                Unit {u.number}: {u.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="jm-panel jm-empty">
          <Search size={24} aria-hidden="true" style={{ marginBottom: 'var(--jm-space-2)' }} />
          <p className="jm-empty__title">No matching prompts</p>
          <p className="jm-secondary-text">Try a different keyword or clear the unit filter.</p>
        </div>
      ) : (
        <div className="jm-stack">
          {filtered.map((item) => (
            <article key={item.id} className="jm-card">
              <div className="jm-card__header">
                <div className="jm-cluster" style={{ justifyContent: 'space-between', width: '100%' }}>
                  <h2 className="jm-card__title" style={{ margin: 0 }}>
                    {item.promptTitle}
                  </h2>
                  <span className="jm-tag jm-tag--info jm-num">
                    Day {item.dayNumber}
                  </span>
                </div>
              </div>
              <div className="jm-card__body jm-stack jm-stack--tight">
                <p className="jm-secondary-text" style={{ margin: 0, fontSize: 'var(--jm-font-size-sm)' }}>
                  Unit {item.unitNumber}: {item.lessonTitle}. {item.explanation}
                </p>
                <div className="jc-prompt-block">
                  <div className="jc-prompt-block__header">
                    <span>Prompt rule</span>
                    <button
                      type="button"
                      className="jm-button jm-button--secondary"
                      onClick={() => handleCopy(item.id, item.promptText)}
                      style={{ padding: 'var(--jm-space-1) var(--jm-space-2)', fontSize: 'var(--jm-font-size-xs)' }}
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check size={14} aria-hidden="true" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={14} aria-hidden="true" /> Copy prompt
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="jc-prompt-block__code">
                    <code>{item.promptText}</code>
                  </pre>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
