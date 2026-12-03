// The visitor's answer about analytics cookies, kept in this browser. 'yes' lets Google Analytics
// and Microsoft Clarity set cookies and know a returning visitor; 'no' or no answer keeps both
// without cookies. Advertising storage is never allowed.
export const CONSENT_KEY = 'consent';
export type Answer = 'yes' | 'no';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function answer(): Answer | null {
  try {
    const stored = localStorage.getItem(CONSENT_KEY);
    return stored === 'yes' || stored === 'no' ? stored : null;
  } catch {
    return null;
  }
}

export function decide(choice: Answer) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Private window: the answer lasts this page load.
  }
  const state = choice === 'yes' ? 'granted' : 'denied';
  window.gtag?.('consent', 'update', { analytics_storage: state });
  window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: state });
}
