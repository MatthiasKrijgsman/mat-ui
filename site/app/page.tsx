'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Accordion,
  AccordionItem,
  AutoScroll,
  Badge,
  Button,
  ButtonIconRound,
  ButtonIconSquare,
  Calendar,
  CalendarRange,
  ColorPicker,
  ColorSwatch,
  Divider,
  DropdownButton,
  DropdownButtonGroup,
  DropdownDrilldown,
  DropdownSubMenu,
  DropdownMenu,
  Input,
  InputCheck,
  InputColor,
  InputDate,
  InputDateRange,
  InputDateTime,
  InputFileMultiple,
  InputFileSingle,
  InputPassword,
  InputRadio,
  InputSelect,
  InputSelectDrilldown,
  InputSelectNative,
  InputSelectSearchable,
  InputSelectSearchableAsync,
  InputSelectMultiple,
  InputTags,
  InputLexical,
  InputRange,
  InputTextArea,
  InputToggle,
  LexicalAlignButtons,
  Modal,
  Panel,
  PanelField,
  PanelLink,
  PanelStack,
  SidebarModal,
  Spinner,
  TabButtons,
  Tabs,
  Table,
  TableEmpty,
  Tooltip,
  type BadgeColorKey,
  type SelectItem,
  type TableColumnDef,
  type TableSortState,
  type DateRange,
} from "@matthiaskrijgsman/mat-ui";
import {
  IconArchive,
  IconArrowRight,
  IconBell,
  IconBrandGithub,
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconCopy,
  IconDownload,
  IconHeart,
  IconLink,
  IconLogout,
  IconMail,
  IconPalette,
  IconPencil,
  IconPlus,
  IconSettings,
  IconShare,
  IconShieldLock,
  IconStar,
  IconTrash,
  IconUser,
} from "@tabler/icons-react";
import { TabIndentationPlugin } from "@lexical/react/LexicalTabIndentationPlugin";
import { NavComponents } from "@/app/_components/NavComponents";
import { ShowcaseImportPath } from "@/app/_components/ShowcaseImportPath";
import { ShowcaseLocale } from "@/app/_components/ShowcaseLocale";
import { ShowcaseSection } from "@/app/_components/ShowcaseSection";

const BADGE_COLORS: BadgeColorKey[] = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal',
  'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink',
  'rose', 'slate', 'gray', 'zinc', 'neutral', 'stone', 'white', 'black',
];

const FRAMEWORK_OPTIONS = [
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Solid', value: 'solid' },
  { label: 'Angular', value: 'angular' },
  { label: 'Een hele lange zin als waarde om te kijken wat dit component nu gaat doen als ik deze selecteer', value: 'lang' },
];

const GROUPED_FRAMEWORK_OPTIONS: SelectItem<string>[] = [
  { kind: 'header', label: 'Recommended' },
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { kind: 'divider' },
  { kind: 'header', label: 'Other' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Solid', value: 'solid' },
  { label: 'Angular (deprecated)', value: 'angular', disabled: true },
  { label: 'Een hele lange zin als waarde om te kijken wat dit component nu gaat doen als ik deze selecteer', value: 'lang' },
];

type GeoNode = { id: string; label: string; children?: GeoNode[] };

const GEO_TREE: GeoNode[] = [
  {
    id: 'europe', label: 'Europe', children: [
      { id: 'nl', label: 'Netherlands', children: [ { id: 'ams', label: 'Amsterdam' }, { id: 'rot', label: 'Rotterdam' } ] },
      { id: 'fr', label: 'France', children: [ { id: 'par', label: 'Paris' }, { id: 'lyo', label: 'Lyon' } ] },
    ],
  },
  {
    id: 'asia', label: 'Asia', children: [
      { id: 'jp', label: 'Japan', children: [ { id: 'tok', label: 'Tokyo' }, { id: 'osa', label: 'Osaka' } ] },
      { id: 'sg', label: 'Singapore' },
    ],
  },
];

/** Renders one drilldown level: branches become DropdownDrilldown rows, leaves pick their path. */
const renderGeoLevel = (nodes: GeoNode[], prefix: string, onPick: (path: string) => void): ReactNode =>
  nodes.map((node) => {
    const path = prefix ? `${ prefix } › ${ node.label }` : node.label;
    if (node.children) {
      return (
        <DropdownDrilldown key={ node.id } label={ node.label }>
          { renderGeoLevel(node.children, path, onPick) }
        </DropdownDrilldown>
      );
    }
    return (
      <DropdownButton key={ node.id } dismissOnClick={ false } onClick={ () => onPick(path) }>
        { node.label }
      </DropdownButton>
    );
  });

const SKILL_OPTIONS = [
  { label: 'TypeScript', value: 'typescript' },
  { label: 'React', value: 'react' },
  { label: 'Next.js', value: 'nextjs' },
  { label: 'Tailwind CSS', value: 'tailwind' },
  { label: 'Node.js', value: 'node' },
  { label: 'GraphQL', value: 'graphql' },
  { label: 'PostgreSQL', value: 'postgres' },
  { label: 'Docker', value: 'docker' },
  { label: 'Kubernetes', value: 'k8s' },
  { label: 'Figma', value: 'figma' },
  { label: 'Een hele lange zin als waarde om te kijken wat dit component nu gaat doen als ik deze selecteer', value: 'lang' },
  { label: 'Eenhelelangezinalswaardeomtekijkenwatditcomponentnugaatdoenalsikdezeselecteer', value: 'lang-2' },
];

const RECIPIENT_OPTIONS = [
  { label: 'alice.andersen@example.com', value: 'alice' },
  { label: 'bram.bakker@example.com', value: 'bram' },
  { label: 'chen.cao@example.com', value: 'chen' },
  { label: 'daria.dvorak@example.com', value: 'daria' },
  { label: 'eitan.eilon@example.com', value: 'eitan' },
  { label: 'farah.fawzi@example.com', value: 'farah' },
  { label: 'gabriel.garcia@example.com', value: 'gabriel' },
  { label: 'haruki.hayashi@example.com', value: 'haruki' },
];

const CITY_OPTIONS = [
  { label: 'Amsterdam', value: 'amsterdam' },
  { label: 'Berlin', value: 'berlin' },
  { label: 'Copenhagen', value: 'copenhagen' },
  { label: 'Dublin', value: 'dublin' },
  { label: 'Edinburgh', value: 'edinburgh' },
  { label: 'Florence', value: 'florence' },
  { label: 'Geneva', value: 'geneva' },
  { label: 'Helsinki', value: 'helsinki' },
  { label: 'Istanbul', value: 'istanbul' },
  { label: 'Kyoto', value: 'kyoto' },
  { label: 'Lisbon', value: 'lisbon' },
  { label: 'Madrid', value: 'madrid' },
  { label: 'Een hele lange zin als waarde om te kijken wat dit component nu gaat doen als ik deze selecteer', value: 'lang' },
];

type Person = {
  id: number;
  name: string;
  role: string;
  status: 'active' | 'invited' | 'inactive';
}

const PEOPLE: Person[] = [
  { id: 1, name: 'Alice Andersen', role: 'Designer', status: 'active' },
  { id: 2, name: 'Bram Bakker', role: 'Engineer', status: 'invited' },
  { id: 3, name: 'Chen Cao', role: 'Product Manager', status: 'active' },
  { id: 4, name: 'Daria Dvorák', role: 'Engineer', status: 'inactive' },
  { id: 5, name: 'Eitan Eilon', role: 'Designer', status: 'active' },
];

const STATUS_COLOR: Record<Person['status'], BadgeColorKey> = {
  active: 'green',
  invited: 'amber',
  inactive: 'stone',
};

export default function Page() {
  // Inputs
  const [ email, setEmail ] = useState('');
  const [ color, setColor ] = useState('#0EA5E9');
  const [ pickerColor, setPickerColor ] = useState('#F59E0B');
  const [ faqOpen, setFaqOpen ] = useState<string[]>([ 'tokens' ]);
  const [ rangeValue, setRangeValue ] = useState(40);
  const [ date, setDate ] = useState<Date | null>(null);
  const [ dateTime, setDateTime ] = useState<Date | null>(() => new Date(2026, 9, 14, 14, 30));
  const [ calendarDate, setCalendarDate ] = useState<Date | null>(null);
  const [ dateRange, setDateRange ] = useState<DateRange | null>(() => ({ start: new Date(2026, 9, 12), end: new Date(2026, 9, 23) }));
  const [ calendarRange, setCalendarRange ] = useState<DateRange | null>(() => ({ start: new Date(2026, 9, 7), end: new Date(2026, 9, 20) }));
  // Bounds for the min/max demo: today up to 30 days ahead
  const [ dateBounds ] = useState(() => {
    const min = new Date();
    min.setHours(0, 0, 0, 0);
    const max = new Date(min);
    max.setDate(max.getDate() + 30);
    return { min, max };
  });

  // Choices
  const [ check, setCheck ] = useState(true);
  const [ toggle, setToggle ] = useState(true);
  const [ plan, setPlan ] = useState('monthly');

  // Selects
  const [ framework, setFramework ] = useState<string | null>('react');
  const [ frameworkGrouped, setFrameworkGrouped ] = useState<string | null>('react');
  const [ frameworkSearchable, setFrameworkSearchable ] = useState<string | null>(null);
  const [ city, setCity ] = useState<string | null>('berlin');
  const [ nativeFramework, setNativeFramework ] = useState('react');
  const [ location, setLocation ] = useState<string | null>(null);

  // Tags
  const [ skills, setSkills ] = useState<string[]>([ 'typescript', 'react', 'tailwind' ]);
  const [ recipients, setRecipients ] = useState<string[]>([ 'alice', 'bram', 'chen', 'daria', 'eitan' ]);
  const [ tags, setTags ] = useState<string[]>([ 'design', 'frontend' ]);
  const [ caseNumbers, setCaseNumbers ] = useState<string[]>([ 'C/13/741234', 'C/13/741236' ]);
  const [ slug, setSlug ] = useState('dieselgate');

  // Rich text (serialized Lexical state as JSON)
  const [ , setRichStatic ] = useState<string>('');
  const [ , setRichFloating ] = useState<string>('');
  const [ , setRichRows ] = useState<string>('');

  // File
  const [ singleFile, setSingleFile ] = useState<File | null>(null);

  // Tabs
  const [ tab, setTab ] = useState<'overview' | 'activity' | 'settings'>('overview');

  // Modals
  const [ modalOpen, setModalOpen ] = useState(false);
  const [ sidebarOpen, setSidebarOpen ] = useState(false);

  // Table
  const [ sort, setSort ] = useState<TableSortState | null>(null);
  const sortedPeople = useMemo(() => {
    if (!sort) return PEOPLE;
    const dir = sort.direction === 'asc' ? 1 : -1;
    const key = sort.columnId as keyof Person;
    return [ ...PEOPLE ].sort((a, b) =>
      String(a[key]).localeCompare(String(b[key])) * dir
    );
  }, [ sort ]);

  const columns: TableColumnDef<Person>[] = useMemo(() => [
    {
      id: 'name',
      header: 'Name',
      sortable: true,
      defaultWidth: 220,
      renderCell: (row) => <span className={ 'font-medium' }>{ row.name }</span>,
    },
    {
      id: 'role',
      header: 'Role',
      sortable: true,
      defaultWidth: 200,
      renderCell: (row) => row.role,
    },
    {
      id: 'status',
      header: 'Status',
      sortable: true,
      defaultWidth: 160,
      renderCell: (row) => (
        <Badge color={ STATUS_COLOR[row.status] }>{ row.status }</Badge>
      ),
    },
  ], []);

  // Auto scroll
  const [ logLines, setLogLines ] = useState<string[]>(() =>
    Array.from({ length: 8 }, (_, i) => `Line ${ i + 1 } — initial log output`),
  );
  const [ streaming, setStreaming ] = useState(false);
  const [ following, setFollowing ] = useState(true);
  const logCounter = useRef(8);

  const addLogLine = (suffix: string) => {
    logCounter.current += 1;
    setLogLines(prev => [ ...prev, `Line ${ logCounter.current } — ${ suffix }` ]);
  };

  useEffect(() => {
    if (!streaming) return;
    const id = setInterval(() => addLogLine('streamed log output'), 600);
    return () => clearInterval(id);
  }, [ streaming ]);

  // Async select — fake fetch
  const fetchCitiesByQuery = async (search: string) => {
    await new Promise(r => setTimeout(r, 400));
    const q = search.toLowerCase();
    return CITY_OPTIONS.filter(o => o.label.toLowerCase().includes(q));
  };
  const fetchCityByValue = async (value: string) => {
    await new Promise(r => setTimeout(r, 200));
    return CITY_OPTIONS.find(o => o.value === value) ?? { label: value, value };
  };

  const handleSearchFramework = (search: string) => {
    const q = search.toLowerCase();
    return FRAMEWORK_OPTIONS.filter(o => o.label.toLowerCase().includes(q));
  };

  return (
    <div className={ 'w-page-content flex flex-col gap-12 pb-24' }>
      <div className={ 'flex flex-col' }>
        <div className={ 'mt-12 font-medium font-mono text-stone-500' }>REACT · TAILWIND · FLOATING UI</div>
        <h1 className={ 'mt-3 lg:max-w-[70%]' }>Small, sturdy <span className={ 'text-sky-500' }>components</span> for
          building UI and Forms</h1>

        <div className={ 'mt-3 text-xl lg:max-w-[60%] text-stone-500' }>
          Buttons, inputs, popovers and a few opinions. Built around CSS variables so the whole system can be
          re-skinned with a handful of tokens — light, dark, or your brand.
        </div>

        <div
          className={ 'mt-6 w-fit border input-base transition-all duration-150 rounded-xl shadow-sm text-stone-500 ring-0 focus:ring-4 focus:outline-none pl-4 pr-6 py-2.5 font-mono' }>
          <span className={ 'text-stone-400 select-none' }>$ </span>pnpm install @matthiaskrijgsman/mat-ui
        </div>
      </div>

      <Divider/>

      <div className={ 'flex flex-row gap-12' }>
        <NavComponents/>

        <div className={ 'flex flex-col gap-16 flex-1 min-w-0' }>

          {/* Buttons */ }
          <section id={ 'buttons' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Buttons</h2>
            <div>Six variants, three sizes, optional leading icon. Loading and disabled states included.</div>
            <ShowcaseImportPath path={ `import { Button } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Variants' }>
                <Button variant={ 'primary' }>Primary</Button>
                <Button variant={ 'secondary' }>Secondary</Button>
                <Button variant={ 'tertiary' }>Tertiary</Button>
                <Button variant={ 'white' }>White</Button>
                <Button variant={ 'black' }>Black</Button>
                <Button variant={ 'transparent' }>Transparent</Button>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Sizes' }>
                <Button size={ 'lg' }>Large</Button>
                <Button size={ 'md' }>Medium</Button>
                <Button size={ 'sm' }>Small</Button>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'With icon' }>
                <Button Icon={ IconPlus } variant={ 'primary' }>Create</Button>
                <Button Icon={ IconDownload } variant={ 'white' }>Download</Button>
                <Button Icon={ IconHeart } variant={ 'black' }>Like</Button>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'States' }>
                <Button loading={ true } variant={ 'primary' } className={ 'w-28' }>Loading</Button>
                <Button disabled={ true } variant={ 'white' }>Disabled</Button>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Icon buttons */ }
          <section id={ 'icon-buttons' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Icon buttons</h2>
            <div>Square and round icon buttons share the same variants and sizes as Button.</div>
            <ShowcaseImportPath path={ `import { ButtonIconSquare, ButtonIconRound } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Square — variants' }>
                <ButtonIconSquare Icon={ IconHeart } variant={ 'primary' }/>
                <ButtonIconSquare Icon={ IconHeart } variant={ 'secondary' }/>
                <ButtonIconSquare Icon={ IconHeart } variant={ 'tertiary' }/>
                <ButtonIconSquare Icon={ IconHeart } variant={ 'white' }/>
                <ButtonIconSquare Icon={ IconHeart } variant={ 'black' }/>
                <ButtonIconSquare Icon={ IconHeart } variant={ 'transparent' }/>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Round — variants' }>
                <ButtonIconRound Icon={ IconHeart } variant={ 'primary' }/>
                <ButtonIconRound Icon={ IconHeart } variant={ 'secondary' }/>
                <ButtonIconRound Icon={ IconHeart } variant={ 'tertiary' }/>
                <ButtonIconRound Icon={ IconHeart } variant={ 'white' }/>
                <ButtonIconRound Icon={ IconHeart } variant={ 'black' }/>
                <ButtonIconRound Icon={ IconHeart } variant={ 'transparent' }/>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Sizes' }>
                <ButtonIconSquare Icon={ IconStar } size={ 'lg' }/>
                <ButtonIconSquare Icon={ IconStar } size={ 'md' }/>
                <ButtonIconSquare Icon={ IconStar } size={ 'sm' }/>
                <ButtonIconRound Icon={ IconStar } size={ 'lg' }/>
                <ButtonIconRound Icon={ IconStar } size={ 'md' }/>
                <ButtonIconRound Icon={ IconStar } size={ 'sm' }/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Inputs */ }
          <section id={ 'inputs' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Text inputs</h2>
            <div>Text, password, textarea, free-text tags and a hue/sat/value color picker — all share label, description, error and size.</div>
            <ShowcaseImportPath path={ `import { Input, InputPassword, InputTextArea, InputTags, InputColor, ColorPicker, ColorSwatch } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Sizes' } layout={ 'vertical' } narrow={ true }>
                <Input size={ 'lg' } placeholder={ 'Large' } className={ 'w-full' }/>
                <Input size={ 'md' } placeholder={ 'Medium' } className={ 'w-full' }/>
                <Input size={ 'sm' } placeholder={ 'Small' } className={ 'w-full' }/>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'With label, icon and helper text' } layout={ 'vertical' } narrow={ true }>
                <Input
                  label={ 'Email' }
                  description={ "We'll never share it." }
                  placeholder={ 'you@example.com' }
                  Icon={ IconMail }
                  value={ email }
                  onChange={ (e) => setEmail(e.target.value) }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Error state' } layout={ 'vertical' } narrow={ true }>
                <Input
                  label={ 'Username' }
                  placeholder={ 'Your handle' }
                  defaultValue={ 'invalid name' }
                  error={ 'Only letters and numbers are allowed.' }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Prefix' } layout={ 'vertical' } narrow={ true }>
                <Input
                  label={ 'Slug' }
                  description={ 'Fixed text inside the field; clicking it focuses the input.' }
                  prefix={ '/zaken/' }
                  value={ slug }
                  onChange={ (e) => setSlug(e.target.value) }
                  className={ 'w-full' }
                />
                <Input
                  size={ 'sm' }
                  variant={ 'flat' }
                  label={ 'Website' }
                  prefix={ 'https://' }
                  Icon={ IconLink }
                  placeholder={ 'example.com' }
                  error={ 'Enter a domain.' }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Password' } layout={ 'vertical' } narrow={ true }>
                <InputPassword
                  label={ 'Password' }
                  description={ 'At least 8 characters.' }
                  placeholder={ '••••••••' }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Textarea' } layout={ 'vertical' } narrow={ true }>
                <InputTextArea
                  label={ 'Bio' }
                  description={ 'A short introduction. Autogrows as you type.' }
                  placeholder={ 'Tell us about yourself…' }
                  autogrow={true}
                  maxRows={5}
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Tags' } layout={ 'vertical' } narrow={ true }>
                <InputTags
                  label={ 'Tags' }
                  description={ 'Enter or comma adds a tag; paste a list; Backspace removes the last.' }
                  placeholder={ 'Add a tag…' }
                  value={ tags }
                  onChange={ setTags }
                  className={ 'w-full' }
                />
                <InputTags
                  label={ 'Case numbers' }
                  description={ 'Monospace chips via badgeClassName, at most 5, Dutch remove labels.' }
                  placeholder={ 'C/13/…' }
                  color={ 'gray' }
                  badgeClassName={ 'font-mono' }
                  maxItems={ 5 }
                  removeLabel={ (v) => `Verwijder ${ v }` }
                  value={ caseNumbers }
                  onChange={ setCaseNumbers }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Color' } layout={ 'vertical' } narrow={ true }>
                <InputColor
                  label={ 'Brand color' }
                  description={ 'Click the input to open the HSV picker, or sample any color on the page with the eyedropper.' }
                  value={ color }
                  onChange={ (e) => setColor(e.target.value) }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Standalone picker & swatch' } layout={ 'vertical' } narrow={ true }>
                <div className={ 'flex flex-row items-start gap-8' }>
                  <ColorPicker value={ pickerColor } onChange={ setPickerColor } hexInput/>
                  <div className={ 'flex flex-col gap-3' }>
                    <div className={ 'flex flex-row items-center gap-2' }>
                      <ColorSwatch color={ pickerColor } size={ 'sm' }/>
                      <ColorSwatch color={ pickerColor } size={ 'md' }/>
                      <ColorSwatch color={ pickerColor } size={ 'lg' }/>
                    </div>
                    <div className={ 'font-mono text-sm text-stone-500' }>{ pickerColor }</div>
                  </div>
                </div>
                <div className={ 'text-sm text-stone-500' }>
                  The eyedropper uses the browser's EyeDropper API — Chrome, Edge and Opera. In Firefox and Safari the button is hidden.
                </div>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Flat variant' } layout={ 'vertical' } narrow={ true }>
                <Input
                  variant={ 'flat' }
                  label={ 'Name' }
                  placeholder={ 'Soft gray fill, no shadow' }
                  className={ 'w-full' }
                />
                <InputSelectNative
                  variant={ 'flat' }
                  label={ 'Framework' }
                  options={ FRAMEWORK_OPTIONS.slice(0, 5) }
                  className={ 'w-full' }
                />
                <InputTextArea
                  variant={ 'flat' }
                  label={ 'Message' }
                  placeholder={ 'Every field-like input takes variant="flat"…' }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Disabled' } layout={ 'vertical' } narrow={ true }>
                <Input label={ 'Email' } Icon={ IconMail } defaultValue={ 'jane@example.com' } disabled className={ 'w-full' }/>
                <Input label={ 'Placeholder' } placeholder={ 'Nothing to type here' } disabled className={ 'w-full' }/>
                <Input label={ 'Slug' } prefix={ '/zaken/' } defaultValue={ 'my-case' } disabled className={ 'w-full' }/>
                <Input variant={ 'flat' } label={ 'Flat' } type={ 'number' } defaultValue={ 42 } disabled className={ 'w-full' }/>
                <InputPassword label={ 'Password' } defaultValue={ 'secret-password' } disabled className={ 'w-full' }/>
                <InputTextArea label={ 'Message' } defaultValue={ 'Disabled fields share --color-input-disabled-*.' } disabled className={ 'w-full' }/>
                <InputTags label={ 'Tags' } value={ [ 'design', 'tokens' ] } onChange={ () => {} } disabled className={ 'w-full' }/>
                <InputColor label={ 'Color' } defaultValue={ '#2563eb' } disabled className={ 'w-full' }/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Dates */ }
          <section id={ 'dates' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Dates</h2>
            <div>Masked date, date-time and date-range fields with a calendar popover. Type digits and the separators fill themselves in, step a segment with the arrow keys, or pick from the calendar — the value is a plain <code>Date</code>, or a <code>{ '{ start, end }' }</code> pair of them for a range.</div>
            <ShowcaseImportPath path={ `import { InputDate, InputDateTime, InputDateRange, Calendar, CalendarRange } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Date' } layout={ 'vertical' } narrow={ true }>
                <InputDate
                  label={ 'Date of birth' }
                  description={ date ? date.toDateString() : 'Try typing 3-11-88, or click to open the calendar.' }
                  value={ date }
                  onChange={ setDate }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Date & time' } layout={ 'vertical' } narrow={ true }>
                <InputDateTime
                  label={ 'Hearing' }
                  description={ dateTime ? `${ dateTime.toDateString() } ${ dateTime.toTimeString().slice(0, 5) } — drag, scroll or flick the wheels, or click a time to roll to it.` : 'No date set.' }
                  value={ dateTime }
                  onChange={ setDateTime }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Date range' } layout={ 'vertical' } narrow={ true }>
                <InputDateRange
                  label={ 'Stay' }
                  description={ dateRange
                    ? `${ dateRange.start.toDateString() } – ${ dateRange.end.toDateString() } (${ Math.round((dateRange.end.getTime() - dateRange.start.getTime()) / 86400000) + 1 } days)`
                    : 'Click a first and a last day in the calendar, or type both dates.' }
                  value={ dateRange }
                  onChange={ setDateRange }
                  className={ 'w-full' }
                />
                <InputDateRange
                  label={ 'Within the next 30 days' }
                  description={ 'min / max bound both ends of the range.' }
                  min={ dateBounds.min }
                  max={ dateBounds.max }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Format, locale and bounds' } layout={ 'vertical' } narrow={ true }>
                <InputDate
                  label={ 'US format, week starts on Sunday' }
                  format={ 'MM/dd/yyyy' }
                  locale={ 'en-US' }
                  weekStartsOn={ 0 }
                  className={ 'w-full' }
                />
                <InputDate
                  label={ 'Nederlands' }
                  locale={ 'nl-NL' }
                  labels={ { today: 'Vandaag', previous: 'Vorige', next: 'Volgende' } }
                  className={ 'w-full' }
                />
                <InputDateTime
                  label={ 'Within the next 30 days' }
                  description={ 'min / max disable days in the calendar and reject typed dates outside them.' }
                  min={ dateBounds.min }
                  max={ dateBounds.max }
                  minuteStep={ 15 }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Sizes and states' } layout={ 'vertical' } narrow={ true }>
                <InputDate size={ 'lg' } className={ 'w-full' }/>
                <InputDate size={ 'md' } className={ 'w-full' }/>
                <InputDate size={ 'sm' } className={ 'w-full' }/>
                <InputDate variant={ 'flat' } label={ 'Flat' } className={ 'w-full' }/>
                <InputDate label={ 'Error' } error={ 'Pick a date in the future.' } defaultValue={ new Date(2020, 0, 1) } className={ 'w-full' }/>
                <InputDate label={ 'Disabled' } disabled={ true } defaultValue={ new Date(2026, 0, 1) } className={ 'w-full' }/>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Standalone calendar' } layout={ 'vertical' } narrow={ true }>
                {/* Rendered on the server too, so the locale is pinned — the browser's default would not match the prerendered HTML */ }
                <Calendar value={ calendarDate } onChange={ setCalendarDate } locale={ 'en-GB' }/>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Standalone range calendar' } layout={ 'vertical' } narrow={ true }>
                <CalendarRange value={ calendarRange } onChange={ setCalendarRange } locale={ 'en-GB' }/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Range */ }
          <section id={ 'range' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Range</h2>
            <div>A slider in the same visual language as the other controls — draggable thumb, arrow-key support, three sizes and an optional value readout.</div>
            <ShowcaseImportPath path={ `import { InputRange } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Basic' } layout={ 'vertical' } narrow={ true }>
                <InputRange
                  label={ 'Volume' }
                  description={ 'Drag the thumb or focus it and use the arrow keys.' }
                  value={ rangeValue }
                  onChange={ setRangeValue }
                  showValue={ true }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Sizes' } layout={ 'vertical' } narrow={ true }>
                <InputRange size={ 'lg' } defaultValue={ 70 } className={ 'w-full' }/>
                <InputRange size={ 'md' } defaultValue={ 50 } className={ 'w-full' }/>
                <InputRange size={ 'sm' } defaultValue={ 30 } className={ 'w-full' }/>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Step & formatting' } layout={ 'vertical' } narrow={ true }>
                <InputRange
                  label={ 'Budget' }
                  min={ 0 }
                  max={ 5000 }
                  step={ 100 }
                  defaultValue={ 1500 }
                  showValue={ true }
                  formatValue={ (v) => `€ ${ v }` }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'States' } layout={ 'vertical' } narrow={ true }>
                <InputRange label={ 'Disabled' } defaultValue={ 40 } disabled={ true } className={ 'w-full' }/>
                <InputRange label={ 'Error' } defaultValue={ 90 } error={ 'Too high.' } className={ 'w-full' }/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Choices */ }
          <section id={ 'choices' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Choices</h2>
            <div>Checkbox, radio and toggle. Each accepts a label, description and error.</div>
            <ShowcaseImportPath path={ `import { InputCheck, InputRadio, InputToggle } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Checkbox' } layout={ 'vertical' }>
                <InputCheck
                  id={ 'check-news' }
                  label={ 'Email me product updates' }
                  description={ 'About once a month, nothing more.' }
                  checked={ check }
                  onChange={ (e) => setCheck(e.target.checked) }
                />
                <InputCheck id={ 'check-indeterminate' } label={ 'Indeterminate' } indeterminate readOnly/>
                <InputCheck
                  id={ 'check-error' }
                  label={ 'I accept the terms' }
                  error={ 'You must accept the terms to continue.' }
                />
                <InputCheck id={ 'check-disabled' } label={ 'Disabled' } disabled/>
                <InputCheck id={ 'check-disabled-checked' } label={ 'Disabled, checked' } disabled checked readOnly/>
                <InputCheck id={ 'check-disabled-indeterminate' } label={ 'Disabled, indeterminate' } disabled indeterminate readOnly/>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Radio' } layout={ 'vertical' }>
                <InputRadio
                  id={ 'plan-monthly' }
                  name={ 'plan' }
                  label={ 'Monthly — $12 / month' }
                  checked={ plan === 'monthly' }
                  onChange={ () => setPlan('monthly') }
                />
                <InputRadio
                  id={ 'plan-yearly' }
                  name={ 'plan' }
                  label={ 'Yearly — $99 / year' }
                  description={ 'Save 30% compared to monthly.' }
                  checked={ plan === 'yearly' }
                  onChange={ () => setPlan('yearly') }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Toggle' } layout={ 'vertical' }>
                <InputToggle
                  id={ 'toggle-notify' }
                  label={ 'Push notifications' }
                  checked={ toggle }
                  onChange={ (e) => setToggle(e.target.checked) }
                />
                <InputToggle id={ 'toggle-disabled' } label={ 'Disabled' } disabled/>
                <InputToggle id={ 'toggle-disabled-checked' } label={ 'Disabled, on' } disabled checked readOnly/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Selects */ }
          <section id={ 'selects' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Selects</h2>
            <div>Six flavours: a native &lt;select&gt;, a styled popover select, a searchable variant, an async-fetch variant, a multi-select, and a drilldown for nested hierarchies. All share one <code>SelectTrigger</code>.</div>
            <ShowcaseImportPath path={ `import { InputSelect, InputSelectNative, InputSelectSearchable, InputSelectSearchableAsync, InputSelectMultiple, InputSelectDrilldown } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Native' } layout={ 'vertical' } narrow={ true }>
                <InputSelectNative
                  label={ 'Framework' }
                  options={ FRAMEWORK_OPTIONS }
                  value={ nativeFramework }
                  onChange={ (e) => setNativeFramework(e.target.value) }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Popover' } layout={ 'vertical' } narrow={ true }>
                <InputSelect
                  label={ 'Framework' }
                  description={ 'Click X to clear.' }
                  placeholder={ 'Pick one…' }
                  options={ FRAMEWORK_OPTIONS }
                  value={ framework }
                  onChange={ setFramework }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Grouped' } layout={ 'vertical' } narrow={ true }>
                <InputSelect
                  label={ 'Framework' }
                  description={ 'Headers, a divider, and a disabled item. Arrow keys skip non-selectable entries.' }
                  placeholder={ 'Pick one…' }
                  options={ GROUPED_FRAMEWORK_OPTIONS }
                  value={ frameworkGrouped }
                  onChange={ setFrameworkGrouped }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Searchable' } layout={ 'vertical' } narrow={ true }>
                <InputSelectSearchable
                  label={ 'Framework' }
                  placeholder={ 'Type to filter…' }
                  options={ FRAMEWORK_OPTIONS }
                  onSearch={ handleSearchFramework }
                  value={ frameworkSearchable }
                  onChange={ setFrameworkSearchable }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Searchable (async)' } layout={ 'vertical' } narrow={ true }>
                <InputSelectSearchableAsync
                  label={ 'City' }
                  description={ 'Simulated 400ms fetch on each search.' }
                  placeholder={ 'Search a city…' }
                  fetchOptionsByQuery={ fetchCitiesByQuery }
                  fetchOptionByValue={ fetchCityByValue }
                  value={ city }
                  onChange={ setCity }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Multiple' } layout={ 'vertical' } narrow={ true }>
                <InputSelectMultiple
                  label={ 'Skills' }
                  description={ 'Wraps across multiple rows as more tags are added.' }
                  placeholder={ 'Add a skill…' }
                  options={ SKILL_OPTIONS }
                  value={ skills }
                  onChange={ setSkills }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Multiple (single line)' } layout={ 'vertical' } narrow={ true }>
                <InputSelectMultiple
                  label={ 'Send to' }
                  description={ 'Trigger stays one line; overflow collapses into a "+N more" counter.' }
                  placeholder={ 'Add a recipient…' }
                  options={ RECIPIENT_OPTIONS }
                  value={ recipients }
                  onChange={ setRecipients }
                  singleLine
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Drilldown' } layout={ 'vertical' } narrow={ true }>
                <InputSelectDrilldown
                  label={ 'Location' }
                  description={ 'Descends Continent → Country → City. Branches slide; picking a leaf commits the path and closes.' }
                  placeholder={ 'Pick a location…' }
                  clearable
                  hasValue={ !!location }
                  valueLabel={ location }
                  onClear={ () => setLocation(null) }
                  className={ 'w-full' }
                >
                  { ({ close }) => renderGeoLevel(GEO_TREE, '', (path) => { setLocation(path); close(); }) }
                </InputSelectDrilldown>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Disabled' } layout={ 'vertical' } narrow={ true }>
                <InputSelectNative label={ 'Native' } options={ FRAMEWORK_OPTIONS } disabled className={ 'w-full' }/>
                <InputSelect label={ 'Popover' } options={ FRAMEWORK_OPTIONS } value={ 'react' } onChange={ () => {} } disabled className={ 'w-full' }/>
                <InputSelect label={ 'Placeholder' } placeholder={ 'Pick one…' } options={ FRAMEWORK_OPTIONS } value={ null } onChange={ () => {} } disabled className={ 'w-full' }/>
                <InputSelectMultiple label={ 'Multiple' } options={ SKILL_OPTIONS } value={ [ 'typescript', 'react' ] } onChange={ () => {} } disabled className={ 'w-full' }/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Rich text */ }
          <section id={ 'rich-text' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Rich text</h2>
            <div>A Lexical-powered editor with two toolbar variants: a static bar fixed at the top, or a floating dark bar that appears above the editor while it is focused. Both share the same toolbar and an extensible set of building blocks, support minRows/maxRows/autogrow sizing, and collapse overflowing items into a dropdown.</div>
            <ShowcaseImportPath path={ `import { InputLexical } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Static toolbar' } layout={ 'vertical' } narrow={ true }>
                <InputLexical
                  label={ 'About the role' }
                  description={ 'Full toolbar + a custom plugin (Tab indents list items) dropped in via children.' }
                  placeholder={ 'Write a description…' }
                  autogrow={ true }
                  minRows={ 4 }
                  maxRows={ 10 }
                  onChange={ setRichStatic }
                  className={ 'w-full' }
                >
                  <TabIndentationPlugin/>
                </InputLexical>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Floating toolbar' } layout={ 'vertical' } narrow={ true }>
                <InputLexical
                  toolbar={ 'floating' }
                  label={ 'Notes' }
                  description={ 'The floating toolbar appears above the editor whenever it is focused.' }
                  placeholder={ 'Focus to reveal the toolbar…' }
                  onChange={ setRichFloating }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Second row & non-collapsible' } layout={ 'vertical' } narrow={ true }>
                <InputLexical
                  toolbar={ 'floating' }
                  toolbarCollapsible={ false }
                  renderToolbarSecondRow={ () => <LexicalAlignButtons/> }
                  label={ 'Announcement' }
                  description={ 'A second toolbar row below a divider; with toolbarCollapsible={false} overflowing controls wrap onto extra rows instead of collapsing into "⋮".' }
                  placeholder={ 'Focus to reveal the two-row toolbar…' }
                  onChange={ setRichRows }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Disabled' } layout={ 'vertical' } narrow={ true }>
                <InputLexical
                  label={ 'Read-only notes' }
                  placeholder={ 'Not editable…' }
                  disabled
                  className={ 'w-full' }
                />
              </ShowcaseSection>
            </Panel>
          </section>

          {/* File */ }
          <section id={ 'file' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>File upload</h2>
            <div>Single-file picker styled like an input, or a drop-zone for multiple files with per-file tiles.</div>
            <ShowcaseImportPath path={ `import { InputFileSingle, InputFileMultiple } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Single' } layout={ 'vertical' } narrow={ true }>
                <InputFileSingle
                  label={ 'Avatar' }
                  description={ 'PNG or JPG, up to 2 MB.' }
                  value={ singleFile }
                  onChange={ setSingleFile }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Multiple' } layout={ 'vertical' } narrow={ true }>
                <InputFileMultiple
                  label={ 'Attachments' }
                  hint={ 'or click to browse' }
                  className={ 'w-full' }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Disabled' } layout={ 'vertical' } narrow={ true }>
                <InputFileSingle label={ 'Avatar' } value={ null } onChange={ () => {} } disabled className={ 'w-full' }/>
                <InputFileMultiple label={ 'Attachments' } hint={ 'or click to browse' } disabled className={ 'w-full' }/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Badges */ }
          <section id={ 'badges' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Badges</h2>
            <div>Compact pills in 24 colors. Optionally clickable, with leading icon or a close affordance.</div>
            <ShowcaseImportPath path={ `import { Badge } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Colors' }>
                <div className={ 'flex flex-row flex-wrap gap-2' }>
                  { BADGE_COLORS.map(color => (
                    <Badge key={ color } color={ color }>{ color }</Badge>
                  )) }
                </div>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'With icon' }>
                <Badge color={ 'green' } Icon={ IconCheck }>Verified</Badge>
                <Badge color={ 'amber' } Icon={ IconBell }>Pending</Badge>
                <Badge color={ 'blue' } Icon={ IconStar }>Featured</Badge>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Clickable / dismissable' }>
                <Badge color={ 'sky' } onClick={ () => {} }>Clickable</Badge>
                <Badge color={ 'rose' } onClick={ () => {} } showCloseIcon>Remove me</Badge>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Tabs */ }
          <section id={ 'tabs' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Tabs</h2>
            <div>A simple segmented control. Pass an array of tab descriptors with optional icons — or icons only — and stretch the tabs to equal widths with fullWidth.</div>
            <ShowcaseImportPath path={ `import { TabButtons } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Basic' } layout={ 'vertical' }>
                <TabButtons
                  tabs={ [
                    { label: 'Overview', active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Activity', active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Settings', active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'With icons' } layout={ 'vertical' }>
                <TabButtons
                  tabs={ [
                    { label: 'Profile', Icon: IconUser, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Notifications', Icon: IconBell, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Security', Icon: IconShieldLock, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'With counts' } layout={ 'vertical' }>
                <TabButtons
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Icon only' } layout={ 'vertical' }>
                <TabButtons
                  tabs={ [
                    { Icon: IconUser, active: tab === 'overview', onClick: () => setTab('overview') },
                    { Icon: IconBell, active: tab === 'activity', onClick: () => setTab('activity') },
                    { Icon: IconShieldLock, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Full width' } layout={ 'vertical' }>
                <TabButtons
                  fullWidth={ true }
                  tabs={ [
                    { label: 'Overview', active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Activity', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Settings', active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
                <TabButtons
                  fullWidth={ true }
                  tabs={ [
                    { Icon: IconUser, active: tab === 'overview', onClick: () => setTab('overview') },
                    { Icon: IconBell, active: tab === 'activity', onClick: () => setTab('activity') },
                    { Icon: IconShieldLock, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Sizes' } layout={ 'vertical' }>
                <TabButtons
                  size={ 'sm' }
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
                <TabButtons
                  size={ 'md' }
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
                <TabButtons
                  size={ 'lg' }
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
            </Panel>
            <div>An underline variant for page-level navigation. Same tab descriptors as <code>TabButtons</code>.</div>
            <ShowcaseImportPath path={ `import { Tabs } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Basic' } layout={ 'vertical' }>
                <Tabs
                  tabs={ [
                    { label: 'Overview', active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Activity', active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Settings', active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'With icons' } layout={ 'vertical' }>
                <Tabs
                  tabs={ [
                    { label: 'Profile', Icon: IconUser, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Notifications', Icon: IconBell, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Security', Icon: IconShieldLock, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'With counts' } layout={ 'vertical' }>
                <Tabs
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Sizes' } layout={ 'vertical' }>
                <Tabs
                  size={ 'sm' }
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
                <Tabs
                  size={ 'md' }
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
                <Tabs
                  size={ 'lg' }
                  tabs={ [
                    { label: 'Inbox', count: 12, active: tab === 'overview', onClick: () => setTab('overview') },
                    { label: 'Drafts', count: 3, active: tab === 'activity', onClick: () => setTab('activity') },
                    { label: 'Archived', count: 0, active: tab === 'settings', onClick: () => setTab('settings') },
                  ] }
                />
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Tooltip & Dropdown */ }
          <section id={ 'tooltip-dropdown' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Tooltip & Dropdown</h2>
            <div>Both built on the same Floating UI popover. Tooltip is hover-only; DropdownMenu is click-and-dismiss.</div>
            <ShowcaseImportPath path={ `import { Tooltip, DropdownMenu, DropdownButton, DropdownButtonGroup, DropdownDrilldown, DropdownSubMenu } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Tooltip' }>
                <Tooltip content={ 'Copy to clipboard' }>
                  <ButtonIconSquare Icon={ IconCopy } variant={ 'white' }/>
                </Tooltip>
                <Tooltip content={ 'Share this page' } placement={ 'right' }>
                  <ButtonIconSquare Icon={ IconShare } variant={ 'white' }/>
                </Tooltip>
                <Tooltip content={ 'Open in a new tab' } placement={ 'bottom' }>
                  <Button variant={ 'white' } Icon={ IconLink }>Hover me</Button>
                </Tooltip>
              </ShowcaseSection>
              <Divider/>
              <ShowcaseSection title={ 'Dropdown menu' }>
                <DropdownMenu
                  trigger={ <Button variant={ 'white' } Icon={ IconSettings }>Actions</Button> }
                  placement={'bottom-start'}
                >
                  <DropdownButtonGroup label={ 'Manage' }>
                    <DropdownButton Icon={ IconPencil }>Edit</DropdownButton>
                    <DropdownButton Icon={ IconCopy }>Duplicate</DropdownButton>
                    <DropdownButton Icon={ IconArchive }>Archive</DropdownButton>
                  </DropdownButtonGroup>
                  <DropdownButtonGroup label={ 'Danger zone' }>
                    <DropdownButton Icon={ IconTrash } className={ 'text-red-600' }>Delete</DropdownButton>
                  </DropdownButtonGroup>
                </DropdownMenu>
                <DropdownMenu
                  trigger={ <Button variant={ 'white' } IconRight={ IconChevronDown }>Options</Button> }
                  placement={'bottom-start'}
                >
                  <DropdownButtonGroup label={ 'Sort by' }>
                    <DropdownButton Icon={ IconCalendar }>Date</DropdownButton>
                    <DropdownButton Icon={ IconStar }>Rating</DropdownButton>
                  </DropdownButtonGroup>
                </DropdownMenu>
                <DropdownMenu
                  trigger={ <Button variant={ 'white' } Icon={ IconShare }>Share</Button> }
                  placement={ 'bottom-start' }
                >
                  <DropdownButton Icon={ IconLink }>Copy link</DropdownButton>
                  <DropdownDrilldown label={ 'Share with…' } Icon={ IconUser }>
                    <DropdownButton Icon={ IconMail }>Email</DropdownButton>
                    <DropdownButton Icon={ IconBrandGithub }>GitHub</DropdownButton>
                    <DropdownDrilldown label={ 'More options' } Icon={ IconSettings }>
                      <DropdownButton Icon={ IconBell }>Notify on open</DropdownButton>
                      <DropdownButton Icon={ IconShieldLock }>Require sign-in</DropdownButton>
                    </DropdownDrilldown>
                  </DropdownDrilldown>
                </DropdownMenu>
                <DropdownMenu
                  trigger={ <Button variant={ 'white' } Icon={ IconSettings }>Flyout</Button> }
                  placement={ 'bottom-start' }
                >
                  <DropdownButton Icon={ IconPencil }>Rename</DropdownButton>
                  <DropdownSubMenu label={ 'Move to…' } Icon={ IconArchive }>
                    <DropdownButton>Project Alpha</DropdownButton>
                    <DropdownButton>Project Beta</DropdownButton>
                    <DropdownSubMenu label={ 'Archived' } Icon={ IconArchive }>
                      <DropdownButton>2023 archive</DropdownButton>
                      <DropdownButton>2022 archive</DropdownButton>
                    </DropdownSubMenu>
                  </DropdownSubMenu>
                  <DropdownButton Icon={ IconTrash } className={ 'text-red-600' }>Delete</DropdownButton>
                </DropdownMenu>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Modals */ }
          <section id={ 'modals' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Modals</h2>
            <div>A centered modal and a right-side sheet. Both support outside-click and Escape dismissal.</div>
            <ShowcaseImportPath path={ `import { Modal, SidebarModal } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Open' }>
                <Button variant={ 'primary' } onClick={ () => setModalOpen(true) }>Open modal</Button>
                <Button variant={ 'white' } onClick={ () => setSidebarOpen(true) }>Open sidebar</Button>
              </ShowcaseSection>
            </Panel>

            <Modal
              open={ modalOpen }
              onDismiss={ () => setModalOpen(false) }
              enableDismissOnOutsideClick
              enableDismissOnEscKey
              enableDismissButton
            >
              <h3>Are you sure?</h3>
              <div className={ 'mt-3 text-stone-500' }>
                This action will archive the project. You can restore it later from the trash.
              </div>
              <div className={ 'mt-6 flex flex-row gap-3 justify-end' }>
                <Button variant={ 'white' } onClick={ () => setModalOpen(false) }>Cancel</Button>
                <Button variant={ 'primary' } onClick={ () => setModalOpen(false) }>Archive</Button>
              </div>
            </Modal>

            <SidebarModal
              open={ sidebarOpen }
              onDismiss={ () => setSidebarOpen(false) }
              enableDismissOnOutsideClick
              enableDismissOnEscKey
              enableDismissButton
            >
              <h3>Edit profile</h3>
              <div className={ 'mt-6 flex flex-col gap-4' }>
                <Input label={ 'Name' } defaultValue={ 'Matthias Krijgsman' }/>
                <Input label={ 'Email' } defaultValue={ 'matthias@example.com' } Icon={ IconMail }/>
                <InputTextArea label={ 'Bio' } defaultValue={ 'Building small, sturdy UI.' } autogrow/>
              </div>
              <div className={ 'mt-8 flex flex-row gap-3 justify-end' }>
                <Button variant={ 'white' } onClick={ () => setSidebarOpen(false) }>Cancel</Button>
                <Button variant={ 'primary' } onClick={ () => setSidebarOpen(false) }>Save</Button>
              </div>
            </SidebarModal>
          </section>

          {/* Panels */ }
          <section id={ 'panels' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Panels</h2>
            <div>A standard padded container, a tighter stack for fields and links, plus PanelField and PanelLink for settings-style layouts.</div>
            <ShowcaseImportPath path={ `import { Panel, PanelStack, PanelField, PanelLink } from "@matthiaskrijgsman/mat-ui"` }/>

            <div className={ 'grid grid-cols-1 lg:grid-cols-2 gap-6' }>
              <div className={ 'flex flex-col gap-3' }>
                <div className={ 'text-sm text-stone-400' }>PanelField — horizontal</div>
                <PanelStack>
                  <PanelField label={ 'Name' } orientation={ 'horizontal' }>Matthias Krijgsman</PanelField>
                  <Divider />
                  <PanelField label={ 'Email' } orientation={ 'horizontal' }>matthias@example.com</PanelField>
                  <Divider />
                  <PanelField label={ 'Role' } orientation={ 'horizontal' }>Admin</PanelField>
                  <Divider />
                  <PanelField label={ 'Plan' } orientation={ 'horizontal' }>
                    <Badge color={ 'sky' }>Pro</Badge>
                  </PanelField>
                </PanelStack>
              </div>

              <div className={ 'flex flex-col gap-3' }>
                <div className={ 'text-sm text-stone-400' }>PanelField — vertical</div>
                <PanelStack>
                  <PanelField label={ 'Name' } orientation={ 'vertical' }>Matthias Krijgsman</PanelField>
                  <Divider />
                  <PanelField label={ 'Email' } orientation={ 'vertical' }>matthias@example.com</PanelField>
                  <Divider />
                  <PanelField label={ 'Role' } orientation={ 'vertical' }>Admin</PanelField>
                  <Divider />
                  <PanelField label={ 'Plan' } orientation={ 'vertical' }>
                    <Badge color={ 'sky' }>Pro</Badge>
                  </PanelField>
                </PanelStack>
              </div>

              <div className={ 'flex flex-col gap-3' }>
                <div className={ 'text-sm text-stone-400' }>PanelStack with PanelLink</div>
                <PanelStack>
                  <PanelLink Icon={ IconUser }>Account</PanelLink>
                  <Divider />
                  <PanelLink Icon={ IconBell } status={ 'warning' }>Notifications</PanelLink>
                  <Divider />
                  <PanelLink Icon={ IconShieldLock } status={ 'success' }>Security</PanelLink>
                  <Divider />
                  <PanelLink Icon={ IconPalette }>Appearance</PanelLink>
                  <Divider />
                  <PanelLink Icon={ IconLogout } status={ 'error' }>Sign out</PanelLink>
                </PanelStack>
              </div>
            </div>
          </section>

          {/* Accordion */ }
          <section id={ 'accordion' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Accordion</h2>
            <div>Collapsible sections with an animated reveal. One item open at a time by default, or several with <code className={ 'font-mono text-sm' }>multiple</code>. Use <code className={ 'font-mono text-sm' }>↑</code> / <code className={ 'font-mono text-sm' }>↓</code> / <code className={ 'font-mono text-sm' }>Home</code> / <code className={ 'font-mono text-sm' }>End</code> to move between headers.</div>
            <ShowcaseImportPath path={ `import { Accordion, AccordionItem } from "@matthiaskrijgsman/mat-ui"` }/>

            <div className={ 'grid grid-cols-1 lg:grid-cols-2 gap-6 items-start' }>
              <div className={ 'flex flex-col gap-3' }>
                <div className={ 'text-sm text-stone-400' }>Default — one open at a time</div>
                <Accordion defaultValue={ [ 'install' ] }>
                  <AccordionItem value={ 'install' } title={ 'How do I install it?' }>
                    Add the package with your package manager, then import the stylesheet once at the root of your app.
                  </AccordionItem>
                  <AccordionItem value={ 'theme' } title={ 'Can I use my own brand colors?' }>
                    Every color, radius, border and shadow is a CSS variable. Override the ones you need — no Tailwind config required.
                  </AccordionItem>
                  <AccordionItem value={ 'dark' } title={ 'Does it support dark mode?' }>
                    Yes. Add the <code className={ 'font-mono text-sm' }>dark</code> class to a parent element and every component follows.
                  </AccordionItem>
                </Accordion>
              </div>

              <div className={ 'flex flex-col gap-3' }>
                <div className={ 'text-sm text-stone-400' }>Separated — multiple, with icons and descriptions</div>
                <Accordion variant={ 'separated' } multiple defaultValue={ [ 'account' ] }>
                  <AccordionItem value={ 'account' } Icon={ IconUser } title={ 'Account' } description={ 'Name and email address' }>
                    <div className={ 'flex flex-col gap-4' }>
                      <Input label={ 'Name' } defaultValue={ 'Matthias Krijgsman' } size={ 'sm' }/>
                      <Input label={ 'Email' } defaultValue={ 'matthias@example.com' } size={ 'sm' }/>
                    </div>
                  </AccordionItem>
                  <AccordionItem value={ 'notifications' } Icon={ IconBell } title={ 'Notifications' } description={ 'Email and push preferences' }>
                    <div className={ 'flex flex-col gap-3' }>
                      <InputToggle id={ 'accordion-notify-email' } label={ 'Email me about mentions' } defaultChecked/>
                      <InputToggle id={ 'accordion-notify-push' } label={ 'Push notifications' }/>
                    </div>
                  </AccordionItem>
                  <AccordionItem value={ 'security' } Icon={ IconShieldLock } title={ 'Security' } description={ 'Managed by your organisation' } disabled>
                    Not reachable — the item is disabled.
                  </AccordionItem>
                </Accordion>
              </div>

              <div className={ 'flex flex-col gap-3' }>
                <div className={ 'text-sm text-stone-400' }>Plain — inside a Panel</div>
                <Panel className={ 'py-2!' }>
                  <Accordion variant={ 'plain' }>
                    <AccordionItem title={ 'Shipping' }>
                      Orders placed before 16:00 ship the same working day.
                    </AccordionItem>
                    <AccordionItem title={ 'Returns' }>
                      You can return any item within 30 days, free of charge.
                    </AccordionItem>
                    <AccordionItem title={ 'Warranty' }>
                      Two years on every product, including the battery.
                    </AccordionItem>
                  </Accordion>
                </Panel>
              </div>

              <div className={ 'flex flex-col gap-3' }>
                <div className={ 'text-sm text-stone-400' }>Controlled</div>
                <div className={ 'flex flex-row gap-2' }>
                  <Button size={ 'sm' } variant={ 'white' } onClick={ () => setFaqOpen([ 'tokens', 'sizes', 'icons' ]) }>Expand all</Button>
                  <Button size={ 'sm' } variant={ 'white' } onClick={ () => setFaqOpen([]) }>Collapse all</Button>
                </div>
                <Accordion multiple value={ faqOpen } onChange={ setFaqOpen }>
                  <AccordionItem value={ 'tokens' } title={ 'Design tokens' }>
                    Structure tokens are defined once; color tokens have a light and a dark value.
                  </AccordionItem>
                  <AccordionItem value={ 'sizes' } title={ 'Control sizes' }>
                    Buttons and inputs share one <code className={ 'font-mono text-sm' }>sm</code> / <code className={ 'font-mono text-sm' }>md</code> / <code className={ 'font-mono text-sm' }>lg</code> scale.
                  </AccordionItem>
                  <AccordionItem value={ 'icons' } title={ 'Icons' }>
                    Components take Tabler icons through their <code className={ 'font-mono text-sm' }>Icon</code> prop.
                  </AccordionItem>
                </Accordion>
                <div className={ 'font-mono text-sm text-stone-500' }>value: [{ faqOpen.map((v) => `'${ v }'`).join(', ') }]</div>
              </div>
            </div>
          </section>

          {/* Table */ }
          <section id={ 'table' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Table</h2>
            <div>Column-defined, resizable headers and controlled sort state. The consumer is responsible for sorting rows. Pass <code className={ 'font-mono text-sm' }>emptyState</code> to render a custom placeholder when there are no rows.</div>
            <ShowcaseImportPath path={ `import { Table } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel className={'p-0! overflow-hidden'}>
              <div style={ { height: 320 } }>
                <Table
                  columns={ columns }
                  rows={ sortedPeople }
                  getRowId={ (row) => row.id }
                  sort={ sort }
                  onSortChange={ setSort }
                />
              </div>
            </Panel>

            <div className={ 'text-sm text-stone-400' }>Empty state</div>
            <Panel className={'p-0! overflow-hidden'}>
              <div style={ { height: 320 } }>
                <Table
                  columns={ columns }
                  rows={ [] }
                  getRowId={ (row) => row.id }
                  sort={ sort }
                  onSortChange={ setSort }
                  emptyState={
                    <TableEmpty
                      Icon={ IconUser }
                      title={ 'No people yet' }
                      description={ 'Invite teammates and they will show up here.' }
                    >
                      <Button variant={ 'primary' } size={ 'sm' } Icon={ IconPlus }>Invite people</Button>
                    </TableEmpty>
                  }
                />
              </div>
            </Panel>
          </section>

          {/* Auto scroll */ }
          <section id={ 'auto-scroll' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Auto scroll</h2>
            <div>Sticks to the bottom as content grows. With <code className={ 'font-mono text-sm' }>pauseOnScroll</code>, scrolling away from the bottom pauses auto-scroll so you keep your place — scroll back to the bottom and it resumes.</div>
            <ShowcaseImportPath path={ `import { AutoScroll } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Streaming log' } layout={ 'vertical' }>
                <div className={ 'flex flex-row items-center gap-3' }>
                  <Button
                    size={ 'sm' }
                    variant={ 'white' }
                    Icon={ IconPlus }
                    onClick={ () => addLogLine('manual entry') }
                  >
                    Add line
                  </Button>
                  <InputToggle
                    id={ 'autoscroll-stream' }
                    label={ 'Stream' }
                    checked={ streaming }
                    onChange={ (e) => setStreaming(e.target.checked) }
                  />
                  <Badge color={ following ? 'green' : 'amber' }>
                    { following ? 'Following' : 'Paused' }
                  </Badge>
                </div>
                <AutoScroll
                  pauseOnScroll
                  onPinnedChange={ setFollowing }
                  className={ 'h-60 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-[var(--color-table-header-bg)] p-4 font-mono text-sm' }
                >
                  <div className={ 'flex flex-col gap-1' }>
                    { logLines.map((line, i) => (
                      <div key={ i } className={ 'text-[var(--color-input-text)]' }>{ line }</div>
                    )) }
                  </div>
                </AutoScroll>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Spinner */ }
          <section id={ 'spinner' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Spinner</h2>
            <div>Indeterminate progress indicator. Inherits color via currentColor; size is set with className.</div>
            <ShowcaseImportPath path={ `import { Spinner } from "@matthiaskrijgsman/mat-ui"` }/>
            <Panel>
              <ShowcaseSection title={ 'Sizes' }>
                <Spinner className={ 'h-4 w-4 text-stone-500' }/>
                <Spinner className={ 'h-6 w-6 text-stone-500' }/>
                <Spinner className={ 'h-8 w-8 text-stone-500' }/>
                <Spinner className={ 'h-10 w-10 text-sky-500' }/>
              </ShowcaseSection>
            </Panel>
          </section>

          {/* Localisation */ }
          <section id={ 'localisation' } className={ 'flex flex-col gap-6 scroll-mt-24' }>
            <h2>Localisation</h2>
            <div>Every label the kit renders on its own — placeholders, button text, accessible names — is English by default and can be replaced through a LocaleProvider. Pass only the messages you want to change; a label set through a component prop still wins.</div>
            <ShowcaseImportPath path={ `import { LocaleProvider } from "@matthiaskrijgsman/mat-ui"` }/>
            <ShowcaseLocale/>
          </section>

        </div>
      </div>
    </div>
  );
}
