import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GlossaryTerm } from '../data/glossary';

interface TermTooltipProps {
  term: GlossaryTerm;
  label: string;
}

interface PopoverCoords {
  left: number;
  top?: number;
  bottom?: number;
}

export const TermTooltip: React.FC<TermTooltipProps> = ({ term, label }) => {
  const [open, setOpen] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  if (prevOpen !== open) {
    setPrevOpen(open);
    if (!open) {
      setCoords(null);
    }
  }
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLSpanElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const pointerDownRef = useRef(false);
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

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const popoverWidth = Math.min(336, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - popoverWidth - 12));
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    if (spaceBelow >= 170 || spaceBelow >= spaceAbove) {
      setCoords({ left, top: Math.round(rect.bottom + 6) });
    } else {
      setCoords({ left, bottom: Math.round(window.innerHeight - rect.top + 6) });
    }
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const onReposition = () => updatePosition();

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onReposition, true);
    window.addEventListener('resize', onReposition);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onReposition, true);
      window.removeEventListener('resize', onReposition);
    };
  }, [open, updatePosition]);

  useEffect(() => () => cancelClose(), []);

  const handleBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (
      !triggerRef.current?.contains(next) &&
      !popoverRef.current?.contains(next)
    ) {
      setOpen(false);
    }
  };

  return (
    <span className="jc-term-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="jc-term-trigger"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          cancelClose();
          setOpen(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return;
          scheduleClose();
        }}
        onPointerDown={() => {
          pointerDownRef.current = true;
        }}
        onFocus={() => {
          if (pointerDownRef.current) return;
          cancelClose();
          setOpen(true);
        }}
        onBlur={handleBlur}
        onClick={() => {
          pointerDownRef.current = false;
          cancelClose();
          setOpen((prev) => !prev);
        }}
      >
        {label}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <span
            ref={popoverRef}
            id={popoverId}
            role="tooltip"
            className="jm-popover"
            style={
              coords
                ? {
                    left: `${coords.left}px`,
                    top: coords.top !== undefined ? `${coords.top}px` : undefined,
                    bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
                  }
                : { visibility: 'hidden' }
            }
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return;
              cancelClose();
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'mouse') return;
              scheduleClose();
            }}
            onBlur={handleBlur}
          >
            <span className="jm-popover__header">
              <span className="jm-popover__title">{term.term}</span>
              <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
                Part {term.partNumber}
              </span>
            </span>
            <span className="jm-popover__body">{term.shortDefinition}</span>
            <a
              href={`#glossary/${term.id}`}
              className="jm-popover__link"
              onClick={() => setOpen(false)}
            >
              View in glossary
            </a>
          </span>,
          document.body
        )}
    </span>
  );
};
