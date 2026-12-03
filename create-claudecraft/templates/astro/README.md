# {{SITE_NAME}}

{{ONE_SENTENCE}}

## Run

```sh
npm install
npm run dev
```

Open `http://{{PROJECT_NAME}}.localhost:{{DEV_PORT}}/`. The port is `devPort` in `site.config.mjs`, fixed for this site.

- **No port:** `https://{{PROJECT_NAME}}.localhost/`, through Homebrew Caddy. `npm run domain` writes the generated `$(brew --prefix)/etc/caddy.d/{{PROJECT_NAME}}.caddy`, reloads Caddy and prints the URL that works. claudecraft already ran it once if Caddy was running. Without a running Caddy it changes nothing and prints the setup step. It never replaces or removes a `{{PROJECT_NAME}}.caddy` that claudecraft did not write. Only this Mac can open the address. `npm run domain -- --remove` takes it away.
- **Certificate warning:** run `caddy trust` once.
- **Port taken:** dev stops with `Port {{DEV_PORT}} is taken`. Stop the other server, or start this one with `PORT=<n> npm run dev`.
- **Safari on macOS 15 or older:** use `http://localhost:{{DEV_PORT}}/`.

## Assets

```sh
npm run generate:og      # public/og-image.png (1200×630)
npm run generate:icons   # favicons + apple-touch + PWA icons
```

Both need Google Chrome or Chromium.

## Ship (Cloudflare Pages)

```sh
npm run deploy -- https://your-domain
```

Direct Upload of `dist/`, no SSR adapter. What it checks first is at the top of `scripts/deploy.sh`.

A push to `main` deploys by itself once the GitHub repository has the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` and the variable `SITE_URL` (`.github/workflows/deploy.yml`). Until then the run skips. Delete the workflow to deploy by hand only.

## Agents

Read **`AGENTS.md` → `design.md` → `intent.md` → `docs/`**. `docs/kit/agent-apps.md` lists the app config files in this folder and what Claude Code may run.

Run `/design-quality plan` before laying out new pages, and `/design-quality` (or read `.claude/skills/design-quality/SKILL.md`) before shipping UI changes.
