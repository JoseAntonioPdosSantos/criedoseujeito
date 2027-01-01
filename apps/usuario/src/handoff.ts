// What was chosen in the search between shops before the person identified themselves, possibly in another tab
// (the link that arrives by message opens one). Only ids and quantities are kept, per shop and for half an hour,
// and each is read once.
const FRESH = 30 * 60 * 1000;

function take(key: string): string {
  try {
    const kept = JSON.parse(localStorage.getItem(key) || 'null');
    localStorage.removeItem(key);
    return kept && typeof kept.value === 'string' && Date.now() - kept.at < FRESH ? kept.value : '';
  } catch { return ''; }
}

// The cart of a quote reviewed in another tab becomes this tab's, unless this one already has its own.
export function bringQuote(slug: string) {
  const cart = take(`mc_cotacao:${slug}`);
  if (!cart) return;
  try { if (!sessionStorage.getItem(`extras.v2:${slug}`)) sessionStorage.setItem(`extras.v2:${slug}`, cart); } catch { /* private mode */ }
}

// The product chosen in the search; the shop's menu decides whether it is still on offer.
export const chosenBefore = (slug: string) => take(`mc_escolha:${slug}`);
