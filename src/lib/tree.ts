type Node = { children: Map<string, Node>; note: string }

/** Draws `tree`-style output from [path, note] pairs, notes aligned as `# comments`. */
export function formatTree(files: readonly (readonly [string, string])[]): string {
  const root: Node = { children: new Map(), note: '' }
  for (const [file, note] of files) {
    let node = root
    for (const part of file.split('/')) {
      if (!node.children.has(part)) node.children.set(part, { children: new Map(), note: '' })
      node = node.children.get(part)!
    }
    node.note = note
  }

  const rows: [string, string][] = []
  // Top-level entries sit flush left; nested ones get tree connectors.
  const walk = (node: Node, prefix: string, depth: number) => {
    const entries = [...node.children.entries()]
    entries.forEach(([name, child], i) => {
      const last = i === entries.length - 1
      const suffix = child.children.size > 0 ? '/' : ''
      const branch = depth === 0 ? '' : last ? '└── ' : '├── '
      rows.push([`${prefix}${branch}${name}${suffix}`, child.note])
      walk(child, depth === 0 ? '' : prefix + (last ? '    ' : '│   '), depth + 1)
    })
  }
  walk(root, '', 0)

  const width = Math.max(...rows.filter(([, n]) => n).map(([l]) => l.length)) + 2
  return rows.map(([label, note]) => (note ? `${label.padEnd(width)}# ${note}` : label)).join('\n')
}
