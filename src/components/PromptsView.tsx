import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { ALL_UNITS } from '../data/units';
import { renderInlineCode } from '../utils/formatText';

interface PromptEntry {
  id: string;
  unitNumber: number;
  unitTitle: string;
  lesson: Lesson;
  promptTitle: string;
  explanation: string;
  promptText: string;
}

interface PromptsViewProps {
  onOpenLesson: (lesson: Lesson) => void;
}

export const PromptsView: React.FC<PromptsViewProps> = ({ onOpenLesson }) => {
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
              lesson,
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
        p.lesson.title.toLowerCase().includes(q) ||
        p.promptText.toLowerCase().includes(q) ||
        p.explanation.toLowerCase().includes(q)
      );
    });
  }, [allPrompts, query, unitFilter]);

  const hasQuery = query.trim().length > 0;

  const groupedByPart = useMemo(() => {
    return ALL_UNITS.map((unit) => ({
      unit,
      items: filtered.filter((p) => p.unitNumber === unit.number),
    })).filter((group) => group.items.length > 0);
  }, [filtered]);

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
    <main id="main" className="jc-page-narrow">
      <header className="jc-page-header">
        <h1>Prompt index</h1>
        <p className="jc-chapter__deck">
          Every copyable prompt rule from the manual, organised by architectural topic.
        </p>
      </header>

      <div className="jm-filters jc-filters-spaced">
        <div className="jm-field jc-filters-search">
          <label className="jm-label" htmlFor="jc-prompt-search">
            Filter by keyword
          </label>
          <input
            id="jc-prompt-search"
            type="search"
            className="jm-input"
            placeholder="e.g. Stripe, RLS, CORS, Postgres, rate limit"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="jm-field jc-filters-unit">
          <label className="jm-label" htmlFor="jc-prompt-unit">
            Part
          </label>
          <select
            id="jc-prompt-unit"
            className="jm-select"
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
          >
            <option value="all">All 7 parts ({allPrompts.length})</option>
            {ALL_UNITS.map((u) => (
              <option key={u.id} value={String(u.number)}>
                Part {u.number}: {u.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="jm-secondary-text">
          No prompts match that filter. Try another keyword or select All 7 parts.
        </p>
      ) : (
        <div className="jc-prompt-index">
          {groupedByPart.map((group) => (
            <details
              key={group.unit.id}
              className="jm-details jc-prompt-group"
              open={hasQuery}
            >
              <summary className="jc-prompt-group__summary">
                Part {group.unit.number}: {group.unit.title} ({group.items.length})
              </summary>
              <div className="jc-prompt-group__body">
                {group.items.map((item) => (
                  <section key={item.id} className="jc-prompt-entry">
                    <div className="jc-prompt-entry__head">
                      <h2 className="jc-prompt-entry__title">{item.promptTitle}</h2>
                      <button
                        type="button"
                        className="jm-button jm-button--ghost jc-btn-xs"
                        onClick={() => onOpenLesson(item.lesson)}
                      >
                        <BookOpen size={13} aria-hidden="true" /> Chapter{' '}
                        {item.lesson.dayNumber}
                      </button>
                    </div>
                    <p className="jm-secondary-text jc-prompt-entry__desc">
                      {renderInlineCode(item.explanation)}
                    </p>
                    <div className="jc-prompt-figure">
                      <div className="jc-prompt-figure__bar">
                        <span>
                          Part {item.unitNumber} · {item.lesson.title}
                        </span>
                        <button
                          type="button"
                          className="jm-button jm-button--ghost jc-btn-xs"
                          onClick={() => handleCopy(item.id, item.promptText)}
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check size={13} aria-hidden="true" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy size={13} aria-hidden="true" /> Copy prompt
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="jc-prompt-figure__pre">
                        <code>{item.promptText}</code>
                      </pre>
                    </div>
                  </section>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </main>
  );
};
