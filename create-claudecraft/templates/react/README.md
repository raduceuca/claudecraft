# {{SITE_NAME}}

{{ONE_SENTENCE}}

## Run

```sh
npm install
npm run dev
```

Open `http://{{PROJECT_NAME}}.localhost:{{DEV_PORT}}/`. The port is fixed in `site.config.mjs`.

- **No port (macOS + Homebrew Caddy):** `npm run domain` registers `https://{{PROJECT_NAME}}.localhost/`. `npm run domain -- --remove` removes it.
- **Port taken:** start with `PORT=<n> npm run dev`.

## Verify

```sh
npm run verify
```

Runs Prettier check, TypeScript typecheck, token literal lint, copy lint, Vitest, and production build. Silent on pass; prints the first failure cleanly.

## Agents

Read **`AGENTS.md` → `design.md` → `intent.md` → `docs/`**.

- Run `/design-quality plan` before laying out a new page or surface.
- Run `/design-quality` (or read `.claude/skills/design-quality/SKILL.md`) before shipping UI changes.
- Pull future kit updates with `npx create-claudecraft upgrade --dry-run` / `npx create-claudecraft upgrade`.
