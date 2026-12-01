import React, { useEffect, useId, useRef, useState } from 'react';
import type { GlossaryTerm } from '../data/glossary';

interface TermTooltipProps {
  term: GlossaryTerm;
  label: string;
}

export const TermTooltip: React.FC<TermTooltipProps> = ({ term, label }) => {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const popoverId = useId();

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 120);
  };

  useEffect(() => {
    if (!open) return;

    if (wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      setAlignRight(rect.left > window.innerWidth - 300);
    }

    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => () => cancelClose(), []);

  return (
    <span
      ref={wrapRef}
      className="jc-term-wrap"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        className="jc-term-trigger"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={() => setOpen((prev) => !prev)}
      >
        {label}
      </button>

      {open && (
        <span
          id={popoverId}
          role="tooltip"
          className={`jm-popover ${alignRight ? 'jm-popover--right' : ''}`}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <span className="jm-popover__header">
            <span className="jm-popover__title">{term.term}</span>
            <span className="jm-tag">Part {term.partNumber}</span>
          </span>
          <span className="jm-popover__body">{term.shortDefinition}</span>
          <a
            href={`#glossary/${term.id}`}
            className="jm-popover__link"
            onClick={() => setOpen(false)}
          >
            View in glossary
          </a>
        </span>
      )}
    </span>
  );
};
