// Optional GitHub repo creation via gh CLI.
import { spawnSync } from 'node:child_process';
import { run, show } from './apps.mjs';

export const githubReady = () => spawnSync('gh', ['auth', 'token'], { stdio: 'ignore' }).status === 0;

export function createRepo(dir, name, visibility) {
  const git = (...args) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  const commit = git('add', '-A').status === 0 && git('commit', '-q', '-m', `chore: scaffold ${name} with claudecraft`);
  if (!commit || commit.status !== 0) {
    const why = (commit && commit.stderr.trim().split('\n')[0]) || 'git add failed';
    return `GitHub: skipped, the first commit failed (${why}).`;
  }
  const args = ['repo', 'create', name, `--${visibility}`, '--source', dir, '--remote', 'origin', '--push'];
  try {
    const r = run('gh', args);
    if (!r.ok) return `GitHub: could not create the repo. Run ${show('gh', args)}`;
    const url = r.stdout.match(/https:\/\/github\.com\/\S+/)?.[0];
    if (r.dry) return 'GitHub: dry run, no repo created.';
    return `GitHub: ${visibility} repo ${url ?? 'created'}, main pushed.`;
  } catch (error) {
    return `GitHub: could not create the repo (${error.message}).`;
  }
}
