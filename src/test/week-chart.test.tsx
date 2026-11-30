import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import WeekChart from '@/components/WeekChart';

describe('lightweight weekly chart', () => {
  it('shows daily values and scales bars proportionally', () => {
    const { container } = render(<WeekChart data={[{ label: 'Mon', minutes: 20 }, { label: 'Tue', minutes: 40 }]} />);
    expect(screen.getByRole('list', { name: /focus minutes/i })).toBeTruthy();
    expect(screen.getByText('20')).toBeTruthy();
    expect(screen.getByText('40')).toBeTruthy();
    expect(Array.from(container.querySelectorAll<HTMLElement>('[style]')).map(el => el.style.height)).toEqual(['50%', '100%']);
  });
  it('handles zero minutes without invalid bar heights', () => {
    const { container } = render(<WeekChart data={[{ label: 'Mon', minutes: 0 }]} />);
    expect(container.querySelector<HTMLElement>('[style]')?.style.height).toBe('0%');
  });
});
