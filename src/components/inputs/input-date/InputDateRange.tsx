import { useMemo } from "react";
import { IconCalendarWeek } from "@tabler/icons-react";
import { CalendarBase } from "@/components/inputs/input-date/CalendarBase.tsx";
import { MaskedDateField, type MaskedDateFieldBaseProps } from "@/components/inputs/input-date/MaskedDateField.tsx";
import {
  clampDate,
  completeDateText,
  type DateRange,
  formatDateRangeText,
  isDayOutOfRange,
  isValidDateRange,
  orderDateRange,
  parseDateRangeFormat,
  parseDateRangeText,
  startOfDay,
  stepDateSegment,
  toISOLocal,
  type WeekStart,
} from "@/util/date.util.ts";

export type { Size } from "@/components/inputs/input-date/MaskedDateField.tsx";

export type InputDateRangeProps = MaskedDateFieldBaseProps & {
  /** The two days, in local time at midnight. Null while the field is empty or either date is incomplete. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange | null) => void;
  /**
   * How each of the two dates is typed and shown, from the tokens `dd`, `MM`
   * and `yyyy` with any separators between them — e.g. `MM/dd/yyyy`.
   */
  format?: string;
  min?: Date;
  max?: Date;
  /** BCP 47 locale for the calendar's month and weekday names; defaults to the `LocaleProvider`'s, else the browser's. */
  locale?: string;
  /** First day of the week, 0 (Sunday) – 6. Defaults to 1 (Monday). */
  weekStartsOn?: WeekStart;
}


/*
 * Two masked dates in one field, with a calendar that draws a bar between
 * them. The first press in the calendar sets one end and the second the
 * other; until then the text holds just the start, so typing can finish it.
 */
export const InputDateRange = (props: InputDateRangeProps) => {

  const {
    format = 'dd-MM-yyyy',
    min,
    max,
    locale,
    weekStartsOn,
    placeholder,
    ...rest
  } = props;

  const segments = useMemo(() => parseDateRangeFormat(format), [format]);
  const half = segments.length / 2;

  const formatRange = (range: DateRange) => formatDateRangeText(segments, range.start, range.end);

  return (
    <MaskedDateField<DateRange>
      segments={ segments }
      isValid={ isValidDateRange }
      format={ formatRange }
      parse={ (text) => {
        const { start, end } = parseDateRangeText(segments, text);
        if (!start || !end || isDayOutOfRange(start, min, max) || isDayOutOfRange(end, min, max)) return null;
        // Typed back to front is still a range
        return orderDateRange(start, end);
      } }
      complete={ (text) => completeDateText(segments, text) }
      stepSegment={ (current, segment, direction) => {
        if (!current) {
          const today = startOfDay(clampDate(new Date(), min, max));
          return { start: today, end: today };
        }
        const steppingStart = segment.index < half;
        const stepped = stepDateSegment(steppingStart ? current.start : current.end, segment.type, direction);
        if (isDayOutOfRange(stepped, min, max)) return null;
        // An end stepped past the other takes it along, so the range never turns inside out
        return steppingStart
          ? { start: stepped, end: stepped.getTime() > current.end.getTime() ? stepped : current.end }
          : { start: stepped.getTime() < current.start.getTime() ? stepped : current.start, end: stepped };
      } }
      serialize={ (range) => `${ toISOLocal(range.start, false) }/${ toISOLocal(range.end, false) }` }
      Icon={ IconCalendarWeek }
      placeholder={ placeholder ?? `${ format.toLowerCase() } – ${ format.toLowerCase() }` }
      renderPicker={ ({ text, labels, autoFocus, pick, type }) => {
        // Read from the text rather than the value, so a lone start date already shows in the calendar
        const typed = parseDateRangeText(segments, text);
        const picking = !!typed.start && !typed.end;
        return (
          <CalendarBase
            range={ typed }
            onSelectDay={ (day) => {
              if (picking) pick(orderDateRange(typed.start!, day), true);
              else type(formatDateRangeText(segments, day, null));
            } }
            min={ min }
            max={ max }
            locale={ locale }
            weekStartsOn={ weekStartsOn }
            labels={ labels }
            autoFocus={ autoFocus }
          />
        );
      } }
      { ...rest }
    />
  );
};
