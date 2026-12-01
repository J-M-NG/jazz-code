import React, { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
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
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (card.type === 'story') {
    return (
      <div className="jc-animate-in">
        <span className="jc-card-badge story">{card.badge}</span>
        <h2 className="jc-card-title">{card.title}</h2>
        <p className="jc-card-body">{card.body}</p>
        {card.analogy && (
          <div className="jc-analogy-box">
            <div className="jc-analogy-label">{card.analogy.label}</div>
            <p className="jc-analogy-text">{card.analogy.text}</p>
          </div>
        )}
      </div>
    );
  }

  if (card.type === 'diagram') {
    return (
      <div className="jc-animate-in">
        <span className="jc-card-badge diagram">{card.badge}</span>
        <h2 className="jc-card-title">{card.title}</h2>
        <ArchitectureDiagram spec={card.diagram} />
        <div className="jc-takeaway-box">
          <strong>Key takeaway:</strong> {card.takeaway}
        </div>
      </div>
    );
  }

  if (card.type === 'tradeoff') {
    return (
      <div className="jc-animate-in">
        <span className="jc-card-badge tradeoff">{card.badge}</span>
        <h2 className="jc-card-title">{card.title}</h2>
        <div className="jc-tradeoff-grid">
          {card.options.map((opt) => (
            <div key={opt.name} className="jc-tradeoff-item">
              <div className="jc-tradeoff-name">{opt.name}</div>
              <div className="jc-tradeoff-row">
                <strong>Use when:</strong> {opt.whenToUse}
              </div>
              <div className="jc-tradeoff-row">
                <strong>Watch out:</strong> {opt.watchOut}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="jc-animate-in">
      <span className="jc-card-badge">
        <Sparkles size={13} />
        {card.badge}
      </span>
      <h2 className="jc-card-title">{card.title}</h2>
      <p className="jc-card-body">{card.explanation}</p>
      <div className="jc-prompt-box">
        <div className="jc-prompt-header">
          <span>Prompt Rule for Your AI</span>
          <button
            type="button"
            className="jc-btn jc-btn-secondary jc-btn-sm"
            onClick={() => handleCopyPrompt(card.promptText)}
          >
            {copied ? (
              <>
                <Check size={14} color="var(--jc-primary)" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Prompt</span>
              </>
            )}
          </button>
        </div>
        <div className="jc-prompt-code">{card.promptText}</div>
      </div>
      {card.antiPattern && (
        <div className="jc-antipattern-box">
          <strong>Avoid this:</strong> {card.antiPattern}
        </div>
      )}
    </div>
  );
};
