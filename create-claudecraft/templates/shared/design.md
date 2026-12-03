# design.md: {{SITE_NAME}}

Craft over chrome. Design contract for **{{SITE_NAME}}**. Rewrite the North Star and CSS tokens for your real brand; keep the gates.

**Truth order:** live token values in `{{TOKENS_FILE}}` are the source of truth; gates below outrank any component code. If code breaks a gate, fix the code.

Product scope lives in `intent.md`. Before laying out a new page or surface, run `/design-quality plan`. Before claiming any UI pass done, run `/design-quality` (or read `.claude/skills/design-quality/SKILL.md`).

---

## Creative north star (rewrite for your brand)

**North star:** _Craft over chrome: one clear brand, one job per view, proof before ornament._

Write one sentence for this product's atmosphere (examples: _"the founder's field guide"_, _"one price on newsprint"_, _"a calm instrument that disappears into the task"_). Every visual choice serves that sentence. Do not invent a second aesthetic mid-build without rewriting this sentence with the human.

---

## Gates (G1–G20)

Fail any gate → not done.

### Direction & Composition

#### G1 · Brand first

The first viewport is one composition. **{{SITE_NAME}}** is a hero-level signal. No eyebrow cluster, promo bar, or chrome outranks the brand. If you strip the nav and the page could belong to any competitor, branding failed.

#### G2 · Hero budget & dominant object

First viewport only: brand, one headline (or the brand _is_ the headline), one short supporting sentence, one primary CTA group, and **one dominant object** (real product UI, working booking/intake control, full-bleed subject photography, or a deliberate type-led statement). Decide three independent axes before building: `shape` (geometry), `field` (ground), and `media` (`photo | coded-ui | none`). No stats strips, promo chips, floating badges, stickers, or inset media cards cluttering hero media.

#### G3 · One job per section & band rhythm

Each section does one job: one headline, one short supporting sentence when needed. Never stack more than **two** consecutive sections on the same background band; include at least one mid-page contrast moment (image band, tinted band, or inverse band). **The last body section and the footer never share a band** (an inverse CTA directly above an inverse footer merges into one slab). Thin blocks (short lists, 2–3 item strips, hours/contact) use compact vertical rhythm; only the hero may fill `min-h-dvh`. Cards are not the default container — use cards only when they wrap a real interaction or distinct data item.

#### G4 · Immersive dial (fit the business)

Match visual richness to the category:

- **Experiential** (hospitality, food, travel, events, retail, wellness, portfolio): lean editorial and image-led — captioned photo tiles, hairline lists, icon+text rows beside photography. **Never** ship a SaaS icon-card feature wall.
- **Utilitarian / technical** (SaaS, dev tools, dashboards, docs, B2B, finance): stay restrained — clean neutral bands, at most **one** icon-card grid on the entire page, and **real coded UI** (styled panels, tables, charts using design tokens) instead of AI-generated UI screenshots or neon "AI/tech" illustrations.

#### G5 · Nav as control surface

Decide header **surface** (solid band, transparent with deterministic scrim over hero, floating pill, panel-integrated) and **layout** (arrangement of lockup, links, utility, CTA) independently — do not emit logo-left / links-right / single-button by reflex. Hard budget: **at most 5** primary links + 1 utility + 1 CTA, never wrapping to two lines or clipping. Every link must go somewhere real (no aspirational dead links or mismatched anchors). Mobile preserves brand + primary action first.

#### G6 · Cross-section harmony

The assembled page must read as **one** designed artifact. Corner radii, image treatments, heading/label scales, border weights, and copy register must stay consistent top to bottom. Never repeat the same showpiece device twice on one page (e.g., two stat strips or two identical split blocks back-to-back).

---

### Tokens, Surfaces & Type

#### G7 · Tokens, not literals

Color, typography, and radius values live exclusively in `{{TOKENS_FILE}}`. Components consume semantic utilities (`bg-paper`, `text-ink`, `text-muted`, `border-rule`, `bg-accent`, `text-on-accent`, `bg-scrim`, `text-on-media`) or CSS variables — never raw hex, `rgb()`, `oklch()`, or default Tailwind palette utilities (`text-white`, `bg-gray-900`, `bg-[#...]`). Change the tokens and the whole product reprints.

#### G8 · Color harmony & signal budget

Structure belongs to neutrals; the palette holds together in temperature, chroma, and contrast role. Brand accent is a **signal (~10% budget per screen)** for active state, links, focus rings, and the primary next action — never background wallpaper, heading fills, or colored card side-stripes. Multiple accents are allowed only when they harmonize and each owns a distinct job (e.g., brand + data verdict). When dark mode is enabled, light and dark are **two real appearances** sharing one ramp: body text softens slightly below heading ink, dark accent softens so it never vibrates, and body contrast clears 4.5:1 in both.

#### G9 · Hero media integrity (no surface wash)

Hero photography stays **full-strength**. Never dim it with `opacity-*`, and never fade a light surface token (`from-paper`, `from-background`, `from-card`, `from-surface`) across a photo — that bleaches the image. Earn legibility with a dedicated dark **`scrim`** + **`text-on-media`** pair anchored to the copy zone (and a deterministic top-down header scrim when nav overlays a hero), copy placed over a genuinely calm region, or a true solid split panel beside the photo.

#### G10 · Type with purpose

Never ship Inter, Roboto, Arial, or raw `system-ui` as the brand voice. Use one deliberate family (or one intentional pairing) with a clear scale; create hierarchy through size, weight, cut, space, and italic rather than a third novelty face. Body reading measure stays ~60–70ch. Use `text-balance` on headings, `text-pretty` on body, `tabular-nums` for numbers in tables/metrics, and **sentence case** everywhere except proper nouns.

#### G11 · Whisper elevation

Depth comes from tonal surface rungs and hairline borders first. Resting shadows stay near-invisible (`≤ 0.05` alpha) or absent. Clear, heavy drop shadows at rest fail. Lift belongs on hover, focus, and detached floating layers (menus, dialogs, popovers).

---

### Anti-Slop, Motion, A11y & Honesty

#### G12 · Anti-slop (reject on sight)

Reject immediately: purple→indigo AI defaults, cream+terracotta+serif reflex kits, glow stacks, decorative glassmorphism, gradient text or split-color headings, colored card side-stripes, identical 3-up card grids stacked on top of each other, hero-metric template strips, eyebrow kickers over every section, emoji clutter, and rounded-full pill clusters used as chrome.

#### G13 · Motion & capture safety

At most 2–3 intentional motions on a marketing surface. Animate compositor properties only (`transform`, `opacity`), ≤200–250ms `ease-out` for UI feedback, no bounce/elastic, no scroll-jacking, no layout-property animation, and hard stop on `prefers-reduced-motion`. **Never hide above-fold or critical content behind initial `opacity: 0` or scroll-triggered reveal** — first paint, reduced-motion users, and screenshot captures must always see the complete fold.

#### G14 · A11y, mobile & language floor

Visible `:focus-visible` rings (never `outline: none` without replacement). Skip link to `#main`. Semantic `<button>`, `<a>`, and labeled form controls. Meaningful `alt` text (`alt=""` for decorative). Body text ≥ 4.5:1 on its actual rendered backdrop (especially hero headlines, buttons, and badges). Tap targets ≥ 44×44px. `min-h-dvh` instead of `min-h-screen`. `aria-label` on icon-only buttons. `<html lang>` and every user-visible string (including diacritics, dates, currencies, error states) match the product's declared language.

#### G15 · Honesty, imagery & copy

Show real proof over decorative filler. **Zero text-in-image:** never place DOM copy over a backdrop image that already has baked-in headlines, posters, or UI screenshots. Below-the-fold images carry `loading="lazy" decoding="async"`; hero imagery stays eager. No broken images, empty grey boxes, fake metrics, or non-existent features. Copy passes the **swap test** (replace **{{SITE_NAME}}** with a competitor — if the sentence still holds true, rewrite it around a real fact) and clears `scripts/lint-copy.mjs`.

#### G16 · Share & production surface

Absolute 1200×630 `og:image` (when marketing/public), favicon set, accurate `<title>` and `<meta name="description">`, zero console errors, zero React error boundaries or blank renders.

---

### Process & Verification

#### G17 · Propose before implementing

Before building or reworking layout and visual hierarchy, state the approach in 3–4 lines (North Star, hero `shape` × `field` × `media`, nav treatment/layout, band rhythm) and confirm with the human.

#### G18 · Mechanical gates before eyes

Run `npm run verify` (formatting, typecheck, build, token-literal check, copy lint) and get it green **before** spending a single turn on visual review.

#### G19 · Visual grounding with recorded observations

Never claim UI done from source code alone, and never rubber-stamp "I looked at the screenshot." Open the rendered page (or screenshots) at **desktop (1440px) AND mobile (390px)** — plus dark mode if enabled — and record concrete pixel observations (broken render & contrast first, then nav, hero, spacing, band rhythm, imagery, harmony).

#### G20 · Separate critique pass & bounded loops

The agent that built the UI never self-PASSes. Run `/design-quality` as a separate pass (fresh read-only subagent or clean turn). Report at most **3 highest-impact findings per area**, emit `SHIP` only when zero `high` findings remain, and cap fix-and-recheck loops at **3** before escalating remaining trade-offs to the human.

---

## Seed tokens (rewrite in `{{TOKENS_FILE}}`)

| Token                         | Role                                                    |
| ----------------------------- | ------------------------------------------------------- |
| `--color-paper`               | Page ground                                             |
| `--color-surface`             | Raised / card / section-alternate surface               |
| `--color-ink`                 | Primary text & structure                                |
| `--color-muted`               | Secondary copy & quiet metadata                         |
| `--color-rule`                | Hairline borders & section dividers                     |
| `--color-accent`              | Dominant brand accent (signal, ~10% budget)             |
| `--color-accent-soft`         | Subtle tint / selection wash                            |
| `--color-on-accent`           | Text placed directly on `--color-accent`                |
| `--color-scrim`               | Dark overlay token for legible text over photography    |
| `--color-on-media`            | High-contrast light ink over media + scrim              |
| `--font-sans` / `--font-mono` | Brand typography (rewrite the seed face for your brand) |

## Orchestration loop

```
/design-quality plan (G17) → implement → npm run verify (G18)
  → /design-quality (fresh pass, G1–G20 + pixels at 1440px & 390px, G19–G20)
  → fix ≤3 rounds → human OK → ship
```

## Acceptance

A stranger on `/` names what **{{SITE_NAME}}** does and what to click next in under five seconds, on both desktop and mobile. `npm run verify` exits clean. A separate `/design-quality` pass grounded in rendered pixels returns `SHIP`.
