// Mirrors create-claudecraft so the homepage shows what the CLI really makes.
// kit.test.ts fails when any of this drifts from the CLI source.

export const ACCENTS = [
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
] as const

export type Accent = (typeof ACCENTS)[number]
export type AccentId = Accent['id']
export const DEFAULT_ACCENT_ID: AccentId = 'orange'

export const TEMPLATES = [
  {
    id: 'astro',
    label: 'Astro 7 site',
    detail: 'Static marketing/content · Tailwind 4 · day-0 SEO/AEO · i18n · Cloudflare Pages',
    folder: 'oak-and-iron',
    verify: ['format:check', 'astro check', 'astro build', 'markdown-pages', 'lint-copy', 'verify-build'],
    files: [
      ['AGENTS.md', 'operating manual'],
      ['CLAUDE.md', 'imports @AGENTS.md'],
      ['design.md', 'North Star + G1–G20'],
      ['intent.md', 'scope law'],
      ['site.config.mjs', 'name, URL, languages, accent'],
      ['.claude/hooks/design-lint.mjs', ''],
      ['.claude/skills/design-quality/SKILL.md', ''],
      ['functions/_middleware.js', 'markdown twins for agents'],
      ['public/og-image.png', ''],
      ['scripts/generate-og.mjs', ''],
      ['scripts/verify.mjs', 'silent gate'],
      ['src/i18n/en.json', ''],
      ['src/layouts/BaseLayout.astro', ''],
      ['src/pages/[...locale]/index.astro', ''],
      ['src/styles/global.css', 'Tailwind 4 @theme tokens'],
    ],
  },
  {
    id: 'react',
    label: 'React 19 app',
    detail: 'Vite + TypeScript 5.9 · Tailwind 4 · React Router 7 · Vitest',
    folder: 'oak-and-iron',
    verify: ['format:check', 'typecheck', 'lint:tokens', 'lint:copy', 'test', 'build'],
    files: [
      ['AGENTS.md', 'operating manual'],
      ['CLAUDE.md', 'imports @AGENTS.md'],
      ['design.md', 'North Star + G1–G20'],
      ['intent.md', 'scope law'],
      ['site.config.mjs', 'name, accent'],
      ['.claude/hooks/design-lint.mjs', ''],
      ['.claude/skills/design-quality/SKILL.md', ''],
      ['scripts/lint-copy.mjs', ''],
      ['scripts/lint-tokens.mjs', 'no raw hex'],
      ['scripts/verify.mjs', 'silent gate'],
      ['src/App.tsx', ''],
      ['src/pages/HomePage.tsx', ''],
      ['src/styles/global.css', 'Tailwind 4 @theme tokens'],
    ],
  },
] as const

export type Template = (typeof TEMPLATES)[number]
export type TemplateId = Template['id']
export const DEFAULT_TEMPLATE_ID: TemplateId = 'astro'

/** Wizard steps, in order, as the Ink CLI labels them. React skips URL and Lang. */
export const WIZARD_STEPS = [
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
] as const

export const AGENT_APPS = ['super.engineering', 'T3 Code', 'Claude desktop', 'Codex app', 'Cursor', 'Zed'] as const

export const accentById = (id: AccentId) => ACCENTS.find((a) => a.id === id) ?? ACCENTS[6]
export const templateById = (id: TemplateId) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]

export function commandFor(template: TemplateId, accent: AccentId) {
  const accentFlag = accent === DEFAULT_ACCENT_ID ? '' : ` --accent ${accent}`
  return `npx create-claudecraft ${templateById(template).folder} --yes --template ${template}${accentFlag}`
}
