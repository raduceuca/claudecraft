#!/usr/bin/env node
// House copy lint on user-facing strings in src/ (design.md G15).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SRC = path.resolve('src');
const RULES = [
  [
    /\b(leverag\w*|disrupt\w*|ai-powered|game-chang\w*|unlock\w*|supercharg\w*|10x|scale yourself|seamless\w*|empower\w*|cutting-edge|best-in-class|synerg\w*)\b/i,
    'SaaS speak',
  ],
  [
    /\b(passive income|while you sleep|financial freedom|side hustle|make money|easy money|get rich)\b/i,
    'hustle tone',
  ],
  [/\b(lorem|ipsum|TODO|TBD)\b/, 'placeholder text'],
];

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(?:tsx|jsx|ts)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name)) out.push(full);
  }
  return out;
}

const problems = [];
for (const file of walk(SRC)) {
  const rel = path.relative(process.cwd(), file);
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line || line.startsWith('//') || line.startsWith('*') || line.startsWith('/*')) return;
    for (const [pattern, label] of RULES) {
      const match = line.match(pattern);
      if (match) problems.push(`${rel}:${idx + 1} ${label}: "${match[0]}"`);
    }
  });
}

if (problems.length) {
  console.error(`lint:copy failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
