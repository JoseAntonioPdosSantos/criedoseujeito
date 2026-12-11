// The customer's page: six free steps around one configuration, ending in an
// order.
import {blank, clampQuantity, describe, find, options, restore, selection, sized, tierCount, TIER_NAMES, visual, type State} from './state';
import {kgText, minFor, tiersFor, tiersText} from './sizing';
import {pricer, type Pricing} from './pricing';
import {createShop} from './shop';
import {lines, loadLines, onlyCake, setLines, words} from './extras';
import {createHelper} from './helper';
import {advise, perGuest} from './portion';
import {createStage} from './stage';
import {layout, MANY, type ListGroup} from './steps';
import {$, brl, el} from './dom';
import {agendaLoader, calendar, longDay, timeRange, type Agenda} from './agenda';
import {discard, MAX as MAX_PHOTOS, upload, type Picture} from './photos';
import {myOrders, send, STATUS, type Contact, type SentOrder} from './order';
import {COLORS, type Mode} from './render/shared';
import type {Catalog, Customer, Group, Option, Quote} from './types';

const ALLERGENS: Record<string, string> = {gluten: 'glúten', leite: 'leite', lactose: 'lactose', ovos: 'ovos', soja: 'soja',
  amendoim: 'amendoim', castanhas: 'castanhas e nozes', peixes: 'peixes', crustaceos: 'crustáceos', latex: 'látex'};
const slug = location.pathname.split('/')[1];
let popular = new Set<string>(); // options this shop's customers choose most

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
    $('shop').textContent = customer.shopName;
    document.title = `Monte seu bolo · ${customer.shopName}`;
    if (customer.instagramUrl) {
      const link = $<HTMLAnchorElement>('instagram');
      link.href = customer.instagramUrl;
      link.textContent = customer.instagramLabel || 'Instagram';
      link.append(el('span', {className: 'sr', textContent: ' (abre em nova aba)'}));
      link.hidden = false;
    }
    const menu: { version: number; document: Catalog; popular?: string[] } = await json('/api/v1/public/catalog');
    popular = new Set(menu.popular || []);
    const orders = await myOrders();
    loadLines(slug, menu.version, menu.document);
    if (onlyCake(menu.document)) {
      $('message').textContent = customer.name ? `Olá, ${customer.name}! Vamos montar seu bolo.` : 'Olá! Vamos montar seu bolo.';
      builder(menu.version, menu.document, customer.name || '', orders);
      return;
    }
    // More than the festive cake: a menu of the shop's products comes first.
    document.title = `Faça seu pedido · ${customer.shopName}`;
    $('message').textContent = customer.name ? `Olá, ${customer.name}!` : 'Olá!';
    let cake: ReturnType<typeof builder> | undefined;
    const shop = createShop({
      version: menu.version, doc: menu.document, name: customer.name || '', orders,
      openCake() {
        shop.hide();
        $('menu-bar').hidden = false;
        cake ? cake.refresh() : (cake = builder(menu.version, menu.document, customer.name || '', orders));
        $('app').hidden = false;
        scrollTo({top: 0, behavior: 'auto'});
      },
      cakeNote: () => cakeNote(menu.document),
      stale: () => location.reload(),
      gone: () => stop('LINK_UNAVAILABLE'),
    });
    $('to-menu').onclick = () => { $('app').hidden = true; $('menu-bar').hidden = true; shop.show(); shop.refresh(); scrollTo({top: 0, behavior: 'auto'}); };
    shop.show();
  } catch (e) {
    stop((e as Error).message);
  }
}

// What is known of a festive cake already begun in this visit.
function cakeNote(doc: Catalog): string {
  try {
    const saved = JSON.parse(sessionStorage.getItem(`cake.v7:${slug}`) || 'null');
    if (saved && saved.weightG > 0 && saved.tierCount > 0) return `Bolo em andamento: ${kgText(saved.weightG)}, ${tiersText(saved.tierCount)}.`;
  } catch { /* nothing kept */ }
  return '';
}

function builder(version: number, doc: Catalog, name: string, orders: SentOrder[]) {
  const key = `cake.v7:${slug}`;
  let saved: string | null = null;
  try { saved = sessionStorage.getItem(key); } catch { /* private mode */ }
  // Which pages there are depends on how long this shop's lists are.
  const pages = layout(g => options(doc, g).length);
  const pageKind = (kind: string) => pages.findIndex(p => p.kind === kind);
  const pageOf = (group: ListGroup) => Math.max(0, pages.findIndex(p => p.groups.includes(group)));
  const [SIZE, DECORATION, DATE, REVIEW] = [pageKind('size'), pageKind('decoration'), pageKind('date'), pageKind('review')];
  const cutView = (step: number) => pages[step].groups.some(g => g === 'sponge' || g === 'filling');
  let state: State = restore(saved, version, doc);
  state.step = Math.min(state.step, pages.length - 1);
  let view: Mode = cutView(state.step) ? 'cut' : 'whole';
  let pricing: Pricing = {status: 'loading'};
  let asked = '';
  let agenda: Agenda = {status: 'loading'};
  let month = '';
  // Personal data stays in memory only: nothing of it is kept in the browser.
  const contact: Contact = {name, address: '', cakeMessage: '', notes: '', accepted: false};
  let accepted = ''; // the cake that was accepted
  let trouble = ''; // why the last attempt to send failed
  let sending = false;
  let pictures: Picture[] = []; // sent to the server, waiting for the order
  let uploading = 0;
  let photoTrouble = '';
  let sent: SentOrder | undefined;

  const box = $('viewport');
  const stage = createStage(box, document.getElementById('cake') as unknown as SVGSVGElement, {
    change(kind, can3d) {
      $('toggle3d').hidden = !can3d;
      $('toggle3d').setAttribute('aria-pressed', String(kind === '3d'));
      for (const id of ['left', 'right', 'reset', 'closer', 'farther']) $(id).hidden = kind !== '3d';
    },
    tap: () => { if (!$<HTMLDialogElement>('viewer').open) enlarge(); },
  });

  const price = pricer(
    next => { pricing = next; paintPrice(); },
    () => location.reload(),
    () => stop('LINK_UNAVAILABLE'),
  );

  const dates = agendaLoader(
    next => {
      agenda = next;
      if (state.step === DATE || state.step === REVIEW) refresh();
      paintSteps();
    },
    () => stop('LINK_UNAVAILABLE'),
  );

  // True while the wanted date is known to take this cake.
  const dateFits = () => agenda.status === 'ok' && agenda.days.includes(state.day) && agenda.windows.includes(state.window);

  // The cake and whatever else is in the order, as the server prices them.
  const wholeOrder = () => ({...selection(doc, state), extras: lines()});

  function askPrice(again = false) {
    const body = wholeOrder();
    const signature = JSON.stringify(body);
    if (signature === asked && !again) return;
    asked = signature;
    // The server needs at least these two to price anything.
    if (!sized(state)) return price.idle('Escolha o tamanho para começar');
    if (!state.shape) return price.idle('Agora escolha o formato');
    price.ask(body, version);
  }

  function paintCake() {
    stage.show(visual(doc, state), view);
    box.setAttribute('aria-label', describe(doc, state, view));
    for (const radio of document.querySelectorAll<HTMLInputElement>('input[name=view]')) {
      radio.checked = radio.value === view;
      radio.disabled = !sized(state);
    }
    $<HTMLButtonElement>('enlarge').disabled = !sized(state);
  }

  // Repaints the step and keeps the focus where the person was.
  function refresh() {
    const focused = document.activeElement?.id;
    paintPanel();
    if (focused) $(focused)?.focus({preventScroll: true});
  }

  // Applies a change.
  function change(apply: () => void) {
    apply();
    try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* nothing to keep */ }
    paintSteps();
    refresh();
    paintCake();
    askPrice();
    dates.ask(selection(doc, state), false, lines());
  }

  function go(step: number) {
    change(() => {
      state.step = step;
      view = cutView(step) ? 'cut' : 'whole';
    });
    const heading = $('step-title');
    heading.focus({preventScroll: true});
    const top = $('builder').getBoundingClientRect().top - $('preview').getBoundingClientRect().height - 8;
    if (top < 0) scrollBy({top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }

  const complete = (step: number): boolean => {
    const page = pages[step];
    const tiers = state.tiers.slice(0, tierCount(doc, state));
    const done: Record<ListGroup, boolean> = {
      sponge: tiers.length > 0 && tiers.every(t => !!t.spongeId),
      filling: tiers.length > 0 && tiers.every(t => t.fillingIds.length > 0),
      frosting: !!state.frostingId, color: !!state.colorId, finish: !!state.finishId,
    };
    if (page.kind === 'list') return page.groups.every(g => done[g]);
    return {size: !!sized(state) && !!state.shape, decoration: state.decorations.length > 0, date: dateFits(), review: false}[page.kind];
  };

  function paintSteps() {
    $('app').dataset.step = String(state.step);
    $('app').dataset.list = pages[state.step].kind === 'list' ? '1' : '';
    $('app').dataset.sent = sent ? '1' : '';
    $('steps').replaceChildren(...pages.map(({name}, i) => {
      const button = el('button', {type: 'button', id: `step-${i}`, onclick: () => go(i)},
        el('span', {className: 'number', textContent: complete(i) ? '✓' : String(i + 1)}), el('span', {textContent: name}));
      if (i === state.step) button.setAttribute('aria-current', 'step');
      if (complete(i)) button.append(el('span', {className: 'sr', textContent: ' (feito)'}));
      return el('li', {}, button);
    }));
    $<HTMLButtonElement>('back').hidden = state.step === 0;
    const last = state.step === pages.length - 1, next = $<HTMLButtonElement>('next');
    next.textContent = sending ? 'Enviando…' : last ? 'Enviar pedido' : 'Continuar';
    next.disabled = sending;
    $('steps').parentElement!.hidden = !!sent;
    document.querySelector<HTMLElement>('.bar')!.hidden = !!sent;
  }

  interface Choice { value: string; name: string; note?: string; swatch?: string; checked: boolean; disabled?: boolean; category?: string; popular?: boolean; }

  // Long lists get a search box and a line with what is chosen, so nobody scrolls to find it.
  const searches = new Map<string, string>();
  const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const shelf = new Map<string, string>();
  const ALL = '', TOP = '★';

  function choices(title: string, name: string, multiple: boolean, given: Choice[], pick: (value: string, on: boolean) => void, hint = '') {
    const many = given.length > MANY;
    // The most chosen come first (up to 6), marked; the rest keep the shop's order.
    const top = many ? given.filter(i => i.popular).slice(0, 6) : [];
    const items = many ? [...top, ...given.filter(i => !top.includes(i))] : given;
    const labels = items.map(item => {
      const input = el('input', {type: multiple ? 'checkbox' : 'radio', name, value: item.value, id: `${name}-${item.value}`,
        checked: item.checked, disabled: !!item.disabled});
      input.onchange = () => change(() => pick(item.value, input.checked));
      const label = el('label', {className: 'option'}, input);
      if (item.swatch) {
        const dot = el('span', {className: 'swatch'});
        dot.style.background = item.swatch;
        label.append(dot);
      }
      const note = [top.includes(item) ? '★ mais pedida' : '', item.note || ''].filter(Boolean).join(' · ');
      label.append(el('span', {className: 'name'}, item.name, ...(note ? [el('small', {textContent: note})] : [])));
      return label;
    });
    const set = el('fieldset', {}, el('legend', {textContent: title}));
    if (many) {
      const chosen = items.filter(i => i.checked).map(i => i.name);
      const none = el('p', {className: 'none-found', textContent: 'Nada encontrado. Tente outra palavra.', hidden: true});
      const search = el('input', {type: 'search', className: 'search', placeholder: `Buscar entre ${items.length}…`, value: searches.get(name) || ''});
      search.setAttribute('aria-label', `Buscar: ${title}`);
      const cats = [...new Set(items.map(i => i.category).filter((c): c is string => !!c))];
      const chips: [string, string][] = [[ALL, 'Todas'], ...(top.length ? [[TOP, '★ Mais pedidas'] as [string, string]] : []),
        ...(cats.length > 1 ? cats.map(c => [c, c] as [string, string]) : [])];
      const bar = el('div', {className: 'chips', role: 'group'});
      bar.setAttribute('aria-label', `Filtrar: ${title}`);
      const filter = () => {
        const q = fold(search.value.trim()), pick_ = shelf.get(name) || ALL;
        searches.set(name, search.value);
        let shown = 0;
        items.forEach((item, i) => {
          const inShelf = pick_ === ALL || (pick_ === TOP ? top.includes(item) : item.category === pick_);
          const hit = item.checked || (inShelf && (!q || fold(item.name).includes(q)));
          labels[i].hidden = !hit;
          if (hit) shown++;
        });
        none.hidden = shown > 0;
        for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', String((b.dataset.shelf || ALL) === pick_));
      };
      for (const [value, text] of chips.length > 1 ? chips : []) {
        const b = el('button', {type: 'button', className: 'chip', textContent: text});
        b.dataset.shelf = value;
        b.onclick = () => { shelf.set(name, value); filter(); };
        bar.append(b);
      }
      search.oninput = filter;
      set.append(el('p', {className: 'chosen-line', role: 'status', textContent: chosen.length ? `Escolhida${chosen.length > 1 ? 's' : ''}: ${chosen.join(', ')}` : 'Nenhuma escolhida ainda.'}), search);
      if (bar.childElementCount) set.append(bar);
      set.append(el('div', {className: 'options many'}, ...labels), none);
      filter();
    } else {
      set.append(el('div', {className: 'options'}, ...labels));
    }
    if (hint) set.append(el('p', {className: 'hint', textContent: hint}));
    return set;
  }

  const note = (o: Option) => (o.charge === 'on_request' ? 'sob consulta' : '');
  const swatch = (group: 'sponge' | 'filling' | 'color', o: Option) => COLORS[group][o.look] || COLORS[group].generic;
  const single = (title: string, group: Group, current: string, pick: (id: string) => void) =>
    choices(title, group, false, options(doc, group).map(o => ({
      value: o.id, name: o.name, note: note(o), checked: o.id === current, category: o.category, popular: popular.has(o.id),
      swatch: group === 'sponge' || group === 'color' ? swatch(group, o) : undefined,
    })), pick);

  // Flavours of the tier being edited, or of every tier in single-flavour shops.
  const edit = (apply: (t: State['tiers'][number]) => void) =>
    (doc.singleFlavor ? state.tiers : [state.tiers[state.editing]]).forEach(apply);

  function receiving() {
    if (!doc.zones?.length) return [];
    return [choices('Como receber', 'zone', false, [
      {value: '-', name: 'Vou retirar', checked: state.zoneId === '-'},
      ...doc.zones.map(z => ({value: z.id, name: 'Entrega: ' + z.name, checked: z.id === state.zoneId})),
    ], id => { state.zoneId = id; })];
  }

  function pastOrders() {
    if (!orders.length) return [];
    return [el('details', {className: 'orders'}, el('summary', {textContent: `Seus pedidos (${orders.length})`}),
      el('ul', {className: 'lines'}, ...orders.map(o => el('li', {},
        el('span', {textContent: `${o.protocol} · ${longDay(o.day)}` + (o.note ? ` — ${o.note}` : '')}),
        el('span', {textContent: STATUS[o.status] || o.status})))))];
  }

  function dateStep() {
    const parts: HTMLElement[] = [...receiving()];
    if (trouble) parts.unshift(el('p', {className: 'warning', role: 'alert', textContent: trouble}));
    if (agenda.status === 'loading') parts.push(el('p', {className: 'hint', textContent: 'Consultando a agenda…'}));
    else if (agenda.status === 'error') {
      parts.push(el('p', {textContent: 'Não foi possível consultar a agenda.'}),
        el('button', {type: 'button', className: 'link', textContent: 'Tentar de novo',
          onclick: () => dates.ask(selection(doc, state), true, lines())}));
    } else if (!agenda.open) {
      parts.push(el('p', {className: 'notice', textContent: 'Esta confeitaria ainda não recebe pedidos por aqui. Fale com ela pelo WhatsApp.'}));
    } else if (!agenda.days.length) {
      parts.push(el('p', {textContent: 'Não há datas livres para este bolo. Fale com a confeitaria ou escolha um tamanho menor.'}));
    } else {
      if (state.day && !agenda.days.includes(state.day)) {
        parts.push(el('p', {className: 'warning', textContent: `${longDay(state.day)} não está disponível para este bolo. Escolha outro dia.`}));
      }
      parts.push(
        calendar(agenda.days, state.day, month,
          day => change(() => { state.day = day; trouble = ''; }),
          to => { month = to; refresh(); }),
        choices('Horário', 'window', false, agenda.windows.map(w => ({value: w, name: timeRange(w), checked: w === state.window})),
          w => { state.window = w; trouble = ''; }),
        el('p', {className: 'hint', textContent: 'A data só fica reservada quando você envia o pedido.'}));
    }
    return parts;
  }

  // The weight moves by the step the shop sets, inside its limits. Choosing a
  // number of tiers heavier than the weight raises the weight, and says so.
  let sizeNotice = '';
  const floor = () => minFor(doc, state.tierCount);
  function setWeight(grams: number) {
    state.weightG = Math.max(floor(), Math.min(doc.sizing.maxG, grams));
    sizeNotice = '';
  }
  function setTiers(count: number) {
    state.tierCount = count;
    sizeNotice = '';
    if (state.weightG && state.weightG < floor()) {
      state.weightG = floor();
      sizeNotice = `Para ${tiersText(count)} o mínimo é ${kgText(floor())}: ajustamos o peso.`;
    }
    defaultShape();
  }
  // Round is the usual shape: picking a size starts with it, still changeable.
  function defaultShape() {
    if (!state.shape && doc.shapes.includes('round')) state.shape = 'round';
  }
  // From the calculator: the weight, and one tier if none was chosen yet.
  function useWeight(grams: number) {
    if (!state.tierCount) state.tierCount = tiersFor(doc, grams);
    state.weightG = Math.max(minFor(doc, state.tierCount), grams);
    sizeNotice = '';
    defaultShape();
  }

  const peopleAt = (grams: number) => Math.floor(grams / perGuest(state.plan, doc.portion));

  // Said under the weight; it follows the calculator without redrawing the step.
  function weightHint() {
    const advice = advise(state.plan, doc.sizing, doc.portion);
    const parts = [`De ${kgText(floor())} a ${kgText(doc.sizing.maxG)}, de ${kgText(doc.sizing.stepG)} em ${kgText(doc.sizing.stepG)}.`];
    if (state.weightG && state.plan.guests) {
      parts.push(`${kgText(state.weightG)} serve cerca de ${peopleAt(state.weightG)} pessoas.`);
      if (advice && !advice.over && advice.weightG === state.weightG) parts.push('É o que a calculadora sugeriu.');
    } else if (state.weightG) {
      parts.push(`Serve cerca de ${Math.floor(state.weightG / doc.portion.sliceG)} fatias.`);
    }
    return parts.join(' ');
  }
  function markWeight() {
    const hint = document.getElementById('weight-hint');
    if (hint) hint.textContent = weightHint();
  }

  // Built once: it updates itself in place so its animation is not restarted.
  const helper = createHelper(doc.sizing, doc.portion, () => state.plan,
    () => { try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* nothing to keep */ } markWeight(); },
    grams => change(() => useWeight(grams)), () => state.weightG);

  function weightField() {
    const {stepG, maxG} = doc.sizing;
    const less = el('button', {type: 'button', id: 'weight-less', textContent: '−', ariaLabel: 'Meio quilo a menos',
      disabled: !state.weightG || state.weightG - stepG < floor(), onclick: () => change(() => setWeight(state.weightG - stepG))});
    const more = el('button', {type: 'button', id: 'weight-more', textContent: '+', ariaLabel: 'Meio quilo a mais',
      disabled: state.weightG >= maxG, onclick: () => change(() => setWeight(state.weightG ? state.weightG + stepG : floor()))});
    less.ariaLabel = `${kgText(stepG)} a menos`;
    more.ariaLabel = `${kgText(stepG)} a mais`;
    const shown = el('output', {id: 'weight', textContent: state.weightG ? kgText(state.weightG) : 'Escolha'});
    shown.setAttribute('aria-live', 'polite');
    return el('fieldset', {className: 'weight'}, el('legend', {textContent: 'Quantos quilos?'}),
      el('div', {className: 'stepper'}, less, shown, more),
      el('p', {className: 'hint', id: 'weight-hint', textContent: weightHint()}),
      ...(sizeNotice ? [el('p', {className: 'warning', textContent: sizeNotice})] : []));
  }

  function sizeStep() {
    helper.update();
    return [
      ...pastOrders(),
      helper.node,
      weightField(),
      choices('Quantos andares?', 'tiers', false, doc.sizing.tiers.map(r => ({
        value: String(r.count), name: tiersText(r.count),
        note: minFor(doc, r.count) > doc.sizing.minG ? `a partir de ${kgText(minFor(doc, r.count))}` : '',
        checked: r.count === state.tierCount,
      })), n => setTiers(Number(n))),
      choices('Formato', 'shape', false, doc.shapes.map(s => ({
        value: s, name: s === 'round' ? 'Redondo' : 'Quadrado', checked: s === state.shape,
      })), s => { state.shape = s; }),
    ];
  }

  // A list page: the tier tabs once, then each group of the page.
  function tierTabs(n: number, parts: HTMLElement[]) {
    const names = TIER_NAMES(n);
    if (n > 1 && !doc.singleFlavor) {
      const tabs = choices('Qual andar?', 'tier', false, names.map((name, i) => ({
        value: String(i), name: name + (state.tiers[i].spongeId && state.tiers[i].fillingIds.length ? ' ✓' : ''), checked: i === state.editing,
      })), i => { state.editing = Number(i); });
      tabs.className = 'tabs';
      parts.push(tabs);
    }
    return n > 1 && !doc.singleFlavor ? ` — ${names[state.editing].toLowerCase()}` : '';
  }

  function groupView(group: ListGroup, suffix: string): HTMLElement {
    const tier = state.tiers[state.editing];
    switch (group) {
      case 'sponge': return single('Massa' + suffix, 'sponge', tier.spongeId, id => edit(t => { t.spongeId = id; }));
      case 'filling': {
        const full = doc.maxFillings > 1 && tier.fillingIds.length >= doc.maxFillings;
        return choices('Recheio' + suffix + (doc.maxFillings > 1 ? ' (até 2)' : ''), 'filling', doc.maxFillings > 1,
          options(doc, 'filling').map(o => ({
            value: o.id, name: o.name, note: note(o), swatch: swatch('filling', o), category: o.category, popular: popular.has(o.id),
            checked: tier.fillingIds.includes(o.id), disabled: full && !tier.fillingIds.includes(o.id),
          })), (id, on) => {
            const next = doc.maxFillings === 1 ? [id] : on ? [...tier.fillingIds, id] : tier.fillingIds.filter(x => x !== id);
            edit(t => { t.fillingIds = [...next]; });
          }, full ? `Máximo de ${doc.maxFillings} recheios: desmarque um para trocar.` : '');
      }
      case 'frosting': return single('Cobertura', 'frosting', state.frostingId, id => { state.frostingId = id; });
      case 'color': {
        const colors = single('Cor (opcional)', 'color', state.colorId, id => { state.colorId = id; });
        if (state.colorId) {
          colors.append(el('button', {type: 'button', className: 'link', id: 'no-color', textContent: 'Tirar a cor',
            onclick: () => change(() => { state.colorId = ''; })}));
        }
        return colors;
      }
      case 'finish': return single('Acabamento', 'finish', state.finishId, id => { state.finishId = id; });
    }
  }

  function listStep(groups: ListGroup[]) {
    const parts: HTMLElement[] = [];
    let suffix = '';
    if (groups.some(g => g === 'sponge' || g === 'filling')) {
      const n = tierCount(doc, state);
      if (!n) return [needSize()];
      state.editing = Math.max(0, Math.min(state.editing, n - 1));
      suffix = tierTabs(n, parts);
    }
    return [...parts, ...groups.map(g => groupView(g, suffix))];
  }

  function decorationStep() {
    if (!options(doc, 'decoration').length || !doc.maxDecorations) {
      return [el('p', {textContent: 'Esta confeitaria não oferece decorações à parte.'})];
    }
    const chosen = (id: string) => state.decorations.some(d => d.id === id);
    const full = state.decorations.length >= doc.maxDecorations;
    const parts: HTMLElement[] = [choices(`Decoração (opcional, até ${doc.maxDecorations})`, 'decoration', true,
      options(doc, 'decoration').map(o => ({value: o.id, name: o.name, note: note(o), checked: chosen(o.id), disabled: full && !chosen(o.id)})),
      (id, on) => {
        state.decorations = on
          ? [...state.decorations, {id, quantity: Math.max(1, find(doc, 'decoration', id)!.included || 1)}]
          : state.decorations.filter(d => d.id !== id);
      }, full ? `Máximo de ${doc.maxDecorations}: desmarque uma para trocar.` : '')];
    for (const item of state.decorations) {
      const o = find(doc, 'decoration', item.id)!;
      if (o.charge !== 'per_unit') continue;
      parts.push(el('label', {className: 'quantity'}, `Quantidade de ${o.name}`, el('input', {
        type: 'number', id: `quantity-${o.id}`, min: '1', max: String(o.maxQuantity), value: String(item.quantity), inputMode: 'numeric',
        onchange: (e: Event) => change(() => { item.quantity = clampQuantity(o, (e.target as HTMLInputElement).value); }),
      })));
    }
    return parts;
  }

  const needSize = () => el('p', {}, 'Primeiro escolha o tamanho. ',
    el('button', {type: 'button', className: 'link', textContent: 'Ir para o tamanho', onclick: () => go(SIZE)}));

  function reviewStep() {
    const names = (group: Group, ids: string[]) => ids.map(id => find(doc, group, id)?.name).filter(Boolean).join(' e ');
    const tiers = state.tiers.slice(0, tierCount(doc, state)), titles = TIER_NAMES(tiers.length || 1);
    const zone = doc.zones?.find(z => z.id === state.zoneId);
    const rows: [string, string, number][] = [
      ['Data', state.day && state.window ? `${longDay(state.day)}, ${timeRange(state.window)}` : '', DATE],
      ['Receber', zone ? 'Entrega: ' + zone.name : 'Vou retirar', DATE],
      ['Tamanho', [sized(state) ? `${kgText(state.weightG)}, ${tiersText(state.tierCount)}` : '', {round: 'redondo', square: 'quadrado'}[state.shape as 'round']].filter(Boolean).join(', '), SIZE],
      ...tiers.map((t, i): [string, string, number] => [tiers.length > 1 ? `Andar ${titles[i].toLowerCase()}` : 'Sabor',
        [names('sponge', [t.spongeId]), names('filling', t.fillingIds)].filter(Boolean).join(' com '), pageOf('sponge')]),
      ['Cobertura', names('frosting', [state.frostingId]), pageOf('frosting')],
      ...(options(doc, 'color').length ? [['Cor', names('color', [state.colorId]) || 'Sem cor', pageOf('color')] as [string, string, number]] : []),
      ['Acabamento', names('finish', [state.finishId]), pageOf('finish')],
      ['Decoração', state.decorations.map(d => find(doc, 'decoration', d.id)!.name + (d.quantity > 1 ? ` × ${d.quantity}` : '')).join(', ') || 'Nenhuma', DECORATION],
    ];
    const summary = el('dl', {className: 'summary'}, ...rows.flatMap(([term, value, step]) => [
      el('dt', {textContent: term}),
      el('dd', {}, el('span', {textContent: value || 'A escolher'}),
        el('button', {type: 'button', className: 'link', onclick: () => go(step)}, 'Alterar', el('span', {className: 'sr', textContent: ` ${term}`}))),
    ]));
    const also = lines().length ? [el('h3', {textContent: 'Também no seu pedido'}),
      el('ul', {className: 'cart-lines'}, ...lines().map(l => { const w = words(doc, l);
        return el('li', {className: 'cart-line'}, el('div', {}, el('strong', {textContent: w.title}), el('small', {textContent: w.detail}))); })),
      el('button', {type: 'button', className: 'link', id: 'change-products', textContent: 'Alterar os outros produtos', onclick: () => $('to-menu').click()})] : [];
    return [summary, ...also, el('div', {id: 'quote'}), ...checkout(),
      el('button', {type: 'button', className: 'link', textContent: 'Começar de novo',
        onclick: () => change(() => { state = blank(version); view = 'whole'; trouble = ''; })})];
  }

  // What is still missing before the order can go.
  function missing(): string[] {
    const quote = current();
    return [
      agenda.status === 'ok' && !agenda.open ? 'a confeitaria ainda não abriu a agenda de pedidos' : !dateFits() ? 'a data e o horário' : '',
      !quote ? (sized(state) && state.shape ? 'o preço' : 'o tamanho e o formato') : quote.missing.join(', '),
      uploading ? 'esperar o envio das fotos' : '',
      !contact.name.trim() ? 'seu nome' : '',
      state.zoneId !== '-' && !contact.address.trim() ? 'o endereço de entrega' : '',
      accepted !== JSON.stringify(wholeOrder()) ? 'marcar que leu o valor e os alergênicos' : '',
    ].filter(Boolean);
  }

  function field(id: keyof Contact, label: string, max: number, props: Record<string, unknown> = {}) {
    const input = el(max > 100 ? 'textarea' : 'input', {id: `contact-${id}`, value: contact[id] as string, maxLength: max, ...props});
    input.oninput = () => { (contact as any)[id] = input.value; };
    return el('label', {className: 'field'}, label, input);
  }

  async function addPhotos(files: File[]) {
    const room = MAX_PHOTOS - pictures.length - uploading;
    photoTrouble = files.length > room ? `No máximo ${MAX_PHOTOS} fotos por pedido.` : '';
    for (const file of files.slice(0, room)) {
      uploading++;
      refresh();
      const result = await upload(file);
      uploading--;
      if (result.ok) pictures.push(result.picture); else photoTrouble = result.message;
      refresh();
    }
    refresh();
  }

  // One input for the whole visit: repainting the panel while the phone's
  // picker is open must not lose the choice.
  const photoInput = el('input', {type: 'file', id: 'photo-input', accept: 'image/*', multiple: true, hidden: true,
    onchange: () => { const files = [...(photoInput.files || [])]; photoInput.value = ''; void addPhotos(files); }});

  function photoSection(): HTMLElement[] {
    const full = pictures.length + uploading >= MAX_PHOTOS;
    return [
      el('fieldset', {className: 'photos-field'}, el('legend', {textContent: 'Foto de referência (opcional)'}),
        el('p', {className: 'hint', textContent: `Até ${MAX_PHOTOS} fotos do bolo que você imagina. Servem de inspiração: o bolo final pode variar.`}),
        el('ul', {className: 'thumbs'}, ...pictures.map((p, i) => el('li', {},
          p.preview ? el('img', {src: p.preview, alt: `Foto de referência ${i + 1}`, width: 72, height: 72}) : el('span', {textContent: `Foto ${i + 1}`}),
          el('button', {type: 'button', className: 'link', onclick: () => { void discard(p.id); pictures = pictures.filter(x => x !== p); photoTrouble = ''; refresh(); }},
            'Remover', el('span', {className: 'sr', textContent: ` foto ${i + 1}`}))))),
        photoInput,
        el('button', {type: 'button', id: 'photo-add', disabled: full, textContent: uploading ? 'Enviando foto…' : 'Adicionar foto',
          onclick: () => photoInput.click()}),
        el('p', {className: 'warning', role: 'alert', textContent: photoTrouble})),
    ];
  }

  function checkout(): HTMLElement[] {
    const cake = JSON.stringify(wholeOrder());
    const check = el('input', {type: 'checkbox', id: 'accept', checked: accepted === cake,
      onchange: () => { accepted = check.checked ? cake : ''; }});
    if (agenda.status === 'ok' && !agenda.open) {
      return [el('p', {className: 'notice', textContent: 'Esta confeitaria ainda não recebe pedidos por aqui. Fale com ela pelo WhatsApp.'}),
        el('p', {id: 'trouble', className: 'warning', role: 'alert', textContent: trouble})];
    }
    return [
      el('h3', {textContent: 'Seu pedido'}),
      field('name', 'Seu nome', 80, {autocomplete: 'name'}),
      ...(state.zoneId !== '-' ? [field('address', 'Endereço de entrega', 300, {autocomplete: 'street-address'})] : []),
      field('cakeMessage', 'Frase no bolo (opcional)', 60),
      field('notes', 'Observações (opcional)', 500),
      ...photoSection(),
      el('p', {className: 'hint', textContent: 'Tem alergia ou restrição? Fale direto com a confeiteira antes de pedir.'}),
      el('label', {className: 'option accept'}, check, el('span', {textContent: 'Li o resumo, o valor e os alergênicos deste bolo.'})),
      el('p', {id: 'trouble', className: 'warning', role: 'alert', textContent: trouble}),
      el('p', {className: 'notice', textContent: 'Sem pagamento agora. O pedido só vale depois que a confeitaria confirmar.'}),
    ];
  }

  async function submit() {
    const left = missing(), quote = current();
    if (left.length || !quote) {
      trouble = `Falta: ${left.join('; ')}.`;
      refresh();
      return document.getElementById('trouble')?.scrollIntoView({block: 'center', behavior: 'auto'});
    }
    sending = true;
    trouble = '';
    paintSteps();
    refresh();
    const outcome = await send({
      selection: selection(doc, state), extras: lines(), catalogVersion: version, day: state.day, window: state.window,
      name: contact.name, address: state.zoneId === '-' ? '' : contact.address, cakeMessage: contact.cakeMessage, notes: contact.notes,
      totalCents: quote.totalCents, ceilingCents: quote.terms.ceilingCents, accepted: true,
      photoIds: pictures.map(p => p.id),
    });
    sending = false;
    paintSteps();
    if (outcome.ok) {
      sent = outcome.order;
      pictures = [];
      setLines([]);
      orders = [sent, ...orders.filter(o => o.protocol !== sent!.protocol)];
      try { sessionStorage.removeItem(key); } catch { /* nothing kept */ }
      paintSteps();
      paintPanel();
      // The page was scrolled down to the form: show the confirmation from its top.
      scrollTo({top: 0, behavior: 'auto'});
      $('step-title').focus({preventScroll: true});
      return;
    }
    trouble = outcome.message;
    if (outcome.code === 'VALIDATION_ERROR' && /foto/i.test(outcome.message)) pictures = []; // they are no longer on the server
    if (outcome.code === 'LINK_UNAVAILABLE') return stop(outcome.code);
    if (outcome.code === 'CATALOG_CHANGED') return location.reload();
    if (outcome.code === 'PRICE_CHANGED') askPrice(true);
    if (outcome.code !== 'SLOT_UNAVAILABLE') setTimeout(() => document.getElementById('trouble')?.scrollIntoView({block: 'center'}));
    if (outcome.code === 'SLOT_UNAVAILABLE') {
      dates.ask(selection(doc, state), true, lines());
      return go(DATE); // the reason shows there
    }
    refresh();
  }

  function doneScreen(order: SentOrder) {
    return [
      el('div', {className: 'success', role: 'status'},
        el('span', {className: 'tick', 'aria-hidden': 'true', textContent: '✓'}),
        el('p', {textContent: 'Recebemos o seu pedido. Guarde o número:'}),
        el('p', {className: 'number-label', textContent: 'Número do pedido'}),
        el('strong', {className: 'protocol', textContent: order.protocol})),
      el('p', {textContent: `Para ${longDay(order.day)}, ${timeRange(order.window)}.`}),
      el('p', {textContent: `Estimativa: ${brl(order.totalCents)}${order.partial ? ' + itens a calcular' : ''}.`}),
      el('p', {className: 'warning', textContent: 'Ainda não está confirmado. A confeitaria vai responder pelo WhatsApp.'}),
      el('button', {type: 'button', textContent: 'Montar outro bolo', onclick: () => {
        sent = undefined;
        accepted = '';
        change(() => { state = blank(version); view = 'whole'; });
        dates.ask(selection(doc, state), true, lines());
        scrollTo({top: 0, behavior: 'auto'});
      }}),
    ];
  }

  function paintPanel() {
    const page = pages[state.step];
    const content = sent ? doneScreen(sent) : page.kind === 'list' ? listStep(page.groups)
      : {size: sizeStep, decoration: decorationStep, date: dateStep, review: reviewStep}[page.kind]();
    const heading = page.kind === 'list' ? `Escolha ${page.groups.length > 1 ? 'as opções' : {sponge: 'a massa', filling: 'o recheio', frosting: 'a cobertura', color: 'a cor (opcional)', finish: 'o acabamento'}[page.groups[0]]}`
      : {size: 'Tamanho e formato', decoration: 'Decoração', date: 'Data e entrega', review: 'Revise e envie o pedido'}[page.kind];
    const title = el('h2', {id: 'step-title', tabIndex: -1, textContent: sent ? 'Pedido enviado com sucesso!' : heading});
    $('panel').replaceChildren(title, ...content);
    paintQuote();
  }

  function allergens(quote: Quote | undefined): HTMLElement[] {
    const title = el('h3', {textContent: 'Alergênicos'});
    if (!quote) {
      const why = pricing.status === 'loading' ? 'Atualizando a lista…'
        : pricing.status === 'error' ? 'Não foi possível confirmar os alergênicos deste bolo.'
        : 'A lista aparece depois que você escolher tamanho e formato.';
      return [title, el('p', {textContent: why})];
    }
    const a = quote.allergens;
    // The wording of the legal warning: capital letters, only what the shop declared.
    const list = (codes: string[]) => codes.map(code => (ALLERGENS[code] || code).toUpperCase()).join(', ').replace(/, ([^,]*)$/, ' E $1');
    const warning: string[] = [];
    if (a.contains.length) warning.push(`ALÉRGICOS: CONTÉM ${list(a.contains)}.`);
    if (a.mayContain.length) warning.push(`ALÉRGICOS: PODE CONTER ${list(a.mayContain)}.`);
    if (a.contains.includes('gluten')) warning.push('CONTÉM GLÚTEN.');
    if (a.contains.includes('lactose')) warning.push('CONTÉM LACTOSE.');
    const out = [title];
    if (warning.length) out.push(el('div', {className: 'allergen-warning', role: 'note'}, ...warning.map(w => el('p', {textContent: w}))));
    else if (quote.complete && !a.unknown) out.push(el('p', {textContent: 'A confeitaria não declarou alergênicos para este bolo. Isso não garante ausência de contaminação cruzada: se houver alergia, fale com a confeiteira.'}));
    if (a.unknown) out.push(el('p', {className: 'allergen-unknown', textContent: 'Alguns itens ainda estão sem informação de alergênicos. Pergunte à confeiteira antes de pedir.'}));
    if (!quote.complete) out.push(el('p', {textContent: 'A lista ainda está incompleta: termine as escolhas para ver todos os alergênicos.'}));
    out.push(el('p', {className: 'notice', textContent: quote.allergenNotice}));
    return out;
  }

  function breakdown(quote: Quote | undefined): HTMLElement[] {
    const title = el('h3', {textContent: 'O que compõe o preço'});
    if (!quote) return [title, el('p', {textContent: pricing.status === 'idle' ? pricing.next : pricing.status === 'loading' ? 'Calculando…' : 'Preço indisponível.'})];
    return [title,
      el('p', {textContent: `Cerca de ${(quote.weightG / 1000).toLocaleString('pt-BR')} kg, ${quote.servings} fatias. Pedir com ${quote.leadDays} dias de antecedência.`}),
      el('ul', {className: 'lines'}, ...quote.lines.map(l => el('li', {}, el('span', {textContent: l.label}),
        el('span', {textContent: l.amountCents == null ? 'a calcular' : brl(l.amountCents)})))),
      el('p', {textContent: quote.complete ? '' : `Falta escolher: ${quote.missing.join(', ')}.`}),
      el('p', {className: 'notice', textContent: quote.terms.text})];
  }

  const current = () => (pricing.status === 'fresh' ? pricing.quote : undefined);

  function paintQuote() {
    document.getElementById('quote')?.replaceChildren(...breakdown(current()), ...allergens(current()));
    const sheet = $<HTMLDialogElement>('sheet');
    if (sheet.open) $('sheet-body').replaceChildren(...(sheet.dataset.kind === 'price' ? breakdown : allergens)(current()));
  }

  function paintPrice() {
    const quote = current();
    let label = '', value = '';
    if (pricing.status === 'idle') value = pricing.next;
    else if (pricing.status === 'loading') value = 'Calculando…';
    else if (pricing.status === 'error') { label = pricing.message; value = 'Preço indisponível'; }
    else if (quote && !quote.complete) value = quote.missing.length > 2 ? `Faltam ${quote.missing.length} escolhas` : 'Falta ' + quote.missing.join(' e ');
    else if (quote) {
      label = quote.terms.mode === 'fixed' ? 'Valor' : 'Estimativa';
      value = brl(quote.totalCents) + (quote.partial ? ' + itens a calcular' : '');
    }
    $('price-label').textContent = label;
    $('price-value').textContent = value;
    $('price').dataset.status = pricing.status;
    $('retry').hidden = pricing.status !== 'error';
    paintQuote();
  }

  function sheet(kind: 'price' | 'allergens') {
    const dialog = $<HTMLDialogElement>('sheet');
    dialog.dataset.kind = kind;
    dialog.showModal();
    paintQuote();
  }

  function enlarge() {
    if (!sized(state)) return;
    const dialog = $<HTMLDialogElement>('viewer');
    $('viewer-body').append($('scene'));
    dialog.showModal();
    stage.setFull(true);
  }
  $<HTMLDialogElement>('viewer').addEventListener('close', () => {
    $('preview').prepend($('scene'));
    stage.setFull(false);
  });

  $('enlarge').onclick = enlarge;
  $('toggle3d').onclick = () => stage.toggle();
  $('left').onclick = () => stage.rotate(-Math.PI / 4);
  $('right').onclick = () => stage.rotate(Math.PI / 4);
  $('reset').onclick = () => stage.reset();
  $('closer').onclick = () => stage.zoom(1.25);
  $('farther').onclick = () => stage.zoom(.8);
  $('back').onclick = () => go(state.step - 1);
  $('next').onclick = () => (state.step === pages.length - 1 ? submit() : go(state.step + 1));
  $('price').onclick = () => sheet('price');
  $('allergens').onclick = () => sheet('allergens');
  $('retry').onclick = () => askPrice(true);
  for (const radio of document.querySelectorAll<HTMLInputElement>('input[name=view]')) {
    radio.onchange = () => { view = radio.value as Mode; paintCake(); };
  }

  $('app').hidden = false;
  paintSteps();
  paintPanel();
  stage.start();
  paintCake();
  askPrice();
  dates.ask(selection(doc, state), false, lines());
  return {
    // Back from the other products: what is in the order may have changed.
    refresh() { asked = ''; paintSteps(); refresh(); askPrice(true); dates.ask(selection(doc, state), true, lines()); },
  };
}

void open();
