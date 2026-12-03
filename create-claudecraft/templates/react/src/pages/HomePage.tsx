import { ArrowRight } from 'lucide-react';
import { ONE_SENTENCE, SITE_NAME } from '@/config/site';

const CHECKLIST = [
  { file: 'intent.md', role: 'Write who this app is for and the one job the first screen does.' },
  { file: 'design.md', role: 'Rewrite the Creative North Star and keep gates G1–G20.' },
  { file: 'src/styles/global.css', role: 'Tune the color ramp and brand font before laying out pages.' },
  { file: '/design-quality plan', role: 'Lock hero axes, nav surface/layout, and band rhythm first.' },
] as const;

export function HomePage() {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-sm font-bold tracking-tight">{SITE_NAME}</span>
          <a
            href="#next-steps"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
          >
            First steps
            <ArrowRight className="size-4 text-accent" aria-hidden="true" />
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-16 md:py-24">
        <div className="max-w-2xl">
          <h1 className="text-balance text-3xl font-bold sm:text-5xl">{SITE_NAME}</h1>
          <p className="mt-5 max-w-[60ch] text-pretty text-base text-muted sm:text-lg">{ONE_SENTENCE}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#next-steps"
              className="inline-flex min-h-11 items-center gap-2 bg-accent px-5 py-2.5 text-sm font-medium text-on-accent transition-opacity hover:opacity-90"
            >
              Read the setup ledger
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <code className="border border-rule bg-surface px-3 py-2 text-xs text-ink">npm run verify</code>
          </div>
        </div>
      </section>

      <section id="next-steps" className="border-t border-rule bg-surface">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-balance text-xl font-bold">Before you build the first screen</h2>
          <p className="mt-2 max-w-[60ch] text-pretty text-sm text-muted">
            Replace this starter page once your brief is in place. Every file below is read automatically by
            coding agents.
          </p>
          <ol className="mt-8 divide-y divide-rule border-y border-rule">
            {CHECKLIST.map((item, index) => (
              <li key={item.file} className="grid gap-2 py-4 sm:grid-cols-[3rem_14rem_1fr] sm:items-baseline">
                <span className="text-xs tabular-nums text-muted">0{index + 1}</span>
                <code className="text-sm font-medium text-ink">{item.file}</code>
                <span className="text-sm text-muted">{item.role}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="border-t border-rule bg-paper">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-6 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>{SITE_NAME}</span>
          <span>React 19 · Vite · Tailwind 4 · design.md G1–G20</span>
        </div>
      </footer>
    </div>
  );
}
