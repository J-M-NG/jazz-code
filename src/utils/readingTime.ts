import type { Lesson } from '../types/curriculum';

function countWords(text?: string): number {
  if (!text) return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function readingMinutes(lesson: Lesson): number {
  let words = countWords(lesson.subtitle);
  let diagramCards = 0;

  for (const card of lesson.cards) {
    switch (card.type) {
      case 'story':
        words += countWords(card.body);
        words += countWords(card.analogy?.text);
        words += countWords(card.symptom?.text);
        words += countWords(card.goDeeper?.text);
        break;
      case 'diagram':
        diagramCards += 1;
        words += countWords(card.takeaway);
        break;
      case 'comparison':
        diagramCards += 1;
        for (const col of card.columns) {
          words += countWords(col.summary);
          for (const pt of col.points) {
            words += countWords(pt);
          }
        }
        words += countWords(card.takeaway);
        break;
      case 'tradeoff':
        for (const opt of card.options) {
          words += countWords(opt.name);
          words += countWords(opt.whenToUse);
          words += countWords(opt.watchOut);
        }
        break;
      case 'ai-prompt':
        words += countWords(card.explanation);
        words += countWords(card.promptText);
        break;
    }
  }

  return Math.max(
    1,
    Math.round(words / 200 + diagramCards * 0.5 + lesson.checks.length * 0.5)
  );
}
