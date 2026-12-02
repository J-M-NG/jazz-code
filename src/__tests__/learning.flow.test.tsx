// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('End-to-end learning and review flow', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
    window.HTMLElement.prototype.scrollIntoView = () => {};
    window.scrollTo = () => {};
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 2, 10, 0, 0));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('schedules a missed chapter check for review and clears the due-today queue once answered correctly', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Open Chapter 1 (u1-l1)
    await user.click(screen.getByRole('button', { name: /Read Chapter 1/i }));
    expect(
      screen.getByRole('heading', { name: 'The 3-box mental model' })
    ).toBeTruthy();

    // 2. Start check, pick a wrong answer, and submit
    await user.click(screen.getByRole('button', { name: /Start check/i }));
    await user.click(
      screen.getByRole('radio', {
        name: /A frontend that connects directly to cloud Postgres from browser JavaScript/i,
      })
    );
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    expect(screen.getByText('Not quite: here is why')).toBeTruthy();

    // Missed checks enter Leitner box 1 (+1 day), so advance to the next day when it is due
    vi.setSystemTime(new Date(2026, 11, 3, 10, 0, 0));

    // 3. Navigate to Review via header tab
    await user.click(screen.getByRole('button', { name: /^Review/i }));
    expect(await screen.findByRole('heading', { name: 'Review queue' })).toBeTruthy();
    expect(screen.getAllByText('Due today: 1').length).toBeGreaterThan(0);

    // 4. See missed question u1-l1-q1, choose the correct answer, and submit
    expect(
      screen.getByText('Which architecture is the cleanest starting point?')
    ).toBeTruthy();
    await user.click(
      screen.getByRole('radio', {
        name: /A frontend-only app that saves notes to browser localStorage/i,
      })
    );
    await user.click(screen.getByRole('button', { name: 'Check answer' }));
    expect(screen.getByRole('alert').textContent).toContain('Correct');

    // 5. Finish review and verify the due-today queue is now empty
    await user.click(screen.getByRole('button', { name: 'Finish review' }));
    expect(screen.getByText('Due today: 0')).toBeTruthy();
    expect(screen.getByText(/You are caught up for today/i)).toBeTruthy();
  });
});
