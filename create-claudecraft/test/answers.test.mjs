import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACCENT_PALETTE,
  APP_IDS,
  DEFAULT_SITE_URL,
  DEFAULT_TEMPLATE_ID,
  LANGUAGES,
  TEMPLATES,
  defaultsFromFlags,
  folderName,
  normalizeUrl,
  parseApps,
  parseLocales,
  parseRepo,
  parseTemplate,
  templateVars,
} from '../dist/answers.js';
import { lettering } from '../dist/lettering.js';
import { APPS } from '../lib/apps.mjs';

test('TEMPLATES exposes astro and react and parseTemplate validates input', () => {
  assert.deepEqual(
    TEMPLATES.map((t) => t.id),
    ['astro', 'react'],
  );
  assert.equal(parseTemplate(), DEFAULT_TEMPLATE_ID);
  assert.equal(parseTemplate('astro'), 'astro');
  assert.equal(parseTemplate('REACT'), 'react');
  assert.throws(() => parseTemplate('next'), /Unknown template/);
});

test('APP_IDS matches lib/apps.mjs', () => {
  assert.deepEqual([...APP_IDS], APPS.map((a) => a.id));
});

test('folderName normalizes unicode, punctuation, and Windows reserved names', () => {
  assert.equal(folderName('Oak & Iron'), 'oak-and-iron');
  assert.equal(folderName('Café Ștefan & Co'), 'cafe-stefan-and-co');
  assert.equal(folderName('con'), 'con-app');
});

test('normalizeUrl handles blank, bare hosts, and strips paths', () => {
  assert.equal(normalizeUrl(''), DEFAULT_SITE_URL);
  assert.equal(normalizeUrl('skip'), DEFAULT_SITE_URL);
  assert.equal(normalizeUrl('example.com/blog?x=1'), 'https://example.com/');
  assert.throws(() => normalizeUrl('ftp://example.com'), /http\(s\)/);
});

test('parseLocales, parseApps, and parseRepo validate cleanly', () => {
  assert.deepEqual(parseLocales('de,en'), { locales: ['de', 'en'], defaultLocale: 'de' });
  assert.ok(LANGUAGES.length >= 10);
  assert.throws(() => parseLocales('zz'), /Unknown language/);

  assert.deepEqual(parseApps('cursor,claude', ['claude', 'cursor']), ['claude', 'cursor']);
  assert.deepEqual(parseApps('all', ['t3', 'zed']), ['t3', 'zed']);
  assert.deepEqual(parseApps('none', ['t3']), []);
  assert.throws(() => parseApps('vim', []), /Unknown app/);

  assert.equal(parseRepo('private'), 'private');
  assert.equal(parseRepo('public'), 'public');
  assert.equal(parseRepo('none'), null);
  assert.throws(() => parseRepo('secret'), /Unknown --repo/);
});

test('defaultsFromFlags produces valid answers for both templates', () => {
  const astro = defaultsFromFlags({
    template: 'astro',
    projectName: 'Oak & Iron',
    lang: 'en,de',
    accent: 'violet',
    install: false,
    git: false,
  });
  assert.equal(astro.template, 'astro');
  assert.equal(astro.projectName, 'oak-and-iron');
  assert.equal(astro.siteName, 'Oak & Iron');
  assert.deepEqual(astro.locales, ['en', 'de']);
  assert.equal(astro.accentId, 'violet');

  const react = defaultsFromFlags({
    template: 'react',
    projectName: 'acme-studio',
    lang: 'en,de',
    dark: false,
    install: false,
    git: false,
  });
  assert.equal(react.template, 'react');
  assert.equal(react.siteName, 'Acme Studio');
  assert.deepEqual(react.locales, ['en']);
  assert.equal(react.darkMode, false);
  const vars = templateVars({ ...react, devPort: 4512 }, '2026-12-03');
  assert.equal(vars.DARK_THEME_ATTR, 'light');
  assert.equal(vars.TOKENS_FILE, 'src/styles/global.css');
});

test('ACCENT_PALETTE meets >= 3:1 UI contrast on light and dark paper', () => {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  for (const accent of ACCENT_PALETTE) {
    assert.ok(ratio(accent.hex, '#f4f1ea') >= 3, `${accent.id} light contrast too low`);
    assert.ok(ratio(accent.dark, '#171614') >= 4.5, `${accent.id} dark contrast too low`);
  }
});

test('header lettering renders CLAUDE and CRAFT cleanly within frame width', () => {
  for (const word of ['CLAUDE', 'CRAFT']) {
    const lines = lettering(word);
    assert.equal(lines.length, 7);
    for (const line of lines) assert.ok(line.length <= 66, `${word} row too wide: ${line.length}`);
  }
});
