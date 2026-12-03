# claudecraft.dev home — taste brief

Decided by Radu, 2026-12-03.

## Framing

Now you can see what the CLI makes before you run it.

## Direction

Keep the current look: dark terminal, one narrow column of prose, DaisyUI semantic colors.
Liveliness comes from interactive pieces that mirror the real CLI, not from decoration.

- Wizard replay in the terminal header: plays back the real Ink wizard steps.
- Astro/React toggle: swaps the file tree and command between the two templates.
- Accent picker: the CLI's 11 Tailwind accents; picking one recolors the page and the command.

Every value shown (steps, accents, templates, file trees) comes from the CLI's own source.
`src/data/kit.test.ts` fails when the page drifts from `create-claudecraft/`.

## Credit

claudecraft is a WCGW tool (wcgw.fun). The kit is ported from WCGW's own site starter,
which is private: credit it in words, never link it.

## Hard no's

- Fake screenshots, mock stats, invented testimonials.
- New gradients, glows or icon-card grids.
- Motion that hides content or ignores reduced motion.
