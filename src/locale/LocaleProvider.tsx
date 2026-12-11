import * as React from "react";
import { useMemo } from "react";
import {
  LocaleContext,
  type LocaleMessagesOverride,
  mergeMessages,
  useLocale,
} from "@/locale/use-locale.ts";

export type LocaleProviderProps = {
  /**
   * BCP 47 tag (`'nl-NL'`, `'fr'`, …) for the calendar's month and weekday
   * names and for number formatting. Leave it out to follow the browser.
   */
  locale?: string;
  /**
   * Translations for the text the kit renders on its own. Partial: whatever
   * is left out keeps its text. Keep the object stable (module constant or
   * `useMemo`) — a new one on every render re-renders every component below.
   */
  messages?: LocaleMessagesOverride;
  children?: React.ReactNode;
}

/**
 * Supplies translated text to every component below it. Optional — without
 * one the kit renders its built-in English text. A label set through a
 * component's own prop (`placeholder`, `removeLabel`, `labels`, …) still wins.
 * Providers nest: an inner one starts from the outer one's locale and messages.
 */
export const LocaleProvider = (props: LocaleProviderProps) => {
  const { locale, messages, children } = props;
  const parent = useLocale();

  const value = useMemo(() => ({
    locale: locale ?? parent.locale,
    messages: mergeMessages(parent.messages, messages),
  }), [ locale, messages, parent ]);

  return (
    <LocaleContext.Provider value={ value }>
      { children }
    </LocaleContext.Provider>
  );
};
