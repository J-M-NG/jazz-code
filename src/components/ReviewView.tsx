import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { QUESTION_BY_ID } from '../data/units';
import { useProgress } from '../state/ProgressContext';
import { QuestionRunner } from './QuestionRunner';

export const ReviewView: React.FC = () => {
  const { progress, recordAnswer } = useProgress();
  const [sessionIndex, setSessionIndex] = useState(0);

  const allQuestionsMap = useMemo(() => {
    const map = new Map(QUESTION_BY_ID);
    for (const dq of DAILY_QUESTIONS) {
      map.set(dq.id, dq);
    }
    return map;
  }, []);

  const queueItems = useMemo(() => {
    return Object.values(progress.missedQueue)
      .sort((a, b) => a.lastMissedAt.localeCompare(b.lastMissedAt))
      .map((rec) => ({
        record: rec,
        question: allQuestionsMap.get(rec.questionId),
      }))
      .filter((item): item is { record: typeof item.record; question: NonNullable<typeof item.question> } =>
        Boolean(item.question)
      );
  }, [progress.missedQueue, allQuestionsMap]);

  const currentItem = queueItems[sessionIndex % Math.max(1, queueItems.length)];

  return (
    <div className="jc-animate-in">
      <div className="jc-section-header">
        <h1 className="jc-section-title">Review Queue</h1>
        <p className="jc-section-subtitle">
          Questions you missed show up here. Answer one right to graduate it and earn +10 XP.
        </p>
      </div>

      {queueItems.length === 0 ? (
        <div className="jc-card" style={{ textAlign: 'center', padding: '32px 20px' }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              margin: '0 auto 12px',
              background: 'var(--jc-primary-soft)',
              color: 'var(--jc-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={28} />
          </div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
            Inbox Zero!
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--jc-text-muted)' }}>
            No missed questions waiting for review. Keep exploring lessons or try today&apos;s Daily Tradeoff.
          </p>
        </div>
      ) : (
        <div className="jc-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
              fontSize: '0.82rem',
              color: 'var(--jc-text-muted)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <RotateCcw size={14} />
              {queueItems.length} {queueItems.length === 1 ? 'item' : 'items'} left in queue
            </span>
            <span>Missed {currentItem.record.wrongCount}x</span>
          </div>

          <QuestionRunner
            question={currentItem.question}
            onAnswered={(ok) => {
              recordAnswer(currentItem.question.id, ok, 'review');
            }}
            actionLabel={queueItems.length > 1 ? 'Next Review Item' : 'Done'}
            onContinue={() => setSessionIndex((i) => i + 1)}
          />
        </div>
      )}
    </div>
  );
};
