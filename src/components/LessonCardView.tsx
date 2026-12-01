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
      <div className="jm-stack">
        <div>
          <span className="jm-tag jm-tag--info">{card.badge}</span>
        </div>
        <h2 style={{ margin: 0 }}>{card.title}</h2>
        <p style={{ margin: 0 }}>{card.body}</p>
        {card.analogy && (
          <div className="jm-banner jm-banner--warning">
            <p className="jm-banner__title">{card.analogy.label}</p>
            <p style={{ margin: 0 }}>{card.analogy.text}</p>
          </div>
        )}
      </div>
    );
  }

  if (card.type === 'diagram') {
    return (
      <div className="jm-stack">
        <div>
          <span className="jm-tag jm-tag--success">{card.badge}</span>
        </div>
        <h2 style={{ margin: 0 }}>{card.title}</h2>
        <ArchitectureDiagram spec={card.diagram} />
        <div className="jm-banner jm-banner--success">
          <p className="jm-banner__title">Key takeaway</p>
          <p style={{ margin: 0 }}>{card.takeaway}</p>
        </div>
      </div>
    );
  }

  if (card.type === 'tradeoff') {
    return (
      <div className="jm-stack">
        <div>
          <span className="jm-tag jm-tag--warning">{card.badge}</span>
        </div>
        <h2 style={{ margin: 0 }}>{card.title}</h2>
        <div className="jc-tradeoff-list">
          {card.options.map((opt) => (
            <div key={opt.name} className="jc-tradeoff-row">
              <div className="jc-tradeoff-row__title">{opt.name}</div>
              <p style={{ margin: '0 0 var(--jm-space-1)', fontSize: 'var(--jm-font-size-sm)' }}>
                <strong>Use when:</strong> {opt.whenToUse}
              </p>
              <p className="jm-secondary-text" style={{ margin: 0, fontSize: 'var(--jm-font-size-sm)' }}>
                <strong>Watch out:</strong> {opt.watchOut}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="jm-stack">
      <div>
        <span className="jm-tag jm-tag--info">{card.badge}</span>
      </div>
      <h2 style={{ margin: 0 }}>{card.title}</h2>
      <p style={{ margin: 0 }}>{card.explanation}</p>
      <div className="jc-prompt-block">
        <div className="jc-prompt-block__header">
          <span>Prompt rule for your AI</span>
          <button
            type="button"
            className="jm-button jm-button--secondary"
            onClick={() => handleCopyPrompt(card.promptText)}
            style={{ padding: 'var(--jm-space-1) var(--jm-space-2)', fontSize: 'var(--jm-font-size-xs)' }}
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
        <pre className="jc-prompt-block__code">
          <code>{card.promptText}</code>
        </pre>
      </div>
      {card.antiPattern && (
        <div className="jm-banner jm-banner--error">
          <p className="jm-banner__title">Avoid this</p>
          <p style={{ margin: 0 }}>{card.antiPattern}</p>
        </div>
      )}
    </div>
  );
};
