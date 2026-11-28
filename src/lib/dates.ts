/** "2026-12-15" -> a Date at local midnight (never shifted by the time zone). */
export const parseDateKey = (value: string): Date | undefined => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return undefined;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? undefined : d;
};

const formatter = () => new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** "2026-12-15" -> "15 Dec 2026" (order follows the visitor's language). */
export const formatDateKey = (value: string): string => {
  const d = parseDateKey(value);
  return d ? formatter().format(d) : '';
};