import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { classNames } from "@/util/classnames.util.ts";
import { IconChevronDown, IconSearch, IconSearchOff, IconX } from "@tabler/icons-react";
import { Badge } from "@/components/Badge.tsx";
import { type BadgeColorKey } from "@/components/BadgeColors.tsx";
import { InputSelectOption } from "@/components/inputs/InputSelectOption.tsx";
import { InputSelectGroupHeader } from "@/components/inputs/InputSelectGroupHeader.tsx";
import { InputSelectDivider } from "@/components/inputs/InputSelectDivider.tsx";
import { useSelectPopover } from "@/popover/use-select-popover.tsx";
import { DropdownPanel } from "@/components/dropdown-menu/DropdownPanel.tsx";
import { InputLabel } from "@/components/inputs/InputLabel.tsx";
import { InputErrorIcon } from "@/components/inputs/InputErrorIcon.tsx";
import { InputIconButton } from "@/components/inputs/InputIconButton.tsx";
import { InputIconButtonTray } from "@/components/inputs/InputIconButtonTray.tsx";
import { InputDescription } from "@/components/inputs/InputDescription.tsx";
import { InputError } from "@/components/inputs/InputError.tsx";
import { useDismiss } from "@/hooks/use-dismiss.ts";
import { useOverflowFit } from "@/hooks/use-overflow-fit.ts";
import { ControlSizeContext } from "@/control-size/use-control-size.ts";
import { useLocale } from "@/locale/use-locale.ts";
import { isSelectOption, selectValueEquals, type Option, type SelectItem } from "@/components/inputs/select-item.ts";
import { type InputVariant, selectTriggerVariantClasses } from "@/components/inputs/input-variant.util.ts";
import {
  sizeFontClasses,
  sizeHeightClasses,
  sizeMinHeightClasses,
  sizePaddingLeftClasses,
  sizeTagInsetLeftClasses,
  sizeTagInsetLeftSingleLineClasses,
  sizePaddingRightWithTrayClasses,
  sizePaddingRightWithTrayTwoClasses,
} from "@/control-size/control-size.util.ts";


export type Size = 'sm' | 'md' | 'lg';

export type InputSelectMultipleProps<T> = {
  name?: string;
  id?: string;
  className?: string;
  label?: string | React.ReactNode;
  description?: string | React.ReactNode;
  options: SelectItem<T>[];
  onSearch?: (search: string) => SelectItem<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  placeholder?: string;
  maxHeight?: number;
  error?: string | React.ReactNode;
  size?: Size;
  variant?: InputVariant;
  singleLine?: boolean;
  color?: BadgeColorKey;
  disabled?: boolean;
  clearable?: boolean;
}

export const InputSelectMultiple = <T, >(props: InputSelectMultipleProps<T>) => {

  const {
    className,
    label,
    description,
    options,
    onChange,
    onSearch,
    value,
    placeholder,
    maxHeight = 300,
    error,
    size = 'md',
    variant = 'default',
    singleLine = false,
    color = 'blue',
    disabled = false,
    clearable = false,
  } = props;

  const { messages } = useLocale();

  const [ open, setOpen ] = useState(false);
  const [ filteredOptions, setFilteredOptions ] = useState<SelectItem<T>[]>(options);
  const [ search, setSearch ] = useState('');
  const [ activeIndex, setActiveIndex ] = useState<number | null>(null);

  const ref = React.useRef<HTMLDivElement>(null);
  const inputSearchRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<Array<HTMLElement | null>>([]);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const trayRef = React.useRef<HTMLDivElement>(null);

  const selectedOptions = useMemo(
    () => value
      .map(v => options.find((item): item is Option<T> => isSelectOption(item) && selectValueEquals(item.value, v)))
      .filter((item): item is Option<T> => item !== undefined),
    [ value, options ],
  );

  const defaultSearch = (q: string): SelectItem<T>[] => {
    if (q === '') return options;
    const lower = q.toLowerCase();
    return options.filter(item => {
      if (!isSelectOption(item)) return true;
      if (typeof item.label === 'string') {
        return item.label.toLowerCase().includes(lower);
      }
      return true;
    });
  };

  const visibleOptions = useMemo(
    () => search !== '' ? filteredOptions : options,
    [ search, filteredOptions, options ],
  );

  const disabledIndices = useMemo(
    () => visibleOptions
      .map((item, i) => (!isSelectOption(item) || item.disabled) ? i : -1)
      .filter(i => i !== -1),
    [ visibleOptions ],
  );

  useDismiss(open, () => setOpen(false));

  useEffect(() => {
    const fn = onSearch ?? defaultSearch;
    setFilteredOptions(fn(search));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ search, options, onSearch ]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputSearchRef.current?.focus(), 100);
      const firstSelectable = options.findIndex(item => isSelectOption(item) && !item.disabled);
      setActiveIndex(firstSelectable >= 0 ? firstSelectable : null);
    } else {
      setActiveIndex(null);
      setSearch('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ open ]);

  useEffect(() => {
    if (!open) return;
    const firstSelectable = visibleOptions.findIndex(item => isSelectOption(item) && !item.disabled);
    setActiveIndex(firstSelectable >= 0 ? firstSelectable : null);
  }, [ search, open, visibleOptions ]);

  const visibleCount = useOverflowFit({
    enabled: singleLine,
    triggerRef: ref,
    measureRef,
    trayRef,
    itemCount: selectedOptions.length,
    deps: [ selectedOptions, error ],
  });

  const { anchorRef, Popover, getReferenceProps, getItemProps } = useSelectPopover({
    placement: 'bottom',
    fullWidth: true,
    minWidth: 200,
    open,
    onOpenChange: setOpen,
    listRef,
    activeIndex,
    onNavigate: setActiveIndex,
    disabledIndices,
  });

  const toggleValue = (v: T) => {
    if (value.some(item => selectValueEquals(item, v))) {
      onChange(value.filter(item => !selectValueEquals(item, v)));
    } else {
      onChange([ ...value, v ]);
    }
  };

  const handleSelect = (idx: number) => {
    const item = visibleOptions[idx];
    if (item && isSelectOption(item) && !item.disabled) {
      toggleValue(item.value);
    }
  };

  const hasSelectableVisible = visibleOptions.some(item => isSelectOption(item));
  const hasSelection = value.length > 0;

  const displayedCount = singleLine ? visibleCount : selectedOptions.length;
  const visibleBadges = selectedOptions.slice(0, displayedCount);
  const hiddenCount = selectedOptions.length - displayedCount;

  return (
    <ControlSizeContext.Provider value={ size }>
      <div
        className={ classNames(
          'mat:flex mat:flex-col',
          className
        ) }>
        <InputLabel>{ label }</InputLabel>

        <div className={ 'mat:relative mat:flex mat:w-full mat:flex-col' } ref={ anchorRef }>
          <div
            { ...getReferenceProps({
              ref,
              role: 'button',
              tabIndex: disabled ? -1 : 0,
              'aria-disabled': disabled,
              onClick: () => { if (!disabled) setOpen(!open); },
              onKeyDown: (e) => {
                if (disabled) return;
                if (e.key === ' ') {
                  e.preventDefault();
                  setOpen(o => !o);
                } else if (e.key === 'Enter' && !open) {
                  e.preventDefault();
                  setOpen(true);
                } else if (e.key === 'Backspace' && !open && hasSelection) {
                  e.preventDefault();
                  onChange(value.slice(0, -1));
                }
              },
            }) }
            className={ classNames(
              'mat:flex mat:flex-row mat:items-center mat:gap-1 mat:border-[length:var(--border-width-input)] select-trigger mat:transition-all mat:duration-[var(--control-transition-duration)] mat:rounded-[var(--border-radius-input)] mat:ring-0 mat:focus:ring-[length:var(--control-ring-width)] mat:focus:outline-none mat:select-none mat:font-[number:var(--font-weight-input-text)] mat:font-[family-name:var(--font-family-base)]',
              selectTriggerVariantClasses[variant],
              singleLine && classNames('mat:flex-nowrap mat:overflow-hidden', sizeHeightClasses[size]),
              !singleLine && classNames('mat:flex-wrap mat:py-1.5', sizeMinHeightClasses[size]),
              sizeFontClasses[size],
              !hasSelection ? sizePaddingLeftClasses[size]
                : singleLine ? sizeTagInsetLeftSingleLineClasses[size] : sizeTagInsetLeftClasses[size],
              clearable && hasSelection ? sizePaddingRightWithTrayTwoClasses[size] : sizePaddingRightWithTrayClasses[size],
              disabled ? 'select-trigger-disabled' : error && 'select-trigger-error',
              !disabled && open && 'mat:ring-[length:var(--control-ring-width)]',
            ) }
          >
            { hasSelection && visibleBadges.map((opt, i) => (
              <Badge
                key={ `badge-${ i }` }
                color={ color }
                className={ classNames(
                  singleLine && displayedCount > 1 && 'mat:shrink-0',
                  (!singleLine || displayedCount === 1) && 'mat:max-w-full mat:min-w-0',
                ) }
              >
                { opt.label }
              </Badge>
            )) }
            { hasSelection && hiddenCount > 0 && (
              <span className={ 'mat:shrink-0 mat:text-sm mat:font-[number:var(--font-weight-input-option-label)] select-placeholder mat:px-1' }>
                { messages.select.more(hiddenCount) }
              </span>
            ) }
            { !hasSelection && placeholder && (
              <span className={ 'select-placeholder' }>{ placeholder }</span>
            ) }
          </div>
          { singleLine && (
            <div
              ref={ measureRef }
              aria-hidden
              className={ 'mat:absolute mat:top-0 mat:left-0 mat:invisible mat:pointer-events-none mat:flex mat:flex-row mat:flex-nowrap mat:items-center mat:gap-1 mat:w-max' }
            >
              { selectedOptions.map((opt, i) => (
                <Badge key={ `measure-${ i }` } color={ color }>
                  { opt.label }
                </Badge>
              )) }
              { selectedOptions.length > 0 && (
                <span className={ 'mat:text-sm mat:font-[number:var(--font-weight-input-option-label)] mat:px-1' }>
                  { messages.select.more(selectedOptions.length) }
                </span>
              ) }
            </div>
          ) }
          <InputIconButtonTray ref={ trayRef }>
            { !disabled && error && (
              <InputErrorIcon/>
            ) }
            { clearable && hasSelection && !disabled && (
              <InputIconButton Icon={ IconX } onClick={ () => onChange([]) }/>
            ) }
            <InputIconButton Icon={ IconChevronDown }/>
          </InputIconButtonTray>
          <Popover open={ open }>
            <DropdownPanel className={ 'mat:gap-0 mat:!p-0' } style={ { maxHeight: maxHeight } }>
              <div className={ 'mat:sticky mat:top-0 mat:border-b select-search-bar mat:py-1 mat:backdrop-blur-sm' }>
                <input
                  ref={ inputSearchRef }
                  type={ 'text' }
                  placeholder={ messages.select.search }
                  value={ search }
                  className={ 'mat:appearance-none mat:border-none mat:w-full mat:bg-transparent rounded- mat:pl-10 mat:transition-all mat:duration-[var(--control-transition-duration)] mat:focus:outline-none mat:ring-0 mat:placeholder:text-[var(--color-input-placeholder)]' }
                  onChange={ (e) => setSearch(e.target.value) }
                  onKeyDown={ (e) => {
                    if (e.key === 'Enter' && activeIndex != null) {
                      e.preventDefault();
                      handleSelect(activeIndex);
                    } else if (e.key === 'Backspace' && search === '' && hasSelection) {
                      e.preventDefault();
                      onChange(value.slice(0, -1));
                    }
                  } }
                />
                <IconSearch className={ 'mat:absolute select-search-icon mat:left-4 mat:top-4 mat:h-4 mat:w-4' }/>
              </div>
              <div className={ 'mat:flex mat:flex-col mat:gap-1 mat:p-2' }>
                { search !== '' && !hasSelectableVisible && (
                  <div className={ 'mat:flex mat:flex-col mat:items-center mat:justify-center mat:py-6' }>
                    <IconSearchOff className={ 'mat:h-6 mat:w-6 mat:text-[var(--color-input-text)]' }/>
                  </div>
                ) }
                { visibleOptions.map((item, i) => {
                  if (!isSelectOption(item)) {
                    if (item.kind === 'header') {
                      return (
                        <InputSelectGroupHeader
                          key={ `header-${ i }` }
                          ref={ (el) => { listRef.current[i] = el; } }
                        >
                          { item.label }
                        </InputSelectGroupHeader>
                      );
                    }
                    return (
                      <InputSelectDivider
                        key={ `divider-${ i }` }
                        ref={ (el) => { listRef.current[i] = el; } }
                      />
                    );
                  }
                  const isSelected = value.some(v => selectValueEquals(v, item.value));
                  return (
                    <InputSelectOption
                      key={ `option-${ i }` }
                      { ...getItemProps({
                        ref(el: HTMLElement | null) {
                          listRef.current[i] = el;
                        },
                      }) }
                      onClick={ () => handleSelect(i) }
                      selected={ isSelected }
                      active={ activeIndex === i }
                      disabled={ item.disabled }
                    >
                      { item.label }
                    </InputSelectOption>
                  );
                }) }
              </div>
            </DropdownPanel>
          </Popover>
        </div>
        <InputDescription>{ description }</InputDescription>
        <InputError>{ error }</InputError>
      </div>
    </ControlSizeContext.Provider>
  );
};
