# Visual critic rubric

The failure modes that slip past TypeScript, ESLint, and build checks. Judge what is **actually visible in the rendered pixels**, never what you assume the code renders.

Do not invent problems to look thorough: if the page is genuinely strong, return `SHIP`.

---

## Inspection order (highest-leverage failures first)

### 1. `broken-render` (CHECK FIRST — always `high`)
- Error boundary, "Something went wrong", React crash, hydration mismatch.
- Blank or white/dark empty hero or section (often caused by `opacity: 0` initial state or scroll-triggered reveal that never fires on first paint / capture).
- Only chrome (navbar + footer) with missing body content.
- Broken `<img>` icons or unstyled raw HTML elements sitting flush against the viewport edge.

### 2. `contrast` (STRICT — top recurring defect, always `high` in hero/nav/CTA)
- Trace **every** headline, subcopy block, nav link, button label, badge, and card caption to the **actual surface behind it** (aim WCAG AA ≥ 4.5:1 body, ≥ 3:1 large text/UI).
- **Black/dark text on a dark photo or inverse band**, or **light text on a light background**, is ship-blocking.
- **Nav over hero photo:** header MUST render its own deterministic top-down dark scrim (`from-scrim/70 to-transparent`) + `text-on-media` — never rely on the photo happening to be dark at the top, and never use `text-on-accent` / `text-primary-foreground` assuming it is light.
- **Dark mode check** (when enabled): check that accents do not vibrate on dark ground and muted text does not sink below legibility.

### 3. `hero` & media integrity
- **Washed-out hero (top recurring defect):** hero image dimmed via `opacity-*`, or bleached by a surface-token gradient (`from-paper`, `from-background`, `from-card`, `from-surface`) fading over the photo. Hero imagery must stay **full-strength**; use dark `scrim` + `text-on-media`, or place copy in a clean solid panel beside the image.
- **Floating junk on hero media:** promo badges, review pills, stats strips, or inset floating cards pasted over hero photography.
- **Generic fallback:** vague headline + stock photo with no dominant object or clear primary action above the fold.
- **Text-in-image (always `high`):** a hero or section backdrop containing readable baked-in text (website screenshot, poster, flyer, template mockup) sitting behind DOM copy. Text belongs in the DOM, never inside a backdrop image.

### 4. `logo` & `nav`
- Header brand mark is the real logo or clean typographic wordmark — never a placeholder icon, partner logo, broken image, or phone-hours string.
- Nav items stay on **one line** without wrapping, colliding, or clipping (`≤5` links + 1 utility + 1 CTA).
- No dead theme-toggle button when dark mode is disabled or auto-only.
- Mobile fold shows brand + primary action clearly without horizontal overflow.

### 5. `band-rhythm` & `section`
- **Flatline after hero (`high`):** every section from hero to footer sits on the same light background with no mid-page contrast moment (image band, tinted band, or inverse band).
- **Last section collides with footer (`high`):** an inverse final CTA directly above an inverse footer merges into one undifferentiated slab.
- **Category mismatch (`high`):** a SaaS-style 3-up icon-card "features/amenities" grid on an experiential / hospitality / food / travel / portfolio site (use editorial rows, hairline lists, or captioned photo tiles instead). Even on utilitarian SaaS, >1 icon-card grid on a page is a finding.
- **AI UI screenshot slop (`high`):** generated garbled dashboard/code/browser images on a technical/SaaS site instead of real coded UI panels or clean icons.
- **Bloated empty sections:** thin content (2–3 items, contact hours, short quote) stretched into a full-viewport `min-h-screen` cavity.

### 6. `spacing`
- Collapsed padding: text jammed against card/section edges, image touching heading/copy above it, zero breathing room around buttons or inputs.
- Bare, unstyled, or cramped form fields lacking grouping, labels, or vertical rhythm.
- Wildly inconsistent gaps between sibling items or horizontal scrollbar overflow on mobile (`390px`).

### 7. `palette`
- Random rainbow chrome, status colors (warning orange / danger red) used as big decorative bands clashing with the brand, or competing accents with no hierarchy.
- Accent used as wallpaper (>10% screen fill) or as heading fill / card side-stripe.
- "Bold" or branded site accidentally rendered flat monochrome with no visible brand signal.

### 8. `harmony` (cross-section coherence)
- Mixed corner radii or conflicting card treatments between sections.
- Image treatments that disagree (one duotone, one faded, one sharp full-color, one grey placeholder).
- Heading scale, label/eyebrow treatment, or copy voice lurching from section to section.
- Repeated showpiece device (two stat strips, two identical split blocks back to back).

### 9. `imagery` & `copy`
- Empty grey boxes, broken assets, icon-as-photo stand-ins, or card grids mixing real photos with placeholders.
- Wrong language, missing diacritics, or mixed-language UI chrome (`"Submit"` / `"Learn more"` leaking into a non-English site).
- Unreplaced template placeholders (`TODO`, `TBD`, `lorem`, default one-liner).

---

## Severity & cap rules

| Severity | Meaning | Action |
|---|---|---|
| `high` | Ship-blocking: broken render, illegible contrast, washed-out hero, text-in-image, flatline/footer collision, category mismatch, broken layout/overflow, wrong language | Must fix before `SHIP` |
| `med` | Noticeable polish gap: minor rhythm inconsistency, slight spacing imbalance, secondary copy tell | Fix if within budget; advisory otherwise |
| `low` | Micro-polish | Drop if area already has higher-priority findings |

- **Cap at 3 findings per area** (`broken-render | contrast | hero | logo | nav | band-rhythm | section | spacing | palette | harmony | imagery | copy`).
- **Verdict:** `REPAIR` if ANY `high` finding exists; `SHIP` only when zero `high` findings exist and G19 (rendered pixels at desktop + mobile) was actually inspected.
- **Loop budget:** maximum **3** critique → fix → re-render rounds. After round 3, report what remains to the human.
