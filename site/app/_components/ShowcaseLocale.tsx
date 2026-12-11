'use client'

import { useState } from "react";
import {
  Divider,
  InputDate,
  InputFileMultiple,
  InputFileSingle,
  InputLexical,
  InputSelectMultiple,
  InputSelectSearchable,
  InputTags,
  LocaleProvider,
  Panel,
  TabButtons,
  type LocaleMessagesOverride,
} from "@matthiaskrijgsman/mat-ui";
import { ShowcaseSection } from "@/app/_components/ShowcaseSection";

type Language = 'en' | 'nl';

// A module constant: a new object on every render would re-render everything below the provider.
const MESSAGES_NL: LocaleMessagesOverride = {
  badge: {
    remove: 'Verwijderen',
  },
  tags: {
    remove: (tag) => `${ tag } verwijderen`,
  },
  select: {
    search: 'Zoeken',
    more: (count) => `+${ count } meer`,
  },
  colorPicker: {
    eyeDropper: 'Kies een kleur van het scherm',
  },
  file: {
    noFileChosen: 'Geen bestand gekozen',
    choose: 'Kiezen',
    dropFiles: 'Sleep bestanden hierheen',
    removeFile: 'Bestand verwijderen',
  },
  date: {
    previous: 'Vorige',
    next: 'Volgende',
    today: 'Vandaag',
    changeView: 'Weergave wijzigen',
    openCalendar: 'Kalender openen',
    hours: 'Uren',
    minutes: 'Minuten',
  },
  lexical: {
    paragraph: 'Alinea',
    heading: (level) => `Kop ${ level }`,
    bold: 'Vet',
    italic: 'Cursief',
    underline: 'Onderstrepen',
    alignLeft: 'Links uitlijnen',
    alignCenter: 'Centreren',
    alignRight: 'Rechts uitlijnen',
    bulletList: 'Opsommingslijst',
    numberedList: 'Genummerde lijst',
    link: 'Link',
    linkPrompt: 'Voer een URL in',
    undo: 'Ongedaan maken',
    redo: 'Opnieuw',
    more: 'Meer',
    defaultOption: 'Standaard',
  },
};

const CITY_OPTIONS = [
  { label: 'Amsterdam', value: 'ams' },
  { label: 'Rotterdam', value: 'rot' },
  { label: 'Utrecht', value: 'utr' },
  { label: 'Eindhoven', value: 'ein' },
  { label: 'Groningen', value: 'gro' },
];

const searchCities = (search: string) =>
  CITY_OPTIONS.filter((option) => option.label.toLowerCase().includes(search.toLowerCase()));

export const ShowcaseLocale = () => {

  const [ language, setLanguage ] = useState<Language>('nl');
  const [ city, setCity ] = useState<string | null>(null);
  const [ cities, setCities ] = useState<string[]>([ 'ams', 'rot', 'utr', 'ein', 'gro' ]);
  const [ tags, setTags ] = useState<string[]>([ 'react', 'tailwind' ]);
  const [ file, setFile ] = useState<File | null>(null);

  const dutch = language === 'nl';

  return (
    <Panel>
      <ShowcaseSection title={ 'Language' }>
        <TabButtons
          tabs={ [
            { label: 'English (default)', active: !dutch, onClick: () => setLanguage('en') },
            { label: 'Nederlands', active: dutch, onClick: () => setLanguage('nl') },
          ] }
        />
      </ShowcaseSection>
      <Divider/>
      <LocaleProvider locale={ dutch ? 'nl-NL' : 'en-GB' } messages={ dutch ? MESSAGES_NL : undefined }>
        <ShowcaseSection title={ 'Built-in text follows the provider' } layout={ 'vertical' } narrow={ true }>
          <InputDate
            label={ 'Calendar' }
            description={ 'Month and weekday names come from the locale; "Today" and the button names from the messages.' }
            className={ 'w-full' }
          />
          <InputSelectSearchable
            label={ 'Searchable select' }
            description={ 'The search field placeholder.' }
            options={ CITY_OPTIONS }
            onSearch={ searchCities }
            value={ city }
            onChange={ setCity }
            clearable
            className={ 'w-full' }
          />
          <InputSelectMultiple
            label={ 'Multi select' }
            description={ 'The "+N more" counter.' }
            options={ CITY_OPTIONS }
            value={ cities }
            onChange={ setCities }
            singleLine
            className={ 'w-full' }
          />
          <InputTags
            label={ 'Tags' }
            description={ 'Each × button gets a translated accessible name.' }
            value={ tags }
            onChange={ setTags }
            className={ 'w-full' }
          />
          <InputFileSingle label={ 'Single file' } value={ file } onChange={ setFile } className={ 'w-full' }/>
          <InputFileMultiple label={ 'Multiple files' } className={ 'w-full' }/>
          <InputLexical
            label={ 'Rich text' }
            description={ 'Block type menu and the accessible names of every toolbar button.' }
            minRows={ 3 }
            className={ 'w-full' }
          />
        </ShowcaseSection>
        <Divider/>
        <ShowcaseSection title={ 'A prop still wins over the provider' } layout={ 'vertical' } narrow={ true }>
          <InputFileSingle
            label={ 'Single file' }
            placeholder={ 'Nothing here yet' }
            buttonText={ 'Browse' }
            value={ null }
            onChange={ () => {} }
            className={ 'w-full' }
          />
        </ShowcaseSection>
      </LocaleProvider>
    </Panel>
  );
};
