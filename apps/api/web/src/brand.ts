// The shop's published identity on the customer's page. It is read with the
// customer's link, never chosen by the page: the server answers for the shop of
// that link. Only known keys and #RRGGBB values are applied, and the logo must
// come from this page's own image route: whatever else arrives is ignored and
// the page keeps the institutional palette it already has.

export interface Branding {
  revision: number;
  displayName: string;
  logoUrl: string | null;
  logoShape?: string;
  logoHideName?: boolean;
  tokens: Record<string, string>;
}

const KEYS = new Set([
  '--brand-primary', '--brand-secondary', '--brand-accent', '--background', '--surface', '--surface-soft', '--surface-selected',
  '--border', '--control-border', '--text-primary', '--text-secondary', '--primary-action', '--on-primary', '--primary-hover',
  '--secondary-action', '--on-secondary', '--accent', '--accent-foreground', '--accent-text', '--focus',
]);
const HEX = /^#[0-9A-Fa-f]{6}$/;
const ASSETS = '/api/v1/public/branding/assets/';

/** The tokens that are safe to apply. */
export function safeTokens(tokens: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof tokens !== 'object' || tokens === null) return out;
  for (const [key, value] of Object.entries(tokens)) {
    if (KEYS.has(key) && typeof value === 'string' && HEX.test(value)) out[key] = value;
  }
  return out;
}

/** The logo address, only if it is the page's own image route. */
export function safeLogo(url: unknown): string | null {
  return typeof url === 'string' && url.startsWith(ASSETS) && !url.includes('..') && !/[\s"'<>\\]/.test(url) ? url : null;
}

/** Up to two letters for a shop without a logo. */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? '?') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
}

export async function applyBrand(fallbackName: string): Promise<string> {
  const root = document.documentElement;
  try {
    const res = await fetch('/api/v1/public/branding', {headers: {Accept: 'application/json'}});
    if (!res.ok) return fallbackName;
    const view = (await res.json()) as Branding;
    const tokens = view.revision > 0 ? safeTokens(view.tokens) : {}; // nothing published: the page keeps the platform palette
    for (const [key, value] of Object.entries(tokens)) root.style.setProperty(key, value);
    if (tokens['--background']) document.querySelector('meta[name=theme-color]')?.setAttribute('content', tokens['--background']);
    const name = (typeof view.displayName === 'string' ? view.displayName.trim().slice(0, 60) : '') || fallbackName;
    const logo = document.getElementById('shop-logo') as HTMLImageElement | null;
    const url = safeLogo(view.logoUrl);
    if (logo && url) {
      logo.src = url;
      logo.hidden = false;
      logo.dataset.forma = ['circle', 'rounded', 'wide', 'free'].includes(view.logoShape ?? '') ? (view.logoShape as string) : 'circle';
      // The name stays beside the logo unless the shop took it away (still read by screen readers).
      document.getElementById('shop')?.classList.toggle('sr-only', view.logoHideName === true);
    }
    const sign = document.getElementById('assinatura');
    if (sign) sign.hidden = false;
    return name;
  } catch {
    return fallbackName; // offline or unavailable: the institutional palette stays
  }
}
