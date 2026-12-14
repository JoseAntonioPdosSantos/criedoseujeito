// Asks the server for the price. It never calculates, and it never keeps the
// answer of a previous choice on screen: while waiting or after a failure there
// is no quote, so no old allergen list can be read as the current one.
import type {Quote} from './types';

export type Pricing =
  | { status: 'idle'; next: string }
  | { status: 'loading' }
  | { status: 'fresh'; quote: Quote }
  | { status: 'error'; message: string };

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
            return onChange({status: 'fresh', quote: data});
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
