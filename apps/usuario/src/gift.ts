// For whom the order is being chosen (decision 0058). The server decides what can be offered: this only says who,
// in a header of the calls of the shop, and keeps that choice in the tab. With the functions off the server
// answers 404 and nothing is shown.
import {$, el} from './dom';

export const HEADER = 'X-Choosing-For';
const keyOf = (slug: string) => `mc_para:${slug}`;
const noticeOf = (slug: string) => `mc_para_aviso:${slug}`;

interface Choices { self: boolean; people: {id: string; name: string}[] }

const read = (key: string) => { try { return sessionStorage.getItem(key) || ''; } catch { return ''; } };
const write = (key: string, value: string) => {
  try { if (value) sessionStorage.setItem(key, value); else sessionStorage.removeItem(key); } catch { /* private mode */ }
};

// Every call of the shop from here on carries the choice; one the server no longer serves goes back to "for me".
function carry(slug: string, value: string) {
  const plain = window.fetch.bind(window);
  window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input !== 'string' || !input.startsWith('/api/v1/public/')) return plain(input, init);
    const headers = new Headers(init?.headers);
    headers.set(HEADER, value);
    const res = await plain(input, {...init, headers});
    if (res.status === 409 && (await res.clone().json().catch(() => null))?.code === 'GIFT_UNAVAILABLE') {
      write(keyOf(slug), '');
      write(noticeOf(slug), '1');
      location.reload();
    }
    return res;
  }) as typeof fetch;
}

// Returns the choice in force, empty for an ordinary order.
export async function chooseFor(slug: string): Promise<string> {
  const res = await fetch('/api/v1/public/gifts').catch(() => null);
  const choices: Choices | null = res?.ok ? await res.json().catch(() => null) : null;
  const options = choices ? [...(choices.self ? [{id: 'me', name: 'Para mim, considerando minhas alergias'}] : []),
    ...choices.people.map(p => ({id: p.id, name: `Para ${p.name}`}))] : [];
  let value = read(keyOf(slug));
  let gone = !!read(noticeOf(slug));
  write(noticeOf(slug), '');
  if (value && !options.some(o => o.id === value)) { value = ''; write(keyOf(slug), ''); gone = true; }
  if (gone) $('message').before(el('p', {className: 'preview-note', role: 'status', textContent: 'A personalização não está mais disponível. Confira as escolhas antes de enviar.'}));
  if (!options.length) return '';
  const radio = (id: string, name: string) => {
    const input = el('input', {type: 'radio', name: 'choosing', value: id, checked: id === value});
    input.onchange = () => { write(keyOf(slug), id); location.reload(); };
    return el('label', {className: 'option'}, input, el('span', {className: 'name', textContent: name}));
  };
  $('message').before(el('fieldset', {id: 'choosing'}, el('legend', {textContent: 'Para quem é?'}),
    el('div', {className: 'options'}, radio('', 'Para mim'), ...options.map(o => radio(o.id, o.name))),
    ...(value ? [el('p', {className: 'notice', textContent: 'A seleção usa as informações de ingredientes disponíveis e não garante ausência de alergênicos. Confirme com o estabelecimento quando houver risco ou incerteza.'})] : [])));
  if (value) carry(slug, value);
  return value;
}
