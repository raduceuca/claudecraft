import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const VERSION = '2.0.0';

/** Placeholder canonical origin until a real domain exists. Astro's npm run deploy refuses it. */
export const DEFAULT_SITE_URL = 'http://localhost:4321/';

export const TEMPLATES = [
  {
    id: 'astro',
    label: 'Astro 7 site',
    detail: 'Static marketing/content · Tailwind 4 · day-0 SEO/AEO · i18n · Cloudflare Pages',
  },
  {
    id: 'react',
    label: 'React 19 app',
    detail: 'Vite + TypeScript 5.9 · Tailwind 4 · React Router 7 · Vitest',
  },
] as const;

export type TemplateId = (typeof TEMPLATES)[number]['id'];
export const DEFAULT_TEMPLATE_ID: TemplateId = 'astro';

export function parseTemplate(value?: string | null): TemplateId {
  if (!value) return DEFAULT_TEMPLATE_ID;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'astro' || normalized === 'react') return normalized;
  throw new Error(`Unknown template "${value}". Use: ${TEMPLATES.map((t) => t.id).join(', ')}`);
}

/**
 * Dominant accent for a new project, from Tailwind 4: `hex` 600 (light accent), `soft` 100 (light
 * selection), `on` 50 (text on the accent), `dark` 400 and `darkSoft` 950 (dark appearance).
 */
export const ACCENT_PALETTE = [
  { id: 'blue', label: 'Blue', hex: '#155dfc', soft: '#dbeafe', on: '#eff6ff', dark: '#51a2ff', darkSoft: '#162456' },
  { id: 'indigo', label: 'Indigo', hex: '#4f39f6', soft: '#e0e7ff', on: '#eef2ff', dark: '#7c86ff', darkSoft: '#1e1a4d' },
  { id: 'violet', label: 'Violet', hex: '#7f22fe', soft: '#ede9fe', on: '#f5f3ff', dark: '#a684ff', darkSoft: '#2f0d68' },
  { id: 'fuchsia', label: 'Fuchsia', hex: '#c800de', soft: '#fae8ff', on: '#fdf4ff', dark: '#ed6aff', darkSoft: '#4b004f' },
  { id: 'pink', label: 'Pink', hex: '#e60076', soft: '#fce7f3', on: '#fdf2f8', dark: '#fb64b6', darkSoft: '#510424' },
  { id: 'rose', label: 'Rose', hex: '#ec003f', soft: '#ffe4e6', on: '#fff1f2', dark: '#ff637e', darkSoft: '#4d0218' },
  { id: 'orange', label: 'Orange', hex: '#f54900', soft: '#ffedd4', on: '#fff7ed', dark: '#ff8904', darkSoft: '#441306' },
  { id: 'emerald', label: 'Emerald', hex: '#009966', soft: '#d0fae5', on: '#ecfdf5', dark: '#00d492', darkSoft: '#002c22' },
  { id: 'teal', label: 'Teal', hex: '#009689', soft: '#cbfbf1', on: '#f0fdfa', dark: '#00d5be', darkSoft: '#022f2e' },
  { id: 'cyan', label: 'Cyan', hex: '#0092b8', soft: '#cefafe', on: '#ecfeff', dark: '#00d3f2', darkSoft: '#053345' },
  { id: 'sky', label: 'Sky', hex: '#0084d1', soft: '#dff2fe', on: '#f0f9ff', dark: '#00bcff', darkSoft: '#052f4a' },
] as const;

export type AccentId = (typeof ACCENT_PALETTE)[number]['id'];
export const DEFAULT_ACCENT_ID: AccentId = 'orange';

export function accentById(id?: string | null) {
  return ACCENT_PALETTE.find((a) => a.id === id) ?? ACCENT_PALETTE.find((a) => a.id === DEFAULT_ACCENT_ID)!;
}

export const TEMPLATES_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../templates');
export const SHARED_TEMPLATE_DIR = path.join(TEMPLATES_ROOT, 'shared');
export const templateDirFor = (template: TemplateId) => path.join(TEMPLATES_ROOT, template);

/** One file per language in the Astro template: src/i18n/<code>.json. */
const I18N_DIR = path.join(templateDirFor('astro'), 'src', 'i18n');

export type Language = { code: string; name: string; english: string };

export const DEFAULT_LOCALE = 'en';

/** Catalog languages: English first, then by English name. */
export const LANGUAGES: Language[] = readdirSync(I18N_DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => {
    const { meta } = JSON.parse(readFileSync(path.join(I18N_DIR, file), 'utf8'));
    return { code: file.slice(0, -'.json'.length), name: meta.name, english: meta.english };
  })
  .sort((a, b) =>
    a.code === DEFAULT_LOCALE ? -1 : b.code === DEFAULT_LOCALE ? 1 : a.english.localeCompare(b.english, 'en'),
  );

/** "de,en,ar" → default de, then the rest in catalog order. Empty → English only. */
export function parseLocales(csv?: string | null): { locales: string[]; defaultLocale: string } {
  const codes = [...new Set((csv ?? '').split(',').map((c) => c.trim().toLowerCase()).filter(Boolean))];
  const unknown = codes.filter((c) => !LANGUAGES.some((l) => l.code === c));
  if (unknown.length) {
    throw new Error(`Unknown language "${unknown.join('", "')}". Use: ${LANGUAGES.map((l) => l.code).join(', ')}`);
  }
  const defaultLocale = codes[0] ?? DEFAULT_LOCALE;
  const rest = LANGUAGES.filter((l) => l.code !== defaultLocale && codes.includes(l.code)).map((l) => l.code);
  return { locales: [defaultLocale, ...rest], defaultLocale };
}

/** Agent apps the scaffold can add a project to. lib/apps.mjs holds what each one does. */
export const APP_IDS = ['super', 't3', 'claude', 'codex', 'cursor', 'zed'] as const;
export type AppId = (typeof APP_IDS)[number];

/** --add value: "claude,cursor", "all" (the apps on this machine) or "none". Empty → none. */
export function parseApps(csv: string | undefined, installed: readonly AppId[]): AppId[] {
  const value = (csv ?? '').trim().toLowerCase();
  if (!value || value === 'none') return [];
  if (value === 'all') return [...installed];
  const ids = [...new Set(value.split(',').map((id) => id.trim()).filter(Boolean))];
  const unknown = ids.filter((id) => !(APP_IDS as readonly string[]).includes(id));
  if (unknown.length) {
    throw new Error(`Unknown app "${unknown.join('", "')}". Use: ${APP_IDS.join(', ')}, all or none`);
  }
  return APP_IDS.filter((id) => ids.includes(id));
}

export type Visibility = 'private' | 'public';

/** --repo value: private, public, or none (also when missing). */
export function parseRepo(value?: string | null): Visibility | null {
  if (!value || value === 'none') return null;
  if (value === 'private' || value === 'public') return value;
  throw new Error(`Unknown --repo "${value}". Use: private, public, none`);
}

export type ProjectAnswers = {
  template: TemplateId;
  projectName: string;
  siteName: string;
  oneSentence: string;
  siteUrl: string;
  /** Dominant accent id from ACCENT_PALETTE. */
  accentId: AccentId;
  /** Locale codes, default first (Astro template). */
  locales: string[];
  defaultLocale: string;
  /** Apps to write config for and open the project in. */
  apps: AppId[];
  /** Dark appearance that follows the visitor's system setting. */
  darkMode: boolean;
  git: boolean;
  /** GitHub repo to create and push to after the first commit; null for none. Needs git. */
  repo: Visibility | null;
  install: boolean;
};

const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;

/** True for a name that can be the folder as is (my-app), false for a display name (Oak & Iron). */
export const isFolderName = (value: string) => NAME_RE.test(value);

export function prettifyName(name: string) {
  return name
    .replace(/^create-/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)$/;
const SPELLED: Record<string, string> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l', đ: 'd', þ: 'th', ð: 'd' };

export function folderName(name: string): string {
  const slug = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[ßæœøłđþð]/g, (c) => SPELLED[c])
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63)
    .replace(/-+$/, '');
  return WINDOWS_RESERVED.test(slug) ? `${slug}-app` : slug;
}

export function freeFolderName(name: string): string {
  const base = folderName(name);
  if (!base) return '';
  let candidate = base;
  for (let n = 2; existsSync(path.resolve(process.cwd(), candidate)); n++) candidate = `${base.slice(0, 60)}-${n}`;
  return candidate;
}

export function validateProjectName(value: string): string | undefined {
  if (!value) return 'Folder name is required';
  if (!NAME_RE.test(value)) return 'Use lowercase letters, numbers, and dashes (e.g. my-app)';
  if (value.length > 63) return 'Max 63 characters';
  if (WINDOWS_RESERVED.test(value)) return `"${value}" is a reserved name on Windows`;
  if (existsSync(path.resolve(process.cwd(), value))) return `Directory "${value}" already exists`;
  return undefined;
}

export function normalizeUrl(value?: string | null): string {
  const raw = (value ?? '').trim();
  const lower = raw.toLowerCase();
  if (!raw || lower === 'skip' || lower === 'none' || lower === 'local' || lower === 'localhost') {
    return DEFAULT_SITE_URL;
  }
  const withProto = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  const url = new URL(withProto);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('URL must be http(s)');
  }
  url.pathname = '/';
  url.search = '';
  url.hash = '';
  url.username = '';
  url.password = '';
  return url.href;
}

export function defaultsFromFlags(opts: {
  template?: string;
  projectName: string;
  siteName?: string;
  oneSentence?: string;
  siteUrl?: string;
  accent?: string;
  lang?: string;
  add?: string;
  installed?: readonly AppId[];
  dark?: boolean;
  repo?: string;
  git?: boolean;
  install?: boolean;
}): ProjectAnswers {
  const template = parseTemplate(opts.template);
  const folderShaped = NAME_RE.test(opts.projectName);
  const projectName = folderShaped ? opts.projectName : folderName(opts.projectName);
  if (!projectName) throw new Error(`Could not make a folder name from "${opts.projectName}". Pass one, e.g. my-app`);
  const err = validateProjectName(projectName);
  if (err) throw new Error(err);
  const repo = parseRepo(opts.repo);
  if (repo && opts.git === false) throw new Error('--repo needs git. Drop --no-git or --repo.');
  if (opts.accent && !ACCENT_PALETTE.some((a) => a.id === opts.accent)) {
    throw new Error(`Unknown accent "${opts.accent}". Use: ${ACCENT_PALETTE.map((a) => a.id).join(', ')}`);
  }
  return {
    template,
    projectName,
    siteName: opts.siteName || (folderShaped ? prettifyName(projectName) : opts.projectName.trim()),
    oneSentence: opts.oneSentence?.trim() || '',
    siteUrl: normalizeUrl(opts.siteUrl),
    accentId: accentById(opts.accent).id,
    ...parseLocales(template === 'astro' ? opts.lang : DEFAULT_LOCALE),
    apps: parseApps(opts.add, opts.installed ?? []),
    darkMode: opts.dark !== false,
    git: opts.git !== false,
    repo,
    install: opts.install !== false,
  };
}

/** Values written into template {{PLACEHOLDERS}}. scaffold sets devPort first. */
export function templateVars(
  answers: ProjectAnswers & { devPort: number },
  published: string,
): Record<string, string | string[]> {
  const accent = accentById(answers.accentId);
  return {
    TEMPLATE: answers.template,
    TOKENS_FILE: 'src/styles/global.css',
    PROJECT_NAME: answers.projectName,
    SITE_NAME: answers.siteName,
    ONE_SENTENCE:
      answers.oneSentence.trim() || `${answers.siteName}: fill the one-sentence intent with your agent.`,
    SITE_URL: answers.siteUrl || DEFAULT_SITE_URL,
    PUBLISHED: published,
    ACCENT: accent.hex,
    ACCENT_SOFT: accent.soft,
    ACCENT_ON: accent.on,
    ACCENT_DARK: accent.dark,
    ACCENT_DARK_SOFT: accent.darkSoft,
    ACCENT_NAME: accent.label,
    DARK_MODE: String(answers.darkMode),
    DARK_THEME_ATTR: answers.darkMode ? 'auto' : 'light',
    DEFAULT_LOCALE: answers.defaultLocale,
    LOCALES: answers.locales,
    DEV_PORT: String(answers.devPort),
  };
}
