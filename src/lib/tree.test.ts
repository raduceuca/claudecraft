import { describe, it, expect } from 'vitest'
import { formatTree } from './tree'

describe('formatTree', () => {
  it('draws nested paths with aligned notes', () => {
    expect(
      formatTree([
        ['AGENTS.md', 'manual'],
        ['.claude/hooks/lint.mjs', ''],
        ['.claude/skills/q/SKILL.md', ''],
        ['src/styles/global.css', 'tokens'],
      ]),
    ).toBe(
      [
        'AGENTS.md           # manual',
        '.claude/',
        '├── hooks/',
        '│   └── lint.mjs',
        '└── skills/',
        '    └── q/',
        '        └── SKILL.md',
        'src/',
        '└── styles/',
        '    └── global.css  # tokens',
      ].join('\n'),
    )
  })
})
