import { useEffect, useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  ACCENTS,
  AGENT_APPS,
  TEMPLATES,
  WIZARD_STEPS,
  templateById,
  type AccentId,
  type TemplateId,
} from '@/data/kit'

const SITE_NAME = 'Oak & Iron'
const STEP_MS = 1400
const TYPE_MS = 70

type StepId = (typeof WIZARD_STEPS)[number]['id']

interface Props {
  template: TemplateId
  accent: AccentId
}

/** Plays back the create-claudecraft Ink wizard with the visitor's current picks. */
export function WizardReplay({ template, accent }: Props) {
  const steps = useMemo(
    () => WIZARD_STEPS.filter((s) => template === 'astro' || (s.id !== 'url' && s.id !== 'languages')),
    [template],
  )
  const done = steps.length
  const [frame, setFrame] = useState(() => (prefersReducedMotion() ? done : 0))
  const [typed, setTyped] = useState(0)

  const step = steps[frame]

  useEffect(() => {
    if (frame >= done) return
    if (step.id === 'name' && typed < SITE_NAME.length) {
      const id = setTimeout(() => setTyped((t) => t + 1), TYPE_MS)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => setFrame((f) => f + 1), STEP_MS)
    return () => clearTimeout(id)
  }, [frame, done, step, typed])

  const replay = () => {
    setTyped(0)
    setFrame(0)
  }

  return (
    <div className="border-t border-base-300 px-4 py-4 md:px-6 font-mono text-xs sm:text-sm">
      <p className="sr-only">
        The create-claudecraft wizard: pick a stack, name the site, choose an accent color, add agent
        apps, set up git, install dependencies.
      </p>
      <div aria-hidden="true" className="h-[16.5rem] sm:h-[14.5rem] overflow-hidden">
        {frame < done ? (
          <>
            <Progress steps={steps} current={frame} />
            <p className="overflow-hidden whitespace-nowrap text-base-content/80 mt-3">
              {frame + 1}. {step.title} <span className="text-base-content/20">{'─'.repeat(60)}</span>
            </p>
            <div className="pl-4 mt-3 space-y-0.5">
              <StepBody id={step.id} template={template} accent={accent} typed={typed} />
            </div>
          </>
        ) : (
          <Created template={template} />
        )}
      </div>
      <button
        type="button"
        onClick={replay}
        disabled={frame < done}
        className="btn btn-ghost btn-xs gap-1.5 mt-2 -ml-2 text-base-content/50 disabled:bg-transparent disabled:text-base-content/20"
      >
        <RotateCcw className="size-3" aria-hidden="true" />
        Replay wizard
      </button>
    </div>
  )
}

function Progress({ steps, current }: { steps: readonly { label: string }[]; current: number }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 h-10 sm:h-auto">
      {steps.map(({ label }, i) => (
        <span
          key={label}
          className={
            i < current ? 'text-info' : i === current ? 'text-primary font-semibold' : 'text-base-content/25'
          }
        >
          {i < current ? '●' : i === current ? '◉' : '○'} {label}
        </span>
      ))}
    </div>
  )
}

function Choice({ selected, children }: { selected?: boolean; children: React.ReactNode }) {
  return (
    <p className="truncate whitespace-pre">
      <span className="text-secondary">{selected ? '❯ ' : '  '}</span>
      <span className={selected ? 'text-base-content font-semibold' : 'text-base-content/50'}>{children}</span>
    </p>
  )
}

function Input({ value, muted }: { value: string; muted?: boolean }) {
  return (
    <p className={muted ? 'text-base-content/40' : 'text-base-content'}>
      › {value}
      <span className="motion-safe:animate-pulse">▌</span>
    </p>
  )
}

function StepBody({ id, template, accent, typed }: { id: StepId; typed: number } & Props) {
  switch (id) {
    case 'template':
      return TEMPLATES.map((t) => (
        <div key={t.id} className="mb-2">
          <Choice selected={t.id === template}>{t.label}</Choice>
          <p className="truncate text-base-content/40 pl-6">{t.detail}</p>
        </div>
      ))
    case 'name':
      return <Input value={SITE_NAME.slice(0, typed)} />
    case 'folder':
      return <Input value={templateById(template).folder} />
    case 'line':
      return <Input value="Enter keeps the placeholder" muted />
    case 'url':
      return <Input value="http://localhost:4321/" muted />
    case 'languages':
      return <Choice selected>● English (en)</Choice>
    case 'accent':
      return <AccentWindow accent={accent} />
    case 'apps':
      return AGENT_APPS.map((app) => (
        <p key={app} className="truncate">
          <span className="text-info">● </span>
          <span className="text-base-content/70">{app}</span>
        </p>
      ))
    case 'git':
      return ['Private GitHub repo', 'Public GitHub repo', 'Local git only', 'No git'].map((g, i) => (
        <Choice key={g} selected={i === 0}>
          {g}
        </Choice>
      ))
    case 'install':
      return ['Yes', 'No'].map((v, i) => (
        <Choice key={v} selected={i === 0}>
          {v}
        </Choice>
      ))
  }
}

/** Five accents around the visitor's pick, rendered like the Ink swatch list. */
function AccentWindow({ accent }: { accent: AccentId }) {
  const at = ACCENTS.findIndex((a) => a.id === accent)
  const start = Math.min(Math.max(at - 2, 0), ACCENTS.length - 5)
  return ACCENTS.slice(start, start + 5).map((a) => (
    <p key={a.id} className="truncate whitespace-pre">
      <span className="text-secondary">{a.id === accent ? '❯ ' : '  '}</span>
      <span className="font-semibold px-1" style={{ backgroundColor: a.hex, color: a.on }}>
        {a.label.padEnd(7, ' ')}
      </span>
      <span className={a.id === accent ? 'text-base-content' : 'text-base-content/40'}> {a.hex}</span>
    </p>
  ))
}

function Created({ template }: { template: TemplateId }) {
  const folder = templateById(template).folder
  return (
    <div className="space-y-0.5 whitespace-pre-wrap">
      <p className="text-success truncate">✓ Created ~/development/{folder}</p>
      <p className="text-base-content/60">{'  '}Template: {template}</p>
      <p>&nbsp;</p>
      <p className="text-base-content">{'  '}cd {folder}</p>
      <p className="text-base-content">{'  '}npm run dev</p>
      <p>&nbsp;</p>
      <p className="text-base-content/60 text-pretty">
        Read AGENTS.md → design.md → intent.md. Run /design-quality plan before laying out UI.
      </p>
    </div>
  )
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}
