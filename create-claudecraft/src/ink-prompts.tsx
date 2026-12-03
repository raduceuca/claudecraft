import React, { useReducer, useState } from 'react';
import { stripVTControlCharacters } from 'node:util';
import { render, Box, Text, useInput, useApp } from 'ink';
import TextInput from 'ink-text-input';
import SelectInput from 'ink-select-input';
import gradient from 'gradient-string';
import { lettering } from './lettering.js';
import {
  ACCENT_PALETTE,
  DEFAULT_ACCENT_ID,
  DEFAULT_LOCALE,
  DEFAULT_SITE_URL,
  DEFAULT_TEMPLATE_ID,
  LANGUAGES,
  TEMPLATES,
  VERSION,
  accentById,
  freeFolderName,
  isFolderName,
  normalizeUrl,
  parseLocales,
  prettifyName,
  validateProjectName,
  type AccentId,
  type AppId,
  type Language,
  type ProjectAnswers,
  type TemplateId,
  type Visibility,
} from './answers.js';

const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

export const WIDTH = 76;
const INNER = WIDTH - 8;
const CONTENT = INNER - 2;

const C = {
  frame: '#565f89',
  muted: '#737aa2',
  blue: '#7aa2f7',
  cyan: '#7dcfff',
  purple: '#bb9af7',
  orange: '#ff9e64',
  red: '#f7768e',
} as const;

type Seg = { text: string; color?: string; bold?: boolean };
type Line = Seg[];

const s = (text: string, color?: string, bold?: boolean): Seg => ({ text, color, bold });
const widthOf = (line: Line) => line.reduce((n, seg) => n + stripVTControlCharacters(seg.text).length, 0);
const fit = (line: Line, width: number): Line => [...line, s(' '.repeat(Math.max(0, width - widthOf(line))))];
const spread = (left: Line, right: Line, width: number): Line => [
  ...left,
  s(' '.repeat(Math.max(1, width - widthOf(left) - widthOf(right)))),
  ...right,
];

function Row({ line }: { line: Line }) {
  if (!line.length) return <Text> </Text>;
  return (
    <Text>
      {line.map((seg, i) => (
        <Text key={i} color={seg.color} bold={seg.bold}>
          {seg.text}
        </Text>
      ))}
    </Text>
  );
}

const corner = s('⊕', C.orange);

const rule = (title: string, color: string = C.blue, bold = true): Line => [
  s('  '),
  corner,
  s('─── ', C.frame),
  s(title, color, bold),
  s(' ' + '─'.repeat(Math.max(1, WIDTH - 9 - title.length)), C.frame),
  corner,
];

function art(text: string, colors: string[]) {
  const raw = lettering(text);
  const width = Math.max(...raw.map((l) => l.length));
  return gradient(colors).multiline(raw.map((l) => l.padEnd(width)).join('\n')).split('\n');
}

const TOP = art('CLAUDE', [C.orange, C.purple]);
const BOTTOM = art('CRAFT', [C.cyan, C.blue]);

const boxRow = (content: Line): Line => [s('  │ │  ', C.frame), ...fit(content, CONTENT), s('│ │', C.frame)];
const RULER = Array.from({ length: CONTENT }, (_, i) => (i % 10 === 0 ? '┆' : i % 2 === 0 ? '·' : ' '))
  .join('')
  .trimEnd();

function dimensionLine(): Line {
  const label = ` ${INNER} COLS `;
  const dashes = INNER - 2 - label.length;
  const left = Math.floor(dashes / 2);
  return [s(`    │◀${'─'.repeat(left)}${label}${'─'.repeat(dashes - left)}▶│`, C.frame)];
}

const ALL_STEPS = [
  { id: 'template', label: 'Stack', title: 'TEMPLATE' },
  { id: 'name', label: 'Name', title: 'NAME' },
  { id: 'folder', label: 'Folder', title: 'FOLDER' },
  { id: 'line', label: 'Line', title: 'ONE-LINER (OPTIONAL)' },
  { id: 'url', label: 'URL', title: 'SITE URL (OPTIONAL)' },
  { id: 'languages', label: 'Lang', title: 'LANGUAGES' },
  { id: 'accent', label: 'Color', title: 'COLOR' },
  { id: 'apps', label: 'Apps', title: 'ADD TO' },
  { id: 'git', label: 'Git', title: 'GIT' },
  { id: 'install', label: 'Install', title: 'INSTALL DEPS' },
] as const;

export type Step = (typeof ALL_STEPS)[number]['id'];
export const STEP_IDS: Step[] = ALL_STEPS.map((st) => st.id);

const TEXT_STEPS: ReadonlySet<Step> = new Set<Step>(['name', 'folder', 'line', 'url']);

function activeSteps(template: TemplateId, hasApps: boolean) {
  return ALL_STEPS.filter((st) => {
    if (template === 'react' && (st.id === 'url' || st.id === 'languages')) return false;
    if (!hasApps && st.id === 'apps') return false;
    return true;
  });
}

function progressLines(steps: readonly (typeof ALL_STEPS)[number][], current: Step): Line[] {
  const idx = Math.max(
    0,
    steps.findIndex((st) => st.id === current),
  );
  const items = steps.flatMap(({ label }, i) => [
    s(i ? '  ' : '    '),
    i < idx ? s(`● ${label}`, C.blue) : i === idx ? s(`◉ ${label}`, C.orange, true) : s(`○ ${label}`, C.frame),
  ]);
  return [rule('PROGRESS', C.frame, false), [], items];
}

function headerLines(steps?: readonly (typeof ALL_STEPS)[number][], current?: Step): Line[] {
  const bar = '─'.repeat(INNER);
  const meta = spread(
    [s('  '), s('Astro 7 | React 19', C.cyan), s(' · Tailwind 4 · G1-G20', C.muted)],
    [s(`REV ${VERSION}`, C.purple), s(` │ ${today} `, C.frame)],
    INNER,
  );
  return [
    [s('  '), corner, s(`─┬${bar}┬─`, C.frame), corner],
    dimensionLine(),
    [s(`  ┌─┼${bar}┼─┐`, C.frame)],
    boxRow([s(RULER, C.frame)]),
    ...TOP.map((line) => boxRow([s(line)])),
    boxRow([]),
    ...BOTTOM.map((line) => boxRow([s(line)])),
    [s(`  └─┼${bar}┼─┘`, C.frame)],
    [s('    '), s('│', C.frame), ...meta, s('│', C.frame)],
    [s('  '), corner, s(`─┴${bar}┴─`, C.frame), corner],
    ...(steps && current ? [[], ...progressLines(steps, current)] : []),
  ];
}

export function Header({
  steps,
  current,
}: {
  steps?: readonly (typeof ALL_STEPS)[number][];
  current?: Step;
}) {
  return (
    <Box flexDirection="column" marginBottom={1}>
      {headerLines(steps, current).map((line, i) => (
        <Row key={i} line={line} />
      ))}
    </Box>
  );
}

function Frame({
  step,
  number,
  children,
}: {
  step: Step;
  number: number;
  children: React.ReactNode;
}) {
  const { title } = ALL_STEPS.find((st) => st.id === step)!;
  return (
    <Box flexDirection="column">
      <Row line={rule(`${number}. ${title}`)} />
      <Text> </Text>
      <Box flexDirection="column" paddingLeft={4}>
        {children}
      </Box>
    </Box>
  );
}

function HintBar({ text }: { text: string }) {
  const edge = '─'.repeat(WIDTH - 4);
  return (
    <Box marginTop={1} flexDirection="column">
      <Text color={C.frame}>{`  ╭${edge}╮`}</Text>
      <Row line={[s('  │ ', C.frame), ...fit([s(text, C.muted)], WIDTH - 6), s(' │', C.frame)]} />
      <Text color={C.frame}>{`  ╰${edge}╯`}</Text>
    </Box>
  );
}

function Indicator({ isSelected }: { isSelected?: boolean }) {
  return <Text color={C.purple}>{isSelected ? '❯ ' : '  '}</Text>;
}

function Item({ isSelected, label }: { isSelected?: boolean; label: string }) {
  return (
    <Text color={isSelected ? C.cyan : undefined} bold={isSelected}>
      {label}
    </Text>
  );
}

function TemplateItem({
  isSelected,
  label,
  detail,
}: {
  isSelected?: boolean;
  label: string;
  detail?: string;
  value?: string;
}) {
  return (
    <Box flexDirection="column" marginBottom={1}>
      <Text color={isSelected ? C.cyan : undefined} bold={isSelected}>
        {label}
      </Text>
      {detail && <Text color={C.muted}>{`  ${detail}`}</Text>}
    </Box>
  );
}

type HelpRow = readonly [string, string];
const EDITED = ['Note', 'Once you edit the field, ? types a question mark.'] as const;
const defaultAccent = accentById(DEFAULT_ACCENT_ID);

export const HELP: Record<Step, readonly HelpRow[]> = {
  template: [
    ['Astro 7', 'Static marketing/content site with day-0 SEO/AEO, i18n,'],
    ['', 'Cloudflare Pages deploy, OG/icon generators, React islands.'],
    ['React 19', 'Vite SPA with TypeScript 5.9, Tailwind 4, React Router 7,'],
    ['', 'Vitest, token lint, and copy lint.'],
    ['Both', 'Include AGENTS.md, design.md (G1-G20), intent.md, the'],
    ['', 'design-quality skill, design-lint hook, and npm run verify.'],
    ['Flag', '--template astro | react'],
  ],
  name: [
    ['Sets', 'The human name in titles, headers, docs, and share cards.'],
    ['Files', 'site.config.mjs, README.md, AGENTS.md, design.md'],
    ['Token', '{{SITE_NAME}}'],
    ['Example', 'Oak & Iron'],
    ['Flag', 'create-claudecraft "Oak & Iron" --yes'],
    EDITED,
  ],
  folder: [
    ['Sets', 'The new directory, package name, and local .localhost host.'],
    ['Files', 'package.json, AGENTS.md'],
    ['Token', '{{PROJECT_NAME}}'],
    ['Default', 'Made from the name: lowercase a-z, 0-9 and dashes, max 63.'],
    ['Flag', 'create-claudecraft my-app --site-name "My App" --yes'],
  ],
  line: [
    ['Sets', 'One sentence on what this project is (meta description + docs).'],
    ['Files', 'intent.md, AGENTS.md, README.md'],
    ['Token', '{{ONE_SENTENCE}}'],
    ['Default', 'Blank writes a placeholder until you fill intent.md.'],
    ['Flag', '--sentence "Oak tables made to order in Cluj."'],
    EDITED,
  ],
  url: [
    ['Sets', 'Canonical origin for sitemap, robots.txt, og:url, hreflang.'],
    ['Files', 'site.config.mjs (Astro template)'],
    ['Default', `${DEFAULT_SITE_URL} (npm run deploy refuses it until set)`],
    ['Flag', '--url https://example.com'],
  ],
  languages: [
    ['Sets', 'Languages for Astro i18n routing, hreflang, and catalogs.'],
    ['Default', 'English only.'],
    ['Flag', '--lang en,de (first code is the default)'],
  ],
  accent: [
    ['Sets', 'Dominant accent (--color-accent) and optional system dark mode.'],
    ['Files', 'src/styles/global.css, site.config.mjs'],
    ['Default', `${defaultAccent.id}, with dark mode on`],
    ['Flag', '--accent orange, and --no-dark for light only'],
  ],
  apps: [
    ['Sets', 'Writes config for picked agent apps and opens the project.'],
    ['Always', '.claude/settings.json + design-lint hook + design-quality skill.'],
    ['Default', 'Every installed app found on this machine. Space unticks one.'],
    ['Flag', '--add claude,cursor, all, or none.'],
  ],
  git: [
    ['Sets', 'git init -b main, and optionally creates a GitHub repo via gh.'],
    ['Default', 'Private GitHub repo when gh is logged in, else local git.'],
    ['Flag', '--repo private | public, or --no-git'],
  ],
  install: [
    ['Sets', 'Installs dependencies in the new folder right away.'],
    ['Default', 'Yes'],
    ['Flag', '--no-install'],
  ],
};

const helpLabel = (label: string) => label.padEnd(10);
export const helpRow = ([label, text]: HelpRow) => helpLabel(label) + text;

function HelpPanel({ step }: { step: Step }) {
  return (
    <Box flexDirection="column" marginTop={1}>
      <Row line={rule('HELP', C.purple)} />
      <Text> </Text>
      {HELP[step].map((row, i) => (
        <Row key={i} line={[s('    '), s(helpLabel(row[0]), C.muted), s(row[1])]} />
      ))}
    </Box>
  );
}

export function typedHelpKey(prev: string, next: string) {
  if (next.length !== prev.length + 1) return false;
  let i = 0;
  while (i < prev.length && prev[i] === next[i]) i++;
  return next[i] === '?' && next.slice(i + 1) === prev.slice(i);
}

export const PICK_ROWS = 8;

export type Pick = { cursor: number; top: number; chosen: string[] };
export type PickItem = { value: string; label: string };

export const picker =
  (values: readonly string[]) =>
  (state: Pick, key: 'up' | 'down' | 'toggle'): Pick => {
    if (key === 'toggle') {
      const value = values[state.cursor];
      const on = state.chosen.includes(value);
      return { ...state, chosen: values.filter((v) => (v === value ? !on : state.chosen.includes(v))) };
    }
    const cursor = (state.cursor + (key === 'down' ? 1 : -1) + values.length) % values.length;
    const top =
      cursor < state.top ? cursor : cursor >= state.top + PICK_ROWS ? cursor - PICK_ROWS + 1 : state.top;
    return { ...state, cursor, top };
  };

const languageLabel = (l: Language) =>
  `${l.code.padEnd(7)}${l.english.padEnd(22)}${l.name === l.english ? '' : l.name}`.trimEnd();

export const LANGUAGE_ITEMS: PickItem[] = LANGUAGES.map((l) => ({ value: l.code, label: languageLabel(l) }));

export function Picker({
  items,
  initial,
  required,
  onSubmit,
}: {
  items: readonly PickItem[];
  initial: readonly string[];
  required?: string;
  onSubmit: (values: string[]) => void;
}) {
  const [state, dispatch] = useReducer(
    picker(items.map((item) => item.value)),
    initial,
    (chosen): Pick => ({ cursor: 0, top: 0, chosen: [...chosen] }),
  );
  const [error, setError] = useState(false);

  useInput((ch, key) => {
    if (key.upArrow) dispatch('up');
    else if (key.downArrow) dispatch('down');
    else if (ch === ' ') {
      setError(false);
      dispatch('toggle');
    } else if (key.return) {
      if (state.chosen.length || !required) onSubmit(state.chosen);
      else setError(true);
    }
  });

  const rows = items.slice(state.top, state.top + PICK_ROWS);
  return (
    <Box flexDirection="column">
      {rows.map((item, i) => {
        const here = state.top + i === state.cursor;
        const on = state.chosen.includes(item.value);
        return (
          <Text key={item.value}>
            <Indicator isSelected={here} />
            <Text color={on ? C.cyan : C.frame}>{on ? '●' : '○'}</Text>
            <Text color={here ? C.cyan : undefined} bold={here}>
              {' ' + item.label}
            </Text>
          </Text>
        );
      })}
      <Text color={C.muted}>
        {`  ${state.top + 1}-${state.top + rows.length} of ${items.length} · ${state.chosen.length} selected`}
      </Text>
      {error && (
        <Box marginTop={1}>
          <Text color={C.red}>✗ {required}</Text>
        </Box>
      )}
    </Box>
  );
}

const ACCENT_LABEL = Math.max(...ACCENT_PALETTE.map((a) => a.label.length));
const ACCENT_ITEMS = ACCENT_PALETTE.map((a) => ({ label: a.label, value: a.id, hex: a.hex, on: a.on }));
const TEMPLATE_ITEMS = TEMPLATES.map((t) => ({ label: t.label, value: t.id, detail: t.detail }));

function AccentItem({
  isSelected,
  label,
  hex,
  on,
}: {
  isSelected?: boolean;
  label: string;
  hex?: string;
  on?: string;
  value?: string;
}) {
  return (
    <Text>
      <Text backgroundColor={hex} color={on} bold>
        {` ${label.padEnd(ACCENT_LABEL)} `}
      </Text>
      <Text color={isSelected ? C.cyan : C.muted}>{`  ${hex}`}</Text>
    </Text>
  );
}

function CommandInput({
  value,
  onChange,
  onSubmit,
  placeholder,
  validate,
  onHelp,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder: string;
  validate?: (value: string) => string | undefined;
  onHelp?: () => void;
}) {
  const [error, setError] = useState<string | undefined>();
  const [mount, setMount] = useState(0);

  return (
    <Box flexDirection="column">
      <Box>
        <Text color={C.cyan}>› </Text>
        <TextInput
          key={mount}
          value={value}
          onChange={(raw) => {
            const v = raw.replace(/[\r\n]/g, '');
            if (onHelp && typedHelpKey(value, v)) {
              onHelp();
              setMount((m) => m + 1);
              return;
            }
            setError(undefined);
            onChange(v);
          }}
          onSubmit={(val) => {
            const err = validate?.(val);
            if (err) setError(err);
            else onSubmit(val);
          }}
          placeholder={placeholder}
        />
      </Box>
      {error && (
        <Box marginTop={1}>
          <Text color={C.red}>✗ {error}</Text>
        </Box>
      )}
    </Box>
  );
}

const YES_NO = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
];

const GITHUB_ITEMS = [
  { label: 'Private GitHub repo', value: 'private' },
  { label: 'Public GitHub repo', value: 'public' },
];
const LOCAL_ITEMS = [
  { label: 'Local git only', value: 'local' },
  { label: 'No git', value: 'none' },
];

export type AppChoice = { id: AppId; label: string };

export function WizardApp({
  defaultName,
  defaultTemplate,
  apps = [],
  github = false,
  onComplete,
  initial,
}: {
  defaultName?: string;
  defaultTemplate?: TemplateId;
  apps?: readonly AppChoice[];
  github?: boolean;
  onComplete: (choices: ProjectAnswers) => void;
  initial?: { step: Step; help?: boolean; template?: TemplateId };
}) {
  const { exit } = useApp();
  const [template, setTemplate] = useState<TemplateId>(initial?.template ?? defaultTemplate ?? DEFAULT_TEMPLATE_ID);
  const [step, setStep] = useState<Step>(initial?.step ?? (defaultTemplate ? 'name' : 'template'));
  const [help, setHelp] = useState(initial?.help ?? false);
  const [input, setInput] = useState(
    defaultName && isFolderName(defaultName) ? prettifyName(defaultName) : (defaultName ?? ''),
  );
  const [projectName, setProjectName] = useState('');
  const [siteName, setSiteName] = useState('');
  const [oneSentence, setOneSentence] = useState('');
  const [siteUrl, setSiteUrl] = useState(DEFAULT_SITE_URL);
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [languages, setLanguages] = useState(() => parseLocales(DEFAULT_LOCALE));
  const [accentId, setAccentId] = useState<AccentId | null>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [addTo, setAddTo] = useState<AppId[]>([]);
  const [git, setGit] = useState(true);
  const [repo, setRepo] = useState<Visibility | null>(null);
  const appItems = apps.map((app) => ({ value: app.id, label: app.label }));

  const steps = activeSteps(template, apps.length > 0);
  const stepNum = Math.max(1, steps.findIndex((st) => st.id === step) + 1);

  const go = (next: Step) => {
    setHelp(false);
    setStep(next);
  };
  const toggleHelp = () => setHelp((open) => !open);

  useInput((ch, key) => {
    if (key.escape) {
      if (help) setHelp(false);
      else exit();
    } else if (ch === '?' && !TEXT_STEPS.has(step)) {
      toggleHelp();
    }
  });

  const setLocales = (codes: string[], defaultLocale: string) => {
    setLanguages(parseLocales([defaultLocale, ...codes].join(',')));
    go('accent');
  };

  const finish = (install: boolean) => {
    onComplete({
      template,
      projectName,
      siteName: siteName || prettifyName(projectName),
      oneSentence,
      siteUrl,
      accentId: accentId ?? DEFAULT_ACCENT_ID,
      ...languages,
      apps: addTo,
      darkMode,
      git,
      repo,
      install,
    });
  };

  const hint = [
    '↑↓ navigate',
    ((step === 'languages' && !chosen) || step === 'apps') && 'Space toggle',
    'Enter confirm',
    '? help',
    help ? 'Esc close help' : 'Esc quit',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Box flexDirection="column" width={WIDTH}>
      <Header steps={step === 'template' ? undefined : steps} current={step === 'template' ? undefined : step} />

      {step === 'template' && (
        <Frame step="template" number={stepNum}>
          <Text>What are you building?</Text>
          <Box marginTop={1}>
            <SelectInput
              indicatorComponent={Indicator}
              itemComponent={TemplateItem}
              items={TEMPLATE_ITEMS}
              initialIndex={TEMPLATES.findIndex((t) => t.id === template)}
              onSelect={(item) => {
                setTemplate(item.value as TemplateId);
                go('name');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'name' && (
        <Frame step="name" number={stepNum}>
          <Text>What do you want to call this?</Text>
          <Box marginTop={1}>
            <CommandInput
              value={input}
              onChange={setInput}
              placeholder="Oak & Iron"
              validate={(value) => (value.trim() ? undefined : 'Give it a name')}
              onHelp={input === '' ? toggleHelp : undefined}
              onSubmit={(value) => {
                setSiteName(value.trim());
                setInput(freeFolderName(value));
                go('folder');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'folder' && (
        <Frame step="folder" number={stepNum}>
          <Text>Folder name?</Text>
          <Box marginTop={1}>
            <CommandInput
              value={input}
              onChange={setInput}
              placeholder="my-app"
              validate={validateProjectName}
              onHelp={toggleHelp}
              onSubmit={(value) => {
                setProjectName(value);
                setInput('');
                go('line');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'line' && (
        <Frame step="line" number={stepNum}>
          <Text>One sentence on what this is?</Text>
          <Box marginTop={1}>
            <CommandInput
              value={input}
              onChange={setInput}
              placeholder="Optional. Enter to skip."
              onHelp={input === '' ? toggleHelp : undefined}
              onSubmit={(value) => {
                setOneSentence(value.trim());
                setInput('');
                go(template === 'astro' ? 'url' : 'accent');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'url' && (
        <Frame step="url" number={stepNum}>
          <Text>Canonical URL for SEO stubs?</Text>
          <Box marginTop={1}>
            <CommandInput
              value={input}
              onChange={setInput}
              placeholder={DEFAULT_SITE_URL}
              onHelp={toggleHelp}
              validate={(value) => {
                try {
                  normalizeUrl(value);
                  return undefined;
                } catch (e) {
                  return e instanceof Error ? e.message : 'Invalid URL';
                }
              }}
              onSubmit={(value) => {
                setSiteUrl(normalizeUrl(value));
                setInput('');
                go('languages');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'languages' && !chosen && (
        <Frame step="languages" number={stepNum}>
          <Text>Languages for the site? Enter keeps English only.</Text>
          <Box marginTop={1}>
            <Picker
              items={LANGUAGE_ITEMS}
              initial={[DEFAULT_LOCALE]}
              required="Pick at least one language."
              onSubmit={(codes) => (codes.length === 1 ? setLocales(codes, codes[0]) : setChosen(codes))}
            />
          </Box>
        </Frame>
      )}

      {step === 'languages' && chosen && (
        <Frame step="languages" number={stepNum}>
          <Text>Default language, served at / ?</Text>
          <Box marginTop={1}>
            <SelectInput
              indicatorComponent={Indicator}
              itemComponent={Item}
              items={chosen.map((code) => ({
                label: languageLabel(LANGUAGES.find((l) => l.code === code)!),
                value: code,
              }))}
              onSelect={(item) => setLocales(chosen, item.value)}
            />
          </Box>
        </Frame>
      )}

      {step === 'accent' && !accentId && (
        <Frame step="accent" number={stepNum}>
          <Text>Dominant accent for tokens (--color-accent)?</Text>
          <Box marginTop={1}>
            <SelectInput
              indicatorComponent={Indicator}
              items={ACCENT_ITEMS}
              itemComponent={AccentItem}
              initialIndex={ACCENT_PALETTE.findIndex((a) => a.id === DEFAULT_ACCENT_ID)}
              onSelect={(item) => setAccentId(item.value as AccentId)}
            />
          </Box>
        </Frame>
      )}

      {step === 'accent' && accentId && (
        <Frame step="accent" number={stepNum}>
          <Text>Dark mode too, following each visitor's system setting?</Text>
          <Box marginTop={1}>
            <SelectInput
              indicatorComponent={Indicator}
              itemComponent={Item}
              items={YES_NO}
              onSelect={(item) => {
                setDarkMode(item.value);
                go(apps.length ? 'apps' : 'git');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'apps' && (
        <Frame step="apps" number={stepNum}>
          <Text>Add the project to these agent apps?</Text>
          <Box marginTop={1}>
            <Picker
              items={appItems}
              initial={appItems.map((item) => item.value)}
              onSubmit={(ids) => {
                setAddTo(ids as AppId[]);
                go('git');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'git' && (
        <Frame step="git" number={stepNum}>
          <Text>Git for the new project?</Text>
          <Box marginTop={1}>
            <SelectInput
              indicatorComponent={Indicator}
              itemComponent={Item}
              items={github ? [...GITHUB_ITEMS, ...LOCAL_ITEMS] : LOCAL_ITEMS}
              onSelect={(item) => {
                setGit(item.value !== 'none');
                setRepo(item.value === 'private' || item.value === 'public' ? item.value : null);
                go('install');
              }}
            />
          </Box>
        </Frame>
      )}

      {step === 'install' && (
        <Frame step="install" number={stepNum}>
          <Text>Install dependencies now?</Text>
          <Box marginTop={1}>
            <SelectInput
              indicatorComponent={Indicator}
              itemComponent={Item}
              items={YES_NO}
              onSelect={(item) => finish(item.value)}
            />
          </Box>
        </Frame>
      )}

      {help && <HelpPanel step={step} />}

      <HintBar text={hint} />
    </Box>
  );
}

export function runInkPrompts(
  defaultName?: string,
  defaultTemplate?: TemplateId,
  apps: readonly AppChoice[] = [],
  github = false,
): Promise<ProjectAnswers | null> {
  return new Promise((resolve) => {
    const { unmount, waitUntilExit } = render(
      <WizardApp
        defaultName={defaultName}
        defaultTemplate={defaultTemplate}
        apps={apps}
        github={github}
        onComplete={(choices) => {
          unmount();
          resolve(choices);
        }}
      />,
    );

    waitUntilExit().then(() => resolve(null));
  });
}
