// The customer's page: opens the link, then shows the shop's products; one with
// a drawing is built step by step beside its preview.
import {createBuilder, begun} from './builder';
import {applyBrand} from './brand';
import {isDrawn} from './cake';
import {productsOf, typeOf} from './configured';
import {$, el} from './dom';
import {lines, loadLines} from './extras';
import {myOrders} from './order';
import {readyMade} from './ready';
import {createShop} from './shop';
import type {Catalog, Customer} from './types';

let slug = location.pathname.split('/')[1];

// Opening another link in a page already open only changes the fragment.
addEventListener('hashchange', () => location.reload());

function stop(code: string) {
  $('app').hidden = true;
  $('home').hidden = true;
  $('menu-bar').hidden = true;
  $('message').hidden = false;
  if (code === 'NOT_PUBLISHED') {
    $('message').textContent = 'A confeitaria ainda está preparando o cardápio. Volte em breve.';
    return;
  }
  const gone = code === 'LINK_UNAVAILABLE';
  $('shop').textContent = gone ? 'Link indisponível' : 'Não foi possível abrir';
  $('message').textContent = gone
    ? 'Este link não está mais ativo. Peça um novo pelo WhatsApp da confeitaria.'
    : 'Confira sua conexão e toque novamente no link que você recebeu.';
}

async function json(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) throw new Error(data.code);
  return data;
}

async function open() {
  // The token travels in the fragment, which never reaches server logs; it is
  // removed from the address as soon as it is read.
  const token = location.hash.slice(1);
  if (token) history.replaceState(null, '', location.pathname);
  try {
    const customer: Customer = token
      ? await json('/api/v1/public/sessions', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({token})})
      : await json('/api/v1/public/me');
    if (customer.preview) {
      // The shop looking at its own page: what is picked here is kept apart.
      slug += '~previa';
      $('message').before(el('p', {className: 'preview-note', textContent: 'Prévia: é o seu rascunho. Nada é enviado.'}));
    }
    const shopName = await applyBrand(customer.shopName);
    $('shop').textContent = shopName;
    // What is ready today does not wait for the menu, nor depend on it.
    void readyMade(customer.name || '');
    document.title = `Monte seu bolo · ${shopName}`;
    if (customer.instagramUrl) {
      const link = $<HTMLAnchorElement>('instagram');
      link.href = customer.instagramUrl;
      link.textContent = customer.instagramLabel || 'Instagram';
      link.append(el('span', {className: 'sr', textContent: ' (abre em nova aba)'}));
      link.hidden = false;
    }
    const menu: { version: number; document: Catalog; popular?: string[] } = await json('/api/v1/public/catalog');
    const popular = new Set(menu.popular || []);
    const orders = await myOrders();
    loadLines(slug, menu.version, menu.document);
    const builders = new Map<string, ReturnType<typeof createBuilder>>();
    const openBuilder = (id: string) => {
      const found = builders.get(id);
      if (found) return found.refresh();
      const made = createBuilder({slug, version: menu.version, doc: menu.document, type: typeOf(menu.document, id)!, name: customer.name || '', orders, popular,
        stale: () => location.reload(), gone: () => stop('LINK_UNAVAILABLE'), stop});
      builders.set(id, made);
      made.start();
    };
    // A shop with a single product, with a drawing, opens straight on it.
    const [first, ...others] = productsOf(menu.document);
    if (first && !others.length && isDrawn(first) && !lines().length) {
      $('message').textContent = customer.name ? `Olá, ${customer.name}! Vamos montar seu bolo.` : 'Olá! Vamos montar seu bolo.';
      openBuilder(first.id);
      return;
    }
    document.title = `Faça seu pedido · ${shopName}`;
    $('message').textContent = customer.name ? `Olá, ${customer.name}!` : 'Olá!';
    const shop = createShop({
      version: menu.version, doc: menu.document, name: customer.name || '', orders,
      openCake(id) {
        shop.hide();
        $('menu-bar').hidden = false;
        openBuilder(id);
        scrollTo({top: 0, behavior: 'auto'});
      },
      begun: () => begun(slug, menu.document),
      stale: () => location.reload(),
      gone: () => stop('LINK_UNAVAILABLE'),
    });
    $('to-menu').onclick = () => { $('app').hidden = true; $('menu-bar').hidden = true; shop.show(); shop.refresh(); scrollTo({top: 0, behavior: 'auto'}); };
    shop.show();
  } catch (e) {
    stop((e as Error).message);
  }
}

void open();
