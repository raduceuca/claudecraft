// Header lettering: tall block face drawn for the 76-column frame.
// Stems are two columns wide and bars one row tall so strokes look even in ~1:2 terminal cells.
// Odd rows use a lighter shade (scanlines).

const GLYPHS: Record<string, string[]> = {
  C: [' █████', '██    ', '██    ', '██    ', '██    ', '██    ', ' █████'],
  L: ['██   ', '██   ', '██   ', '██   ', '██   ', '██   ', '█████'],
  A: [' ████ ', '██  ██', '██  ██', '██████', '██  ██', '██  ██', '██  ██'],
  U: ['██  ██', '██  ██', '██  ██', '██  ██', '██  ██', '██  ██', ' ████ '],
  D: ['█████ ', '██  ██', '██  ██', '██  ██', '██  ██', '██  ██', '█████ '],
  E: ['██████', '██    ', '██    ', '█████ ', '██    ', '██    ', '██████'],
  R: ['█████ ', '██  ██', '██  ██', '█████ ', '██ ██ ', '██  ██', '██  ██'],
  F: ['██████', '██    ', '██    ', '█████ ', '██    ', '██    ', '██    '],
  T: ['██████', '  ██  ', '  ██  ', '  ██  ', '  ██  ', '  ██  ', '  ██  '],
  ' ': [' ', ' ', ' ', ' ', ' ', ' ', ' '],
};

/** `text` in the header face: 7 rows, one column between letters, odd rows lighter. */
export function lettering(text: string): string[] {
  const glyphs = [...text].map((ch) => {
    const glyph = GLYPHS[ch];
    if (!glyph) throw new Error(`No header glyph for "${ch}".`);
    return glyph;
  });
  return glyphs[0].map((_, row) => {
    const line = glyphs.map((glyph) => glyph[row]).join(' ');
    return (row % 2 ? line.replaceAll('█', '▓') : line).trimEnd();
  });
}
