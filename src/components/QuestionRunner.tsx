import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react';
import type {
  MatchingQuestion,
  MultipleChoiceQuestion,
  OrderingQuestion,
  Question,
} from '../types/curriculum';
import { renderInlineCode } from '../utils/formatText';
import { getLocalDateString } from '../state/gamification';

export function getDailyShuffleSeed(baseSeed: string, date?: Date): string {
  return `${baseSeed}-${getLocalDateString(date)}`;
}

export function seededShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

interface QuestionRunnerProps {
  question: Question;
  hideTopicTag?: boolean;
  primarySubmit?: boolean;
  onAnswered: (isCorrect: boolean) => void;
  actionLabel?: string;
  onContinue?: () => void;
}

export const QuestionRunner: React.FC<QuestionRunnerProps> = ({
  question,
  hideTopicTag = false,
  primarySubmit = false,
  onAnswered,
  actionLabel = 'Continue',
  onContinue,
}) => {
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  const shuffledMcqChoices = useMemo(() => {
    if (question.kind !== 'mcq') return [];
    return seededShuffle(question.choices, getDailyShuffleSeed(`${question.id}-mcq`));
  }, [question]);

  const initialOrder = useMemo(() => {
    if (question.kind !== 'order') return [];
    const shuffled = seededShuffle(question.correctOrder, getDailyShuffleSeed(question.id));
    if (
      shuffled.length > 1 &&
      shuffled.every((item, idx) => item.id === question.correctOrder[idx].id)
    ) {
      const copy = [...shuffled];
      const first = copy.shift()!;
      copy.push(first);
      return copy;
    }
    return shuffled;
  }, [question]);

  const [orderItems, setOrderItems] = useState(initialOrder);

  const shuffledRight = useMemo(() => {
    if (question.kind !== 'match') return [];
    return seededShuffle(
      question.pairs.map((p) => ({ id: p.id, text: p.right })),
      getDailyShuffleSeed(`${question.id}-right`)
    );
  }, [question]);

  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});

  const [trackedId, setTrackedId] = useState(question.id);
  if (trackedId !== question.id) {
    setTrackedId(question.id);
    setSubmitted(false);
    setIsCorrect(false);
    setSelectedChoice(null);
    setOrderItems(initialOrder);
    setActiveLeftId(null);
    setMatches({});
  }

  const handleCheckMcq = (q: MultipleChoiceQuestion) => {
    if (!selectedChoice) return;
    const ok = selectedChoice === q.correctChoiceId;
    setIsCorrect(ok);
    setSubmitted(true);
    onAnswered(ok);
  };

  const handleMoveOrder = (index: number, dir: -1 | 1) => {
    if (submitted) return;
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= orderItems.length) return;
    const next = [...orderItems];
    const tmp = next[index];
    next[index] = next[nextIdx];
    next[nextIdx] = tmp;
    setOrderItems(next);
  };

  const handleCheckOrder = (q: OrderingQuestion) => {
    const ok = orderItems.every((item, idx) => item.id === q.correctOrder[idx].id);
    setIsCorrect(ok);
    setSubmitted(true);
    onAnswered(ok);
  };

  const handleClickLeft = (leftId: string) => {
    if (submitted) return;
    setActiveLeftId((prev) => (prev === leftId ? null : leftId));
  };

  const handleClickRight = (rightId: string) => {
    if (submitted || !activeLeftId) return;
    setMatches((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(next)) {
        if (v === rightId) delete next[k];
      }
      next[activeLeftId] = rightId;
      return next;
    });
    setActiveLeftId(null);
  };

  const handleCheckMatch = (q: MatchingQuestion) => {
    if (Object.keys(matches).length < q.pairs.length) return;
    const ok = q.pairs.every((p) => matches[p.id] === p.id);
    setIsCorrect(ok);
    setSubmitted(true);
    onAnswered(ok);
  };

  const canCheck =
    (question.kind === 'mcq' && selectedChoice !== null) ||
    question.kind === 'order' ||
    (question.kind === 'match' && Object.keys(matches).length === question.pairs.length);

  const handleSubmit = () => {
    if (submitted) return;
    if (question.kind === 'mcq') handleCheckMcq(question);
    else if (question.kind === 'order') handleCheckOrder(question);
    else if (question.kind === 'match') handleCheckMatch(question);
  };

  const submitBtnClass = primarySubmit ? 'jm-button' : 'jm-button jm-button--secondary';

  return (
    <div className="jm-stack">
      {!hideTopicTag && (
        <div>
          <span
            className="jm-secondary-text"
            style={{ fontSize: 'var(--jm-font-size-sm)', fontWeight: 'var(--jm-font-weight-medium)' }}
          >
            {question.topicTag}
          </span>
        </div>
      )}

      {question.context && (
        <p className="jc-analogy" style={{ margin: 0 }}>
          {renderInlineCode(question.context, { glossary: false })}
        </p>
      )}

      {question.kind === 'mcq' && (
        <fieldset className="jm-fieldset">
          <legend className="jm-label jm-label--large" style={{ marginBottom: 'var(--jm-space-3)' }}>
            {renderInlineCode(question.prompt, { glossary: false })}
          </legend>
          <div className="jm-choices">
            {shuffledMcqChoices.map((choice) => {
              const inputId = `${question.id}-${choice.id}`;
              const isSelected = selectedChoice === choice.id;
              const isRight = choice.id === question.correctChoiceId;
              let statusLabel = '';
              if (submitted) {
                if (isRight) statusLabel = 'Correct';
                else if (isSelected) statusLabel = 'Your pick';
              }

              return (
                <div key={choice.id} className="jm-choice">
                  <input
                    id={inputId}
                    name={question.id}
                    type="radio"
                    className="jm-choice__input"
                    checked={isSelected}
                    disabled={submitted}
                    onChange={() => setSelectedChoice(choice.id)}
                  />
                  <label htmlFor={inputId} className="jm-choice__label">
                    {renderInlineCode(choice.text, { glossary: false })}
                    {statusLabel && (
                      <span
                        className={`jm-tag ${isRight ? 'jm-tag--success' : 'jm-tag--error'}`}
                        style={{ marginLeft: 'var(--jm-space-2)' }}
                      >
                        {statusLabel}
                      </span>
                    )}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>
      )}

      {question.kind === 'order' && (
        <div className="jm-stack jm-stack--tight">
          <p className="jm-label jm-label--large" style={{ margin: 0 }}>
            {renderInlineCode(question.prompt, { glossary: false })}
          </p>
          <ol className="jc-order-list">
            {orderItems.map((item, idx) => {
              const isRowCorrect = submitted && item.id === question.correctOrder[idx].id;
              let cls = 'jc-order-row';
              if (submitted) cls += isRowCorrect ? ' jc-order-row--correct' : ' jc-order-row--wrong';

              return (
                <li key={item.id} className={cls}>
                  <span className="jm-tag jm-num">{idx + 1}</span>
                  <span style={{ flex: 1 }}>{renderInlineCode(item.text, { glossary: false })}</span>
                  {!submitted && (
                    <div className="jm-cluster">
                      <button
                        type="button"
                        className="jm-button jm-button--secondary"
                        aria-label={`Move step ${idx + 1} up`}
                        disabled={idx === 0}
                        onClick={() => handleMoveOrder(idx, -1)}
                        style={{ padding: 'var(--jm-space-1) var(--jm-space-2)' }}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="jm-button jm-button--secondary"
                        aria-label={`Move step ${idx + 1} down`}
                        disabled={idx === orderItems.length - 1}
                        onClick={() => handleMoveOrder(idx, 1)}
                        style={{ padding: 'var(--jm-space-1) var(--jm-space-2)' }}
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {submitted && !isCorrect && (
            <p className="jm-secondary-text" style={{ margin: 0, fontSize: 'var(--jm-font-size-md)' }}>
              <strong>Correct sequence:</strong>{' '}
              {question.correctOrder.map((i, idx) => `${idx + 1}. ${i.text}`).join(' -> ')}
            </p>
          )}
        </div>
      )}

      {question.kind === 'match' && (
        <div className="jm-stack jm-stack--tight">
          <p className="jm-label jm-label--large" style={{ margin: 0 }}>
            {renderInlineCode(question.prompt, { glossary: false })}
          </p>
          <p className="jm-hint" style={{ margin: 0 }}>
            Select an item on the left, then select its match on the right.
          </p>
          <div className="jc-match-grid">
            <div className="jm-stack jm-stack--tight">
              <strong style={{ fontSize: 'var(--jm-font-size-sm)' }}>Item</strong>
              {question.pairs.map((pair, idx) => {
                const isActive = activeLeftId === pair.id;
                const pairedRight = matches[pair.id];
                let cls = 'jc-match-btn';
                if (submitted) {
                  cls += pairedRight === pair.id ? ' jc-match-btn--correct' : ' jc-match-btn--wrong';
                } else if (isActive) {
                  cls += ' jc-match-btn--active';
                } else if (pairedRight) {
                  cls += ' jc-match-btn--paired';
                }
                return (
                  <button
                    key={pair.id}
                    type="button"
                    className={cls}
                    disabled={submitted}
                    onClick={() => handleClickLeft(pair.id)}
                  >
                    <span>{renderInlineCode(pair.left, { glossary: false })}</span>
                    <span className="jm-tag jm-tag--info jm-num">{idx + 1}</span>
                  </button>
                );
              })}
            </div>
            <div className="jm-stack jm-stack--tight">
              <strong style={{ fontSize: 'var(--jm-font-size-sm)' }}>Match</strong>
              {shuffledRight.map((r) => {
                const matchedLeftIndex = question.pairs.findIndex(
                  (p) => matches[p.id] === r.id
                );
                const matchedLeft =
                  matchedLeftIndex >= 0 ? question.pairs[matchedLeftIndex] : null;
                let cls = 'jc-match-btn';
                if (submitted && matchedLeft) {
                  cls += matchedLeft.id === r.id ? ' jc-match-btn--correct' : ' jc-match-btn--wrong';
                } else if (matchedLeft) {
                  cls += ' jc-match-btn--paired';
                }
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={cls}
                    disabled={submitted}
                    onClick={() => handleClickRight(r.id)}
                  >
                    <span>{renderInlineCode(r.text, { glossary: false })}</span>
                    {matchedLeft && (
                      <span className="jm-tag jm-tag--info jm-num">{matchedLeftIndex + 1}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          {!submitted && Object.keys(matches).length > 0 && (
            <div>
              <button
                type="button"
                className="jm-button jm-button--ghost"
                onClick={() => {
                  setMatches({});
                  setActiveLeftId(null);
                }}
              >
                <RotateCcw size={14} aria-hidden="true" /> Reset matches
              </button>
            </div>
          )}
        </div>
      )}

      {submitted && (
        <div
          className={`jm-banner ${isCorrect ? 'jm-banner--success' : 'jm-banner--error'}`}
          role="alert"
        >
          <p className="jm-banner__title">
            {isCorrect ? 'Correct' : 'Not quite: here is why'}
          </p>
          <p style={{ margin: 0 }}>{renderInlineCode(question.explanation)}</p>
        </div>
      )}

      <div>
        {!submitted ? (
          <button
            type="button"
            className={submitBtnClass}
            disabled={!canCheck}
            onClick={handleSubmit}
          >
            Check answer
          </button>
        ) : (
          onContinue && (
            <button type="button" className="jm-button" onClick={onContinue}>
              {actionLabel}
            </button>
          )
        )}
      </div>
    </div>
  );
};
