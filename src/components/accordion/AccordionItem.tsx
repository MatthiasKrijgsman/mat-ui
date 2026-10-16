import * as React from "react";
import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconChevronDown, type TablerIcon } from "@tabler/icons-react";
import { classNames } from "@/util/classnames.util.ts";
import { useAccordion } from "@/components/accordion/use-accordion.ts";
import type { Variant } from "@/components/accordion/Accordion.tsx";


export type AccordionItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Identifies the item in the Accordion's `value` / `defaultValue`.
   * Generated when omitted — set it to open the item from the outside. */
  value?: string;
  title: React.ReactNode;
  /** A secondary line under the title. */
  description?: React.ReactNode;
  Icon?: TablerIcon;
  disabled?: boolean;
  children?: React.ReactNode;
}

const itemClasses: Record<Variant, string> = {
  default: 'accordion-divider mat:border-t-[length:var(--border-width-input)] mat:first:border-t-0',
  separated: 'accordion-panel mat:overflow-hidden mat:border-[length:var(--border-width-input)] mat:rounded-[var(--border-radius-accordion)] mat:shadow-[var(--shadow-accordion)]',
  plain: 'accordion-divider mat:border-t-[length:var(--border-width-input)] mat:first:border-t-0',
};

// Inside a panel the header fills on hover and its focus ring is inset (the
// panel clips anything outside it). `plain` sits flush with the content
// around it: no side padding, no fill, and an outer focus ring.
const headerClasses: Record<Variant, string> = {
  default: 'accordion-header-fill mat:px-[var(--accordion-padding-x)] mat:focus-visible:inset-ring-[length:var(--control-ring-width)]',
  separated: 'accordion-header-fill mat:px-[var(--accordion-padding-x)] mat:focus-visible:inset-ring-[length:var(--control-ring-width)]',
  plain: 'mat:px-0 mat:rounded-[var(--border-radius-menu-item)] mat:focus-visible:ring-[length:var(--control-ring-width)]',
};

const contentClasses: Record<Variant, string> = {
  default: 'mat:px-[var(--accordion-padding-x)]',
  separated: 'mat:px-[var(--accordion-padding-x)]',
  plain: 'mat:px-0',
};

const TRANSITION = { duration: 0.15, ease: 'easeInOut' } as const;


export const AccordionItem = (props: AccordionItemProps) => {

  const {
    className,
    value: valueProp,
    title,
    description,
    Icon,
    disabled = false,
    children,
    ...rest
  } = props;

  const id = useId();
  const value = valueProp ?? id;
  const headerId = `${ id }-header`;
  const panelId = `${ id }-panel`;

  const { variant, isOpen, toggle } = useAccordion();
  const open = isOpen(value);

  return (
    <div
      className={ classNames(itemClasses[variant], className) }
      { ...rest }
    >
      <div role={ 'heading' } aria-level={ 3 }>
        <button
          type={ 'button' }
          id={ headerId }
          data-mat-accordion-trigger={ '' }
          aria-expanded={ open }
          aria-controls={ panelId }
          disabled={ disabled }
          onClick={ () => toggle(value) }
          className={ classNames(
            'accordion-header mat:flex mat:flex-row mat:items-center mat:gap-3 mat:w-full mat:m-0 mat:py-[var(--accordion-padding-y)] mat:border-0 mat:bg-transparent mat:text-left mat:font-[family-name:var(--font-family-base)] mat:cursor-pointer mat:select-none mat:ring-0 mat:transition-colors mat:duration-[var(--control-transition-duration)] mat:focus:outline-none mat:disabled:cursor-default',
            headerClasses[variant],
          ) }
        >
          { Icon && (
            <Icon className={ 'accordion-icon mat:h-5 mat:w-5 mat:shrink-0' }/>
          ) }
          <span className={ 'mat:flex mat:flex-col mat:flex-1 mat:min-w-0' }>
            <span className={ 'mat:text-[length:var(--font-size-accordion-title)] mat:font-[number:var(--font-weight-accordion-title)] mat:leading-normal' }>
              { title }
            </span>
            { description && (
              <span className={ 'accordion-description mat:text-[length:var(--font-size-description)] mat:font-[number:var(--font-weight-accordion-description)] mat:leading-normal' }>
                { description }
              </span>
            ) }
          </span>
          <IconChevronDown
            className={ classNames(
              'accordion-icon mat:h-5 mat:w-5 mat:shrink-0 mat:transition-transform mat:duration-[var(--control-transition-duration)]',
              open && 'mat:rotate-180'
            ) }
          />
        </button>
      </div>
      <AnimatePresence initial={ false }>
        { open && (
          <motion.div
            key={ 'content' }
            id={ panelId }
            role={ 'region' }
            aria-labelledby={ headerId }
            initial={ { height: 0, opacity: 0 } }
            animate={ { height: 'auto', opacity: 1 } }
            exit={ { height: 0, opacity: 0 } }
            transition={ TRANSITION }
            className={ 'mat:overflow-hidden' }
          >
            <div className={ classNames('accordion-content mat:pb-[var(--accordion-padding-y)]', contentClasses[variant]) }>
              { children }
            </div>
          </motion.div>
        ) }
      </AnimatePresence>
    </div>
  );
};
