import React from 'react';
import { GLOSSARY_TERMS, type GlossaryTerm } from '../data/glossary';
import { TermTooltip } from '../components/TermTooltip';

export type TextSegment =
  | { type: 'text'; text: string }
  | { type: 'term'; text: string; term: GlossaryTerm };

interface AliasEntry {
  alias: string;
  aliasLower: string;
  term: GlossaryTerm;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALIAS_ENTRIES: AliasEntry[] = GLOSSARY_TERMS.filter(
  (t) => t.inlineHighlight !== false
)
  .flatMap((term) =>
    term.aliases.map((alias) => ({
      alias,
      aliasLower: alias.toLowerCase(),
      term,
    }))
  )
  .sort((a, b) => b.alias.length - a.alias.length);

const COMBINED_ALIAS_REGEX =
  ALIAS_ENTRIES.length > 0
    ? new RegExp(
        `(?<![A-Za-z0-9_+])(${ALIAS_ENTRIES.map((e) => escapeRegExp(e.alias)).join('|')})(?![A-Za-z0-9_+])`,
        'gi'
      )
    : null;

const ALIAS_LOOKUP = new Map<string, GlossaryTerm[]>();
for (const entry of ALIAS_ENTRIES) {
  const list = ALIAS_LOOKUP.get(entry.aliasLower) ?? [];
  list.push(entry.term);
  ALIAS_LOOKUP.set(entry.aliasLower, list);
}

export function tokenizeGlossaryText(
  text: string,
  seenTermIds?: Set<string>
): TextSegment[] {
  if (!text || !COMBINED_ALIAS_REGEX) return [{ type: 'text', text }];

  const seen = seenTermIds ?? new Set<string>();
  COMBINED_ALIAS_REGEX.lastIndex = 0;
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = COMBINED_ALIAS_REGEX.exec(text)) !== null) {
    const matchedText = match[0];
    const candidates = ALIAS_LOOKUP.get(matchedText.toLowerCase()) ?? [];
    const matchedTerm = candidates.find((term) => {
      if (!term.caseSensitive) return true;
      return term.aliases.includes(matchedText);
    });

    if (!matchedTerm || seen.has(matchedTerm.id)) {
      continue;
    }

    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        text: text.slice(lastIndex, match.index),
      });
    }

    seen.add(matchedTerm.id);
    segments.push({
      type: 'term',
      text: matchedText,
      term: matchedTerm,
    });
    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      text: text.slice(lastIndex),
    });
  }

  return segments.length > 0 ? segments : [{ type: 'text', text }];
}

export function renderInlineCode(
  text: string,
  options?: { glossary?: boolean }
): React.ReactNode {
  const enableGlossary = options?.glossary ?? true;
  const seenTermIds = new Set<string>();
  const parts = text.includes('`') ? text.split(/(`[^`]+`)/g) : [text];

  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code key={idx} className="jc-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (!enableGlossary) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }

    const segments = tokenizeGlossaryText(part, seenTermIds);
    return (
      <React.Fragment key={idx}>
        {segments.map((seg, segIdx) =>
          seg.type === 'term' ? (
            <TermTooltip
              key={`${idx}-${segIdx}-${seg.term.id}`}
              term={seg.term}
              label={seg.text}
            />
          ) : (
            <React.Fragment key={`${idx}-${segIdx}`}>{seg.text}</React.Fragment>
          )
        )}
      </React.Fragment>
    );
  });
}
