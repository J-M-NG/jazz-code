export interface SectionPosition {
  unitNumber: number;
  top: number;
}

export function findActiveUnitNumber(
  sections: SectionPosition[],
  options: {
    thresholdTop: number;
    atBottom: boolean;
  }
): number | null {
  if (sections.length === 0) return null;
  if (options.atBottom) {
    return sections[sections.length - 1].unitNumber;
  }

  let active = sections[0].unitNumber;
  for (const section of sections) {
    if (section.top <= options.thresholdTop) {
      active = section.unitNumber;
    } else {
      break;
    }
  }
  return active;
}
