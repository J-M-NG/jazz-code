import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { ALL_UNITS, LESSON_BY_ID } from '../data/units';
import { GLOSSARY_TERMS } from '../data/glossary';

interface GlossaryViewProps {
  selectedTermId: string | null;
  onOpenLesson: (lesson: Lesson) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  selectedTermId,
  onOpenLesson,
}) => {
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [trackedTermId, setTrackedTermId] = useState<string | null>(selectedTermId);

  if (trackedTermId !== selectedTermId) {
    setTrackedTermId(selectedTermId);
    if (selectedTermId) {
      setQuery('');
      setUnitFilter('all');
    }
  }

  const sortedTerms = useMemo(
    () =>
      [...GLOSSARY_TERMS].sort((a, b) =>
        a.term.localeCompare(b.term, 'en', { sensitivity: 'base' })
      ),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedTerms.filter((item) => {
      if (unitFilter !== 'all' && String(item.partNumber) !== unitFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.aliases.some((alias) => alias.toLowerCase().includes(q)) ||
        item.shortDefinition.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q)
      );
    });
  }, [sortedTerms, query, unitFilter]);

  const firstIdByLetter = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of filtered) {
      const letter = item.term.charAt(0).toUpperCase();
      if (!map.has(letter)) {
        map.set(letter, item.id);
      }
    }
    return map;
  }, [filtered]);

  useEffect(() => {
    if (!selectedTermId) return;

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`glossary-${selectedTermId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);

    return () => window.clearTimeout(timer);
  }, [selectedTermId]);

  const jumpToLetter = (letter: string) => {
    const targetId = firstIdByLetter.get(letter);
    if (!targetId) return;
    const el = document.getElementById(`glossary-${targetId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main id="main" className="jc-page-narrow">
      <div className="jc-chapter__header">
        <h1>Glossary</h1>
        <p className="jc-chapter__deck">
          Plain-English definitions for {GLOSSARY_TERMS.length} system design terms used across
          the manual, with links back to each chapter.
        </p>
      </div>

      <div className="jm-filters" style={{ marginBottom: 'var(--jm-space-4)' }}>
        <div className="jm-field" style={{ flex: 1, minWidth: '14rem' }}>
          <label className="jm-label" htmlFor="jc-glossary-search">
            Filter terms
          </label>
          <input
            id="jc-glossary-search"
            type="search"
            className="jm-input"
            placeholder="e.g. RLS, webhook, idempotency, DNS, N+1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>

        <div className="jm-field" style={{ minWidth: '13rem' }}>
          <label className="jm-label" htmlFor="jc-glossary-unit">
            Part
          </label>
          <select
            id="jc-glossary-unit"
            className="jm-select"
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
          >
            <option value="all">All 7 parts ({GLOSSARY_TERMS.length})</option>
            {ALL_UNITS.map((u) => (
              <option key={u.id} value={String(u.number)}>
                Part {u.number}: {u.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav className="jc-glossary-alpha" aria-label="Glossary alphabetical jump">
        {ALPHABET.map((letter) => {
          const hasTerms = firstIdByLetter.has(letter);
          return (
            <button
              key={letter}
              type="button"
              className="jc-glossary-alpha__btn"
              disabled={!hasTerms}
              onClick={() => jumpToLetter(letter)}
            >
              {letter}
            </button>
          );
        })}
      </nav>

      {filtered.length === 0 ? (
        <p className="jm-secondary-text">
          No terms match that filter. Try another keyword or select All 7 parts.
        </p>
      ) : (
        <dl className="jc-glossary-list">
          {filtered.map((item) => {
            const isHighlighted = selectedTermId === item.id;
            const relatedLessons = item.relatedLessonIds
              .map((id) => LESSON_BY_ID.get(id))
              .filter((l): l is Lesson => Boolean(l));

            return (
              <div
                key={item.id}
                id={`glossary-${item.id}`}
                className={`jc-glossary-entry ${
                  isHighlighted ? 'jc-glossary-entry--highlighted' : ''
                }`}
              >
                <dt className="jc-glossary-entry__term">
                  <span>{item.term}</span>
                  <span
                    className="jm-secondary-text jm-num"
                    style={{
                      fontFamily: 'var(--jm-font-family)',
                      fontSize: 'var(--jm-font-size-xs)',
                      fontWeight: 'var(--jm-font-weight-medium)',
                    }}
                  >
                    Part {item.partNumber}
                  </span>
                </dt>
                <dd className="jc-glossary-entry__body">
                  <p className="jc-glossary-entry__short">{item.shortDefinition}</p>
                  <p className="jc-glossary-entry__explanation jm-secondary-text">
                    {item.explanation}
                  </p>
                  {relatedLessons.length > 0 && (
                    <div className="jc-glossary-entry__links">
                      {relatedLessons.map((lesson) => (
                        <button
                          key={lesson.id}
                          type="button"
                          className="jm-button jm-button--ghost"
                          onClick={() => onOpenLesson(lesson)}
                          style={{
                            padding: 'var(--jm-space-1) var(--jm-space-2)',
                            fontSize: 'var(--jm-font-size-xs)',
                          }}
                        >
                          <BookOpen size={13} aria-hidden="true" /> Chapter {lesson.dayNumber}:{' '}
                          {lesson.title}
                        </button>
                      ))}
                    </div>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </main>
  );
};
