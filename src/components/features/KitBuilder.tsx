import { CodeBlock } from '@/components/ui/CodeBlock'
import { CopyCommand } from '@/components/ui/CopyCommand'
import { ACCENTS, TEMPLATES, commandFor, templateById, type AccentId, type TemplateId } from '@/data/kit'
import { trackEvent } from '@/lib/clarity'
import { formatTree } from '@/lib/tree'

interface Props {
  template: TemplateId
  accent: AccentId
  onTemplate: (id: TemplateId) => void
  onAccent: (id: AccentId) => void
}

/** Pick a stack and an accent, get the exact command and the files it writes. */
export function KitBuilder({ template, accent, onTemplate, onAccent }: Props) {
  const current = templateById(template)

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Stack" className="join">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === template}
            onClick={() => {
              onTemplate(t.id)
              trackEvent(`template_${t.id}`)
            }}
            className={`btn btn-sm join-item ${t.id === template ? 'btn-primary' : 'btn-ghost border-base-content/15'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-base-content/60 text-pretty">{current.detail}</p>

      <div>
        <p id="accent-label" className="text-sm text-base-content/50 mb-2">
          Accent: <span className="text-base-content/80">{ACCENTS.find((a) => a.id === accent)?.label}</span>
        </p>
        <div role="group" aria-labelledby="accent-label" className="flex flex-wrap -m-1">
          {ACCENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={a.id === accent}
              aria-label={a.label}
              title={a.label}
              onClick={() => {
                onAccent(a.id)
                trackEvent(`accent_${a.id}`)
              }}
              className="size-11 grid place-items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-base-content/60"
            >
              <span
                className={`size-7 rounded-full transition-transform ${
                  a.id === accent ? 'ring-2 ring-offset-2 ring-offset-base-100 ring-base-content/70 scale-110' : ''
                }`}
                style={{ backgroundColor: a.dark }}
              />
            </button>
          ))}
        </div>
      </div>

      <CopyCommand>{commandFor(template, accent)}</CopyCommand>

      <div>
        <p className="text-sm text-base-content/50 mb-2">What lands in {current.folder}/</p>
        <CodeBlock>{formatTree(current.files)}</CodeBlock>
      </div>

      <p className="text-sm text-base-content/50 text-pretty">
        <code className="font-mono text-base-content/80">npm run verify</code> runs{' '}
        <span className="font-mono">{current.verify.join(' → ')}</span>. Silent when it passes.
      </p>
    </div>
  )
}
