# claudecraft

Design-first starter and G1–G20 design-quality guardrails for coding agents (Claude Code, Codex, Cursor, Zed, T3 Code).

Website: [claudecraft.dev](https://claudecraft.dev) · CLI package: [`create-claudecraft`](./create-claudecraft)

## Quick Start

Requires Node 22.12+.

```bash
# Interactive wizard (pick Astro 7 site or React 19 app)
npx create-claudecraft

# Non-interactive
npx create-claudecraft my-site --yes --template astro
npx create-claudecraft my-app --yes --template react

# Add the design-quality kit (design.md G1–G20, intent.md, skill, hook) to an existing repo
npx create-claudecraft --init

# Pull future kit improvements into a scaffolded project (3-way git merge)
npx create-claudecraft upgrade --dry-run
npx create-claudecraft upgrade
```

## Two Templates, One Design Bar

| Template | Stack | Best for |
|---|---|---|
| `astro` | Astro 7, Tailwind 4, optional React 19 islands, day-0 SEO/AEO (`llms.txt` + markdown twins), i18n, OG/icon generators, Cloudflare Pages | Marketing, editorial, documentation, and local-business sites |
| `react` | React 19, Vite 8, TypeScript 5.9, Tailwind 4, React Router 7, Vitest 5, token-literal lint, copy-slop lint | Interactive apps, dashboards, tools, and prototypes |

Both templates include:
- **`AGENTS.md` + `CLAUDE.md` (`@AGENTS.md`)** — works across Claude Code, Codex, Cursor, Zed, and T3 Code.
- **`intent.md`** — scope law so agents stop inventing unasked features.
- **`design.md` (G1–G20)** — Creative North Star + 20 concrete gates covering composition, hero axes, band rhythm, immersive dial, token hygiene, scrim/media integrity, whisper elevation, capture-safe motion, a11y, copy swap-test, and separate pixel-grounded critique.
- **`.claude/skills/design-quality/`** — `/design-quality plan` (pre-build art direction) + `/design-quality` (pixel-grounded desktop 1440px + mobile 390px review, ≤3 findings/area, ≤3 repair loops) with bundled `composition-palette.md`, `visual-critic.md`, and `copy-tells.md` references.
- **`.claude/hooks/design-lint.mjs`** — non-blocking PostToolUse nudge catching raw hex/palette colors and `h-screen` on edit.
- **`npm run verify`** — single silent mechanical gate before claiming done.

## Repo Layout

```
├── create-claudecraft/   # npm CLI package + Astro 7 & React 19 templates
└── src/                  # claudecraft.dev marketing site
```

## Development

```bash
# CLI tests (compiles TS, tests answers/init/upgrade, scaffolds & runs verify on Astro 7 + React 19)
cd create-claudecraft && npm test

# Marketing site
bun install && bun run build
```

## License

MIT · [@raduceuca](https://x.com/raduceuca)
