#!/usr/bin/env node
// Deterministic token & viewport guard for React UI files (design.md G7 + G14).
// Fails on raw hex/rgb/oklch literals, raw Tailwind palette classes (text-white, bg-gray-900…),
// or h-screen / min-h-screen in src/**/*.{tsx,jsx} (excluding tests).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SRC = path.resolve('src');
const RAW_PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|ring-offset|shadow|caret|accent|decoration)-(?:white|black|(?:slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/;
const RAW_HEX = /(?:className|style)\s*=\s*[^>]*#[0-9a-fA-F]{3,8}\b/;
const ARB_COLOR = /\b(?:bg|text|border|fill|stroke|from|via|to)-\[(?:#[0-9a-fA-F]{3,8}|rgb|hsl|oklch)/;
const H_SCREEN = /\b(?:min-)?h-screen\b/;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(?:tsx|jsx)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name)) out.push(full);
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
    if (RAW_PALETTE.test(line) || RAW_HEX.test(line) || ARB_COLOR.test(line)) {
      problems.push(`${rel}:${idx + 1} raw color class/hex (G7) — use tokens from src/styles/global.css`);
    }
    if (H_SCREEN.test(line)) {
      problems.push(`${rel}:${idx + 1} use min-h-dvh / h-dvh instead of h-screen (G14)`);
    }
  });
}

if (problems.length) {
  console.error(`lint:tokens failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
