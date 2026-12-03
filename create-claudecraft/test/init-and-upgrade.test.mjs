import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { initExisting } from '../lib/init.mjs';
import { STAMP, render, writeStamp } from '../lib/scaffold.mjs';
import { summary, upgrade } from '../lib/upgrade.mjs';

test('initExisting adds design-quality kit without clobbering existing files', async () => {
  const work = mkdtempSync(path.join(tmpdir(), 'claudecraft-init-'));
  try {
    mkdirSync(path.join(work, 'src'), { recursive: true });
    writeFileSync(path.join(work, 'package.json'), JSON.stringify({ name: 'north-star-app' }));
    writeFileSync(path.join(work, 'src', 'index.css'), ':root {}\n');
    writeFileSync(path.join(work, 'AGENTS.md'), '# Existing AGENTS\n');

    const first = await initExisting(work);
    assert.equal(first.siteName, 'North Star App');
    assert.equal(first.tokensFile, 'src/index.css');
    assert.ok(existsSync(path.join(work, 'design.md')));
    assert.ok(existsSync(path.join(work, 'intent.md')));
    assert.ok(existsSync(path.join(work, '.claude/skills/design-quality/SKILL.md')));
    assert.ok(existsSync(path.join(work, '.claude/hooks/design-lint.mjs')));
    assert.equal(readFileSync(path.join(work, 'AGENTS.md'), 'utf8'), '# Existing AGENTS\n');
    assert.equal(readFileSync(path.join(work, 'CLAUDE.md'), 'utf8').trim(), '@AGENTS.md');
    const settings = JSON.parse(readFileSync(path.join(work, '.claude/settings.json'), 'utf8'));
    assert.equal(settings.hooks.PostToolUse.length, 1);

    // Re-running without --force keeps existing files untouched and does not duplicate hook
    const second = await initExisting(work);
    assert.equal(second.added.length, 0);
    assert.equal(second.updated.length, 0);
    assert.ok(second.skipped.includes('design.md'));
    const settings2 = JSON.parse(readFileSync(path.join(work, '.claude/settings.json'), 'utf8'));
    assert.equal(settings2.hooks.PostToolUse.length, 1);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test('upgrade 3-way merges kit updates cleanly and supports dry-run', async () => {
  const work = mkdtempSync(path.join(tmpdir(), 'claudecraft-upgrade-test-'));
  try {
    const oldTpl = path.join(work, 'old-tpl');
    const newTpl = path.join(work, 'new-tpl');
    const site = path.join(work, 'site');
    mkdirSync(oldTpl, { recursive: true });
    mkdirSync(newTpl, { recursive: true });

    writeFileSync(path.join(oldTpl, 'keep.txt'), 'line 1\nline 2\nline 3\n');
    writeFileSync(path.join(oldTpl, 'update.txt'), 'old kit\n');

    writeFileSync(path.join(newTpl, 'keep.txt'), 'line 1\nline 2\nline 3 from kit\n');
    writeFileSync(path.join(newTpl, 'update.txt'), 'new kit\n');
    writeFileSync(path.join(newTpl, 'added.txt'), 'brand new\n');

    const stamp = {
      kit: '2.0.0',
      commit: 'abc123',
      devPort: 4500,
      published: '2026-12-03',
      answers: {
        template: 'react',
        projectName: 'site',
        siteName: 'Site',
        oneSentence: 'Test site',
        siteUrl: 'http://localhost:4321/',
        accentId: 'orange',
        defaultLocale: 'en',
        locales: ['en'],
        apps: [],
        darkMode: true,
      },
    };
    await render(oldTpl, site, stamp);
    await writeStamp(site, stamp);

    // User edits line 1 of keep.txt
    writeFileSync(path.join(site, 'keep.txt'), 'line 1 by user\nline 2\nline 3\n');
    const git = (...args) => spawnSync('git', args, { cwd: site, encoding: 'utf8' });
    git('init', '-b', 'main');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'Test');
    git('add', '-A');
    git('commit', '-m', 'init');

    const dry = await upgrade(site, { dryRun: true, base: oldTpl, template: newTpl });
    assert.deepEqual(dry.added, ['added.txt']);
    assert.deepEqual(dry.updated, ['update.txt']);
    assert.deepEqual(dry.merged, ['keep.txt']);
    assert.ok(!existsSync(path.join(site, 'added.txt')));
    assert.match(summary(dry, { dryRun: true }), /Dry run/);

    const real = await upgrade(site, { dryRun: false, base: oldTpl, template: newTpl });
    assert.deepEqual(real.conflicts, []);
    assert.equal(readFileSync(path.join(site, 'added.txt'), 'utf8'), 'brand new\n');
    assert.equal(readFileSync(path.join(site, 'update.txt'), 'utf8'), 'new kit\n');
    assert.equal(
      readFileSync(path.join(site, 'keep.txt'), 'utf8'),
      'line 1 by user\nline 2\nline 3 from kit\n',
    );
    assert.ok(existsSync(path.join(site, STAMP)));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
