import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { LessonCard } from '../types/curriculum';
import { renderInlineCode } from '../utils/formatText';
import { ArchitectureDiagram } from './ArchitectureDiagram';

/** Splits a long paragraph into airy 2-sentence paragraphs for comfortable reading. */
function splitIntoShortParagraphs(text: string): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s|$)/g);
  if (!sentences || sentences.length <= 2) return [text];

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
    const paragraphs = splitIntoShortParagraphs(card.body);
    return (
      <section className="jc-section jc-section--flow">
        <div className="jc-prose-stack">
          {paragraphs.map((p, idx) => (
            <p key={idx} className="jc-prose" style={{ margin: 0 }}>
              {renderInlineCode(p)}
            </p>
          ))}
        </div>
        {card.analogy && (
          <details className="jm-details" style={{ marginTop: 'var(--jm-space-4)' }}>
            <summary>Everyday analogy</summary>
            <div className="jm-details__text" style={{ fontSize: 'var(--jm-font-size-md)', lineHeight: 1.65 }}>
              {renderInlineCode(card.analogy.text)}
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
