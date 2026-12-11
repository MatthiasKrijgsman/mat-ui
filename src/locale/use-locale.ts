import { createContext, useContext } from "react";
import { type DateLabels, defaultDateLabels } from "@/util/date.util.ts";

/**
 * Every piece of text the kit renders on its own — visible labels and
 * accessible names alike — grouped by the component family that shows it.
 * Text that depends on a value is a function, so a translation can reorder
 * the sentence or pluralise.
 */
export type LocaleMessages = {
  badge: {
    /** Accessible name of a removable badge's × button. */
    remove: string;
  };
  tags: {
    /** Accessible name of a tag's × button. */
    remove: (tag: string) => string;
  };
  select: {
    /** Placeholder of the search field inside searchable selects. */
    search: string;
    /** Shown after the visible badges of a single-line multi select, e.g. "+3 more". */
    more: (count: number) => string;
  };
  colorPicker: {
    /** Accessible name / tooltip of the eyedropper button. */
    eyeDropper: string;
  };
  file: {
    /** `InputFileSingle` text while no file is chosen. */
    noFileChosen: string;
    /** `InputFileSingle` button. */
    choose: string;
    /** `InputFileMultiple` drop area title. */
    dropFiles: string;
    /** Accessible name of a file tile's × button. */
    removeFile: string;
    unitByte: string;
    unitKilobyte: string;
    unitMegabyte: string;
    unitGigabyte: string;
  };
  /** Calendar, date inputs and time wheels. */
  date: DateLabels;
  lexical: {
    paragraph: string;
    heading: (level: number) => string;
    bold: string;
    italic: string;
    underline: string;
    alignLeft: string;
    alignCenter: string;
    alignRight: string;
    bulletList: string;
    numberedList: string;
    link: string;
    /** Text of the browser prompt that asks for a link's URL. */
    linkPrompt: string;
    undo: string;
    redo: string;
    /** Accessible name of the toolbar's overflow ("⋯") button. */
    more: string;
    /** `LexicalToolbarSelect` trigger text while no value is set. */
    defaultOption: string;
  };
};

/** Any subset of the messages: whatever is left out keeps its current text. */
export type LocaleMessagesOverride = {
  [Group in keyof LocaleMessages]?: Partial<LocaleMessages[Group]>;
};

export type LocaleContextType = {
  /** BCP 47 tag used for month/weekday names and number formatting; `undefined` follows the browser. */
  locale: string | undefined;
  messages: LocaleMessages;
};

/** The built-in English text — what every component shows without a `LocaleProvider`. */
export const defaultMessages: LocaleMessages = {
  badge: {
    remove: 'Remove',
  },
  tags: {
    remove: (tag) => `Remove ${ tag }`,
  },
  select: {
    search: 'Search',
    more: (count) => `+${ count } more`,
  },
  colorPicker: {
    eyeDropper: 'Pick a color from the screen',
  },
  file: {
    noFileChosen: 'No file chosen',
    choose: 'Choose',
    dropFiles: 'Drop files here',
    removeFile: 'Remove file',
    unitByte: 'B',
    unitKilobyte: 'KB',
    unitMegabyte: 'MB',
    unitGigabyte: 'GB',
  },
  date: defaultDateLabels,
  lexical: {
    paragraph: 'Paragraph',
    heading: (level) => `Heading ${ level }`,
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    alignLeft: 'Align left',
    alignCenter: 'Align center',
    alignRight: 'Align right',
    bulletList: 'Bullet list',
    numberedList: 'Numbered list',
    link: 'Link',
    linkPrompt: 'Enter URL',
    undo: 'Undo',
    redo: 'Redo',
    more: 'More',
    defaultOption: 'Default',
  },
};

/* Skips `undefined` values, so `{ search: undefined }` cannot blank out a message. */
const mergeGroup = <G extends object>(base: G, override: Partial<G> | undefined): G => {
  if (!override) return base;
  const next = { ...base };
  for (const key of Object.keys(override) as (keyof G)[]) {
    const value = override[key];
    if (value !== undefined) next[key] = value as G[keyof G];
  }
  return next;
};

export const mergeMessages = (base: LocaleMessages, override: LocaleMessagesOverride | undefined): LocaleMessages => {
  if (!override) return base;
  return {
    badge: mergeGroup(base.badge, override.badge),
    tags: mergeGroup(base.tags, override.tags),
    select: mergeGroup(base.select, override.select),
    colorPicker: mergeGroup(base.colorPicker, override.colorPicker),
    file: mergeGroup(base.file, override.file),
    date: mergeGroup(base.date, override.date),
    lexical: mergeGroup(base.lexical, override.lexical),
  };
};

export const LocaleContext = createContext<LocaleContextType>({
  locale: undefined,
  messages: defaultMessages,
});

export const useLocale = (): LocaleContextType => useContext(LocaleContext);
