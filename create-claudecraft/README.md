# create-claudecraft

Design-first starter & G1–G20 design-quality guardrails for coding agents (Claude Code, Codex, Cursor, Zed, T3 Code).

Needs Node 22.12 or newer.

## Usage

```sh
# Interactive Ink wizard (template picker, Tailwind 4 accent swatches, dark mode, agent apps, GitHub repo)
npx create-claudecraft

# Non-interactive
npx create-claudecraft my-site --yes --template astro
npx create-claudecraft my-app --yes --template react

# Add the design-quality kit to an existing project (no scaffold)
npx create-claudecraft --init

# Merge newer kit changes into a scaffolded project (3-way git merge)
npx create-claudecraft upgrade --dry-run
npx create-claudecraft upgrade
```

## Options

```
--template <id>     astro | react (default astro)
--yes, -y           Skip interactive prompts
--init, -i          Install design.md, intent.md, design-quality skill & design-lint hook in cwd
--force             With --init, overwrite existing skill/design files
--site-name <str>   Display name when <name> is a folder name
--sentence <str>    Optional one-liner
--url <url>         Canonical origin for Astro SEO stubs
--accent <id>       Tailwind 4 accent: blue|indigo|violet|fuchsia|pink|rose|orange|emerald|teal|cyan|sky
--lang <codes>      Astro locales, default first (e.g. en,de,ro)
--add <ids>         Agent apps: super, t3, claude, codex, cursor, zed, all, or none
--no-dark           Light appearance only (default: light + system dark mode)
--repo <vis>        private or public: first commit + create GitHub repo via gh
--no-git            Skip git init
--no-install        Skip npm install
--dry-run           With upgrade: list changes without writing
--version, -v       Print version
--help, -h          Show help
```

## What's Inside Every Project

- **`AGENTS.md` + `CLAUDE.md` (`@AGENTS.md`)** — short, strict agent contract.
- **`design.md` (G1–G20)** — Creative North Star + 20 non-negotiable gates.
- **`intent.md`** — scope law (audience, one job, out of scope).
- **`.claude/skills/design-quality/`** — `/design-quality plan` for pre-build art direction and `/design-quality` for pixel-grounded critique at 1440px + 390px (with bundled `composition-palette.md`, `visual-critic.md`, and `copy-tells.md`).
- **`.claude/hooks/design-lint.mjs`** — PostToolUse nudge against raw hex/palette classes and `h-screen`.
- **`npm run verify`** — silent mechanical gate (`format:check`, typecheck, token/copy lint, tests/build).
- **`claudecraft.json`** — version and answers stamp for 3-way `upgrade`.

## License

MIT · [@raduceuca](https://x.com/raduceuca)
