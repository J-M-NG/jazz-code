import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type {
  MatchingQuestion,
  MultipleChoiceQuestion,
  OrderingQuestion,
  Question,
} from '../types/curriculum';

function seededShuffle<T>(items: T[], seedStr: string): T[] {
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
  onAnswered: (isCorrect: boolean) => void;
  actionLabel?: string;
  onContinue?: () => void;
}

export const QuestionRunner: React.FC<QuestionRunnerProps> = ({
  question,
  onAnswered,
  actionLabel = 'Continue',
  onContinue,
}) => {
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // MCQ state
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  // Ordering state
  const initialOrder = useMemo(() => {
    if (question.kind !== 'order') return [];
    const shuffled = seededShuffle(question.correctOrder, question.id);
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

  // Matching state
  const shuffledRight = useMemo(() => {
    if (question.kind !== 'match') return [];
    return seededShuffle(
      question.pairs.map((p) => ({ id: p.id, text: p.right })),
      `${question.id}-right`
    );
  }, [question]);

  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});

  // Reset local state when question.id changes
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
      // Clear any previous left item pointing to this rightId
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

  return (
    <div className="jc-animate-in">
      <span className="jc-question-topic">{question.topicTag}</span>
      {question.context && <div className="jc-question-context">{question.context}</div>}
      <div className="jc-question-prompt">{question.prompt}</div>

      {question.kind === 'mcq' && (
        <div className="jc-choices-list">
          {question.choices.map((choice, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelected = selectedChoice === choice.id;
            const isRight = choice.id === question.correctChoiceId;
            let cls = 'jc-choice-btn';
            if (submitted) {
              if (isRight) cls += ' correct';
              else if (isSelected && !isRight) cls += ' wrong';
            } else if (isSelected) {
              cls += ' selected';
            }

            return (
              <button
                key={choice.id}
                type="button"
                className={cls}
                disabled={submitted}
                onClick={() => setSelectedChoice(choice.id)}
              >
                <span className="jc-choice-letter">{letter}</span>
                <span>{choice.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {question.kind === 'order' && (
        <div className="jc-order-list">
          {orderItems.map((item, idx) => {
            const isRowCorrect = submitted && item.id === question.correctOrder[idx].id;
            let cls = 'jc-order-item';
            if (submitted) cls += isRowCorrect ? ' correct' : ' wrong';
            return (
              <div key={item.id} className={cls}>
                <span className="jc-order-num">{idx + 1}</span>
                <span className="jc-order-text">{item.text}</span>
                {!submitted && (
                  <div className="jc-order-controls">
                    <button
                      type="button"
                      className="jc-icon-btn"
                      aria-label="Move up"
                      disabled={idx === 0}
                      onClick={() => handleMoveOrder(idx, -1)}
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="jc-icon-btn"
                      aria-label="Move down"
                      disabled={idx === orderItems.length - 1}
                      onClick={() => handleMoveOrder(idx, 1)}
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {submitted && !isCorrect && (
            <div className="jc-card-elevated" style={{ marginTop: 8, fontSize: '0.84rem' }}>
              <strong>Correct order:</strong>{' '}
              {question.correctOrder.map((i, idx) => `${idx + 1}. ${i.text}`).join(' -> ')}
            </div>
          )}
        </div>
      )}

      {question.kind === 'match' && (
        <div>
          <p style={{ fontSize: '0.82rem', color: 'var(--jc-text-muted)', marginBottom: 10 }}>
            Tap a concept on the left, then tap its matching role on the right.
          </p>
          <div className="jc-match-grid">
            <div className="jc-match-col">
              <div className="jc-match-col-label">Concept</div>
              {question.pairs.map((pair, idx) => {
                const isActive = activeLeftId === pair.id;
                const pairedRight = matches[pair.id];
                let cls = 'jc-match-btn';
                if (submitted) {
                  cls += pairedRight === pair.id ? ' correct' : ' wrong';
                } else if (isActive) {
                  cls += ' active';
                } else if (pairedRight) {
                  cls += ' paired';
                }
                return (
                  <button
                    key={pair.id}
                    type="button"
                    className={cls}
                    disabled={submitted}
                    onClick={() => handleClickLeft(pair.id)}
                  >
                    <span>{pair.left}</span>
                    <span className="jc-match-tag">{idx + 1}</span>
                  </button>
                );
              })}
            </div>
            <div className="jc-match-col">
              <div className="jc-match-col-label">Match</div>
              {shuffledRight.map((r) => {
                const matchedLeftIndex = question.pairs.findIndex(
                  (p) => matches[p.id] === r.id
                );
                const matchedLeft =
                  matchedLeftIndex >= 0 ? question.pairs[matchedLeftIndex] : null;
                let cls = 'jc-match-btn';
                if (submitted && matchedLeft) {
                  cls += matchedLeft.id === r.id ? ' correct' : ' wrong';
                } else if (matchedLeft) {
                  cls += ' paired';
                }
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={cls}
                    disabled={submitted}
                    onClick={() => handleClickRight(r.id)}
                  >
                    <span>{r.text}</span>
                    {matchedLeft && (
                      <span className="jc-match-tag">{matchedLeftIndex + 1}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          {!submitted && Object.keys(matches).length > 0 && (
            <button
              type="button"
              className="jc-btn jc-btn-ghost jc-btn-sm"
              style={{ marginTop: 10 }}
              onClick={() => {
                setMatches({});
                setActiveLeftId(null);
              }}
            >
              <RotateCcw size={14} /> Reset Matches
            </button>
          )}
        </div>
      )}

      {submitted && (
        <div className={`jc-feedback-box ${isCorrect ? 'correct' : 'wrong'}`}>
          <div className="jc-feedback-title">
            {isCorrect ? (
              <>
                <CheckCircle2 size={18} color="var(--jc-primary)" />
                <span>Spot on!</span>
              </>
            ) : (
              <>
                <XCircle size={18} color="var(--jc-danger)" />
                <span>Not quite — here&apos;s why:</span>
              </>
            )}
          </div>
          <p className="jc-feedback-why">{question.explanation}</p>
        </div>
      )}

      <div className="jc-question-actions">
        {!submitted ? (
          <button
            type="button"
            className="jc-btn jc-btn-primary"
            disabled={!canCheck}
            onClick={handleSubmit}
          >
            Check Answer
          </button>
        ) : (
          onContinue && (
            <button type="button" className="jc-btn jc-btn-primary" onClick={onContinue}>
              {actionLabel}
            </button>
          )
        )}
      </div>
    </div>
  );
};
