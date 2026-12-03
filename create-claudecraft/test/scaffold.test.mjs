import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { defaultsFromFlags } from '../dist/answers.js';
import { scaffold } from '../lib/scaffold.mjs';

function walkFiles(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist' || entry.name === '.astro') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, base));
    else out.push(path.relative(base, full));
  }
  return out;
}

function assertSharedKitPresent(dir) {
  const required = [
    'AGENTS.md',
    'CLAUDE.md',
    'design.md',
    'intent.md',
    'claudecraft.json',
    '.claude/settings.json',
    '.claude/hooks/design-lint.mjs',
    '.claude/skills/design-quality/SKILL.md',
    '.claude/skills/design-quality/references/visual-critic.md',
    '.claude/skills/design-quality/references/composition-palette.md',
    '.claude/skills/design-quality/references/copy-tells.md',
  ];
  for (const rel of required) {
    assert.ok(existsSync(path.join(dir, rel)), `Missing expected file: ${rel}`);
  }
  assert.equal(readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').trim(), '@AGENTS.md');
  const designMd = readFileSync(path.join(dir, 'design.md'), 'utf8');
  assert.match(designMd, /G1 · Brand first/);
  assert.match(designMd, /G20 · Separate critique pass/);

  // Ensure no unreplaced {{UPPER_TOKEN}} placeholders leaked into text files.
  for (const rel of walkFiles(dir)) {
    if (/\.(?:png|ico|jpg|webp|woff2?)$/.test(rel)) continue;
    const text = readFileSync(path.join(dir, rel), 'utf8');
    const leftover = text.match(/\{\{\s*[A-Z0-9_]+\s*\}\}/);
    assert.equal(leftover, null, `Unreplaced token ${leftover?.[0]} in ${rel}`);
  }
}

test('design-lint.mjs hook flags raw colors and h-screen, passes clean tokens', () => {
  const hook = path.resolve('templates/shared/_claude/hooks/design-lint.mjs');

  const dirty = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({
      tool_input: {
        file_path: 'src/pages/Demo.tsx',
        content: '<div className="bg-gray-900 text-[#fff] min-h-screen">Hi</div>',
      },
    }),
    encoding: 'utf8',
  });
  assert.equal(dirty.status, 0);
  const parsed = JSON.parse(dirty.stdout);
  assert.match(parsed.hookSpecificOutput.additionalContext, /raw color token\/hex/);

  const clean = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({
      tool_input: {
        file_path: 'src/pages/Demo.tsx',
        content: '<div className="min-h-dvh bg-paper text-ink border-rule">Hi</div>',
      },
    }),
    encoding: 'utf8',
  });
  assert.equal(clean.status, 0);
  assert.equal(clean.stdout.trim(), '');
});

test('scaffolds React 19 template, installs, and passes npm run verify', { timeout: 180_000 }, async () => {
  const work = mkdtempSync(path.join(tmpdir(), 'claudecraft-react-'));
  const prevCwd = process.cwd();
  process.env.CLAUDECRAFT_PORTS_FILE = path.join(work, 'ports.json');
  process.env.CLAUDECRAFT_CADDY_DIR = path.join(work, 'caddy');
  process.env.CLAUDECRAFT_DRY_RUN = '1';
  process.env.CLAUDECRAFT_ALLOW_NESTED = '1';

  try {
    process.chdir(work);
    const answers = defaultsFromFlags({
      template: 'react',
      projectName: 'Acme Workbench',
      oneSentence: 'Internal release ledger for the firmware team.',
      accent: 'orange',
      git: true,
      install: true,
    });
    const res = await scaffold(answers);
    assert.equal(path.basename(res.targetDir), 'acme-workbench');
    assertSharedKitPresent(res.targetDir);

    const stamp = JSON.parse(readFileSync(path.join(res.targetDir, 'claudecraft.json'), 'utf8'));
    assert.equal(stamp.answers.template, 'react');

    // Full verify gate: format:check + typecheck + lint:tokens + lint:copy + test + build
    const out = execFileSync('npm', ['run', '--silent', 'verify'], {
      cwd: res.targetDir,
      encoding: 'utf8',
    });
    assert.equal(out.trim(), '', 'npm run verify must be silent on pass');
  } finally {
    process.chdir(prevCwd);
    rmSync(work, { recursive: true, force: true });
  }
});

test('scaffolds Astro 7 template, installs, and passes npm run verify', { timeout: 180_000 }, async () => {
  const work = mkdtempSync(path.join(tmpdir(), 'claudecraft-astro-'));
  const prevCwd = process.cwd();
  process.env.CLAUDECRAFT_PORTS_FILE = path.join(work, 'ports.json');
  process.env.CLAUDECRAFT_CADDY_DIR = path.join(work, 'caddy');
  process.env.CLAUDECRAFT_DRY_RUN = '1';
  process.env.CLAUDECRAFT_ALLOW_NESTED = '1';

  try {
    process.chdir(work);
    const answers = defaultsFromFlags({
      template: 'astro',
      projectName: 'Oak & Iron',
      oneSentence: 'Oak tables and chairs made to order in Cluj.',
      siteUrl: 'https://oakandiron.example',
      lang: 'en,ro',
      accent: 'emerald',
      git: true,
      install: true,
    });
    const res = await scaffold(answers);
    assert.equal(path.basename(res.targetDir), 'oak-and-iron');
    assertSharedKitPresent(res.targetDir);

    const stamp = JSON.parse(readFileSync(path.join(res.targetDir, 'claudecraft.json'), 'utf8'));
    assert.equal(stamp.answers.template, 'astro');
    assert.deepEqual(stamp.answers.locales, ['en', 'ro']);
    assert.ok(existsSync(path.join(res.targetDir, 'src/i18n/ro.json')));
    assert.ok(!existsSync(path.join(res.targetDir, 'src/i18n/de.json')));

    // Full verify gate: format:check + astro check + astro build + markdown-pages + lint-copy + verify-build
    const out = execFileSync('npm', ['run', '--silent', 'verify'], {
      cwd: res.targetDir,
      encoding: 'utf8',
    });
    assert.equal(out.trim(), '', 'npm run verify must be silent on pass');
  } finally {
    process.chdir(prevCwd);
    rmSync(work, { recursive: true, force: true });
  }
});
