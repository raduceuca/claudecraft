// `create-claudecraft --init`: add the design-quality skill, design.md (G1-G20), intent.md,
// design-lint PostToolUse hook, and agent entrypoints into an existing project without
// clobbering user code.
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SHARED_TEMPLATE_DIR, prettifyName } from '../dist/answers.js';
import { RENAME, replaceTokens } from './scaffold.mjs';

const HOOK_ENTRY = {
  matcher: 'Write|Edit|MultiEdit',
  hooks: [
    {
      type: 'command',
      command: 'node .claude/hooks/design-lint.mjs',
      timeout: 5000,
    },
  ],
};

function detectTokensFile(dir) {
  const candidates = [
    'src/styles/global.css',
    'src/index.css',
    'src/globals.css',
    'app/globals.css',
    'src/app/globals.css',
  ];
  return candidates.find((c) => existsSync(path.join(dir, c))) ?? 'src/styles/global.css';
}

function detectSiteName(dir) {
  const pkgFile = path.join(dir, 'package.json');
  if (existsSync(pkgFile)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
      if (typeof pkg.name === 'string' && pkg.name.trim()) {
        return prettifyName(pkg.name.replace(/^@[^/]+\//, ''));
      }
    } catch {}
  }
  return prettifyName(path.basename(dir));
}

async function copyShared(from, to, vars, { force, added, updated, skipped }) {
  const entries = await readdir(from, { withFileTypes: true });
  for (const entry of entries) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, RENAME.get(entry.name) ?? entry.name);
    const rel = path.relative(vars._ROOT, dest);
    if (entry.isDirectory()) {
      await mkdir(dest, { recursive: true });
      await copyShared(src, dest, vars, { force, added, updated, skipped });
      continue;
    }
    const existed = existsSync(dest);
    // Skill files and hook update cleanly on --force; user-authored design.md / intent.md stay safe unless --force.
    const isSkillOrHook = rel.startsWith(`.claude${path.sep}`);
    if (existed && !force) {
      skipped.push(rel);
      continue;
    }
    const raw = await readFile(src, 'utf8');
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, replaceTokens(raw, vars));
    if (existed) updated.push(rel);
    else added.push(rel);
    void isSkillOrHook;
  }
}

async function ensureSettingsHook(dir, { added, updated, skipped }) {
  const file = path.join(dir, '.claude', 'settings.json');
  const rel = path.relative(dir, file);
  let settings = {};
  const existed = existsSync(file);
  if (existed) {
    try {
      settings = JSON.parse(await readFile(file, 'utf8'));
    } catch {
      skipped.push(`${rel} (invalid JSON, add hook manually)`);
      return;
    }
  }
  const post = settings.hooks?.PostToolUse ?? [];
  const hasHook = post.some((entry) =>
    entry?.hooks?.some((h) => typeof h?.command === 'string' && h.command.includes('design-lint.mjs')),
  );
  if (hasHook) {
    skipped.push(rel);
    return;
  }
  const next = {
    $schema: 'https://json.schemastore.org/claude-code-settings.json',
    ...settings,
    hooks: {
      ...(settings.hooks ?? {}),
      PostToolUse: [...post, HOOK_ENTRY],
    },
  };
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(next, null, 2)}\n`);
  (existed ? updated : added).push(rel);
}

async function ensureAgentEntrypoints(dir, siteName, { added, skipped }) {
  const agentsPath = path.join(dir, 'AGENTS.md');
  const claudePath = path.join(dir, 'CLAUDE.md');

  if (!existsSync(agentsPath)) {
    await writeFile(
      agentsPath,
      `# AGENTS.md: ${siteName}

Read \`design.md\` and \`intent.md\` before laying out or reviewing UI.

- Run \`/design-quality plan\` before building a new page or surface.
- Run \`/design-quality\` (or read \`.claude/skills/design-quality/SKILL.md\`) as a separate critique pass grounded in rendered pixels before claiming UI done.
`,
    );
    added.push('AGENTS.md');
  } else {
    skipped.push('AGENTS.md');
  }

  if (!existsSync(claudePath)) {
    await writeFile(claudePath, '@AGENTS.md\n');
    added.push('CLAUDE.md');
  } else {
    skipped.push('CLAUDE.md');
  }
}

export async function initExisting(dir = process.cwd(), { force = false } = {}) {
  const siteName = detectSiteName(dir);
  const tokensFile = detectTokensFile(dir);
  const vars = {
    _ROOT: dir,
    SITE_NAME: siteName,
    ONE_SENTENCE: `${siteName}: fill the one-sentence intent with your agent.`,
    TOKENS_FILE: tokensFile,
  };

  const added = [];
  const updated = [];
  const skipped = [];

  await copyShared(SHARED_TEMPLATE_DIR, dir, vars, { force, added, updated, skipped });
  await ensureSettingsHook(dir, { added, updated, skipped });
  await ensureAgentEntrypoints(dir, siteName, { added, skipped });

  return { dir, siteName, tokensFile, added, updated, skipped };
}
