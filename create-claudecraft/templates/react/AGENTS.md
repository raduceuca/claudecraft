# AGENTS.md: {{SITE_NAME}}

You are working on **{{SITE_NAME}}**, a standalone React 19 + Vite + Tailwind 4 app. This directory is the project root.

**One sentence:** {{ONE_SENTENCE}}

Read `design.md` next, then `intent.md`, then `docs/`. Do not invent features outside `intent.md`.

## The bar

Every decision leaves three people better off: the visitor (UX), the next developer (DX), and the next agent (AX). When an option helps one and costs another, find one that helps all three or take the trade-off to the human. Keep what already works and what `docs/decisions.md` records until the human changes it.

Every word on screen does a job. Cut taglines, helper text, and secondary labels. When a screen needs them to make sense, fix the layout.

## Copy

Write to the one reader `intent.md` names, in the words they use. Every line passes the swap test: put another product's name in place of **{{SITE_NAME}}** and the line stops being true. A line that still works for them is filler; replace it with the fact behind it.

- Headlines make the claim. Buttons and links name the action or destination.
- Errors say what happened and what to do next. Empty states say what belongs here and how to add it.
- Review copy during `/design-quality` against `.claude/skills/design-quality/references/copy-tells.md`. `npm run lint:copy` runs as part of `npm run verify`.

## How you must work

1. Treat `intent.md` as scope law. Confirm changes with the human before adding routes or features.
2. Before laying out a new page or major view, run `/design-quality plan` (or read `.claude/skills/design-quality/SKILL.md` Mode A) and confirm the direction in 3–4 lines.
3. All visual tokens live in `src/styles/global.css`. Never hardcode hex or raw Tailwind palette utilities (`text-white`, `bg-gray-900`) in components (`npm run lint:tokens` enforces this).
4. Before claiming UI done, run `/design-quality` as a separate critique pass grounded in rendered pixels at desktop (1440px) and mobile (390px).
5. `npm run verify` is the mechanical gate (formatting, typecheck, token lint, copy lint, tests, production build). It prints nothing when it passes. Run it before claiming done.
6. Anything waiting on the human goes in `docs/inbox.md`. Decisions go in `docs/decisions.md`.

## Stack locks (unless the human asks otherwise)

| Lock         | Value                                                                              |
| ------------ | ---------------------------------------------------------------------------------- |
| Framework    | React 19 + Vite + TypeScript 5.9 (strict)                                          |
| Routing      | React Router 7                                                                     |
| CSS          | Tailwind CSS 4 via `@tailwindcss/vite` (`src/styles/global.css`)                   |
| Icons        | `lucide-react`                                                                     |
| Class helper | `cn` from `@/lib/cn` (`clsx` + `tailwind-merge`)                                   |
| Tests        | Vitest + Testing Library (co-located `*.test.tsx`)                                 |
| Format       | Prettier (`format` / `format:check`)                                               |
| Appearance   | Light, plus dark following the system when `darkMode` is true in `site.config.mjs` |
| Dependencies | Exact versions in `package.json`, registry only (`.npmrc`)                         |

## Commands

```sh
npm install
npm run dev            # http://{{PROJECT_NAME}}.localhost:{{DEV_PORT}}/
npm run domain         # https://{{PROJECT_NAME}}.localhost/ through Caddy
npm run verify         # silent gate: format:check + typecheck + lint:tokens + lint:copy + test + build
npm run build          # tsc -b && vite build
npm run test           # vitest run
npm run format         # prettier --write .
```

## Do not

- Hardcode hex colors, `rgb()`, `oklch()`, or raw Tailwind color classes in components
- Use `min-h-screen` or `h-screen` (use `min-h-dvh` / `h-dvh`)
- Hide above-fold content behind initial `opacity: 0`
- Claim green without `npm run verify`
- Claim UI done without a pixel-grounded `/design-quality` pass
