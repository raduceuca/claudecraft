import { CodeBlock } from '@/components/ui/CodeBlock'
import { CopyCommand } from '@/components/ui/CopyCommand'
import { FilePreview } from '@/components/ui/FilePreview'
import { TerminalHeader } from '@/components/ui/TerminalHeader'
import { trackEvent } from '@/lib/clarity'

const GATE_GROUPS = [
  {
    name: 'Direction & Composition (G1–G6)',
    items: [
      ['G1 · Brand first', 'first viewport belongs to one unmistakable brand'],
      ['G2 · Hero budget', 'three axes (shape × field × media) + one dominant object'],
      ['G3 · Band rhythm', 'never flatline after the hero; last section ≠ footer band'],
      ['G4 · Immersive dial', 'no SaaS icon-card walls on hospitality; coded UI for tools'],
      ['G5 · Nav control surface', 'separate surface + layout, ≤5 links, zero dead routes'],
      ['G6 · Cross-section harmony', 'one artifact top to bottom, no repeated showpiece'],
    ],
  },
  {
    name: 'Tokens, Surfaces & Type (G7–G11)',
    items: [
      ['G7 · Tokens, not literals', 'zero raw hex or Tailwind palette classes in components'],
      ['G8 · Signal budget', 'harmonized neutrals + accent capped near 10% per screen'],
      ['G9 · Hero media integrity', 'full-strength photos, dark scrim only, no surface wash'],
      ['G10 · Type with purpose', 'no Inter/Roboto defaults, 60–70ch measure, sentence case'],
      ['G11 · Whisper elevation', 'tonal rungs + hairlines; resting shadows ≤ 0.05 alpha'],
    ],
  },
  {
    name: 'Anti-Slop, Motion, A11y & Copy (G12–G16)',
    items: [
      ['G12 · Anti-slop reject list', 'no glow stacks, gradient headings, or eyebrow wallpaper'],
      ['G13 · Capture-safe motion', 'never hide above-fold content behind opacity: 0 reveals'],
      ['G14 · A11y, mobile & lang', '≥4.5:1 real contrast, 44px taps, dvh, matching html lang'],
      ['G15 · Honesty & swap test', 'zero text-in-image, no fake stats, no AI copy tells'],
      ['G16 · Share surface', 'absolute 1200×630 OG card, favicons, zero broken renders'],
    ],
  },
  {
    name: 'Process & Verification (G17–G20)',
    items: [
      ['G17 · Propose before UI', 'lock art direction in 3–4 lines before laying out pages'],
      ['G18 · Mechanical before eyes', 'npm run verify passes before spending visual review turns'],
      ['G19 · Pixel grounding', 'inspect desktop 1440px + mobile 390px + dark mode pixels'],
      ['G20 · Builder ≠ reviewer', 'separate critique pass, ≤3 findings/area, ≤3 repair loops'],
    ],
  },
] as const

export function HomePage() {
  const trackLink = (name: string) => () => trackEvent(`click_${name}`)

  return (
    <div className="min-h-dvh bg-base-100 text-base-content">
      <article className="max-w-3xl mx-auto px-6 py-20">
        {/* Terminal Header */}
        <TerminalHeader />

        {/* Intro */}
        <header className="mb-20 max-w-xl">
          <h1 className="sr-only">
            claudecraft — Design-first starter and G1–G20 guardrails for coding agents
          </h1>

          <p className="text-lg text-base-content/70 leading-relaxed mb-6 text-pretty">
            Hey, designer.
          </p>

          <p className="text-lg text-base-content/70 leading-relaxed mb-6 text-pretty">
            Your job isn&apos;t going anywhere, but it is getting weirder.
          </p>

          <p className="text-lg text-base-content/70 leading-relaxed mb-8 text-pretty">
            The robots are here. Left alone, they ship purple gradients, washed-out hero photos,
            and three-column icon cards for a bakery.
          </p>

          <div className="w-12 h-px bg-base-content/20 mb-8" aria-hidden="true" />

          <p className="text-lg text-base-content/70 leading-relaxed mb-6 text-pretty">
            <strong className="text-base-content font-semibold">claudecraft v2</strong> is a
            design-first starter and quality contract for coding agents: Claude Code, Codex,
            Cursor, Zed, and T3 Code.
          </p>

          <p className="text-lg text-base-content/60 leading-relaxed text-pretty">
            Pick an <strong className="text-base-content/80 font-medium">Astro 7</strong> site or a{' '}
            <strong className="text-base-content/80 font-medium">React 19</strong> app, wire
            Tailwind 4 tokens from the wizard, and ship with a pixel-grounded{' '}
            <code className="font-mono text-primary text-base">/design-quality</code> loop.
          </p>

          <p
            className="text-primary text-2xl mt-10"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            — Radu, anti-slop insurgent
          </p>
        </header>

        {/* Start */}
        <section className="mb-20 max-w-xl">
          <h2 className="text-lg font-semibold mb-4 text-balance text-base-content">
            Start a project
          </h2>
          <p className="text-base-content/70 mb-4 text-pretty">
            Interactive wizard with template picker, Tailwind 4 accent swatches, dark mode, agent
            app detection, and optional GitHub repo creation.
          </p>
          <CopyCommand>npx create-claudecraft</CopyCommand>

          <p className="text-sm text-base-content/50 mt-6 mb-2">
            Non-interactive flags:
          </p>
          <div className="space-y-2">
            <CopyCommand>npx create-claudecraft my-site --yes --template astro</CopyCommand>
            <CopyCommand>npx create-claudecraft my-app --yes --template react</CopyCommand>
          </div>

          <p className="text-sm text-base-content/50 mt-6 mb-2">
            Already have a repo? Drop in <code className="font-mono text-primary">design.md</code>,{' '}
            <code className="font-mono text-primary">intent.md</code>, the{' '}
            <code className="font-mono text-primary">design-quality</code> skill, and the{' '}
            <code className="font-mono text-primary">design-lint</code> hook:
          </p>
          <div className="space-y-2">
            <CopyCommand>npx create-claudecraft --init</CopyCommand>
            <CopyCommand>npx create-claudecraft upgrade --dry-run</CopyCommand>
          </div>

          <p className="text-sm text-base-content/40 mt-6">
            Requires Node 22.12+. Also works via{' '}
            <code className="font-mono">bunx create-claudecraft</code>.
          </p>
        </section>

        {/* Template Picker */}
        <section className="mb-20 max-w-xl">
          <h2 className="text-lg font-semibold mb-4 text-balance text-base-content">
            Two templates, one design bar
          </h2>
          <p className="text-base-content/70 mb-6 text-pretty">
            Choose the stack on step 1. Both ship with <code className="font-mono">AGENTS.md</code>,{' '}
            <code className="font-mono">design.md</code>, <code className="font-mono">intent.md</code>,{' '}
            <code className="font-mono">design-quality</code>, Tailwind 4 CSS tokens, and a silent{' '}
            <code className="font-mono">npm run verify</code> gate.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="card bg-base-200 border border-base-content/10">
              <div className="card-body p-5">
                <span className="text-xs font-mono text-primary">--template astro</span>
                <h3 className="card-title text-base mt-1">Astro 7 static site</h3>
                <p className="text-sm text-base-content/65 text-pretty">
                  For marketing, editorial, and local-business sites. Day-0 SEO/AEO (
                  <code className="font-mono text-xs">llms.txt</code> + markdown twins), i18n, OG &amp;
                  icon generators, Cloudflare Pages deploy, optional React 19 islands.
                </p>
              </div>
            </div>

            <div className="card bg-base-200 border border-base-content/10">
              <div className="card-body p-5">
                <span className="text-xs font-mono text-primary">--template react</span>
                <h3 className="card-title text-base mt-1">React 19 app</h3>
                <p className="text-sm text-base-content/65 text-pretty">
                  For interactive apps, dashboards, and prototypes. Vite 8, TypeScript 5.9 strict,
                  Tailwind 4, React Router 7, Vitest 5, token-literal lint, and copy-slop lint.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Design Quality Skill */}
        <section className="mb-20 max-w-xl">
          <h2 className="text-lg font-semibold mb-4 text-balance text-base-content">
            One spectacular skill: /design-quality
          </h2>
          <p className="text-base-content/70 mb-6 text-pretty">
            Instead of 27 noisy skills that agents ignore, v2 focuses everything into one rigorous
            art-direction and visual QA loop distilled from hundreds of production agent builds:
          </p>

          <div className="bg-base-200 rounded-lg p-5 mb-8 border border-base-content/10">
            <CodeBlock language="text">{`/design-quality plan   → lock North Star + hero (shape × field × media) + band rhythm
implement              → build with CSS @theme tokens (PostToolUse design-lint watches)
npm run verify         → silent mechanical gate (format, types, tokens, copy, build)
/design-quality        → separate critique pass on 1440px + 390px pixels (≤3 loops)`}</CodeBlock>
          </div>

          <div className="space-y-8">
            {GATE_GROUPS.map((group) => (
              <div key={group.name}>
                <h3 className="text-sm font-medium text-base-content/60 mb-3">{group.name}</h3>
                <div className="space-y-2 text-sm">
                  {group.items.map(([gate, desc]) => (
                    <div key={gate} className="flex items-baseline gap-2">
                      <span className="font-mono text-base-content/85 shrink-0">{gate}</span>
                      <span
                        className="flex-1 border-b border-dotted border-base-content/15"
                        aria-hidden="true"
                      />
                      <span className="text-base-content/55 text-right">{desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* What's Inside */}
        <section className="mb-20 max-w-xl">
          <h2 className="text-lg font-semibold mb-4 text-balance text-base-content">
            Peek inside
          </h2>
          <p className="text-base-content/70 mb-6 text-pretty">
            Agent-agnostic files read automatically by Claude Code (via{' '}
            <code className="font-mono">CLAUDE.md → @AGENTS.md</code>), Codex, Cursor, Zed, and T3
            Code.
          </p>

          <div className="space-y-3">
            <FilePreview
              filename="AGENTS.md + CLAUDE.md"
              description="Short operating manual, copy swap-test contract, stack locks, and verify gate"
              content={`# AGENTS.md: Oak & Iron

Read design.md next, then intent.md, then docs/. Do not invent features outside intent.md.

## How you must work
1. Treat intent.md as scope law.
2. Run /design-quality plan before laying out a new page or surface.
3. All visual tokens live in src/styles/global.css (no raw hex or palette classes).
4. Before claiming UI done: run /design-quality as a separate pixel-grounded pass.
5. npm run verify is the mechanical gate. Silent when it passes.`}
            />

            <FilePreview
              filename=".claude/skills/design-quality/SKILL.md"
              description="Pre-build direction + pixel-grounded visual critic + copy tells + bounded repair loop"
              content={`# Design quality

- /design-quality plan    Lock North Star, hero axes, nav surface/layout, band rhythm
- /design-quality         Separate critique pass on 1440px + 390px rendered pixels
- /design-quality <path>  Scoped audit on one route or component

References bundled inside the skill:
- references/composition-palette.md  (hero shape × field × media, nav surface × layout)
- references/visual-critic.md        (broken-render, contrast, scrim wash, flatline checks)
- references/copy-tells.md           (swap test + AI/SaaS slop hunt table)`}
            />

            <FilePreview
              filename=".claude/hooks/design-lint.mjs"
              description="Non-blocking PostToolUse hook nudging agents off raw colors/hex and h-screen"
              content={`// PostToolUse hook (Write|Edit|MultiEdit)
// Watches .tsx / .jsx / .astro edits for:
// - Raw hex colors or arbitrary color classes (G7)
// - Default Tailwind palette colors like text-white or bg-gray-900 (G7)
// - h-screen / min-h-screen instead of dvh units (G14)
// Emits inline additionalContext so the agent self-corrects immediately.`}
            />

            <FilePreview
              filename="scripts/verify.mjs"
              description="One silent gate before claiming done"
              content={`// npm run verify
// Astro: format:check → astro check → astro build → markdown-pages → lint-copy → verify-build
// React: format:check → typecheck → lint:tokens → lint:copy → test → build
// Prints nothing on pass. Prints the first failing step cleanly with ANSI stripped.`}
            />
          </div>
        </section>

        {/* Structure */}
        <section className="mb-20 max-w-xl">
          <h2 className="text-lg font-semibold mb-6 text-balance text-base-content">Structure</h2>
          <CodeBlock>{`AGENTS.md                # operating manual (CLAUDE.md imports @AGENTS.md)
design.md                # Creative North Star + gates G1–G20
intent.md                # product scope law (audience, one job, out of scope)
claudecraft.json         # kit version + answers for 3-way \`upgrade\`
.claude/
├── hooks/design-lint.mjs
├── settings.json        # safe permissions + PostToolUse hook
└── skills/design-quality/
    ├── SKILL.md
    └── references/      # visual-critic, composition-palette, copy-tells
scripts/
└── verify.mjs           # single silent verification gate
src/
└── styles/global.css    # Tailwind 4 @theme tokens (light + dark)`}</CodeBlock>
        </section>

        {/* Credits */}
        <section className="mb-20 max-w-xl">
          <h2 className="text-lg font-semibold mb-6 text-balance text-base-content">Credits</h2>
          <p className="text-base-content/70 mb-6 text-pretty">
            Built on the best open tools in the ecosystem and lessons learned shipping hundreds of
            agent-built sites and apps.
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-base-content/55">
            <a
              href="https://astro.build"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
              onClick={trackLink('credit_astro')}
            >
              Astro
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://react.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
              onClick={trackLink('credit_react')}
            >
              React
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://vite.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
              onClick={trackLink('credit_vite')}
            >
              Vite
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://tailwindcss.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
              onClick={trackLink('credit_tailwind')}
            >
              Tailwind CSS
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://typescriptlang.org"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
              onClick={trackLink('credit_typescript')}
            >
              TypeScript
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://vitest.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
              onClick={trackLink('credit_vitest')}
            >
              Vitest
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-10 border-t border-base-200 text-sm text-base-content/50">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>Made by a designer who got tired of the slop</span>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/raduceuca/claudecraft"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
                onClick={trackLink('footer_github')}
              >
                GitHub
              </a>
              <a
                href="https://www.npmjs.com/package/create-claudecraft"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
                onClick={trackLink('footer_npm')}
              >
                npm
              </a>
              <a
                href="https://x.com/raduceuca"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded transition-colors"
                onClick={trackLink('footer_twitter')}
              >
                @raduceuca
              </a>
            </div>
          </div>
        </footer>
      </article>
    </div>
  )
}
