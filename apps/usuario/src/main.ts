// The customer's page: opens the link, then shows the shop's products; one with
// a drawing is built step by step beside its preview.
import {setViewerZone} from './fuso';
import {createBuilder, begun} from './builder';
import {applyBrand} from './brand';
import {isDrawn} from './cake';
import {icon} from './icons';
import {productsOf, typeOf, type ConfiguredLine} from './configured';
import {$, el} from './dom';
import {chooseFor} from './gift';
import {again as restoreOrder, pastOrders, setOnlyGoingOn} from './again';
import {claimCart, lines, loadLines, setLines} from './extras';
import {myOrders, type SentOrder} from './order';
import {bringQuote, chosenBefore} from './handoff';
import {readyMade} from './ready';
import {createShop} from './shop';
import {cameBack, setupSignIn} from './signin';
import type {Catalog, Customer} from './types';

let slug = location.pathname.split('/')[1];

// The greeting over the products, and over the one being built.
function greet(name: string, about: string) {
  $('message').className = 'message greeting';
  $('message').replaceChildren(el('span', {className: 'badge-icon'}, icon('cake')),
    el('span', {className: 'hello'}, el('strong', {textContent: name ? `Olá, ${name}!` : 'Olá!'}), ...(about ? [el('span', {textContent: about})] : [])));
}

// Opening another link in a page already open only changes the fragment.
addEventListener('hashchange', () => location.reload());

function stop(code: string) {
  $('app').hidden = true;
  $('home').hidden = true;
  $('menu-bar').hidden = true;
  $('message').hidden = false;
  $('message').className = 'message';
  if (code === 'NOT_PUBLISHED') {
    $('message').textContent = 'A confeitaria ainda está preparando o cardápio. Volte em breve.';
    return;
  }
  const gone = code === 'LINK_UNAVAILABLE' || code === 'OTHER_SHOP';
  $('shop').textContent = gone ? 'Link indisponível' : 'Não foi possível abrir';
  $('message').textContent = gone
    ? 'Este link não está mais ativo. Peça um novo pelo WhatsApp da confeitaria.'
    : 'Confira sua conexão e toque novamente no link que você recebeu.';
  if (gone) {
    // Opening the address without a link the system sent needs the account's e-mail and password.
    const account = $<HTMLAnchorElement>('account-link');
    account.href = `/conta?loja=${encodeURIComponent(slug.replace(/~previa$/, ''))}`;
    account.textContent = 'Já tenho conta: entrar com e-mail e senha';
    account.hidden = false;
    // Without a link, the shop's public page is where ordering starts.
    const site = document.createElement('a');
    site.href = `/${slug.replace(/~previa$/, '')}`;
    site.className = 'account-link';
    site.textContent = 'Ver a loja e pedir';
    account.after(site);
    // Orders come from the session, so they are shown only under the shop it belongs to.
    if (code !== 'OTHER_SHOP') void records();
  }
}

// With the shop off the air (or the link's page no longer open), who already ordered still sees the orders,
// answers about the delivery and can complain.
async function records() {
  const orders = await myOrders();
  if (!orders.length || document.getElementById('records')) return;
  $('shop').textContent = 'Seus pedidos';
  $('message').textContent = 'A loja não está recebendo pedidos por aqui. Os seus pedidos continuam disponíveis.';
  $('account-link').hidden = true;
  document.querySelector('a.account-link:not(#account-link)')?.remove();
  $('message').after(el('div', {id: 'records'}, ...pastOrders(orders, () => {}, undefined, true)));
}

async function json(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) throw new Error(data.code);
  return data;
}

// The page of the panel the preview was opened from; only an address of the panel is followed.
function panelPage() {
  const from = sessionStorage.getItem('mc_volta') || '';
  return /^\/painel(\/[a-z-]+)*(\?[\w=&-]*)?$/.test(from) ? from : '/painel/comecar';
}

// Who came from the shop's public page goes back to it as they left it: same search, same filter.
function backToShop() {
  const home = `/${slug}`;
  let url = '';
  try { url = String(JSON.parse(sessionStorage.getItem('mc_vitrine') || 'null')?.url || ''); } catch { return; }
  // Only an address of this shop's own page is followed.
  if (url !== home && !(url.startsWith(`${home}?`) && /^[\w=&%+.-]*$/.test(url.slice(home.length + 1)))) return;
  $('message').before(el('p', {className: 'preview-back'}, el('a', {href: url, textContent: '← Voltar à vitrine'})));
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
    // The session is of one shop: under another shop's address nothing of it is shown.
    if (customer.slug !== slug) { stop('OTHER_SHOP'); return; }
    setViewerZone(customer.timezone);
    // What this device was putting together for someone else is not handed over.
    const choosing = !customer.choose || customer.preview || customer.closed ? '' : await chooseFor(slug);
    // Nor what was put together while choosing for someone else.
    claimCart(slug + (customer.preview ? '~previa' : ''), choosing ? `${customer.cartKey}|${choosing}` : customer.cartKey);
    setupSignIn(slug, !!customer.preview);
    setOnlyGoingOn(!customer.full && !customer.preview);
    // Signed in as someone else: that account stays as it is, and nothing of the two is mixed.
    if (customer.otherAccount) $('message').before(el('p', {className: 'preview-note', role: 'status', textContent:
      'Este link é de outro número. Você continua conectado na sua conta; aqui ficam só os pedidos em andamento deste link. Para usar a conta deste número, saia da sua e abra o link de novo.'}));
    if (customer.closed) { stop('LINK_UNAVAILABLE'); return; }
    if (customer.preview) {
      // The shop looking at its own page: what is picked here is kept apart.
      slug += '~previa';
      $('message').before(el('p', {className: 'preview-note'}, icon('sparkle'), 'Prévia: é o seu rascunho. Nada é enviado.'));
      // Inside the panel's simulator: like a phone, without a scroll bar taking width. Outside it, the way back.
      if (window !== parent) document.documentElement.classList.add('framed');
      else $('message').before(el('p', {className: 'preview-back'}, el('a', {href: panelPage(), textContent: '← Voltar ao painel'})));
    }
    // The shop froze (decision 0047): the orders made can be seen, a new one is refused.
    if (customer.paused) $('message').before(el('p', {className: 'preview-note', role: 'status', textContent: customer.paused}));
    $('account-link').hidden = !!customer.preview; // a shop looking at its own page has no account
    if (!customer.preview) backToShop();
    const shopName = await applyBrand(customer.shopName);
    $('shop').textContent = shopName;
    // What is ready today does not wait for the menu, nor depend on it.
    const readyUi = readyMade(customer.name || '');
    document.title = `Faça seu pedido · ${shopName}`;
    if (customer.instagramUrl) {
      const link = $<HTMLAnchorElement>('instagram');
      link.href = customer.instagramUrl;
      link.textContent = customer.instagramLabel || 'Instagram';
      link.append(el('span', {className: 'sr', textContent: ' (abre em nova aba)'}));
      link.hidden = false;
    }
    const menu: { version: number; document: Catalog; popular?: string[]; photos?: Record<string, string> } = await json('/api/v1/public/catalog');
    // Said to the shop only: a preview with nothing to show looks broken without the reason and what to do.
    if (customer.preview && window === parent && !productsOf(menu.document).length) {
      const shopOf = new URL(panelPage(), location.origin).search;
      $('message').after(el('p', {className: 'warning'}, 'Nenhum produto está à venda, por isso a loja aparece vazia. ',
        el('a', {href: `/painel/catalogo${shopOf}`, textContent: 'Ativar produtos no catálogo'})));
    }
    if (choosing && !productsOf(menu.document).length) {
      $('message').after(el('p', {className: 'warning', role: 'status', textContent:
        'Não conseguimos disponibilizar uma configuração adequada para esta criação. Você pode buscar outra opção ou conversar com a loja.'}));
    }
    const popular = new Set(menu.popular || []);
    const orders = await myOrders();
    const ready = await readyUi;
    // Read once, whatever happens next; a preview takes nothing of the visitor's.
    const handed = customer.preview ? '' : chosenBefore(slug);
    if (!customer.preview) bringQuote(slug);
    loadLines(slug, menu.version, menu.document);
    const builders = new Map<string, ReturnType<typeof createBuilder>>();
    let shop: ReturnType<typeof createShop> | undefined;
    const builderOf = (id: string) => {
      let made = builders.get(id);
      if (!made) {
        made = createBuilder({slug, version: menu.version, doc: menu.document, type: typeOf(menu.document, id)!, name: customer.name || '', orders, popular,
          repeat: order => repeat(order), ready: ready.check, stale: () => location.reload(), gone: () => stop('LINK_UNAVAILABLE'), stop});
        builders.set(id, made);
      }
      return made;
    };
    const openBuilder = (id: string, from?: ConfiguredLine) => {
      // Starting from a preset always begins with its answers, as a copy; starting from scratch resumes what was begun.
      if (from) return builderOf(id).from(from);
      const found = builders.get(id);
      if (found) return found.refresh();
      builderOf(id).start();
    };
    // An earlier order, ordered again: a product with a drawing opens on its date
    // step, the rest of the order waits in the cart; products without one go
    // straight to the cart.
    function repeat(order: SentOrder) {
      document.getElementById('again-trouble')?.remove();
      const trouble = (text: string) => $('message').after(el('p', {className: 'warning', role: 'alert', id: 'again-trouble', textContent: text}));
      // A ready-made reservation: only while there is stock today.
      if (order.ready?.length) {
        void ready.again(order).then(why => {
          if (why) trouble(why);
          else scrollTo({top: 0, behavior: 'auto'});
        });
        return;
      }
      const again = restoreOrder(menu.document, order);
      if (!again) {
        $('message').after(el('p', {className: 'warning', role: 'alert', id: 'again-trouble',
          textContent: 'Este pedido não está mais disponível para pedir de novo. Monte um novo.'}));
        return;
      }
      const lead = again.lines.find(l => isDrawn(typeOf(menu.document, l.productId)!));
      scrollTo({top: 0, behavior: 'auto'});
      if (!lead) { shop!.show(); shop!.again(again); return; }
      setLines(again.lines.filter(l => l !== lead));
      shop?.hide();
      $('menu-bar').hidden = false;
      greet(customer.name || '', 'Monte o bolo do seu jeito.');
      const made = builderOf(lead.productId);
      made.start();
      made.again(again, lead);
    }
    // An earlier order chosen in the person's own space, to be ordered again.
    const asked = new URLSearchParams(location.search).get('repetir');
    // Back from signing in: the step left behind.
    const back = cameBack();
    // A product chosen outside the shop: in the address, or noted before the person identified themselves.
    const wanted = new URLSearchParams(location.search).get('produto') || (!asked && !back ? handed : '');
    // A shop with a single product, with a drawing, opens straight on it.
    const [first, ...others] = productsOf(menu.document);
    if (first && !others.length && isDrawn(first) && !first.presets?.length && !lines().length && !asked && back !== 'cart') {
      greet(customer.name || '', 'Monte o bolo do seu jeito.');
      openBuilder(first.id);
      return;
    }
    document.title = `Faça seu pedido · ${shopName}`;
    greet(customer.name || '', '');
    shop = createShop({
      version: menu.version, doc: menu.document, name: customer.name || '', orders, photos: menu.photos,
      openCake(id, from) {
        shop!.hide();
        $('menu-bar').hidden = false;
        greet(customer.name || '', 'Monte o bolo do seu jeito.');
        openBuilder(id, from);
        scrollTo({top: 0, behavior: 'auto'});
      },
      begun: () => begun(slug, menu.document),
      repeat, ready: ready.check,
      stale: () => location.reload(),
      gone: () => stop('LINK_UNAVAILABLE'),
    });
    $('to-menu').onclick = () => { $('app').hidden = true; $('menu-bar').hidden = true; greet(customer.name || '', ''); shop!.show(); shop!.refresh(); scrollTo({top: 0, behavior: 'auto'}); };
    shop.show();
    // Coming from the shop's public page with a product already chosen.
    const model = new URLSearchParams(location.search).get('modelo');
    if (asked) {
      history.replaceState(null, '', location.pathname);
      const order = orders.find(o => o.protocol === asked);
      if (order) repeat(order);
      else $('message').after(el('p', {className: 'warning', role: 'alert', id: 'again-trouble',
        textContent: 'Este pedido é antigo demais para repetir daqui. Monte um novo.'}));
    } else if (wanted) {
      history.replaceState(null, '', location.pathname);
      if (/^[a-z0-9-]{1,40}$/.test(wanted)) shop.pick(wanted, model && /^[a-z0-9-]{1,40}$/.test(model) ? model : undefined);
    } else if (back === 'cart') {
      shop.toCart();
    } else if (back && productsOf(menu.document).some(t => t.id === back && isDrawn(t))) {
      shop.resume(back);
    } else if (first && !others.length && first.presets?.length) {
      shop.pick(first.id); // a shop of one product with suggestions starts on the choice
    }
  } catch (e) {
    stop((e as Error).message);
  }
}

void open();
