import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

// Astro evaluates config before loading .env. Read the local file explicitly.
const envFile = new URL('.env', import.meta.url);
if (existsSync(envFile)) loadEnvFile(envFile);

// prettier-ignore
const url = new URL(process.env.SITE_URL || '{{SITE_URL}}');
if (
  !['http:', 'https:'].includes(url.protocol) ||
  url.pathname !== '/' ||
  url.search ||
  url.hash ||
  url.username ||
  url.password
) {
  throw new Error('SITE_URL must be a public HTTP(S) origin without a path, credentials, query or fragment.');
}

/** Canonical origin (trailing slash). Override with SITE_URL in .env. */
export const siteUrl = url.href;

/** Human-facing site name. */
// prettier-ignore
export const siteName = process.env.SITE_NAME || '{{SITE_NAME}}';

/** The claudecraft kit version this site was made with, or last upgraded to. */
// (Read from the working directory: in a build this module no longer sits in the site's root.)
export const kit = existsSync('claudecraft.json')
  ? JSON.parse(readFileSync('claudecraft.json', 'utf8')).kit
  : '';

/** Dev server port, fixed per project so the local URL never changes. PORT=<n> npm run dev overrides it. */
export const devPort = {{DEV_PORT}};

/** Dark appearance that follows each visitor's system setting; false is light only. Colors: global.css. */
export const darkMode = {{DARK_MODE}};

/**
 * Locale codes, default first. Each has src/i18n/<code>.json. The default is unprefixed (/),
 * the rest live under /<code>/, and every page exists in every locale.
 * (prettier-ignore: the scaffold writes this array on one line, however many locales.)
 */
// prettier-ignore
export const locales = '{{LOCALES}}';

export const defaultLocale = '{{DEFAULT_LOCALE}}';

/** Content Signals (contentsignals.org) for robots.txt. Flip values here, not in the host. */
export const contentSignal = 'search=yes, ai-input=yes, ai-train=yes';

/** ISO date the site first shipped. */
export const published = '{{PUBLISHED}}';

/** ISO date of the last commit that touched this folder (JSON-LD dateModified); `published` without one. */
const lastCommit = () => {
  try {
    const options = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', '.'], options).trim();
  } catch {
    return '';
  }
};
export const modified = lastCommit() || published;

/**
 * Analytics IDs; an empty one loads nothing. googleAnalytics is the G-… measurement ID, clarity the
 * Microsoft Clarity project ID (clarity.microsoft.com → Settings → Setup). With either set, every
 * page asks once about cookies (src/components/Consent.astro), both run without cookies until the
 * visitor says yes, and /privacy/ is built: deploy refuses until its text is written. Cloudflare Web Analytics sets no cookies and needs no code: switch it on
 * for the Pages project in the Cloudflare dashboard.
 */
export const analytics = { googleAnalytics: '', clarity: '' };

/** True with any analytics ID set: pages then ask about cookies and /privacy/ is built. */
export const tracked = Object.values(analytics).some(Boolean);

/**
 * Who publishes the site: the Organization in JSON-LD. Leave name empty when the site is its own
 * publisher. For a site run by a studio or company, set that name and its URL; sameAs lists its
 * profile URLs (GitHub, X, LinkedIn).
 */
export const publisher = { name: '', url: '', sameAs: [] };
