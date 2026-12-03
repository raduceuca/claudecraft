---
name: design-quality
description: Plan art direction before building UI and run pixel-grounded design reviews against design.md (G1–G20). Use before laying out any page (/design-quality plan), before claiming UI done (/design-quality), and when reviewing layout, brand, contrast, or copy changes.
---

# Design quality

Three ways to run this skill:

- **`/design-quality plan`** — Run **before** writing UI. Locks the Creative North Star, hero axes (`shape` × `field` × `media`), nav surface + layout, band rhythm, and immersive dial so layout follows design instead of defaulting to a generic template.
- **`/design-quality`** — Full audit of the rendered site/app against `design.md` (G1–G20).
- **`/design-quality <path>`** — Scoped audit of one route, page, or component.

Any coding agent (Claude Code, Codex, Cursor, Zed, T3 Code) can follow this file directly.

---

## Mode A: `/design-quality plan` (before writing UI)

Generic AI UI happens when pages are laid out design-blind and styled afterwards. Lock direction **first** (G17):

1. Read `intent.md`, `design.md`, and the live tokens in the project's global CSS.
2. Read [references/composition-palette.md](references/composition-palette.md) to avoid default-menu bias (never default to `SPLIT` hero + `CLASSIC-SPREAD` nav + 3-up icon-card wall).
3. Propose a concise **Art-Direction Brief** (max 8 lines) and confirm with the human before building:
   - **North star:** one sentence for the atmosphere (G14 / `design.md`).
   - **Visitor + a-ha:** who arrives, what they need to do, and the single primary action.
   - **Immersive dial:** `experiential` or `utilitarian` (G4).
   - **Hero axes:** `shape` × `field` × `media` + the one **dominant object** (G2).
   - **Nav:** `surface` × `layout` + exact link list (≤5 links + 1 utility + 1 CTA, G5).
   - **Band rhythm:** ordered list of section backgrounds confirming no >2 identical bands in a row, at least one mid-page contrast moment, and final section ≠ footer band (G3).
   - **Imagery plan:** real photos, real coded UI, or type-only (`media: none`) — never AI-generated UI screenshots (G4, G15).
   - **Voice:** one line for copy register + declared language (G14, G15).

Do not write components until this brief is clear.

---

## Mode B: `/design-quality` (review & visual QA)

### Role separation (G20)

The agent that built the UI **must not** self-approve `SHIP`. Prefer running this review in a **fresh read-only subagent** or a clean turn with fresh eyes. Never edit files during the critique pass — produce the verdict first, then apply bounded repairs in a separate step.

### Step 1: Mechanical gates first (G18)

Run the project's verify gate before inspecting pixels:

```sh
npm run verify
```

(Or `bun run verify` if the project uses Bun.) If formatting, typecheck, build, token-literal lint, or copy lint fails, fix mechanical errors first. Never waste visual review turns on a broken build.

### Step 2: Capture & inspect real pixels (G19)

Do **not** grade UI from source code alone, and do **not** claim you "looked at the screenshot" without recording concrete visual observations.

Open the running dev/preview server or capture screenshots for:
1. **Desktop** (`1440px` wide — above the fold + full page scroll)
2. **Mobile** (`390px` wide — above the fold + nav open/closed)
3. **Dark mode** (if `darkMode` is enabled — check both contrast and accent vibration)

If browser/preview tools are available (e.g. `preview_snapshot`, Playwright, headless Chrome), capture and inspect them directly. If no visual tool exists in the current environment, state explicitly that **G19 (Visual grounding) is UNVERIFIED** and ask the human to check the rendered page — never pretend it passed.

### Step 3: Critique against the visual rubric & G1–G20

Read [references/visual-critic.md](references/visual-critic.md) and walk the rendered pixels in strict priority order:

1. **Broken render (check FIRST):** crash, error boundary, blank fold (often caused by `opacity: 0` reveal traps), missing hero, broken images, or chrome-only shell. Any broken render is an automatic `high` failure.
2. **Contrast & media legibility (top failure mode):** trace every hero headline, subcopy, nav link, button, and badge against its **actual rendered backdrop**. Catch black-text-on-photo navs, surface-token washes bleaching hero photos (G9), and vibrating accents on dark surfaces (G8).
3. **Composition, rhythm & dial:** check G1–G6 — dominant object, nav wrapping/budget, band flatlining, last-section-colliding-with-footer, experiential vs utilitarian mismatch (e.g. SaaS icon-card wall on a hospitality site), thin blocks with bloated empty vertical padding, and cross-section harmony drift.
4. **Tokens, type, elevation & motion:** check G7–G13 — raw colors/hex outside tokens, accent overuse (>10% wallpaper), generic fonts, Title Case leaks, heavy resting shadows (>0.05 alpha), anti-slop violations.
5. **A11y, mobile & share surface:** check G14–G16 — 44px tap targets, focus rings, `<html lang>` + real diacritics, text-in-image defects, lazy/eager image loading, share card / meta.

### Step 4: Copy & swap-test sweep

Read [references/copy-tells.md](references/copy-tells.md). Scan rendered headlines, subcopy, buttons, empty states, and errors:
- Every line passes the **swap test** (putting a competitor's name in makes it false).
- Zero AI tells (stock SaaS words, "Not just X, it's Y", triads, fragment drumbeats, empty "Get started / Learn more" CTAs, em-dashes for drama, Title Case).

### Step 5: Emit verdict & bounded repair loop (G20)

- **Verdict is `SHIP`** only when **zero `high` findings** remain and G19 is visually verified.
- **Verdict is `REPAIR`** if any `high` finding exists.
- **Cap findings at ≤3 highest-impact issues per area** — drop nitpicks so the repair pass stays focused.
- Every finding must quote **concrete observed evidence** (what you actually saw in the pixels/DOM/CSS) and name the exact fix + target file.
- **Cap repair loops at 3 rounds** (`verify → capture → critique → fix`). If `high` issues still remain after round 3, stop and escalate the trade-off to the human.

---

## Report format

```markdown
## Design quality: <site or path>

**Verdict:** SHIP | REPAIR | BLOCKED (G19 unverified)
**Viewports inspected:** 1440px desktop, 390px mobile[, dark mode]
**Mechanical gate:** `npm run verify` PASS

### Pixel observations (G19)
- **Desktop fold:** <what is visibly rendered — brand, headline, dominant object, contrast>
- **Mobile fold:** <nav state, primary action reach, spacing/overflow>
- **Band rhythm:** <surface sequence from hero to footer>

### Gate summary (G1–G20)
- Passing: G1, G2, …
- Failing / Warn:
  - **G9 (high):** <concrete observed defect> → <exact fix> (`path/to/file`)

### Fix order (highest impact first, max 3 per area)
1. [high · contrast] …
2. [high · band-rhythm] …
```
