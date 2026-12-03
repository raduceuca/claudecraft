# Copy tells & the swap test

Every user-facing line must pass the **swap test**: replace the project's name with a competitor's name. If the sentence still reads true, it is filler — rewrite it around a real fact (a number, place, date, price, mechanism, or specific constraint).

A word used literally is fine (*"oak sleepers"*, *"the train from Cluj to Vienna"*). Hunt the tells below whenever a line sounds like any generic AI site could publish it.

---

## Tell table

| Tell | Looks like | Fix |
|---|---|---|
| **Generic promise** | "Plan your future with confidence", "Build better software faster" | State the concrete outcome with its number or mechanism |
| **Stock AI/SaaS word** | delve, elevate, seamless, unlock, empower, leverage, supercharge, disrupt, intuitive, innovative, world-class, cutting-edge, best-in-class, synergy, tapestry, testament, nestled, curated, game-changing | Use the plain verb, or replace with the fact it hides |
| **Contrast frame** | "Not just X, it's Y", "More than just…", "By developers, for developers", "Where X meets Y" | Just say Y |
| **Audience laundry list** | "Whether you're a beginner or a pro", "For teams of all sizes" | Address the one specific reader in `intent.md` |
| **Scene-setting** | "In today's fast-paced world", "Imagine a world where", "Navigating X can be overwhelming" | Delete the windup; open on the claim |
| **Empty triad** | "Fast, reliable, and affordable", "Learn, connect, and grow" | Keep the one claim that matters most and prove it |
| **Fragment drumbeat** | "No jargon. No hidden fees. No surprises.", "Ship faster. Build smarter." | One clear sentence carrying real proof |
| **About-us filler** | "Welcome to", "We're passionate about", "Our mission is", "What started as a dream" | What you build/do, for whom, and since when |
| **Empty CTA** | "Get started", "Learn more", "Discover", "Ready to…?" | Name the action and destination: *"Copy install command"*, *"Book a table for Friday"* |
| **Throat-clearing** | "Please note", "It's worth noting", "That said" | Start directly with the point |
| **Intensifier** | truly, incredibly, absolutely, simply, effortlessly | Cut it, or prove the claim with evidence |
| **Chirpy error / empty** | "Oops, something went wrong!", "Looks like nothing is here yet!" | What happened + exact next step |
| **Polite void** | "Thank you for reaching out. Our team will get back to you soon." | Who replies and by when |
| **Title Case** | "Where Every Meal Tells A Story", "Explore Our Services" | Sentence case everywhere except proper nouns |
| **Punctuation drama** | Exclamation marks in marketing copy, em-dashes used for dramatic rhythm, emoji as bullet points | Let concrete nouns and verbs carry the weight |

---

## Before → after

| Before | After |
|---|---|
| *Where Every Meal Tells a Story* | Wood-fired cooking on Stokes Croft. The menu changes every Tuesday. |
| *Transform Your Workflow With AI-Powered Tools* | Scaffold an Astro 7 or React 19 project with G1–G20 design gates in one command. |
| *Get Started for Free* | Run `npx create-claudecraft` |
| *Learn more* | Read the 20 design gates |
| *Oops! Something went wrong. Please try again.* | Couldn't save your changes. Check your connection and try again. |
| *No items yet!* | No projects yet. Create your first project to generate its tokens and gates. |
| *Thank you for reaching out. We'll be in touch!* | Received. Radu replies within one business day. |

---

## Language check (G14)

- Match the declared `<html lang>` on **every** visible string: nav, buttons, form labels, placeholders, validation errors, `alt` text, and `<title>`/`<meta description>`.
- Keep proper diacritics and local conventions (date/currency/address formats, natural formality register).
- Never leave English chrome (`"Home"`, `"Submit"`, `"Loading…"`, `"404 Not Found"`) leaking into a non-English product.
