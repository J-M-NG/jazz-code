import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { LessonCard } from '../types/curriculum';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface LessonCardViewProps {
  card: LessonCard;
}

export const LessonCardView: React.FC<LessonCardViewProps> = ({ card }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyPrompt = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (card.type === 'story') {
    return (
      <section className="jc-section">
        <h2 style={{ marginBottom: 'var(--jm-space-3)' }}>{card.title}</h2>
        <p className="jc-prose" style={{ margin: 0 }}>
          {card.body}
        </p>
        {card.analogy && (
          <blockquote className="jc-analogy">
            <strong>{card.analogy.label}:</strong> {card.analogy.text}
          </blockquote>
        )}
      </section>
    );
  }

  if (card.type === 'diagram') {
    return (
      <section className="jc-section">
        <h2 style={{ marginBottom: 'var(--jm-space-2)' }}>{card.title}</h2>
        <ArchitectureDiagram spec={card.diagram} />
        <p className="jc-prose" style={{ margin: 'var(--jm-space-3) 0 0' }}>
          <strong>Takeaway:</strong> {card.takeaway}
        </p>
      </section>
    );
  }

  if (card.type === 'tradeoff') {
    return (
      <section className="jc-section">
        <h2 style={{ marginBottom: 'var(--jm-space-3)' }}>{card.title}</h2>
        <div
          className="jm-table-wrap"
          role="region"
          aria-label={card.title}
          tabIndex={0}
        >
          <table className="jm-table">
            <thead>
              <tr>
                <th scope="col">Option</th>
                <th scope="col">When to choose it</th>
                <th scope="col">Watch out for</th>
              </tr>
            </thead>
            <tbody>
              {card.options.map((opt) => (
                <tr key={opt.name}>
                  <td>
                    <strong>{opt.name}</strong>
                  </td>
                  <td>{opt.whenToUse}</td>
                  <td className="jm-secondary-text">{opt.watchOut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <section className="jc-section">
      <h2 style={{ marginBottom: 'var(--jm-space-2)' }}>{card.title}</h2>
      <p className="jc-prose" style={{ margin: 0 }}>
        {card.explanation}
      </p>
      <div className="jc-prompt-figure">
        <div className="jc-prompt-figure__bar">
          <span>What to tell your AI</span>
          <button
            type="button"
            className="jm-button jm-button--secondary"
            onClick={() => handleCopyPrompt(card.promptText)}
            style={{
              padding: 'var(--jm-space-1) var(--jm-space-2)',
              fontSize: 'var(--jm-font-size-xs)',
            }}
          >
            {copied ? (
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
          <code>{card.promptText}</code>
        </pre>
      </div>
      {card.antiPattern && (
        <p
          className="jm-secondary-text"
          style={{ margin: 'var(--jm-space-3) 0 0', fontSize: 'var(--jm-font-size-sm)' }}
        >
          <strong style={{ color: 'var(--jm-colour-error-text)' }}>Avoid this:</strong>{' '}
          {card.antiPattern}
        </p>
      )}
    </section>
  );
};
