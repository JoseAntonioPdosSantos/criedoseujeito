// Asks the server for the price. It never calculates, and it never keeps the
// answer of a previous cake on screen: while waiting or after a failure there
// is no quote, so no old allergen list can be read as the current one.
import type {Quote} from './types';

export type Pricing =
  | { status: 'idle'; next: string }
  | { status: 'loading' }
  | { status: 'fresh'; quote: Quote }
  | { status: 'error'; message: string };

// With other products in the order, the page reads the cake's fields as the
// whole order's: total, allergens, what is missing and the lines of the price.
export function whole(data: Quote, body: object): Quote {
  const cart = data.cart;
  if (!cart || !(body as {extras?: unknown[]}).extras?.length) return data;
  return {
    ...data, totalCents: cart.totalCents, partial: cart.partial, complete: cart.complete, missing: cart.missing,
    leadDays: Math.max(data.leadDays, cart.leadDays), allergens: cart.allergens, allergenNotice: cart.allergenNotice,
    terms: {...data.terms, ceilingCents: cart.ceilingCents},
    lines: [...data.lines, ...cart.extras.flatMap(e => e.lines)],
  };
}

export function pricer(onChange: (p: Pricing) => void, onStale: () => void, onGone: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let request: AbortController | undefined;
  const stop = () => { clearTimeout(timer); request?.abort(); };
  return {
    idle(next: string) { stop(); onChange({status: 'idle', next}); },
    ask(body: object, version: number) {
      stop();
      onChange({status: 'loading'});
      timer = setTimeout(async () => {
        const mine = (request = new AbortController());
        try {
          const res = await fetch('/api/v1/public/price-preview', {method: 'POST', signal: mine.signal,
            headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
          const data = await res.json().catch(() => ({}));
          if (mine.signal.aborted) return;
          if (res.ok) {
            if (data.catalogVersion !== version) return onStale();
            return onChange({status: 'fresh', quote: whole(data, body)});
          }
          if (data.code === 'LINK_UNAVAILABLE') return onGone();
          // A choice the server refuses usually means the shop published again.
          if (res.status === 422) {
            const menu = await fetch('/api/v1/public/catalog').then(r => r.json());
            if (menu.version !== version) return onStale();
          }
          onChange({status: 'error', message: data.errors?.[0]?.message || data.title || 'Tente novamente em instantes.'});
        } catch {
          if (!mine.signal.aborted) onChange({status: 'error', message: 'Sem conexão. Confira a internet e tente de novo.'});
        }
      }, 300);
    },
  };
}
