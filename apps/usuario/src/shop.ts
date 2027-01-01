// The shop's menu: its products, one screen to configure each, and the order
// (cart) with date, contact and send. The server prices every line; nothing
// here calculates.
import {agendaLoader, calendar, longDay, orderWhen, windowChoices, type Agenda} from './agenda';
import {viewerZone} from './fuso';
import {allergenBlock} from './allergens';
import {family, isDrawn, visual} from './cake';
import {preview3d} from './preview';
import {blank, broken, clear, pending, productsOf, resize, sizeOf, slots, tiersOf, typeOf, type Config, type ConfiguredLine, type SizeMode} from './configured';
import {$, brl, el} from './dom';
import {haveAccount} from './signin';
import {lines, setLines, words, type ExtraLine} from './extras';
import {send, STATUS, type SentOrder} from './order';
import {simulatedMessage, simulationNote} from './simulated';
import {againNote, pastOrders, type Again} from './again';
import type {Availability} from './ready';
import {pricer, type Pricing} from './pricing';
import {createQuestions, stepper} from './questions';
import {presetsOf, startOf, startScreen} from './presets';
import type {Catalog, Preset, ProductType, Quote} from './types';

export interface ShopOptions {
  version: number; doc: Catalog; name: string; orders: SentOrder[];
  // A product with a drawing is a page of its own.
  openCake(id: string, from?: ConfiguredLine): void;
  begun(): {id: string; text: string}[]; // what is known of one being built
  repeat(order: SentOrder): void; // order an earlier order again
  ready?: (order: SentOrder) => Availability; // what a ready-made reservation can be today
  stale(): void; gone(): void;
  photos?: Record<string, string>; // the shop's photo of each product that has one
}
type Screen = 'menu' | 'start' | 'configured' | 'cart' | 'sent';

export function createShop(o: ShopOptions) {
  const {doc, version} = o;
  const root = $('home-panel');
  let screen: Screen = 'menu';
  let editing = -1; // index in the cart of the line being changed, or -1 for a new one
  let draft: ExtraLine | undefined; // the line being configured
  let starting: ProductType | undefined; // the product whose way of beginning is being chosen
  let orders = o.orders;
  let sent: SentOrder | undefined;
  let trouble = '';
  let sending = false;
  let pricing: Pricing = {status: 'idle', next: ''}; // of the screen's line
  let cartPricing: Pricing = {status: 'idle', next: ''};
  let agenda: Agenda = {status: 'loading'};
  let day = '', window_ = '', zoneId = '-', month = '';
  const contact = {name: o.name, address: '', notes: '', accepted: ''};
  let started: Again | undefined; // the earlier order this one began from

  const price = pricer(next => { pricing = next; paintPrice(); }, o.stale, o.gone);
  const cartPrice = pricer(next => { cartPricing = next; if (screen === 'cart') paint(); }, o.stale, o.gone);
  const dates = agendaLoader(next => { agenda = next; if (screen === 'cart') paint(); }, o.gone);

  const body = (extras: ExtraLine[]) => ({delivery: zoneId !== '-', zoneId: zoneId === '-' ? '' : zoneId, extras});
  const quoteOf = (p: Pricing): Quote | undefined => (p.status === 'fresh' ? p.quote : undefined);

  let mode: SizeMode | '' = ''; // by size or by the kilo, for the product on screen
  const fields = createQuestions({
    mode: () => mode,
    setMode: next => {
      mode = next;
      const line = draft as ConfiguredLine, t = typeOf(doc, line.productId)!, size = sizeOf(t)!;
      for (let i = 0; i < (size.repeat === 'tier' ? tiersOf(t, line.config) : 1); i++) line.config = clear(t, line.config, size, i);
      paint(); ask();
    },
    type: () => typeOf(doc, (draft as ConfiguredLine).productId)!, config: () => (draft as ConfiguredLine).config, none: 'radio',
    set: c => { (draft as ConfiguredLine).config = c; paint(); ask(); },
    typed: c => {
      const line = draft as ConfiguredLine, t = typeOf(doc, line.productId)!;
      line.config = c;
      preview3d(t.id, t.name, visual(t, c, true)); // the same element, redrawn with what was written
      ask();
    },
  });

  function askCart() {
    if (!lines().length) { cartPrice.idle('Seu pedido está vazio'); return; }
    cartPrice.ask(body(lines()), version);
    dates.ask(body(lines()), true);
  }

  function go(next: Screen) {
    if (next === 'configured' && screen !== 'configured') fields.reset();
    screen = next;
    trouble = '';
    paint();
    $('home').scrollIntoView({block: 'start'});
    $('home-title').focus({preventScroll: true});
  }

  // ---- shared pieces ----
  const radio = (name: string, entries: {value: string; name: string; note?: string}[], current: string, pick: (v: string) => void) =>
    el('div', {className: 'options'}, ...entries.map(e => {
      const input = el('input', {type: 'radio', name, value: e.value, id: `${name}-${e.value || 'none'}`, checked: e.value === current});
      input.onchange = () => pick(e.value);
      return el('label', {className: 'option'}, input,
        el('span', {className: 'name'}, e.name, ...(e.note ? [el('small', {textContent: e.note})] : [])));
    }));

  const allergens = (q: Quote | undefined) => (q ? allergenBlock(q.cart, true) : []);

  // ---- screens ----
  const back = (to: Screen, text: string) => el('button', {type: 'button', className: 'link back-link', textContent: `← ${text}`, onclick: () => go(to)});

  // Open one product: a drawn one is a page of its own, the others a screen here.
  function pick(t: ProductType, presetId?: string) {
    // A product with presets asks first how to begin: from scratch or from a suggestion.
    const preset = presetId ? presetsOf(t).find(p => p.id === presetId) : undefined;
    if (!preset && presetsOf(t).length) { starting = t; return go('start'); }
    begin(t, preset);
  }
  // The same builder either way; a preset only fills in the answers, as a copy.
  function begin(t: ProductType, preset?: Preset) {
    const from = preset ? startOf(doc, t, preset) : undefined;
    if (isDrawn(t)) return o.openCake(t.id, from);
    draft = from ?? blank(t); mode = ''; editing = -1; pricing = {status: 'idle', next: ''}; go('configured'); ask();
  }
  function startPage(): HTMLElement[] {
    const t = starting!;
    return startScreen(t, {photos: o.photos, scratch: () => begin(t), pick: p => begin(t, p), back: () => go('menu')});
  }

  function menu(): HTMLElement[] {
    const count = lines().length;
    const own = productsOf(doc).map(t => {
      const inCart = lines().filter(l => l.productId === t.id).length;
      const note = isDrawn(t) ? o.begun().find(b => b.id === t.id)?.text : inCart ? `${inCart} no seu pedido` : '';
      const photo = o.photos?.[t.id];
      return el('li', {}, el('button', {type: 'button', className: 'product', id: `product-${t.id}`, onclick: () => pick(t)},
        photo ? el('img', {className: 'product-photo', src: photo, alt: '', width: 80, height: 80, loading: 'lazy'})
          : el('img', {className: 'product-picture', src: `/assets/desenhos/${family(t)}.png`, alt: '', width: 72, height: 72}),
        el('span', {className: 'product-name', textContent: t.name}),
        ...(t.summary ? [el('span', {className: 'product-about', textContent: t.summary})] : []),
        ...(note ? [el('span', {className: 'product-note', textContent: note})] : []),
        el('span', {className: 'product-go', ariaHidden: 'true', textContent: 'Escolher →'})));
    });
    return [
      el('p', {className: 'lead', textContent: 'O que você quer pedir hoje? Você pode juntar vários produtos no mesmo pedido, para o mesmo dia.'}),
      el('ul', {className: 'products'}, ...own),
      ...(count ? [el('div', {className: 'cartbar'}, el('span', {textContent: `${count} ${count === 1 ? 'item' : 'itens'} no pedido`}),
        el('button', {type: 'button', className: 'primary', id: 'to-cart', textContent: 'Revisar e enviar', onclick: () => { askCart(); go('cart'); }}))] : []),
      ...pastOrders(orders, o.repeat, o.ready),
    ];
  }

  // The bottom of a configuring screen: what it costs and the way to add it.
  function paintPrice() {
    const box = document.getElementById('line-price');
    if (!box || !draft) return;
    const q = quoteOf(pricing), line = q?.cart.extras[0];
    const ready = !!line?.complete;
    box.dataset.status = pricing.status;
    $('line-total').textContent = pricing.status === 'loading' ? 'Calculando…' : pricing.status === 'error' ? 'Preço indisponível'
      : line ? (line.complete ? brl(line.totalCents) : `Falta ${line.missing.join(' e ')}`) : pricing.status === 'idle' ? pricing.next : '';
    const add = $<HTMLButtonElement>('add-line');
    add.disabled = !ready;
    $('line-allergens').replaceChildren(...(ready ? allergens(q) : []));
  }

  function ask() {
    if (!draft) return;
    const t = typeOf(doc, draft.productId), problem = t && broken(t, draft.config)[0];
    if (problem) price.idle(problem); else price.ask({extras: [draft]}, version);
    paintPrice();
  }

  function footer(): HTMLElement {
    return el('div', {className: 'cartbar sticky', id: 'line-price'},
      el('span', {}, el('small', {textContent: editing >= 0 ? 'Alterando este item' : 'Este item'}), el('strong', {id: 'line-total'})),
      el('button', {type: 'button', className: 'primary', id: 'add-line', disabled: true,
        textContent: editing >= 0 ? 'Salvar alteração' : 'Adicionar ao pedido', onclick: () => {
          if (!draft) return;
          const next = [...lines()];
          if (editing >= 0) next[editing] = draft; else next.push(draft);
          setLines(next);
          draft = undefined;
          askCart();
          go('menu');
          document.getElementById('status')?.replaceChildren();
        }}));
  }

  // A product without a drawing: every question still open, on one page.
  function configured(): HTMLElement[] {
    const line = draft as ConfiguredLine, found = typeOf(doc, line.productId);
    if (!found) return [back('menu', 'Voltar aos produtos'), el('p', {textContent: 'Este produto não está mais disponível.'})];
    const t: ProductType = found;
    const set = (c: Config) => { line.config = c; paint(); ask(); };
    const q = t.quantity, step = Math.max(1, q.step), min = Math.max(1, q.min);
    const c = line.config;
    const problems = broken(t, c), left = pending(t, c);
    return [
      back('menu', 'Voltar aos produtos'),
      preview3d(t.id, t.name, visual(t, c, true)),
      ...(t.summary ? [el('p', {className: 'hint', textContent: t.summary})] : []),
      ...(q.max > min ? [el('fieldset', {}, el('legend', {textContent: 'Quantidade'}),
        stepper('quantidade', c.quantity, () => set(resize(t, c, {quantity: c.quantity - step})), () => set(resize(t, c, {quantity: c.quantity + step})),
          c.quantity - step >= min, c.quantity + step <= q.max, undefined, step))] : []),
      ...(t.tiers && t.tiers.max > t.tiers.min ? [el('fieldset', {}, el('legend', {textContent: 'Andares'}),
        stepper('andares', c.tiers, () => set(resize(t, c, {tiers: c.tiers - 1})), () => set(resize(t, c, {tiers: c.tiers + 1})),
          c.tiers > t.tiers.min, c.tiers < t.tiers.max))] : []),
      ...slots(t, c).map(s => fields.block(s)),
      ...problems.map(p => el('p', {className: 'warning', role: 'alert', textContent: p})),
      ...(left.length && !problems.length ? [el('p', {className: 'hint', textContent: `Falta escolher: ${left.join(', ')}.`})] : []),
      el('div', {id: 'line-allergens'}),
      footer(),
    ];
  }

  function cart(): HTMLElement[] {
    const q = quoteOf(cartPricing);
    const rows = lines().map((l, i) => {
      const w = words(doc, l);
      return el('li', {className: 'cart-line'},
        el('div', {}, el('strong', {textContent: w.title}), el('small', {textContent: w.detail})),
        el('span', {className: 'cart-amount', textContent: q?.cart.extras[i] ? brl(q.cart.extras[i].totalCents) : ''}),
        el('div', {className: 'cart-actions'},
          el('button', {type: 'button', className: 'link', textContent: 'Alterar', onclick: () => {
            draft = structuredClone(l); mode = ''; editing = i; pricing = {status: 'idle', next: ''};
            go('configured'); ask();
          }}),
          el('button', {type: 'button', className: 'link', textContent: 'Remover', onclick: () => {
            setLines(lines().filter((_, j) => j !== i)); askCart(); if (!lines().length) go('menu'); else paint();
          }})));
    });
    if (!lines().length) return [back('menu', 'Voltar aos produtos'), el('p', {textContent: 'Seu pedido está vazio.'})];
    const parts: HTMLElement[] = [
      back('menu', 'Adicionar mais produtos'),
      ...(started ? [againNote(started)] : []),
      el('ul', {className: 'cart-lines'}, ...rows),
      el('p', {className: 'cart-total', role: 'status'}, 'Total ', el('strong', {textContent: q ? brl(q.cart.totalCents) + (q.cart.partial ? ' + itens a calcular' : '') : cartPricing.status === 'loading' ? 'Calculando…' : '—'})),
    ];
    if (q && q.cart.ceilingCents > q.cart.totalCents) {
      parts.push(el('p', {className: 'notice', textContent: `Estimativa. O valor final segue o peso do que for pesado e fica entre ${brl(q.cart.floorCents)} e ${brl(q.cart.ceilingCents)}. Acima disso, só com a sua aprovação.`}));
    }
    for (const b of o.begun()) {
      parts.push(el('div', {className: 'notice'}, `${b.text} `, el('button', {type: 'button', className: 'link', textContent: 'Continuar e enviar tudo junto', onclick: () => o.openCake(b.id)})));
    }
    if (trouble) parts.push(el('p', {className: 'warning', role: 'alert', id: 'trouble', textContent: trouble}));
    // delivery
    if (doc.zones?.length) {
      parts.push(el('fieldset', {}, el('legend', {textContent: 'Como receber'}),
        radio('zone', [{value: '-', name: 'Vou retirar'}, ...doc.zones.map(z => ({value: z.id, name: 'Entrega: ' + z.name}))], zoneId,
          v => { zoneId = v; askCart(); paint(); })));
    }
    // date
    if (agenda.status === 'loading') parts.push(el('p', {className: 'hint', textContent: 'Consultando a agenda…'}));
    else if (agenda.status === 'error') parts.push(el('p', {textContent: 'Não foi possível consultar a agenda.'}),
      el('button', {type: 'button', className: 'link', textContent: 'Tentar de novo', onclick: askCart}));
    else if (!agenda.open) parts.push(el('p', {className: 'notice', textContent: 'Esta confeitaria ainda não recebe pedidos por aqui. Fale com ela pelo WhatsApp.'}));
    else if (!agenda.days.length) parts.push(el('p', {textContent: 'Não há datas livres para este pedido. Fale com a confeitaria.'}));
    else {
      if (day && !agenda.days.includes(day)) parts.push(el('p', {className: 'warning', textContent: `${longDay(day)} não está disponível para este pedido. Escolha outro dia.`}));
      parts.push(calendar(agenda.days, day, month, d => { day = d; trouble = ''; paint(); }, to => { month = to; paint(); }),
        el('fieldset', {}, el('legend', {textContent: 'Horário'}), radio('window', windowChoices(agenda, day, window_), window_, v => { window_ = v; paint(); })),
        ...(day || window_ ? [el('button', {type: 'button', className: 'link clear-choice', id: 'clear-date', textContent: 'Limpar data e horário',
          onclick: () => { day = window_ = ''; trouble = ''; paint(); }})] : []),
        el('p', {className: 'hint', textContent: 'A data só fica reservada quando você envia o pedido.'}));
    }
    const field = (id: 'name' | 'address' | 'notes', label: string, max: number, props: Record<string, unknown> = {}) => {
      const input = el(max > 100 ? 'textarea' : 'input', {id: `contact-${id}`, value: contact[id], maxLength: max, ...props});
      input.oninput = () => { contact[id] = input.value; };
      return el('label', {className: 'field'}, label, input);
    };
    const accept = el('input', {type: 'checkbox', id: 'accept', checked: contact.accepted === JSON.stringify(body(lines())),
      onchange: () => { contact.accepted = accept.checked ? JSON.stringify(body(lines())) : ''; }});
    parts.push(el('h3', {textContent: 'Seu pedido'}), field('name', 'Seu nome', 80, {autocomplete: 'name'}),
      ...(zoneId !== '-' ? [field('address', 'Endereço de entrega', 300, {autocomplete: 'street-address'})] : []),
      field('notes', 'Observações (opcional)', 500),
      el('p', {className: 'hint', textContent: 'Tem alergia ou restrição? Fale direto com a confeiteira antes de pedir.'}),
      ...allergens(q),
      el('label', {className: 'option accept'}, accept, el('span', {textContent: 'Li o resumo, o valor e os alergênicos deste pedido.'})),
      el('p', {className: 'notice', textContent: 'Sem pagamento agora. O pedido só vale depois que a confeitaria confirmar.'}),
      haveAccount('cart'),
      el('button', {type: 'button', className: 'primary wide', id: 'send', disabled: sending, textContent: sending ? 'Enviando…' : 'Enviar pedido', onclick: submit}));
    return parts;
  }

  function missing(): string[] {
    const q = quoteOf(cartPricing);
    return [
      agenda.status === 'ok' && !agenda.open ? 'a confeitaria ainda não abriu a agenda de pedidos'
        : !(agenda.status === 'ok' && agenda.days.includes(day) && agenda.windows.includes(window_)) ? 'a data e o horário' : '',
      !q ? 'o preço' : q.cart.missing.join(', '),
      !contact.name.trim() ? 'seu nome' : '',
      zoneId !== '-' && !contact.address.trim() ? 'o endereço de entrega' : '',
      contact.accepted !== JSON.stringify(body(lines())) ? 'marcar que leu o valor e os alergênicos' : '',
    ].filter(Boolean);
  }

  async function submit() {
    const left = missing(), q = quoteOf(cartPricing);
    if (left.length || !q) {
      trouble = `Falta: ${left.join('; ')}.`;
      paint();
      return document.getElementById('trouble')?.scrollIntoView({block: 'center'});
    }
    sending = true; trouble = ''; paint();
    const outcome = await send({
      selection: {delivery: zoneId !== '-', zoneId: zoneId === '-' ? '' : zoneId}, extras: lines(), catalogVersion: version,
      day, window: window_, timezone: viewerZone(), name: contact.name, address: zoneId === '-' ? '' : contact.address, cakeMessage: '', notes: contact.notes,
      totalCents: q.cart.totalCents, ceilingCents: q.cart.ceilingCents, accepted: true, photoIds: [],
    });
    sending = false;
    if (outcome.ok) {
      sent = outcome.order;
      started = undefined;
      orders = [sent, ...orders.filter(x => x.protocol !== sent!.protocol)];
      setLines([]);
      go('sent');
      return;
    }
    trouble = outcome.message;
    if (outcome.code === 'LINK_UNAVAILABLE') return o.gone();
    if (outcome.code === 'CATALOG_CHANGED') return o.stale();
    if (outcome.code === 'PRICE_CHANGED') cartPrice.ask(body(lines()), version);
    if (outcome.code === 'SLOT_UNAVAILABLE') dates.ask(body(lines()), true);
    paint();
    setTimeout(() => document.getElementById('trouble')?.scrollIntoView({block: 'center'}));
  }

  function done(order: SentOrder): HTMLElement[] {
    return [
      ...simulationNote(order),
      el('div', {className: 'success', role: 'status'},
        el('span', {className: 'tick', ariaHidden: 'true', textContent: '✓'}),
        el('p', {textContent: 'Recebemos o seu pedido. Guarde o número:'}),
        el('p', {className: 'number-label', textContent: 'Número do pedido'}),
        el('strong', {className: 'protocol', textContent: order.protocol})),
      el('p', {textContent: `Para ${orderWhen(order)}.`}),
      el('p', {textContent: `Valor: ${brl(order.totalCents)}${order.partial ? ' + itens a calcular' : ''}.`}),
      el('p', {className: 'warning', textContent: 'Ainda não está confirmado. A confeitaria vai responder pelo WhatsApp.'}),
      ...simulatedMessage(order),
      el('button', {type: 'button', textContent: 'Fazer outro pedido', onclick: () => { sent = undefined; contact.accepted = ''; day = window_ = ''; go('menu'); }}),
    ];
  }

  const TITLES: Record<Screen, string> = {menu: 'Faça seu pedido', start: 'Como começar', configured: 'Seu produto', cart: 'Revise e envie o pedido', sent: 'Pedido enviado com sucesso!'};
  function paint() {
    const content = {menu, start: startPage, configured, cart, sent: () => done(sent!)}[screen]();
    const title = screen === 'start' ? starting?.name ?? TITLES.start
      : screen === 'configured' && draft?.kind === 'configured' ? typeOf(doc, draft.productId)?.name ?? TITLES.configured : TITLES[screen];
    root.replaceChildren(el('h2', {id: 'home-title', tabIndex: -1, textContent: title}), ...content);
    if (screen === 'configured') paintPrice();
  }

  return {
    pick(id: string, presetId?: string) { const t = typeOf(doc, id); if (t) pick(t, presetId); },
    // Back from signing in: a product being built goes on where it was; the cart opens again.
    resume(id: string) { o.openCake(id); },
    toCart() { if (lines().length) askCart(); go('cart'); },
    show() { $('home').hidden = false; screen = sent ? 'sent' : 'menu'; paint(); },
    hide() { $('home').hidden = true; },
    // Something changed outside (the cake page): read the cart again.
    refresh() { if (lines().length) askCart(); paint(); },
    // An earlier order as the start of this one: the date is chosen again.
    again(a: Again) {
      started = a;
      setLines(a.lines);
      zoneId = a.zoneId; day = window_ = ''; contact.address = a.address; contact.notes = a.notes; contact.accepted = '';
      sent = undefined;
      $('home').hidden = false;
      askCart();
      go('cart');
    },
  };
}
