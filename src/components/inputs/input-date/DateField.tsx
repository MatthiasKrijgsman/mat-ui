import { useMemo } from "react";
import { IconCalendar, IconCalendarTime } from "@tabler/icons-react";
import { Calendar } from "@/components/inputs/input-date/Calendar.tsx";
import { TimeWheels } from "@/components/inputs/input-date/TimeWheels.tsx";
import { MaskedDateField, type MaskedDateFieldBaseProps } from "@/components/inputs/input-date/MaskedDateField.tsx";
import {
  clampDate,
  completeDateText,
  formatDateText,
  isDayOutOfRange,
  isValidDate,
  parseDateFormat,
  parseDateText,
  startOfDay,
  stepDateSegment,
  toISOLocal,
  type WeekStart,
} from "@/util/date.util.ts";

export type { Size } from "@/components/inputs/input-date/MaskedDateField.tsx";

export type DateFieldProps = MaskedDateFieldBaseProps & {
  /** The date, in local time. Null while the field is empty or not yet a complete, valid date. */
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  /**
   * How the date is typed and shown, from the tokens `dd`, `MM`, `yyyy`, `HH`
   * (24-hour) and `mm` with any separators between them — e.g. `MM/dd/yyyy`.
   */
  format?: string;
  min?: Date;
  max?: Date;
  /** BCP 47 locale for the calendar's month and weekday names; defaults to the `LocaleProvider`'s, else the browser's. */
  locale?: string;
  /** First day of the week, 0 (Sunday) – 6. Defaults to 1 (Monday). */
  weekStartsOn?: WeekStart;
  /** Adds the hour and minute wheels to the picker. */
  withTime?: boolean;
  /** Minutes between the options of the minute wheel. Typing is not restricted by it. */
  minuteStep?: number;
}


/* The single-date field behind InputDate and InputDateTime: a calendar, plus time wheels when `withTime`. */
export const DateField = (props: DateFieldProps) => {

  const {
    format = 'dd-MM-yyyy',
    min,
    max,
    locale,
    weekStartsOn,
    withTime = false,
    minuteStep,
    placeholder,
    ...rest
  } = props;

  const segments = useMemo(() => parseDateFormat(format), [format]);

  const inRange = (date: Date) => withTime
    ? (!min || date.getTime() >= min.getTime()) && (!max || date.getTime() <= max.getTime())
    : !isDayOutOfRange(date, min, max);

  const clamp = (date: Date) => withTime ? clampDate(date, min, max) : date;

  return (
    <MaskedDateField<Date>
      segments={ segments }
      isValid={ isValidDate }
      format={ (date) => formatDateText(segments, date) }
      parse={ (text) => {
        const date = parseDateText(segments, text);
        return date && inRange(date) ? date : null;
      } }
      complete={ (text) => completeDateText(segments, text) }
      stepSegment={ (current, segment, direction) => {
        const next = current ? stepDateSegment(current, segment.type, direction) : clampDate(withTime ? new Date() : startOfDay(new Date()), min, max);
        return inRange(next) ? next : null;
      } }
      serialize={ (date) => toISOLocal(date, withTime) }
      Icon={ withTime ? IconCalendarTime : IconCalendar }
      placeholder={ placeholder ?? format.toLowerCase() }
      renderPicker={ ({ value, labels, autoFocus, pick }) => (
        <div className={ 'mat:flex mat:flex-row' }>
          <Calendar
            value={ value }
            onChange={ (picked) => pick(clamp(picked), !withTime) }
            min={ min }
            max={ max }
            locale={ locale }
            weekStartsOn={ weekStartsOn }
            labels={ labels }
            autoFocus={ autoFocus }
          />
          { withTime && (
            <TimeWheels
              value={ value }
              onChange={ (picked) => pick(clamp(picked), false) }
              min={ min }
              max={ max }
              minuteStep={ minuteStep }
              labels={ labels }
            />
          ) }
        </div>
      ) }
      { ...rest }
    />
  );
};
