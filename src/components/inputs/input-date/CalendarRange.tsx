import { useState } from "react";
import { CalendarBase, type CalendarBaseProps } from "@/components/inputs/input-date/CalendarBase.tsx";
import { type DateRange, orderDateRange, startOfDay } from "@/util/date.util.ts";


export type CalendarRangeProps = Omit<CalendarBaseProps, 'range' | 'onSelectDay'> & {
  value?: DateRange | null;
  /** Called once both days are picked — in either order; `start` is never after `end`. */
  onChange?: (value: DateRange) => void;
}

/* A month grid that picks a range: the first press sets one end, the second the other, with a bar drawn between them. */
export const CalendarRange = (props: CalendarRangeProps) => {
  const { value = null, onChange, ...rest } = props;

  // The first day of a range still being picked
  const [anchor, setAnchor] = useState<Date | null>(null);

  // A value set from outside abandons the pick in progress
  const valueKey = value ? `${ startOfDay(value.start).getTime() }/${ startOfDay(value.end).getTime() }` : '';
  const [syncedKey, setSyncedKey] = useState(valueKey);
  if (valueKey !== syncedKey) {
    setSyncedKey(valueKey);
    setAnchor(null);
  }

  const handleSelectDay = (day: Date) => {
    if (!anchor) {
      setAnchor(day);
      return;
    }
    setAnchor(null);
    onChange?.(orderDateRange(anchor, day));
  };

  return (
    <CalendarBase
      range={ anchor ? { start: anchor, end: null } : { start: value?.start ?? null, end: value?.end ?? null } }
      onSelectDay={ handleSelectDay }
      { ...rest }
    />
  );
};
