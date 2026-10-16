import { createContext, useContext } from "react";
import type { Variant } from "@/components/accordion/Accordion.tsx";

export type AccordionContextType = {
  variant: Variant;
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
};

export const AccordionContext = createContext<AccordionContextType | undefined>(undefined);

export const useAccordion = (): AccordionContextType => {
  const accordionContext = useContext(AccordionContext);
  if (!accordionContext) throw new Error('AccordionItem must be rendered inside an Accordion');
  return accordionContext;
};
