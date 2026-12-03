import { existsSync, readFileSync } from 'node:fs';

/** Human-facing app name. */
// prettier-ignore
export const siteName = '{{SITE_NAME}}';

/** Short description for metadata and docs. */
// prettier-ignore
export const oneSentence = '{{ONE_SENTENCE}}';

/** The claudecraft kit version this app was made with, or last upgraded to. */
export const kit = existsSync('claudecraft.json')
  ? JSON.parse(readFileSync('claudecraft.json', 'utf8')).kit
  : '';

/** Dev server port, fixed per project so the local URL stays stable. PORT=<n> overrides it. */
export const devPort = {{DEV_PORT}};

/** Dark appearance that follows the visitor's system setting; false is light only. Colors: global.css. */
export const darkMode = {{DARK_MODE}};

/** ISO date the project was scaffolded. */
export const published = '{{PUBLISHED}}';
