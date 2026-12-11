import * as React from "react";
import { useRef, useState } from "react";
import { mergeRefs } from "react-merge-refs";
import type { TablerIcon } from "@tabler/icons-react";
import { classNames } from "@/util/classnames.util.ts";
import { InputLabel } from "@/components/inputs/InputLabel.tsx";
import { InputErrorIcon } from "@/components/inputs/InputErrorIcon.tsx";
import { InputIconButton } from "@/components/inputs/InputIconButton.tsx";
import { InputIconButtonTray } from "@/components/inputs/InputIconButtonTray.tsx";
import { InputDescription } from "@/components/inputs/InputDescription.tsx";
import { InputError } from "@/components/inputs/InputError.tsx";
import { DropdownPanel } from "@/components/dropdown-menu/DropdownPanel.tsx";
import { usePopover } from "@/popover/use-popover.tsx";
import { useDismiss } from "@/hooks/use-dismiss.ts";
import { ControlSizeContext } from "@/control-size/use-control-size.ts";
import { type InputVariant, inputVariantClasses } from "@/components/inputs/input-variant.util.ts";
import {
  sizeFontClasses,
  sizeHeightClasses,
  sizePaddingLeftClasses,
  sizePaddingRightWithTrayClasses,
  sizePaddingRightWithTrayTwoClasses,
} from "@/control-size/control-size.util.ts";
import { type DateLabels, type DateSegment, dateSegmentAt, editDateText } from "@/util/date.util.ts";
import { useLocale } from "@/locale/use-locale.ts";


export type Size = 'sm' | 'md' | 'lg';

/* The props every masked date field shares, whatever its value is. */
export type MaskedDateFieldBaseProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'> & {
  label?: string | React.ReactNode;
  description?: string | React.ReactNode;
  error?: string | React.ReactNode;
  size?: Size;
  variant?: InputVariant;
  /** Overrides individual `date` messages for this field and its picker. */
  labels?: Partial<DateLabels>;
  ref?: React.Ref<HTMLInputElement>;
}

/* What the popover's content gets to work with. */
export type MaskedDateFieldPicker<V> = {
  /** The committed value: null while the text is empty, incomplete or invalid. */
  value: V | null;
  /** The masked text as it stands, complete or not. */
  text: string;
  labels: DateLabels;
  /** True when the picker was opened from the keyboard and should take focus. */
  autoFocus: boolean;
  /** Sets the value; `close` also closes the popover and returns focus to the field. */
  pick: (value: V, close: boolean) => void;
  /** Replaces the text, as if it had been typed — for a pick that is not a whole value yet. */
  type: (text: string) => void;
}

export type MaskedDateFieldProps<V> = MaskedDateFieldBaseProps & {
  value?: V | null;
  defaultValue?: V | null;
  onChange?: (value: V | null) => void;
  /** The mask, from `parseDateFormat` / `parseDateRangeFormat`. */
  segments: DateSegment[];
  isValid: (value: V | null | undefined) => value is V;
  format: (value: V) => string;
  /** The value of complete masked text; null when it is incomplete, not a real date or out of bounds. */
  parse: (text: string) => V | null;
  /** Finishes half-typed text when the field is left; null when it cannot be. */
  complete: (text: string) => string | null;
  /** Steps the segment at `index` (an arrow key); null when the step is not allowed. */
  stepSegment: (value: V | null, segment: { type: DateSegment['type']; index: number }, direction: number) => V | null;
  /** What the hidden input submits under `name`. */
  serialize: (value: V) => string;
  Icon: TablerIcon;
  renderPicker: (picker: MaskedDateFieldPicker<V>) => React.ReactNode;
}


/* The masked text field + popover behind InputDate, InputDateTime and InputDateRange. */
export const MaskedDateField = <V, >(props: MaskedDateFieldProps<V>) => {

  const {
    className,
    label,
    description,
    error,
    size = 'md',
    variant = 'default',
    value,
    defaultValue,
    onChange,
    segments,
    isValid,
    format,
    parse,
    complete,
    stepSegment,
    serialize,
    Icon,
    renderPicker,
    labels: labelsProp,
    placeholder,
    name,
    disabled,
    readOnly,
    onClick,
    onKeyDown,
    ref,
    ...rest
  } = props;

  const { messages } = useLocale();
  const labels = { ...messages.date, ...labelsProp };

  const [internalValue, setInternalValue] = useState<V | null>(defaultValue ?? null);
  const rawValue = value !== undefined ? value : internalValue;
  const current = isValid(rawValue) ? rawValue : null;
  const currentText = current ? format(current) : '';

  // `text` is what the user is typing; it is only replaced when the value changes from outside
  const [text, setText] = useState(currentText);
  const [syncedText, setSyncedText] = useState(currentText);
  if (currentText !== syncedText) {
    setSyncedText(currentText);
    setText(currentText);
  }

  const [open, setOpen] = useState(false);
  const [focusPicker, setFocusPicker] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const { anchorRef, Popover } = usePopover({
    placement: 'bottom-start',
    open,
    onOpenChange: setOpen,
  });

  useDismiss(open, () => {
    // Escape from inside the picker hands focus back to the field
    if (panelRef.current?.contains(document.activeElement)) inputRef.current?.focus();
    setOpen(false);
  });

  const commit = (next: V | null) => {
    const nextText = next ? format(next) : '';
    setSyncedText(nextText);
    if (value === undefined) setInternalValue(next);
    if (nextText !== currentText) onChange?.(next);
  };

  /* Writes the text and caret to the DOM right away, so the caret survives React re-applying the value. */
  const show = (nextText: string, selectionStart: number, selectionEnd: number = selectionStart) => {
    setText(nextText);
    const input = inputRef.current;
    if (!input) return;
    input.value = nextText;
    if (document.activeElement === input) input.setSelectionRange(selectionStart, selectionEnd);
  };

  const openPicker = (withFocus: boolean) => {
    if (disabled || readOnly) return;
    setFocusPicker(withFocus);
    setOpen(true);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const forwardDelete = (event.nativeEvent as InputEvent).inputType === 'deleteContentForward';
    const result = editDateText(segments, text, input.value, input.selectionStart ?? input.value.length, forwardDelete);
    show(result.text, result.caret);
    commit(parse(result.text));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || readOnly) return;

    if (event.key === 'ArrowDown' && event.altKey) {
      event.preventDefault();
      if (open) panelRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      else openPicker(true);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      // Step the segment under the caret, like a native date input
      event.preventDefault();
      const segment = dateSegmentAt(segments, text, event.currentTarget.selectionStart ?? 0);
      const next = stepSegment(current, segment, event.key === 'ArrowUp' ? 1 : -1);
      if (!next) return;
      const nextText = format(next);
      const range = dateSegmentAt(segments, nextText, segment.start);
      show(nextText, range.start, range.end);
      commit(next);
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  /* Leaving the field settles whatever was typed: completed when it can be, cleared when it cannot. */
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const target = event.relatedTarget as Node | null;
    if (target && (rootRef.current?.contains(target) || panelRef.current?.contains(target))) return;
    setOpen(false);
    const completed = complete(text);
    const next = completed !== null ? parse(completed) : null;
    setText(next ? format(next) : '');
    commit(next);
  };

  const handlePick = (next: V, close: boolean) => {
    setText(format(next));
    commit(next);
    if (close) {
      setOpen(false);
      inputRef.current?.focus();
    }
  };

  const handleType = (nextText: string) => {
    setText(nextText);
    commit(parse(nextText));
  };

  return (
    <ControlSizeContext.Provider value={ size }>
      <div
        ref={ rootRef }
        onBlur={ handleBlur }
        className={ classNames(
          'mat:flex mat:flex-col',
          className
        ) }>
        <InputLabel htmlFor={ rest.id }>{ label }</InputLabel>
        <div className={ 'mat:flex mat:flex-col mat:relative' } ref={ anchorRef }>
          <input
            ref={ mergeRefs([ inputRef, ref ]) }
            type={ 'text' }
            inputMode={ 'numeric' }
            autoComplete={ 'off' }
            placeholder={ placeholder }
            disabled={ disabled }
            readOnly={ readOnly }
            className={ classNames(
              'mat:border-[length:var(--border-width-input)] input-base mat:transition-all mat:duration-[var(--control-transition-duration)] mat:rounded-[var(--border-radius-input)] mat:ring-0 mat:focus:ring-[length:var(--control-ring-width)] mat:focus:outline-none mat:font-[number:var(--font-weight-input-text)] mat:font-[family-name:var(--font-family-numeric)] mat:tabular-nums',
              inputVariantClasses[variant],
              sizeHeightClasses[size],
              sizeFontClasses[size],
              sizePaddingLeftClasses[size],
              error ? sizePaddingRightWithTrayTwoClasses[size] : sizePaddingRightWithTrayClasses[size],
              error && 'input-error',
            ) }
            value={ text }
            onChange={ handleChange }
            onKeyDown={ handleKeyDown }
            onClick={ (event) => {
              onClick?.(event);
              openPicker(false);
            } }
            { ...rest }
          />
          { name && (
            <input type={ 'hidden' } name={ name } value={ current ? serialize(current) : '' }/>
          ) }
          {/* Pressing the tray must not take focus out of the field */ }
          <InputIconButtonTray>
            { error && (
              <InputErrorIcon/>
            ) }
            <div
              role={ 'button' }
              aria-label={ labels.openCalendar }
              aria-expanded={ open }
              onMouseDown={ (event) => event.preventDefault() }
            >
              <InputIconButton
                Icon={ Icon }
                onClick={ () => {
                  if (open) {
                    setOpen(false);
                  } else {
                    inputRef.current?.focus();
                    openPicker(false);
                  }
                } }
              />
            </div>
          </InputIconButtonTray>
          <Popover open={ open }>
            <DropdownPanel
              ref={ panelRef }
              padding={ 'sm' }
              // Clicks in the picker keep the caret in the field, so picking and typing mix freely
              onMouseDown={ (event) => event.preventDefault() }
            >
              { renderPicker({ value: current, text, labels, autoFocus: focusPicker, pick: handlePick, type: handleType }) }
            </DropdownPanel>
          </Popover>
        </div>
        <InputDescription>{ description }</InputDescription>
        <InputError>{ error }</InputError>
      </div>
    </ControlSizeContext.Provider>
  );
};
