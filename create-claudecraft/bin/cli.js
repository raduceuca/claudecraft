#!/usr/bin/env node
/**
 * create-claudecraft — Design-first starter & guardrails for coding agents.
 *
 *   npx create-claudecraft
 *   npx create-claudecraft my-app --yes --template react
 *   npx create-claudecraft my-site --yes --template astro
 *   npx create-claudecraft --init
 *   npx create-claudecraft upgrade
 */

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 12)) {
  console.error(
    `create-claudecraft needs Node 22.12 or newer (found v${process.versions.node}).`,
  );
  process.exit(1);
}

const { parseArgs } = await import('node:util');
const {
  ACCENT_PALETTE,
  APP_IDS,
  DEFAULT_SITE_URL,
  LANGUAGES,
  TEMPLATES,
  VERSION,
  defaultsFromFlags,
  parseApps,
  parseRepo,
  parseTemplate,
} = await import('../dist/answers.js');
const { detectApps } = await import('../lib/apps.mjs');
const { githubReady } = await import('../lib/github.mjs');
const { refuseInsideGitRepo, scaffold } = await import('../lib/scaffold.mjs');

const HELP = `
create-claudecraft v${VERSION} — Design-first starter & guardrails for coding agents

Usage:
  npx create-claudecraft                      Interactive wizard (Astro 7 or React 19)
  npx create-claudecraft <name> --yes         Non-interactive scaffold
  npx create-claudecraft --init               Add design-quality kit (G1-G20) to an existing repo
  npx create-claudecraft upgrade [--dry-run]  Merge newer kit updates into a scaffolded project

Options:
  --template <id>     Stack: ${TEMPLATES.map((t) => t.id).join(' | ')} (default astro)
  --yes, -y           Skip prompts
  --init, -i          Install design.md, intent.md, design-quality skill & design-lint hook here
  --force             With --init, overwrite existing skill/design files
  --site-name <str>   Display name when <name> is a folder name
  --sentence <str>    Optional one-liner
  --url <url>         Canonical URL for Astro SEO stubs (default ${DEFAULT_SITE_URL})
  --accent <id>       Dominant accent: ${ACCENT_PALETTE.map((a) => a.id).join('|')}
  --lang <codes>      Astro languages, default first (e.g. en,de)
                      ${LANGUAGES.map((l) => l.code).join(', ')}
  --add <ids>         Agent apps: ${APP_IDS.join(', ')}, all, or none (default none with --yes)
  --no-dark           Light appearance only (default: light + system dark mode)
  --repo <vis>        private or public: commit and create GitHub repo via gh
  --no-git            Skip git init
  --no-install        Skip npm install
  --dry-run           With upgrade: list changes without writing
  --version, -v       Print version
  --help, -h          Show this help
`;

try {
  const { values: flags, positionals } = parseArgs({
    allowPositionals: true,
    allowNegative: true,
    options: {
      template: { type: 'string', short: 't' },
      yes: { type: 'boolean', short: 'y' },
      init: { type: 'boolean', short: 'i' },
      force: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
      'site-name': { type: 'string' },
      sentence: { type: 'string' },
      url: { type: 'string' },
      accent: { type: 'string' },
      lang: { type: 'string' },
      add: { type: 'string' },
      dark: { type: 'boolean', default: true },
      repo: { type: 'string' },
      git: { type: 'boolean', default: true },
      install: { type: 'boolean', default: true },
      'dry-run': { type: 'boolean' },
    },
  });

  if (flags.version) {
    console.log(VERSION);
    process.exit(0);
  }
  if (flags.help) {
    console.log(HELP);
    process.exit(0);
  }

  if (flags.init || (positionals[0] === 'init' && positionals.length === 1)) {
    const { initExisting } = await import('../lib/init.mjs');
    const res = await initExisting(process.cwd(), { force: Boolean(flags.force) });
    console.log(`\n✓ Added claudecraft design-quality kit to ${res.dir}`);
    if (res.added.length) console.log(`  Added (${res.added.length}): ${res.added.join(', ')}`);
    if (res.updated.length) console.log(`  Updated (${res.updated.length}): ${res.updated.join(', ')}`);
    if (res.skipped.length) console.log(`  Kept existing (${res.skipped.length}): ${res.skipped.join(', ')}`);
    console.log('\nNext:\n  1. Fill intent.md and rewrite the North Star in design.md');
    console.log('  2. Run /design-quality plan before laying out pages');
    console.log('  3. Run /design-quality before shipping UI changes\n');
    process.exit(0);
  }

  if (positionals[0] === 'upgrade' && positionals.length === 1 && !flags.yes) {
    const { summary, upgrade } = await import('../lib/upgrade.mjs');
    const dryRun = Boolean(flags['dry-run']);
    console.log(summary(await upgrade(process.cwd(), { dryRun }), { dryRun }));
    process.exit(0);
  }

  if (positionals.length > 1) throw new Error(`Pass one project name, got: ${positionals.join(' ')}`);
  const [name] = positionals;
  const detected = detectApps();
  const installed = detected.map((app) => app.id);

  let answers;
  if (flags.yes) {
    if (!name) throw new Error('Pass a project name with --yes, e.g. npx create-claudecraft my-app --yes');
    answers = defaultsFromFlags({
      template: flags.template,
      projectName: name,
      siteName: flags['site-name'],
      oneSentence: flags.sentence,
      siteUrl: flags.url,
      accent: flags.accent,
      lang: flags.lang,
      add: flags.add,
      installed,
      dark: flags.dark,
      repo: flags.repo,
      git: flags.git,
      install: flags.install,
    });
  } else {
    if (!process.stdin.isTTY) {
      throw new Error('No interactive terminal. Re-run with --yes, e.g. npx create-claudecraft my-app --yes');
    }
    refuseInsideGitRepo();
    const added = flags.add === undefined ? undefined : parseApps(flags.add, installed);
    const chosenTemplate = flags.template ? parseTemplate(flags.template) : undefined;
    const { runInkPrompts } = await import('../dist/ink-prompts.js');
    answers = await runInkPrompts(name, chosenTemplate, added ? [] : detected, githubReady());
    if (!answers) {
      console.log('Cancelled.');
      process.exit(0);
    }
    if (added) answers.apps = added;
    answers.git &&= flags.git;
    if (flags.repo !== undefined) answers.repo = parseRepo(flags.repo);
    if (!answers.git) answers.repo = null;
    answers.install &&= flags.install;
    answers.darkMode &&= flags.dark;
  }

  console.log(`\nScaffolding ${answers.projectName} (${answers.template})…`);
  const result = await scaffold(answers);

  const next = [`cd ${answers.projectName}`, ...(answers.install ? [] : ['npm install']), 'npm run dev'];
  console.log(
    [
      '',
      `✓ Created ${result.targetDir}`,
      `  Template: ${answers.template}`,
      `  Local: ${result.localUrl}`,
      ...(result.github ? [`  ${result.github}`] : []),
      ...result.apps.map((app) => `  ${app.line}`),
      '',
      ...next.map((step) => `  ${step}`),
      '',
      'Read AGENTS.md → design.md → intent.md. Run /design-quality plan before laying out UI.',
      '',
    ].join('\n'),
  );
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
