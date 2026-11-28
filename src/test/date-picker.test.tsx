import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import DatePicker from '@/components/DatePicker';
import CountdownPanel from '@/components/CountdownPanel';
import { formatDateKey, parseDateKey } from '@/lib/dates';
import { toDateKey, useStore } from '@/store/useStore';
import { useProStore } from '@/store/useProStore';

// The calendar is downloaded on demand, and the very first load can be slow on a busy or slower computer.
vi.setConfig({ testTimeout: 30000, hookTimeout: 30000 });
const SLOW = { timeout: 15000 };

class Observer { observe() {} unobserve() {} disconnect() {} }
beforeAll(async () => {
  // The popover positions itself with ResizeObserver, which jsdom does not have.
  (globalThis as unknown as Record<string, unknown>).ResizeObserver ??= Observer;
  (globalThis as unknown as Record<string, unknown>).IntersectionObserver ??= Observer;
  // Load the calendar once up front, so the tests below measure behaviour, not download speed.
  await import('@/components/ui/calendar');
  await import('@/components/DatePicker');
});

/** The clickable day buttons of the open calendar (excluding the greyed days of neighbouring months). */
const dayButtons = async () => {
  const all = await screen.findAllByRole('gridcell', {}, SLOW);
  return all.filter(b => !b.className.includes('day-outside'));
};
const day = async (n: number) => {
  const found = (await dayButtons()).find(b => b.textContent === String(n));
  if (!found) throw new Error(`day ${n} not found`);
  return found;
};

describe('date helpers', () => {
  it('parses a key as local midnight, with no time zone shift', () => {
    const d = parseDateKey('2026-12-15')!;
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 11, 15, 0]);
    expect(toDateKey(d)).toBe('2026-12-15'); // round trip
  });

  it('rejects things that are not a date key', () => {
    for (const bad of ['', 'tomorrow', '15/12/2026', '2026-1-5']) expect(parseDateKey(bad)).toBeUndefined();
    expect(formatDateKey('nope')).toBe('');
  });

  it('formats a key for display', () => {
    const text = formatDateKey('2026-12-15');
    expect(text).toContain('2026');
    expect(text).toContain('15');
    expect(text).toContain('Dec');
  });
});

describe('DatePicker', () => {
  it('shows a placeholder, then the chosen date', () => {
    const { rerender } = render(<DatePicker value="" onChange={() => {}} />);
    expect(screen.getByText('Pick date')).toBeTruthy();
    rerender(<DatePicker value="2026-12-15" onChange={() => {}} />);
    expect(screen.queryByText('Pick date')).toBeNull();
    expect(screen.getByLabelText('Choose a date').textContent).toContain('2026');
  });

  it('opens on the month of the current value with that day highlighted', async () => {
    render(<DatePicker value="2026-12-15" onChange={() => {}} />);
    fireEvent.click(screen.getByLabelText('Choose a date'));
    expect(await screen.findByText(/December 2026/, {}, SLOW)).toBeTruthy();
    expect((await day(15)).getAttribute('aria-selected')).toBe('true');
    expect((await day(16)).getAttribute('aria-selected')).not.toBe('true');
  });

  it('reports the picked day as a local YYYY-MM-DD string and closes', async () => {
    const onChange = vi.fn();
    render(<DatePicker value="2026-12-15" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('Choose a date'));
    fireEvent.click(await day(20));
    expect(onChange).toHaveBeenCalledWith('2026-12-20');
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull(), SLOW);
  });

  it('moves between months with the arrows', async () => {
    render(<DatePicker value="2026-12-15" onChange={() => {}} />);
    fireEvent.click(screen.getByLabelText('Choose a date'));
    await screen.findByText(/December 2026/, {}, SLOW);
    fireEvent.click(screen.getByLabelText(/next month/i));
    expect(await screen.findByText(/January 2027/, {}, SLOW)).toBeTruthy();
  });
});

describe('Countdowns panel uses the themed picker', () => {
  beforeEach(() => {
    useStore.setState({ countdowns: [] });
    useProStore.setState({ isPro: false });
  });

  it('has no browser-native date field', async () => {
    const { container } = render(<CountdownPanel />);
    expect(container.querySelector('input[type="date"]')).toBeNull();
    expect(await screen.findByLabelText('Countdown date', {}, SLOW)).toBeTruthy(); // arrives after the background load
  });

  it('shows a look-alike while the picker loads, so the row does not jump', () => {
    const { container } = render(<CountdownPanel />);
    expect(container.textContent).toContain('Pick date');
  });

  it('adds a countdown for the day picked in the calendar', async () => {
    render(<CountdownPanel />);
    fireEvent.change(screen.getByPlaceholderText(/Exam/), { target: { value: 'Final exam' } });
    fireEvent.click(await screen.findByLabelText('Countdown date', {}, SLOW));
    fireEvent.click(await day(15)); // opens on the current month
    fireEvent.click(screen.getByLabelText('Add countdown'));

    const now = new Date();
    const expected = toDateKey(new Date(now.getFullYear(), now.getMonth(), 15));
    expect(useStore.getState().countdowns).toMatchObject([{ title: 'Final exam', date: expected }]);
    expect(screen.getByText('Final exam')).toBeTruthy();
  });

  it('does not add anything until a date is picked', () => {
    render(<CountdownPanel />);
    fireEvent.change(screen.getByPlaceholderText(/Exam/), { target: { value: 'No date yet' } });
    fireEvent.click(screen.getByLabelText('Add countdown'));
    expect(useStore.getState().countdowns).toEqual([]);
  });
});

describe('source guard', () => {
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap(d =>
      d.isDirectory() ? walk(path.join(dir, d.name)) : /\.tsx$/.test(d.name) ? [path.join(dir, d.name)] : []);

  it('no screen uses the browser-native date input (it ignores the app theme)', () => {
    const root = path.resolve(__dirname, '..');
    const offenders = walk(root)
      .filter(f => !f.includes(`${path.sep}test${path.sep}`))
      .filter(f => /type=["']date["']/.test(fs.readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});