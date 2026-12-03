// `create-claudecraft upgrade`: 3-way merge kit changes since the project was scaffolded.
import { existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DEFAULT_TEMPLATE_ID, SHARED_TEMPLATE_DIR, templateDirFor } from '../dist/answers.js';
import { KIT, STAMP, kitVersion, render, writeStamp } from './scaffold.mjs';

const LOCKFILES = new Set(['package-lock.json', 'bun.lock', 'pnpm-lock.yaml', 'yarn.lock']);

const git = (cwd, args, options = {}) => spawnSync('git', args, { cwd, encoding: 'utf8', ...options });

const files = (root, dir = '') =>
  readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? files(root, file) : [file];
  });

const read = (file) => (existsSync(file) ? readFileSync(file) : null);
const same = (a, b) => (a === null || b === null ? a === b : a.equals(b));

export function templateAt(commit, templateId, into) {
  const sharedRel = path.relative(KIT, SHARED_TEMPLATE_DIR);
  const templateRel = path.relative(KIT, templateDirFor(templateId));
  const archive = git(KIT, ['archive', commit, sharedRel, templateRel], {
    encoding: 'buffer',
    maxBuffer: 1 << 30,
  });
  if (archive.status !== 0) {
    throw new Error(`The kit has no commit ${commit}. Update the kit and run upgrade again.`);
  }
  const untar = spawnSync('tar', ['-x', '-C', into], { input: archive.stdout });
  if (untar.status !== 0) throw new Error(`Could not unpack the kit at ${commit}.`);
  return {
    shared: path.join(into, sharedRel),
    template: path.join(into, templateRel),
  };
}

export async function upgrade(site, { dryRun = false, base, template } = {}) {
  const stampFile = path.join(site, STAMP);
  if (!existsSync(stampFile)) {
    throw new Error(`No ${STAMP} here. Run create-claudecraft upgrade inside a scaffolded project root.`);
  }
  const stamp = JSON.parse(readFileSync(stampFile, 'utf8'));
  const templateId = stamp.answers?.template ?? DEFAULT_TEMPLATE_ID;

  if (!dryRun) {
    const status = git(site, ['status', '--porcelain']);
    if (status.status !== 0) {
      throw new Error('This project is not a git repo. Run git init and commit first so upgrade can be undone.');
    }
    const dirty = status.stdout.split('\n').filter((line) => line && !line.endsWith(STAMP));
    if (dirty.length) {
      throw new Error('Commit or stash your changes first so the upgrade is one reviewable diff.');
    }
  }
  if (!base && !stamp.commit) {
    throw new Error(`${STAMP} has no kit commit, so the base kit cannot be rebuilt.`);
  }

  const i18n = path.join(site, 'src', 'i18n');
  const locales = existsSync(i18n)
    ? readdirSync(i18n)
        .filter((name) => name.endsWith('.json'))
        .map((name) => path.basename(name, '.json'))
    : stamp.answers.locales;
  const shape = { ...stamp, answers: { ...stamp.answers, template: templateId, locales } };

  const top = git(site, ['rev-parse', '--show-toplevel']);
  const nested = top.status === 0 && path.relative(top.stdout.trim(), realpathSync(site)) !== '';
  const work = mkdtempSync(path.join(tmpdir(), 'claudecraft-upgrade-'));
  const result = { added: [], updated: [], merged: [], removed: [], conflicts: [], kept: [] };

  try {
    const was = path.join(work, 'was');
    const now = path.join(work, 'now');
    await mkdir(was);
    await mkdir(now);
    const oldSources = base ?? templateAt(stamp.commit, templateId, mkdtempSync(path.join(work, 'kit-')));
    const newSources = template ?? { shared: SHARED_TEMPLATE_DIR, template: templateDirFor(templateId) };
    await render(oldSources, was, shape);
    await render(newSources, now, shape);

    const write = async (file, body) => {
      if (dryRun) return;
      await mkdir(path.dirname(path.join(site, file)), { recursive: true });
      await writeFile(path.join(site, file), body);
    };

    for (const file of [...new Set([...files(was), ...files(now)])].sort()) {
      const old = read(path.join(was, file));
      const kit = read(path.join(now, file));
      const mine = read(path.join(site, file));
      if (same(old, kit) || same(mine, kit)) continue;
      if (nested && file.startsWith(`.github${path.sep}`)) {
        result.kept.push(file);
        continue;
      }

      if (kit === null) {
        if (mine === null) continue;
        if (!same(mine, old)) result.kept.push(file);
        else {
          if (!dryRun) await rm(path.join(site, file));
          result.removed.push(file);
        }
      } else if (mine === null) {
        if (old !== null) result.kept.push(file);
        else {
          await write(file, kit);
          result.added.push(file);
        }
      } else if (same(mine, old)) {
        await write(file, kit);
        result.updated.push(file);
      } else if (LOCKFILES.has(file)) {
        result.kept.push(file);
      } else {
        const empty = path.join(work, 'empty');
        if (old === null) await writeFile(empty, '');
        const merge = git(
          site,
          ['merge-file', '-p', '-L', 'project', '-L', 'kit before', '-L', 'kit now'].concat(
            path.join(site, file),
            old === null ? empty : path.join(was, file),
            path.join(now, file),
          ),
          { encoding: 'buffer', maxBuffer: 1 << 30 },
        );
        if (merge.status === null || merge.status > 127) result.kept.push(file);
        else {
          await write(file, merge.stdout);
          result[merge.status === 0 ? 'merged' : 'conflicts'].push(file);
        }
      }
    }
    if (!dryRun) await writeStamp(site, { ...stamp, ...kitVersion() });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  return result;
}

export function summary(result, { dryRun = false } = {}) {
  const changed = ['added', 'updated', 'merged', 'removed', 'conflicts'].flatMap((kind) => result[kind]);
  if (!changed.length && !result.kept.length) return 'Already current with the kit.';
  const line = (label, list) => (list.length ? [`${label} ${list.length}: ${list.join(', ')}`] : []);
  const next = [];
  if (result.conflicts.length) next.push('Resolve the <<<<<<< markers in the conflicted files.');
  if (changed.includes('package.json')) next.push('Run npm install.');
  if (changed.length) next.push('Run npm run verify, read git diff, then commit.');
  return [
    ...(dryRun ? ['Dry run, nothing written.'] : []),
    ...line('Added', result.added),
    ...line('Updated', result.updated),
    ...line('Merged with your changes', result.merged),
    ...line('Removed', result.removed),
    ...line('Conflicts', result.conflicts),
    ...line('Left as yours (compare with the kit by hand)', result.kept),
    ...(dryRun ? [] : next),
  ].join('\n');
}
