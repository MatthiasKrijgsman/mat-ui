import { CalendarBase, type CalendarBaseProps } from "@/components/inputs/input-date/CalendarBase.tsx";
import { makeDate } from "@/util/date.util.ts";


export type CalendarProps = Omit<CalendarBaseProps, 'range' | 'onSelectDay'> & {
  value?: Date | null;
  /** Called with the picked day; the time of day of `value` is carried over. */
  onChange?: (value: Date) => void;
}

/* A month grid that picks one day. */
export const Calendar = (props: CalendarProps) => {
  const { value = null, onChange, ...rest } = props;
  return (
    <CalendarBase
      range={ { start: value, end: value } }
      onSelectDay={ (day) => onChange?.(makeDate(day.getFullYear(), day.getMonth(), day.getDate(), value?.getHours() ?? 0, value?.getMinutes() ?? 0)) }
      { ...rest }
    />
  );
};
