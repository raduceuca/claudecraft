# Analytics and the cookie question

`analytics` in `site.config.mjs` holds two IDs, both empty: `googleAnalytics` (the `G-…` measurement ID) and `clarity` (the Microsoft Clarity project ID). An empty ID loads nothing. Cloudflare Web Analytics sets no cookies and needs no code: the human switches it on for the Pages project in the Cloudflare dashboard.

With an ID set:

- `src/components/Analytics.astro` loads the tools in `<head>`. Both run without cookies until the visitor allows them: Google's consent mode starts at denied, and Clarity is told the same. Advertising storage stays denied.
- `src/components/Consent.astro` asks once per browser, with two equal buttons, and `src/lib/consent.ts` keeps the answer in `localStorage`. The footer's `consentOpen` button asks again.
- `/privacy/` is built in every language (`src/pages/[...locale]/privacy.astro`), and the question links to it. Its text, `privacyBody`, starts as a placeholder: write it with the human in every `src/i18n/<code>.json` (who runs the site, each tool, what each records, how to reach them). `npm run deploy` refuses while the placeholder is in the build.
- The four `consent*` strings are in every `src/i18n/<code>.json`. Rewrite them in the site's voice.
- A new tool goes in all three files: its ID in `analytics`, its loader in `Analytics.astro`, its consent call in `decide()`.

`verify-build` fails when a page loads a tool without the question, or loads one whose ID is empty.
