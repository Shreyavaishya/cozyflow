import { lazy, Suspense, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toDateKey } from '@/store/useStore';
import { formatDateKey, parseDateKey } from '@/lib/dates';

// The calendar library is downloaded only the first time someone opens a date picker.
const Calendar = lazy(() => import('@/components/ui/calendar').then(m => ({ default: m.Calendar })));

interface Props {
  value: string; // "YYYY-MM-DD" or ""
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

/**
 * A calendar in Cozy Flow's own style (colors, fonts, accent and dark mode) instead of the browser's built-in one,
 * which cannot be themed. Dates are exchanged as local "YYYY-MM-DD" strings, so there are no time-zone shifts.
 */
const DatePicker = ({ value, onChange, placeholder = 'Pick date', ariaLabel = 'Choose a date' }: Props) => {
  const [open, setOpen] = useState(false);
  const selected = parseDateKey(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-muted/50 px-2.5 py-2 text-xs outline-none focus-visible:ring-2 ring-primary/30 hover:bg-muted/70"
        >
          <CalendarDays size={14} className="text-primary" />
          <span className={selected ? '' : 'text-muted-foreground'}>{selected ? formatDateKey(value) : placeholder}</span>
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-auto rounded-2xl border-border/60 bg-popover/95 p-2 shadow-xl backdrop-blur-xl">
        <Suspense fallback={<div className="h-[19rem] w-[17.5rem] animate-pulse rounded-xl bg-muted/50" />}>
          <Calendar
            mode="single"
            selected={selected}
            defaultMonth={selected}
            onSelect={(day) => {
              if (day) { onChange(toDateKey(day)); setOpen(false); }
            }}
            initialFocus
            classNames={{
              caption_label: 'font-serif text-sm font-semibold',
              head_cell: 'text-muted-foreground rounded-md w-9 text-[0.75rem] font-medium',
              day: 'h-9 w-9 rounded-xl p-0 text-sm font-normal hover:bg-muted aria-selected:opacity-100',
              day_selected: 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
              day_today: 'bg-transparent font-semibold text-primary ring-1 ring-primary/50',
              nav_button: 'h-7 w-7 rounded-lg bg-transparent p-0 text-muted-foreground hover:bg-muted hover:text-foreground',
            }}
          />
        </Suspense>
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;