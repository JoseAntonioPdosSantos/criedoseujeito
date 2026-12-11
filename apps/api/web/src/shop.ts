// The page of a shop that sells more than the festive cake: a menu of its
// products, one screen to configure each, and the order (cart) with date,
// contact and send. The server prices every line; nothing here calculates.
import {$, brl, el} from './dom';
import {agendaLoader, calendar, longDay, timeRange, type Agenda} from './agenda';
import {send, STATUS, type SentOrder} from './order';
import {pricer, type Pricing} from './pricing';
import {
  bumpItem, bumpKind, KIND_ABOUT, KIND_NAMES, lines, quantityOf, resizeUnits, savoryGroups, savoryMatches, savoryRules, savoryTotals, sells, setLines, units, words,
  type ExtraLine, type SavoryLine, type ShelfLine, type SimpleLine,
} from './extras';
import type {Catalog, Entry, Quote} from './types';

const ALLERGENS: Record<string, string> = {gluten: 'glúten', leite: 'leite', lactose: 'lactose', ovos: 'ovos', soja: 'soja',
  amendoim: 'amendoim', castanhas: 'castanhas e nozes', peixes: 'peixes', crustaceos: 'crustáceos', latex: 'látex'};

export interface ShopOptions {
  version: number; doc: Catalog; name: string; orders: SentOrder[];
  // The festive cake is a page of its own.
  openCake(): void;
  cakeNote(): string; // what is known of a cake being built, or ''
  stale(): void; gone(): void;
}
type Screen = 'menu' | 'simple' | 'savory' | 'item' | 'cart' | 'sent';

export function createShop(o: ShopOptions) {
  const {doc, version} = o;
  const root = $('home-panel');
  let screen: Screen = 'menu';
  let editing = -1; // index in the cart of the line being changed, or -1 for a new one
  let draft: ExtraLine | undefined; // the line being configured
  let orders = o.orders;
  let sent: SentOrder | undefined;
  let trouble = '';
  let find = {group: '', words: ''}; // what the customer is looking for among the savouries
  let sending = false;
  let pricing: Pricing = {status: 'idle', next: ''}; // of the screen's line
  let cartPricing: Pricing = {status: 'idle', next: ''};
  let agenda: Agenda = {status: 'loading'};
  let day = '', window_ = '', zoneId = '-', month = '';
  const contact = {name: o.name, address: '', notes: '', accepted: ''};

  const price = pricer(next => { pricing = next; paintPrice(); }, o.stale, o.gone);
  const cartPrice = pricer(next => { cartPricing = next; if (screen === 'cart') paint(); }, o.stale, o.gone);
  const dates = agendaLoader(next => { agenda = next; if (screen === 'cart') paint(); }, o.gone);

  const body = (extras: ExtraLine[]) => ({delivery: zoneId !== '-', zoneId: zoneId === '-' ? '' : zoneId, extras});
  const quoteOf = (p: Pricing): Quote | undefined => (p.status === 'fresh' ? p.quote : undefined);

  function askCart() {
    if (!lines().length) { cartPrice.idle('Seu pedido está vazio'); return; }
    cartPrice.ask(body(lines()), version);
    dates.ask({weightG: 0, tierCount: 0, shape: '', ...body(lines())} as never, true, lines());
  }

  function go(next: Screen) {
    if (next === 'savory' && screen !== 'savory') find = {group: '', words: ''};
    screen = next;
    trouble = '';
    paint();
    $('home').scrollIntoView({block: 'start'});
    $('home-title').focus({preventScroll: true});
  }

  // ---- shared pieces ----
  // lot: how much one click moves, written on the buttons when it is more than one ("+25").
  const stepper = (label: string, value: number, less: () => void, more: () => void, canLess: boolean, canMore: boolean, text?: string, lot = 1) =>
    el('div', {className: 'stepper' + (lot > 1 ? ' lot' : '')},
      el('button', {type: 'button', ariaLabel: `Diminuir ${label}`, textContent: lot > 1 ? `−${lot}` : '−', disabled: !canLess, onclick: less}),
      el('output', {className: 'count', ariaLive: 'polite', textContent: text ?? String(value)}),
      el('button', {type: 'button', ariaLabel: `Aumentar ${label}`, textContent: lot > 1 ? `+${lot}` : '+', disabled: !canMore, onclick: more}));

  const radio = (name: string, entries: {value: string; name: string; note?: string}[], current: string, pick: (v: string) => void) =>
    el('div', {className: 'options'}, ...entries.map(e => {
      const input = el('input', {type: 'radio', name, value: e.value, id: `${name}-${e.value || 'none'}`, checked: e.value === current});
      input.onchange = () => pick(e.value);
      return el('label', {className: 'option'}, input,
        el('span', {className: 'name'}, e.name, ...(e.note ? [el('small', {textContent: e.note})] : [])));
    }));

  function allergens(q: Quote | undefined): HTMLElement[] {
    if (!q) return [];
    const a = q.allergens;
    const list = (codes: string[]) => codes.map(c => (ALLERGENS[c] || c).toUpperCase()).join(', ').replace(/, ([^,]*)$/, ' E $1');
    const out: HTMLElement[] = [el('h3', {textContent: 'Alergênicos'})];
    const warning: string[] = [];
    if (a.contains.length) warning.push(`ALÉRGICOS: CONTÉM ${list(a.contains)}.`);
    if (a.mayContain.length) warning.push(`ALÉRGICOS: PODE CONTER ${list(a.mayContain)}.`);
    if (a.contains.includes('gluten')) warning.push('CONTÉM GLÚTEN.');
    if (a.contains.includes('lactose')) warning.push('CONTÉM LACTOSE.');
    if (warning.length) out.push(el('div', {className: 'allergen-warning', role: 'note'}, ...warning.map(w => el('p', {textContent: w}))));
    else if (!a.unknown) out.push(el('p', {textContent: 'A confeitaria não declarou alergênicos aqui. Isso não garante ausência de contaminação cruzada: se houver alergia, fale com ela antes de pedir.'}));
    if (a.unknown) out.push(el('p', {className: 'allergen-unknown', textContent: 'Alguns itens ainda estão sem informação de alergênicos. Pergunte à confeitaria antes de pedir.'}));
    out.push(el('p', {className: 'notice', textContent: q.allergenNotice}));
    return out;
  }

  // ---- screens ----
  const back = (to: Screen, text: string) => el('button', {type: 'button', className: 'link back-link', textContent: `← ${text}`, onclick: () => go(to)});

  function menu(): HTMLElement[] {
    const count = lines().length;
    const cards = sells(doc).map(kind => {
      const note = kind === 'festive_cake' ? o.cakeNote() : '';
      const inCart = lines().filter(l => l.kind === kind).length;
      const open = () => (kind === 'festive_cake' ? o.openCake() : (draft = blankLine(kind as ExtraLine['kind']), editing = -1, pricing = {status: 'idle', next: ''},
        go(kind === 'simple_cake' ? 'simple' : kind === 'savory_pack' ? 'savory' : 'item'), ask()));
      return el('li', {}, el('button', {type: 'button', className: 'product', id: `product-${kind}`, onclick: open},
        el('span', {className: 'product-name', textContent: KIND_NAMES[kind]}),
        el('span', {className: 'product-about', textContent: KIND_ABOUT[kind]}),
        ...(note ? [el('span', {className: 'product-note', textContent: note})] : []),
        ...(inCart ? [el('span', {className: 'product-note', textContent: `${inCart} no seu pedido`})] : []),
        el('span', {className: 'product-go', ariaHidden: 'true', textContent: 'Escolher →'})));
    });
    return [
      el('p', {className: 'lead', textContent: 'O que você quer pedir hoje? Você pode juntar vários produtos no mesmo pedido, para o mesmo dia.'}),
      el('ul', {className: 'products'}, ...cards),
      ...(count ? [el('div', {className: 'cartbar'}, el('span', {textContent: `${count} ${count === 1 ? 'item' : 'itens'} no pedido`}),
        el('button', {type: 'button', className: 'primary', id: 'to-cart', textContent: 'Revisar e enviar', onclick: () => { askCart(); go('cart'); }}))] : []),
      ...pastOrders(),
    ];
  }

  function pastOrders(): HTMLElement[] {
    if (!orders.length) return [];
    return [el('details', {className: 'orders'}, el('summary', {textContent: `Seus pedidos (${orders.length})`}),
      el('ul', {className: 'lines'}, ...orders.map(x => el('li', {},
        el('span', {textContent: `${x.protocol} · ${longDay(x.day)}` + (x.note ? ` — ${x.note}` : '')}),
        el('span', {textContent: STATUS[x.status] || x.status})))))];
  }

  function blankLine(kind: ExtraLine['kind']): ExtraLine {
    if (kind === 'simple_cake') return {kind, flavorId: '', sizeId: '', toppingId: '', quantity: 1};
    if (kind === 'savory_pack') return {kind, units: savoryTotals(doc).min, kinds: []};
    return {kind, items: []};
  }

  // The bottom of a configuring screen: what it costs and the way to add it.
  function paintPrice() {
    const box = document.getElementById('line-price');
    if (!box || !draft) return;
    const q = quoteOf(pricing), line = q?.cart?.extras[0];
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
    const extra = draft;
    if (extra.kind === 'simple_cake' && (!extra.flavorId || !extra.sizeId)) {
      price.idle(!extra.flavorId ? 'Escolha o sabor' : 'Escolha o tamanho');
    } else if (extra.kind === 'item' && !extra.items.length) {
      price.idle('Escolha ao menos um item');
    } else if (extra.kind === 'savory_pack' && !extra.kinds.length) {
      price.idle('Escolha os salgados');
    } else {
      price.ask({extras: [extra]}, version);
    }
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

  function simple(): HTMLElement[] {
    const line = draft as SimpleLine, c = doc.simpleCakes!;
    const set = (patch: Partial<SimpleLine>) => { Object.assign(line, patch); paint(); ask(); };
    return [
      back('menu', 'Outros produtos'),
      el('fieldset', {}, el('legend', {textContent: 'Sabor'}), radio('flavor', c.flavors.map(f => ({value: f.id, name: f.name})), line.flavorId, v => set({flavorId: v}))),
      el('fieldset', {}, el('legend', {textContent: 'Tamanho'}), radio('size', c.sizes.map(s => ({value: s.id, name: s.name, note: s.slices ? `${s.slices} fatias` : ''})), line.sizeId, v => set({sizeId: v}))),
      ...(c.toppings.length ? [el('fieldset', {}, el('legend', {textContent: 'Cobertura (opcional)'}),
        radio('topping', [{value: '', name: 'Sem cobertura'}, ...c.toppings.map(t => ({value: t.id, name: t.name}))], line.toppingId, v => set({toppingId: v})))] : []),
      el('fieldset', {}, el('legend', {textContent: 'Quantos bolos'}),
        stepper('bolos', line.quantity, () => set({quantity: line.quantity - 1}), () => set({quantity: line.quantity + 1}), line.quantity > 1, line.quantity < c.maxQuantity)),
      el('div', {id: 'line-allergens'}),
      footer(),
    ];
  }

  function savory(): HTMLElement[] {
    const line = draft as SavoryLine, c = doc.savory!;
    const all = savoryTotals(doc);
    const {total, step, min, maxKinds} = savoryRules(doc, line.units);
    const used = units(line.kinds), left = total - used;
    const pick = (kinds: SavoryLine['kinds']) => { line.kinds = kinds; paint(); ask(); };
    const meter = el('div', {className: 'meter', role: 'progressbar', ariaLabel: 'Salgados escolhidos'});
    meter.setAttribute('aria-valuemin', '0'); meter.setAttribute('aria-valuemax', String(total)); meter.setAttribute('aria-valuenow', String(used));
    const bar = el('span'); bar.style.width = `${Math.min(100, used / total * 100)}%`;
    meter.append(bar);
    const chosenKinds = line.kinds.length;
    const groups = savoryGroups(c.kinds);
    const rowOf = (k: Entry) => {
      const q = quantityOf(line.kinds, k.id);
      const canMore = (q === 0 ? chosenKinds < maxKinds && left >= min : left >= step);
      return el('li', {className: 'kind-row' + (q ? ' on' : '')},
        el('span', {className: 'name'}, k.name, ...(k.note ? [el('small', {textContent: k.note})] : [])),
        stepper(k.name, q, () => pick(bumpKind(doc, line, k.id, -1)), () => pick(bumpKind(doc, line, k.id, 1)), q > 0, canMore, undefined, step));
    };
    // Many savouries are hard to scan: a filter by group, the ones already chosen, and a search by name.
    // It only shows and hides rows, so typing is never interrupted by a redraw.
    const sections = groups.map(g => {
      const rows = g.kinds.map(k => ({k, li: rowOf(k)}));
      return {name: g.name, title: el('h3', {textContent: g.name}), list: el('ul', {className: 'kind-rows'}, ...rows.map(r => r.li)), rows};
    });
    const empty = el('p', {className: 'hint', role: 'status', textContent: 'Nenhum salgado encontrado.'});
    const chips = el('div', {className: 'chips', role: 'group', ariaLabel: 'Filtrar salgados'});
    const apply = () => {
      let any = false;
      for (const sec of sections) {
        let shown = 0;
        for (const r of sec.rows) { r.li.hidden = !savoryMatches(r.k, quantityOf(line.kinds, r.k.id) > 0, find); if (!r.li.hidden) shown++; }
        sec.title.hidden = !shown || sections.length === 1;
        sec.list.hidden = !shown;
        any ||= shown > 0;
      }
      empty.hidden = any;
      for (const b of chips.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.group === find.group));
    };
    const chip = (group: string, text: string) => {
      const b = el('button', {type: 'button', className: 'chip', textContent: text, onclick: () => { find.group = group; apply(); }});
      b.dataset.group = group;
      return b;
    };
    chips.append(chip('', `Todos (${c.kinds.length})`),
      ...(chosenKinds || find.group === 'Escolhidos' ? [chip('Escolhidos', `Escolhidos (${chosenKinds})`)] : []),
      ...groups.map(g => chip(g.name, `${g.name} (${g.kinds.length})`)));
    const search = el('input', {type: 'search', className: 'find', placeholder: 'Buscar salgado…', ariaLabel: 'Buscar salgado', value: find.words,
      oninput: () => { find.words = search.value; apply(); }});
    const filterable = c.kinds.length > 6 || groups.length > 1;
    queueMicrotask(apply);
    return [
      back('menu', 'Outros produtos'),
      el('fieldset', {}, el('legend', {textContent: all.flexible ? 'Quantos salgados' : 'Quantos pacotes'}),
        stepper(all.flexible ? 'salgados' : 'pacotes', all.flexible ? line.units : line.units / c.packSize,
          () => { Object.assign(line, resizeUnits(doc, line, line.units - all.step)); paint(); ask(); },
          () => { Object.assign(line, resizeUnits(doc, line, line.units + all.step)); paint(); ask(); },
          line.units > all.min, line.units < all.max,
          all.flexible ? `${line.units}` : `${line.units / c.packSize} × ${c.packSize}`, all.flexible ? all.step : 1)),
      el('div', {className: 'meter-box'},
        el('p', {className: 'meter-text', role: 'status', textContent: left === 0 ? `Pronto: ${total} salgados escolhidos` : `${used} de ${total} salgados escolhidos`}), meter,
        el('p', {className: 'hint', textContent: `De ${step} em ${step}, mínimo ${min} de cada tipo, até ${maxKinds} tipos${total > c.packSize ? ' no total' : ''}.${left > 0 ? ` Faltam ${left}.` : ''}`})),
      ...(filterable ? [el('div', {className: 'filter'}, search, chips)] : []),
      ...sections.flatMap(sec => [sec.title, sec.list]),
      empty,
      el('div', {id: 'line-allergens'}),
      footer(),
    ];
  }

  function shelf(): HTMLElement[] {
    const line = draft as ShelfLine, items = doc.shelf!.items;
    const set = (id: string, quantity: number) => {
      line.items = [...line.items.filter(i => i.id !== id), ...(quantity > 0 ? [{id, quantity}] : [])];
      paint(); ask();
    };
    const cats = [...new Set(items.map(i => i.category || ''))];
    const section = (cat: string) => [
      ...(cats.length > 1 && cat ? [el('h3', {textContent: cat})] : []),
      el('ul', {className: 'kind-rows'}, ...items.filter(i => (i.category || '') === cat).map((e: Entry) => {
        const q = line.items.find(i => i.id === e.id)?.quantity ?? 0;
        const next = bumpItem(e, q, 1);
        return el('li', {className: 'kind-row' + (q ? ' on' : '')},
          el('span', {className: 'name'}, e.name, el('small', {textContent: [e.step && e.step > 1 ? `de ${e.step} em ${e.step}` : '', e.min && e.min > 1 ? `mínimo ${e.min}` : ''].filter(Boolean).join(' · ')})),
          stepper(e.name, q, () => set(e.id, bumpItem(e, q, -1)), () => set(e.id, next), q > 0, next > q));
      })),
    ];
    return [back('menu', 'Outros produtos'), ...cats.flatMap(section), el('div', {id: 'line-allergens'}), footer()];
  }

  function cart(): HTMLElement[] {
    const q = quoteOf(cartPricing);
    const rows = lines().map((l, i) => {
      const w = words(doc, l);
      return el('li', {className: 'cart-line'},
        el('div', {}, el('strong', {textContent: w.title}), el('small', {textContent: w.detail})),
        el('span', {className: 'cart-amount', textContent: q?.cart?.extras[i] ? brl(q.cart.extras[i].totalCents) : ''}),
        el('div', {className: 'cart-actions'},
          el('button', {type: 'button', className: 'link', textContent: 'Alterar', onclick: () => {
            draft = structuredClone(l); editing = i; pricing = {status: 'idle', next: ''};
            go(l.kind === 'simple_cake' ? 'simple' : l.kind === 'savory_pack' ? 'savory' : 'item'); ask();
          }}),
          el('button', {type: 'button', className: 'link', textContent: 'Remover', onclick: () => {
            setLines(lines().filter((_, j) => j !== i)); askCart(); if (!lines().length) go('menu'); else paint();
          }})));
    });
    if (!lines().length) return [back('menu', 'Voltar aos produtos'), el('p', {textContent: 'Seu pedido está vazio.'})];
    const parts: HTMLElement[] = [
      back('menu', 'Adicionar mais produtos'),
      el('ul', {className: 'cart-lines'}, ...rows),
      el('p', {className: 'cart-total', role: 'status'}, 'Total ', el('strong', {textContent: q?.cart ? brl(q.cart.totalCents) + (q.cart.partial ? ' + itens a calcular' : '') : cartPricing.status === 'loading' ? 'Calculando…' : '—'})),
    ];
    const note = o.cakeNote();
    if (note) parts.push(el('div', {className: 'notice'}, `${note} `, el('button', {type: 'button', className: 'link', textContent: 'Continuar o bolo e enviar tudo junto', onclick: () => o.openCake()})));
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
        el('fieldset', {}, el('legend', {textContent: 'Horário'}), radio('window', agenda.windows.map(w => ({value: w, name: timeRange(w)})), window_, v => { window_ = v; paint(); })),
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
      el('button', {type: 'button', className: 'primary wide', id: 'send', disabled: sending, textContent: sending ? 'Enviando…' : 'Enviar pedido', onclick: submit}));
    return parts;
  }

  function missing(): string[] {
    const q = quoteOf(cartPricing);
    return [
      agenda.status === 'ok' && !agenda.open ? 'a confeitaria ainda não abriu a agenda de pedidos'
        : !(agenda.status === 'ok' && agenda.days.includes(day) && agenda.windows.includes(window_)) ? 'a data e o horário' : '',
      !q?.cart ? 'o preço' : q.cart.missing.join(', '),
      !contact.name.trim() ? 'seu nome' : '',
      zoneId !== '-' && !contact.address.trim() ? 'o endereço de entrega' : '',
      contact.accepted !== JSON.stringify(body(lines())) ? 'marcar que leu o valor e os alergênicos' : '',
    ].filter(Boolean);
  }

  async function submit() {
    const left = missing(), q = quoteOf(cartPricing);
    if (left.length || !q?.cart) {
      trouble = `Falta: ${left.join('; ')}.`;
      paint();
      return document.getElementById('trouble')?.scrollIntoView({block: 'center'});
    }
    sending = true; trouble = ''; paint();
    const outcome = await send({
      selection: {delivery: zoneId !== '-', zoneId: zoneId === '-' ? '' : zoneId}, extras: lines(), catalogVersion: version,
      day, window: window_, name: contact.name, address: zoneId === '-' ? '' : contact.address, cakeMessage: '', notes: contact.notes,
      totalCents: q.cart.totalCents, ceilingCents: q.cart.ceilingCents, accepted: true, photoIds: [],
    });
    sending = false;
    if (outcome.ok) {
      sent = outcome.order;
      orders = [sent, ...orders.filter(x => x.protocol !== sent!.protocol)];
      setLines([]);
      go('sent');
      return;
    }
    trouble = outcome.message;
    if (outcome.code === 'LINK_UNAVAILABLE') return o.gone();
    if (outcome.code === 'CATALOG_CHANGED') return o.stale();
    if (outcome.code === 'PRICE_CHANGED') cartPrice.ask(body(lines()), version);
    if (outcome.code === 'SLOT_UNAVAILABLE') dates.ask({weightG: 0, tierCount: 0, shape: '', ...body(lines())} as never, true, lines());
    paint();
    setTimeout(() => document.getElementById('trouble')?.scrollIntoView({block: 'center'}));
  }

  function done(order: SentOrder): HTMLElement[] {
    return [
      el('div', {className: 'success', role: 'status'},
        el('span', {className: 'tick', ariaHidden: 'true', textContent: '✓'}),
        el('p', {textContent: 'Recebemos o seu pedido. Guarde o número:'}),
        el('p', {className: 'number-label', textContent: 'Número do pedido'}),
        el('strong', {className: 'protocol', textContent: order.protocol})),
      el('p', {textContent: `Para ${longDay(order.day)}, ${timeRange(order.window)}.`}),
      el('p', {textContent: `Valor: ${brl(order.totalCents)}${order.partial ? ' + itens a calcular' : ''}.`}),
      el('p', {className: 'warning', textContent: 'Ainda não está confirmado. A confeitaria vai responder pelo WhatsApp.'}),
      el('button', {type: 'button', textContent: 'Fazer outro pedido', onclick: () => { sent = undefined; contact.accepted = ''; day = window_ = ''; go('menu'); }}),
    ];
  }

  const TITLES: Record<Screen, string> = {menu: 'Faça seu pedido', simple: 'Bolo simples', savory: 'Cento de salgados', item: 'Outros produtos', cart: 'Revise e envie o pedido', sent: 'Pedido enviado com sucesso!'};
  function paint() {
    const content = {menu, simple, savory, item: shelf, cart, sent: () => done(sent!)}[screen]();
    root.replaceChildren(el('h2', {id: 'home-title', tabIndex: -1, textContent: TITLES[screen]}), ...content);
    if (screen === 'simple' || screen === 'savory' || screen === 'item') paintPrice();
  }

  return {
    show() { $('home').hidden = false; screen = sent ? 'sent' : 'menu'; paint(); },
    hide() { $('home').hidden = true; },
    // Something changed outside (the cake page): read the cart again.
    refresh() { if (lines().length) askCart(); paint(); },
  };
}
