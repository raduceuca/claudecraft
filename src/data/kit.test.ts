import { existsSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import inkSource from '../../create-claudecraft/src/ink-prompts.tsx?raw'
import { ACCENTS, AGENT_APPS, DEFAULT_ACCENT_ID, TEMPLATES, WIZARD_STEPS, commandFor } from './kit'

// Globs keep tsc from type-checking the CLI (a Node package) under the site's config.
const cliModules = import.meta.glob<Record<string, unknown>>(
  ['../../create-claudecraft/src/answers.ts', '../../create-claudecraft/lib/apps.mjs'],
  { eager: true },
)
const answers = cliModules['../../create-claudecraft/src/answers.ts']
const apps = cliModules['../../create-claudecraft/lib/apps.mjs']

const TEMPLATES_DIR = '../../create-claudecraft/templates/'
// Plain string paths: jsdom replaces URL and mis-resolves `../` on file: URLs.
const REPO_ROOT = decodeURIComponent(import.meta.url.replace('file://', '')).replace(/src\/data\/kit\.test\.ts$/, '')
const templateExists = (file: string) => existsSync(`${REPO_ROOT}create-claudecraft/templates/${file}`)
// verify.mjs runs package scripts, and Astro's `build` chains several more steps.
const verifySources = import.meta.glob<string>(
  ['../../create-claudecraft/templates/*/scripts/verify.mjs', '../../create-claudecraft/templates/*/package.json'],
  { query: '?raw', import: 'default', eager: true },
)

/** Output path in a scaffolded project -> source path in the template folders. */
function templateSource(file: string) {
  if (file === 'CLAUDE.md') return '_CLAUDE.md'
  return file.startsWith('.') ? `_${file.slice(1)}` : file
}

describe('homepage kit data matches create-claudecraft', () => {
  it('accents', () => {
    expect(ACCENTS).toEqual(answers.ACCENT_PALETTE)
    expect(DEFAULT_ACCENT_ID).toBe(answers.DEFAULT_ACCENT_ID)
  })

  it('templates', () => {
    expect(TEMPLATES.map(({ id, label, detail }) => ({ id, label, detail }))).toEqual(answers.TEMPLATES)
  })

  it('agent apps', () => {
    expect(AGENT_APPS).toEqual((apps.APPS as { label: string }[]).map((a) => a.label))
  })

  it('wizard steps', () => {
    for (const { id, label, title } of WIZARD_STEPS) {
      expect(inkSource).toContain(`{ id: '${id}', label: '${label}', title: '${title}' }`)
    }
  })

  it('every file shown exists in its template', () => {
    for (const { id, files } of TEMPLATES) {
      for (const [file] of files) {
        const src = templateSource(file)
        const found = [id, 'shared'].some((dir) => templateExists(`${dir}/${src}`))
        expect(found, `${id}: ${file} (${src})`).toBe(true)
      }
    }
  })

  it('every verify step is run by the template verify script', () => {
    for (const { id, verify } of TEMPLATES) {
      const source = ['scripts/verify.mjs', 'package.json']
        .map((file) => verifySources[`${TEMPLATES_DIR}${id}/${file}`])
        .join('\n')
      for (const step of verify) expect(source, `${id}: ${step}`).toContain(step)
    }
  })

  it('command omits the default accent', () => {
    expect(commandFor('astro', 'orange')).toBe('npx create-claudecraft oak-and-iron --yes --template astro')
    expect(commandFor('react', 'teal')).toBe(
      'npx create-claudecraft oak-and-iron --yes --template react --accent teal',
    )
  })
})
