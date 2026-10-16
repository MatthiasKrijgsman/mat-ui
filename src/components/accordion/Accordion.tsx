import * as React from "react";
import { useState } from "react";
import { classNames } from "@/util/classnames.util.ts";
import { AccordionContext } from "@/components/accordion/use-accordion.ts";


export type Variant = 'default' | 'separated' | 'plain';

export type AccordionProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> & {
  /** `default`: one panel with rules between the items. `separated`: every
   * item its own panel. `plain`: rules only, flush with the surrounding
   * content — for use inside a Panel or a form. */
  variant?: Variant;
  /** Let several items be open at once. Off by default: opening an item
   * closes the one that was open. */
  multiple?: boolean;
  /** The open items, by their `value` (controlled). */
  value?: string[];
  /** The items open on mount, by their `value` (uncontrolled). */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  children?: React.ReactNode;
}

const variantClasses: Record<Variant, string> = {
  default: 'accordion-panel mat:overflow-hidden mat:border-[length:var(--border-width-input)] mat:rounded-[var(--border-radius-accordion)] mat:shadow-[var(--shadow-accordion)]',
  separated: 'mat:gap-[var(--accordion-gap)]',
  plain: '',
};

const ROOT_SELECTOR = '[data-mat-accordion]';
const TRIGGER_SELECTOR = '[data-mat-accordion-trigger]';


export const Accordion = (props: AccordionProps) => {

  const {
    className,
    variant = 'default',
    multiple = false,
    value,
    defaultValue = [],
    onChange,
    onKeyDown,
    children,
    ...rest
  } = props;

  const [internalValue, setInternalValue] = useState<string[]>(defaultValue);
  const openValues = value ?? internalValue;

  const toggle = (itemValue: string) => {
    const next = openValues.includes(itemValue)
      ? openValues.filter((v) => v !== itemValue)
      : multiple ? [...openValues, itemValue] : [itemValue];
    setInternalValue(next);
    onChange?.(next);
  };

  // ↑ / ↓ / Home / End move focus between this accordion's headers (the
  // WAI-ARIA accordion pattern). A nested accordion handles its own headers.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const root = event.currentTarget;
    const triggers = Array.from(root.querySelectorAll<HTMLButtonElement>(TRIGGER_SELECTOR))
      .filter((trigger) => !trigger.disabled && trigger.closest(ROOT_SELECTOR) === root);
    const index = triggers.indexOf(event.target as HTMLButtonElement);
    if (index === -1) return;
    const last = triggers.length - 1;
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowDown':
        nextIndex = index === last ? 0 : index + 1;
        break;
      case 'ArrowUp':
        nextIndex = index === 0 ? last : index - 1;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    triggers[nextIndex].focus();
  };

  return (
    <AccordionContext.Provider value={ { variant, isOpen: (v) => openValues.includes(v), toggle } }>
      <div
        data-mat-accordion={ '' }
        className={ classNames(
          'mat:flex mat:flex-col',
          variantClasses[variant],
          className
        ) }
        onKeyDown={ handleKeyDown }
        { ...rest }
      >
        { children }
      </div>
    </AccordionContext.Provider>
  );
};
