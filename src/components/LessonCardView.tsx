import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { LessonCard } from '../types/curriculum';
import { renderInlineCode } from '../utils/formatText';
import { ArchitectureDiagram } from './ArchitectureDiagram';

/** Splits a long paragraph into airy 2-sentence paragraphs for comfortable reading. */
export function splitIntoShortParagraphs(text: string): string[] {
  if (text.includes('\n\n')) {
    return text
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  const trimmed = text.trim();
  if (!trimmed) return [];

  const sentences = trimmed.split(/(?<=[.!?])\s+(?=[A-Z0-9"“`])/);
  if (sentences.length <= 2) return [trimmed];

  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    paragraphs.push(
      sentences
        .slice(i, i + 2)
        .map((s) => s.trim())
        .join(' ')
    );
  }
  return paragraphs;
}

interface LessonCardViewProps {
  card: LessonCard;
  interleavedVisual?: React.ReactNode;
}

export const LessonCardView: React.FC<LessonCardViewProps> = ({
  card,
  interleavedVisual,
}) => {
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
    const paragraphs = splitIntoShortParagraphs(card.body);
    const shouldInterleave = Boolean(interleavedVisual) && paragraphs.length >= 3;
    const leadingParagraphs = shouldInterleave ? paragraphs.slice(0, 2) : paragraphs;
    const trailingParagraphs = shouldInterleave ? paragraphs.slice(2) : [];

    return (
      <section className="jc-section jc-section--flow">
        {card.title && <h2 style={{ marginBottom: 'var(--jm-space-3)' }}>{card.title}</h2>}
        <div className="jc-prose-stack">
          {leadingParagraphs.map((p, idx) => (
            <p key={idx} className="jc-prose" style={{ margin: 0 }}>
              {renderInlineCode(p)}
            </p>
          ))}
        </div>
        {shouldInterleave && (
          <div className="jc-interleaved-visual">{interleavedVisual}</div>
        )}
        {trailingParagraphs.length > 0 && (
          <div className="jc-prose-stack">
            {trailingParagraphs.map((p, idx) => (
              <p key={idx + 2} className="jc-prose" style={{ margin: 0 }}>
                {renderInlineCode(p)}
              </p>
            ))}
          </div>
        )}
        {card.symptom && (
          <div className="jc-symptom">
            <h3>{card.symptom.heading ?? 'What this looks like when it breaks'}</h3>
            <p>{renderInlineCode(card.symptom.text)}</p>
            {card.symptom.snippet && (
              <pre className="jc-symptom__pre">
                <code>{card.symptom.snippet}</code>
              </pre>
            )}
          </div>
        )}
        {card.analogy && (
          <details className="jm-details" style={{ marginTop: 'var(--jm-space-4)' }}>
            <summary>Everyday analogy</summary>
            <div className="jm-details__text" style={{ fontSize: 'var(--jm-font-size-md)', lineHeight: 1.65 }}>
              {renderInlineCode(card.analogy.text)}
            </div>
          </details>
        )}
        {card.goDeeper && (
          <details className="jm-details" style={{ marginTop: 'var(--jm-space-3)' }}>
            <summary>{card.goDeeper.label ?? 'Go deeper'}</summary>
            <div
              className="jm-details__text jc-prose-stack"
              style={{ fontSize: 'var(--jm-font-size-md)', lineHeight: 1.65 }}
            >
              {splitIntoShortParagraphs(card.goDeeper.text).map((p, idx) => (
                <p key={idx} style={{ margin: 0 }}>
                  {renderInlineCode(p)}
                </p>
              ))}
            </div>
          </details>
        )}
      </section>
    );
  }

  if (card.type === 'diagram') {
    return (
      <section className="jc-section jc-section--flow">
        <ArchitectureDiagram spec={card.diagram} />
        <p className="jc-prose" style={{ margin: 'var(--jm-space-4) 0 0' }}>
          {renderInlineCode(card.takeaway)}
        </p>
      </section>
    );
  }

  if (card.type === 'comparison') {
    return (
      <section className="jc-section jc-section--flow">
        <figure className="jc-comparison">
          <figcaption className="jc-comparison__title">{card.title}</figcaption>
          <div className="jc-comparison__grid">
            {card.columns.map((col, idx) => {
              const toneClass = col.tone
                ? ` jc-comparison__col--${col.tone}`
                : ' jc-comparison__col--neutral';
              const tagClass =
                col.tone === 'good'
                  ? 'jm-status jm-status--success'
                  : col.tone === 'warn'
                    ? 'jm-status jm-status--warning'
                    : 'jm-secondary-text';
              return (
                <div key={`${col.label}-${idx}`} className={`jc-comparison__col${toneClass}`}>
                  <div className="jc-comparison__col-head">
                    <h3 className="jc-comparison__col-label">{renderInlineCode(col.label)}</h3>
                    {col.tag && <span className={tagClass}>{renderInlineCode(col.tag)}</span>}
                  </div>
                  <p className="jc-comparison__col-summary">{renderInlineCode(col.summary)}</p>
                  <ul className="jc-comparison__points">
                    {col.points.map((pt, pIdx) => (
                      <li key={pIdx}>{renderInlineCode(pt)}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </figure>
        <p className="jc-prose" style={{ margin: 'var(--jm-space-4) 0 0' }}>
          {renderInlineCode(card.takeaway)}
        </p>
      </section>
    );
  }

  if (card.type === 'tradeoff') {
    return (
      <section className="jc-section jc-section--flow">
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
                    <strong>{renderInlineCode(opt.name)}</strong>
                  </td>
                  <td>{renderInlineCode(opt.whenToUse)}</td>
                  <td className="jm-secondary-text">{renderInlineCode(opt.watchOut)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <section className="jc-section jc-section--prompt">
      <h2 style={{ marginBottom: 'var(--jm-space-2)' }}>{card.title}</h2>
      <p className="jc-prose" style={{ margin: 0 }}>
        {renderInlineCode(card.explanation)}
      </p>
      <div className="jc-prompt-figure">
        <div className="jc-prompt-figure__bar">
          <span>Prompt</span>
          <button
            type="button"
            className="jm-button jm-button--secondary"
            onClick={() => handleCopyPrompt(card.promptText)}
            style={{
              padding: 'var(--jm-space-1) var(--jm-space-2)',
              fontSize: 'var(--jm-font-size-sm)',
            }}
          >
            {copied ? (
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
        <pre className="jc-prompt-figure__pre">
          <code>{card.promptText}</code>
        </pre>
      </div>
      {card.antiPattern && (
        <p
          className="jm-secondary-text"
          style={{ margin: 'var(--jm-space-3) 0 0', fontSize: 'var(--jm-font-size-md)', lineHeight: 1.6 }}
        >
          <strong style={{ color: 'var(--jm-colour-error-text)' }}>Avoid this:</strong>{' '}
          {renderInlineCode(card.antiPattern)}
        </p>
      )}
    </section>
  );
};
