#!/usr/bin/env node
// PostToolUse hook (Write|Edit|MultiEdit): nudge off raw hex colors and raw Tailwind palette
// utilities in UI files (design.md G7). Non-blocking: emits additionalContext so the agent
// self-corrects without halting edits.
import fs from 'node:fs';

const RAW_PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|ring-offset|shadow|caret|accent|decoration)-(?:white|black|(?:slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/;
const RAW_HEX = /(?:className|class|style)\s*=\s*[^>]*#[0-9a-fA-F]{3,8}\b/;
const ARB_COLOR = /\b(?:bg|text|border|fill|stroke|from|via|to)-\[(?:#[0-9a-fA-F]{3,8}|rgb|hsl|oklch)/;
const H_SCREEN = /\b(?:min-)?h-screen\b/;

let input = '';
try {
  input = fs.readFileSync(0, 'utf8');
} catch {
  process.exit(0);
}

let data = {};
try {
  data = JSON.parse(input || '{}');
} catch {
  process.exit(0);
}

const ti = data.tool_input || {};
const file = ti.file_path || '';

// Only inspect UI component/page files — never global CSS token definitions or tests.
if (!/\.(?:tsx|jsx|astro)$/.test(file) || /\.(?:test|spec)\./.test(file)) {
  process.exit(0);
}

let content = '';
if (typeof ti.content === 'string') content = ti.content;
else if (typeof ti.new_string === 'string') content = ti.new_string;
else if (Array.isArray(ti.edits)) content = ti.edits.map((e) => e?.new_string || '').join('\n');

if (!content) process.exit(0);

const findings = [];
for (const rawLine of content.split('\n')) {
  const line = rawLine.trim();
  if (!line || line.startsWith('//') || line.startsWith('*') || line.startsWith('/*')) continue;
  if (RAW_PALETTE.test(line) || RAW_HEX.test(line) || ARB_COLOR.test(line)) {
    findings.push(`raw color token/hex (G7): ${line.slice(0, 110)}`);
  } else if (H_SCREEN.test(line)) {
    findings.push(`use min-h-dvh / h-dvh instead of h-screen (G14): ${line.slice(0, 110)}`);
  }
  if (findings.length >= 5) break;
}

if (findings.length) {
  const msg =
    `[design-lint] ${file}: design.md violations detected. Use semantic tokens from global CSS (bg-paper, bg-surface, text-ink, text-muted, border-rule, bg-accent, text-on-accent, bg-scrim, text-on-media) and dvh viewport units:\n` +
    findings.map((f) => `  · ${f}`).join('\n');
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext: msg,
      },
    }),
  );
}
process.exit(0);
