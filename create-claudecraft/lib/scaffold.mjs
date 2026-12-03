import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHARED_TEMPLATE_DIR, templateDirFor, templateVars } from '../dist/answers.js';
import { APPS, openApps } from './apps.mjs';
import { createRepo } from './github.mjs';
import { claimDevPort } from './ports.mjs';

export const KIT = fileURLToPath(new URL('..', import.meta.url));
export const STAMP = 'claudecraft.json';

// Stored without the dot so npm pack keeps them and agents working in this kit do not load them.
export const RENAME = new Map([
  ['_gitignore', '.gitignore'],
  ['_npmrc', '.npmrc'],
  ['_claude', '.claude'],
  ['_CLAUDE.md', 'CLAUDE.md'],
  ['_super.engineering', '.super.engineering'],
  ['_codex', '.codex'],
  ['_zed', '.zed'],
  ['_githooks', '.githooks'],
]);

// '{{X}}' or "{{X}}" becomes a string or array literal; bare {{X}} is pasted raw.
const TOKEN = /(['"]?)\{\{\s*([A-Z0-9_]+)\s*\}\}\1/g;

const TEXT_EXT = new Set([
  '.astro',
  '.css',
  '.env',
  '.example',
  '.html',
  '.js',
  '.json',
  '.md',
  '.mjs',
  '.sh',
  '.svg',
  '.toml',
  '.ts',
  '.tsx',
  '.txt',
  '.webmanifest',
]);

const SKIP_NAMES = new Set(['node_modules', 'dist', '.astro', '.git', '.DS_Store', '.env', '.env.local', '.dev.vars', '.wrangler']);

export function refuseInsideGitRepo(cwd = process.cwd()) {
  if (process.env.CLAUDECRAFT_ALLOW_NESTED === '1') return;
  const git = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd, encoding: 'utf8' });
  if (git.status === 0 && git.stdout.trim() === 'true') {
    throw new Error(
      `${cwd} is inside a git repo. Run create-claudecraft from the folder that should hold the new project (or pass --init to add design-quality here).`,
    );
  }
}

export async function scaffold(answers) {
  const { template, projectName, git, install } = answers;
  const picked = answers.apps ?? [];
  refuseInsideGitRepo();
  const targetDir = path.resolve(process.cwd(), projectName);
  const templateDir = templateDirFor(template);

  if (existsSync(targetDir)) {
    throw new Error(`Directory already exists: ${targetDir}`);
  }
  if (!existsSync(templateDir)) {
    throw new Error(`Template "${template}" missing at ${templateDir}`);
  }

  const devPort = await claimDevPort(projectName);
  const stamp = {
    ...kitVersion(),
    answers: stamped(answers),
    devPort,
    published: new Date().toISOString().slice(0, 10),
  };

  await render({ shared: SHARED_TEMPLATE_DIR, template: templateDir }, targetDir, stamp);
  await writeStamp(targetDir, stamp);
  const localUrl = localDomain(targetDir) ?? `http://${projectName}.localhost:${devPort}/`;

  let github = null;
  if (git) {
    const g = spawnSync('git', ['init', '-b', 'main'], { cwd: targetDir, encoding: 'utf8' });
    if (g.status !== 0) {
      console.warn('git init skipped:', g.stderr?.trim() || g.error?.message);
    } else if (answers.repo) {
      github = createRepo(targetDir, projectName, answers.repo);
    }
  }

  if (install) {
    console.log('npm install…');
    const n = spawnSync('npm', ['install'], {
      cwd: targetDir,
      encoding: 'utf8',
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    if (n.status !== 0) {
      throw new Error('npm install failed. Retry inside the project with: npm install');
    }
  }

  return { targetDir, localUrl, github, apps: openApps(picked, targetDir, { siteName: answers.siteName }) };
}

export function kitVersion() {
  const { version } = JSON.parse(readFileSync(path.join(KIT, 'package.json'), 'utf8'));
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: KIT, encoding: 'utf8' });
  return { kit: version, commit: head.status === 0 ? head.stdout.trim() : null };
}

const stamped = ({
  template,
  projectName,
  siteName,
  oneSentence,
  siteUrl,
  accentId,
  defaultLocale,
  locales,
  apps,
  darkMode,
}) => ({
  template,
  projectName,
  siteName,
  oneSentence,
  siteUrl,
  accentId,
  defaultLocale,
  locales,
  apps: apps ?? [],
  darkMode,
});

export const writeStamp = (dir, stamp) =>
  writeFile(path.join(dir, STAMP), `${JSON.stringify(stamp, null, 2)}\n`);

/**
 * Renders shared files first, then template-specific files on top (so template overrides win).
 */
export async function render(sources, to, { answers, devPort, published }) {
  const dirs = typeof sources === 'string' ? [sources] : [sources.shared, sources.template].filter(Boolean);
  const vars = templateVars({ ...answers, devPort }, published);
  const unpicked = APPS.filter((app) => !(answers.apps ?? []).includes(app.id));
  await mkdir(to, { recursive: true });

  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    const skip = new Set(unpicked.flatMap((app) => app.files).map((file) => path.join(dir, file)));
    await copyAndTransform(dir, to, vars, answers.locales ?? ['en'], skip, path.join(dir, 'src', 'i18n'));
  }
}

function localDomain(dir) {
  const script = path.join(dir, 'scripts', 'local-domain.mjs');
  if (!existsSync(script)) return undefined;
  const r = spawnSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' });
  const out = (r.stdout ?? '').trim().split('\n');
  const url = out.at(-1)?.trim();
  for (const note of out.slice(0, -1)) console.log(note);
  if (r.status !== 0) {
    const reason = r.stderr?.match(/^\w*Error\b.*$/m)?.[0] ?? r.stderr?.trim().split('\n').at(-1);
    console.warn(`Local domain skipped: ${reason || r.error?.message || 'failed'}`);
  }
  return url && /^https?:\/\//.test(url) ? url : undefined;
}

export async function copyAndTransform(from, to, vars, locales, skip, i18n) {
  const entries = await readdir(from, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIP_NAMES.has(entry.name)) continue;
    const unselectedLocale =
      from === i18n && entry.name.endsWith('.json') && !locales.includes(path.basename(entry.name, '.json'));
    if (unselectedLocale) continue;
    const src = path.join(from, entry.name);
    if (skip.has(src)) continue;
    const dest = path.join(to, RENAME.get(entry.name) ?? entry.name);
    if (entry.isDirectory()) {
      await mkdir(dest, { recursive: true });
      await copyAndTransform(src, dest, vars, locales, skip, i18n);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    const base = entry.name.toLowerCase();
    const asText = TEXT_EXT.has(ext) || base === 'dockerfile' || base.endsWith('.example') || !ext;
    if (asText) {
      const body = await readFile(src, 'utf8');
      await writeFile(dest, replaceTokens(body, vars));
    } else {
      await cp(src, dest);
    }
  }
}

export function replaceTokens(body, vars) {
  return body.replace(TOKEN, (match, quote, key) => splice(vars, key, quote) ?? match);
}

function splice(vars, key, quote) {
  if (!Object.hasOwn(vars, key)) return undefined;
  const value = vars[key];
  if (!quote) return Array.isArray(value) ? value.join(', ') : value;
  return Array.isArray(value) ? `[${value.map((v) => literal(v, quote)).join(', ')}]` : literal(value, quote);
}

function literal(text, quote) {
  const json = JSON.stringify(text);
  const count = (q) => text.split(q).length - 1;
  if (quote === '"' || count("'") > count('"')) return json;
  return `'${json.slice(1, -1).replace(/\\"|'/g, (m) => (m === "'" ? "\\'" : '"'))}'`;
}
