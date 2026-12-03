# Composition palette

Use this reference during `/design-quality plan` (before writing components) so every project gets a **structural** choice fit to its visitor — instead of falling into the model's default prior (centered-or-split hero + generic top bar + 3-up icon cards).

Naming a pattern is not specifying it: write the concrete **structure** (what sits where, what grounds it, what proves the claim) into your brief.

---

## 1. Hero: three orthogonal decisions (`shape` × `field` × `media`)

Decide all three independently. A photograph is **not** obligatory — `media: none` on a strong typographic or brand-flood fold is a first-class answer.

### Axis A · `shape` (how the fold divides the plane)
Avoid defaulting to `SPLIT` or `FULL-BLEED` unless the brief genuinely earns them; explore stronger structures first:

| Shape | Structural definition | Best for |
|---|---|---|
| **EDITORIAL-STAGE** | Generous display headline + short lede at top; full-width dominant object (coded product surface, wide architectural/place photo, or interactive tool) anchored below as the stage | Dev tools, SaaS, editorial products, calculators |
| **ASYMMETRIC-RAIL** | Narrow left rail (brand statement, proof cue, primary CTA) beside a wide 7–8 col dominant canvas on the right | Dashboards, interactive utilities, portfolios |
| **BOXED-CANVAS** | Crisp inset frame with hairline border sitting on a contrasting paper/surface ground, framing one interactive control or specimen | Pricing/quote tools, interactive widgets, manifestos |
| **TRIPTYCH / SPECIMEN** | Display claim above a 3-panel visual or live-data proof strip with uneven deliberate proportions (e.g. 2:1:1) | Hospitality, retail collections, studio showcases |
| **TYPE-MONOLITH** | Oversized display typography carries the entire fold with hairline metadata rules and one crisp CTA; zero decorative media | Manifestos, agencies, open-source tools, essays |
| **COMMAND-DOCK** | Headline + working primary input/booking/search bar as the literal hero centerpiece, with real live fields (never a fake CTA row) | Local services, booking, search, directories |
| **SPLIT** *(use deliberately)* | Two-column solid surface panel beside full-strength media or coded UI (never faded/washed into each other) | Clear offer + single concrete subject photo |
| **FULL-BLEED** *(use deliberately)* | Edge-to-edge full-strength photography with dedicated dark `scrim` + `text-on-media` anchored to one calm corner/edge | Place-led hospitality, restaurants, travel, events |

### Axis B · `field` (what the fold sits on)
- **`paper`**: default page ground (clean, airy, content-forward)
- **`surface`**: subtle tonal step (warm/cool neutral chrome)
- **`inverse`**: deep ink ground with high-contrast light type (dramatic opening; pair with a `paper` section next so rhythm pops)
- **`accent-flood`**: deliberate full brand-color fold with `text-on-accent` (best paired with `media: none` and crisp type; keep the rest of the page strictly neutral to respect the signal budget)

### Axis C · `media` (how the visual object is treated)
- **`coded-ui`**: real interactive or data-backed HTML/CSS/React component built with the project's own tokens (mandatory for SaaS/dev tools — never AI-generated UI screenshots)
- **`photo-full`**: full-strength subject photography (real place, crew, craft, plate, product)
- **`cutout / specimen`**: isolated object or crisp diagram on a clean tonal field
- **`none`**: type + hairlines + numbers only (zero filler media)

---

## 2. Navigation: two separate decisions (`surface` × `layout`)

Never inherit a generic bar by reflex. Pick **surface** (legibility contract) and **layout** (spatial arrangement) separately:

### Nav `surface` (closed safety contract)
- **`transparent-scrim`**: overlays a full-bleed hero with a deterministic top-down `from-scrim/70 to-transparent` header gradient + `text-on-media`; transitions to solid `paper` + `ink` on scroll.
- **`paper-hairline`**: matches page ground with a subtle bottom `border-rule` hairline.
- **`panel-integrated`**: lives cleanly inside the hero's solid surface/inverse panel — zero detached bar seam.
- **`floating-pill`**: compact centered/inset bar with subtle border + whisper elevation (`≤0.05` alpha).
- **`solid-band`**: distinct `surface` or `inverse` header band separating chrome from body.

### Nav `layout` (arrangement)
- **Utility-led**: brand left, compact links center, operational utility (phone/hours/status/search) + CTA right.
- **Minimal / editorial**: brand left, 2–4 links + quiet text action right (no heavy CTA button competing with hero CTA).
- **Split-center**: links split left/right around centered wordmark (good for hospitality, editorial, retail).
- **App shell**: left sidebar rail or compact top toolbar with active route indicator (for web apps/dashboards).
- *(`classic-spread` logo-left / links-right / button-right is allowed only when it genuinely fits — never as an unexamined default.)*

**Hard nav budget:** ≤5 primary links + 1 utility + 1 CTA. Single line, zero wrapping. Mobile puts brand + primary action first.

---

## 3. Section rhythm & immersive dial

Plan the whole page's vertical rhythm **before** writing sections:

```
Example rhythm (6 bands, zero flatlines, zero footer collision):
1. Hero         → inverse (or full-bleed photo with scrim)
2. Proof / Work → paper
3. Deep-dive    → surface (subtle tonal step)
4. Contrast     → full-bleed image band OR inverse statement (mid-page break!)
5. FAQ / Specs  → paper (compact density if short)
6. Pre-footer   → surface (distinct from footer!)
7. Footer       → inverse (multi-column sitemap + real contact)
```

### Section shape variety (never repeat the same layout twice in a row)
- **Hairline ledger / index list**: 2-column or full-width rows separated by `border-rule` (great for services, specs, amenities, pricing, menus).
- **Editorial split**: asymmetric 5:7 or 4:8 ratio — subject visual + crisp narrative + concrete proof number.
- **Captioned specimen strip**: real photography or live UI panels with tight editorial captions (no card chrome required).
- **Interactive workbench / calculator**: real working control on a clean `surface` band.
- **Single icon-card grid** *(utilitarian/SaaS only, max 1 per page; banned on experiential sites)*.
- **Compact utility strip** (`py-10`–`py-12`, never full-screen): hours, location, trust credentials, press/partners.

### One signature moment
Every page plans **one** memorable, domain-true moment that breaks the polite rhythm (an interactive calculator, a bold full-bleed proof frame, a real live data ledger, or a tight typographic statement) — never five competing gimmicks.
