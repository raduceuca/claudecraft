// Agent apps a new project can be added to. Each row names the template files that belong to the
// app (copied only when picked) and how to open or register the project in it.
// With CLAUDECRAFT_DRY_RUN=1 every command is printed instead of run.
import { spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

const appPaths = (name) =>
  ['/Applications', path.join(homedir(), 'Applications')]
    .map((dir) => path.join(dir, `${name}.app`))
    .filter((p) => existsSync(p));
const app = (...names) => names.flatMap(appPaths)[0];

function which(bin) {
  for (const dir of (process.env.PATH ?? '').split(path.delimiter).filter(Boolean)) {
    try {
      accessSync(path.join(dir, bin), constants.X_OK);
      return path.join(dir, bin);
    } catch {}
  }
}

const bundleId = (appPath) =>
  spawnSync('plutil', ['-extract', 'CFBundleIdentifier', 'raw', '-o', '-', `${appPath}/Contents/Info.plist`], {
    encoding: 'utf8',
  }).stdout?.trim();

const codexApp = () =>
  ['ChatGPT', 'Codex'].flatMap(appPaths).find((p) => bundleId(p) === 'com.openai.codex');

const quote = (arg) => (/^([\w@%+=:,./-]+|<[\w-]+>)$/.test(arg) ? arg : `'${arg.replaceAll("'", `'\\''`)}'`);
export const show = (cmd, args) => [cmd, ...args].map(quote).join(' ');

export function run(cmd, args) {
  if (process.env.CLAUDECRAFT_DRY_RUN === '1') {
    console.log(`[dry run] ${show(cmd, args)}`);
    return { ok: true, dry: true, stdout: '' };
  }
  if (process.env.NODE_TEST_CONTEXT) throw new Error('tests must set CLAUDECRAFT_DRY_RUN=1, so nothing ran');
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 30_000, stdio: ['ignore', 'pipe', 'pipe'] });
  return { ok: r.status === 0, dry: false, stdout: r.stdout ?? '' };
}

const attempt = (cmd, args, done) => (run(cmd, args).ok ? done : `could not open it. Run ${show(cmd, args)}`);

function json(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export const APPS = [
  {
    id: 'super',
    label: 'super.engineering',
    files: ['_super.engineering'],
    detect: () => Boolean(which('sc') && app('super.engineering')),
    open(dir) {
      const list = run('sc', ['workspace', 'list', '--json']);
      const workspace = list.dry ? '<workspace-id>' : json(list.stdout)?.response?.active_workspace_id;
      const add = ['workspace', 'add', workspace ?? '<workspace-id>', '--project', dir];
      if (!workspace) return `open the app, then run ${show('sc', add)}`;
      if (!existsSync(path.join(dir, '.git'))) return `needs git. Run git init, then ${show('sc', add)}`;
      const r = run('sc', [...add, '--json']);
      return r.ok && !r.stdout.includes('confirmation_required')
        ? 'added to your active workspace.'
        : `run ${show('sc', add)}`;
    },
  },
  {
    id: 't3',
    label: 'T3 Code',
    files: ['t3.json'],
    detect: () => Boolean(app('T3 Code (Alpha)', 'T3 Code') || which('t3')),
    open(dir, { siteName }) {
      const manual = `add ${dir} in the app, then import its t3.json actions.`;
      if (!which('t3')) return manual;
      return run('t3', ['project', 'add', dir, '--title', siteName]).ok
        ? 'added. Import its t3.json actions in Settings > Projects.'
        : manual;
    },
  },
  {
    id: 'claude',
    label: 'Claude desktop',
    files: ['_claude/launch.json'],
    detect: () => Boolean(app('Claude')),
    open: (dir) =>
      attempt(
        'open',
        [`claude://code/new?folder=${encodeURIComponent(dir)}`],
        'opened a Code session. Confirm the folder in its dialog.',
      ),
  },
  {
    id: 'codex',
    label: 'Codex app',
    files: ['_codex'],
    detect: () => Boolean(codexApp()),
    open(dir) {
      const url = `codex://threads/new?path=${encodeURIComponent(dir)}`;
      return attempt('open', ['-a', codexApp() ?? '/Applications/ChatGPT.app', url], 'opened a new thread.');
    },
  },
  {
    id: 'cursor',
    label: 'Cursor',
    files: [],
    detect: () => Boolean(app('Cursor')),
    open: (dir) =>
      attempt(
        which('cursor') ?? `${app('Cursor') ?? '/Applications/Cursor.app'}/Contents/Resources/app/bin/cursor`,
        [dir],
        'opened.',
      ),
  },
  {
    id: 'zed',
    label: 'Zed',
    files: ['_zed'],
    detect: () => Boolean(app('Zed')),
    open: (dir) => attempt(`${app('Zed') ?? '/Applications/Zed.app'}/Contents/MacOS/cli`, [dir], 'opened.'),
  },
];

export const detectApps = () => APPS.filter((a) => a.detect()).map(({ id, label }) => ({ id, label }));

export function openApps(ids, dir, ctx) {
  return APPS.filter((a) => ids.includes(a.id)).map((a) => {
    let line;
    try {
      line = a.open(dir, ctx);
    } catch (err) {
      line = `could not open it (${err instanceof Error ? err.message : err}).`;
    }
    return { id: a.id, line: `${a.label}: ${line}` };
  });
}
