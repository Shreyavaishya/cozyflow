/** Lightweight seven-day chart with values available on touch and to assistive technology. */
const WeekChart = ({ data }: { data: { label: string; minutes: number }[] }) => {
  const max = Math.max(1, ...data.map(day => day.minutes));
  return (
    <ul aria-label="Focus minutes over the last seven days" className="flex h-full gap-1 sm:gap-2">
      {data.map((day, index) => (
        <li key={index} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={`${day.label}: ${day.minutes} min`}>
          <span className="text-[10px] tabular-nums text-muted-foreground">{day.minutes}</span>
          <div className="flex min-h-0 w-full flex-1 items-end justify-center" aria-hidden="true">
            <div className="w-3/4 max-w-10 rounded-t-md bg-primary" style={{ height: `${Math.max(0, day.minutes) / max * 100}%` }} />
          </div>
          <span className="max-w-full truncate text-[11px] text-muted-foreground">{day.label}</span>
        </li>
      ))}
    </ul>
  );
};

export default WeekChart;
