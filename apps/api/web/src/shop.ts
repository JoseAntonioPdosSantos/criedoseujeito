// The page of a shop that sells more than the festive cake: a menu of its
// products, one screen to configure each, and the order (cart) with date,
// contact and send. The server prices every line; nothing here calculates.
import {$, brl, el} from './dom';
import {agendaLoader, calendar, longDay, timeRange, type Agenda} from './agenda';
import {send, STATUS, type SentOrder} from './order';
import {pricer, type Pricing} from './pricing';
import {lines, sells, setLines, words, type ExtraLine} from './extras';
import {
  blank, broken, bumpSplit, bumpUnits, clear, countOf, isOn, pending, resize, setText, setUnits, slots, splitOf, splitRules, splitSum, stack, textOf, toggle, typeOf, unitsOf, productsOf,
  type Config, type ConfiguredLine, type Slot,
} from './configured';
import type {Catalog, ProductType, Quote} from './types';

const ALLERGENS: Record<string, string> = {gluten: 'glúten', leite: 'leite', lactose: 'lactose', ovos: 'ovos', soja: 'soja',
  amendoim: 'amendoim', castanhas: 'castanhas e nozes', peixes: 'peixes', crustaceos: 'crustáceos', latex: 'látex'};

export interface ShopOptions {
  version: number; doc: Catalog; name: string; orders: SentOrder[];
  // The festive cake is a page of its own.
  openCake(): void;
  cakeNote(): string; // what is known of a cake being built, or ''
  stale(): void; gone(): void;
}
type Screen = 'menu' | 'configured' | 'cart' | 'sent';

export function createShop(o: ShopOptions) {
  const {doc, version} = o;
  const root = $('home-panel');
  let screen: Screen = 'menu';
  let editing = -1; // index in the cart of the line being changed, or -1 for a new one
  let draft: ExtraLine | undefined; // the line being configured
  let orders = o.orders;
  let sent: SentOrder | undefined;
  let trouble = '';
  let find = {group: '', words: ''}; // what the customer is looking for among the options of a divided quantity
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
    if (next === 'configured' && screen !== 'configured') find = {group: '', words: ''};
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
    const cards = sells(doc).filter(kind => kind === 'festive_cake').map(() => {
      const note = o.cakeNote();
      return el('li', {}, el('button', {type: 'button', className: 'product', id: 'product-festive_cake', onclick: () => o.openCake()},
        el('span', {className: 'product-name', textContent: 'Bolo confeitado'}),
        el('span', {className: 'product-about', textContent: 'Monte o bolo da sua festa e veja a prévia.'}),
        ...(note ? [el('span', {className: 'product-note', textContent: note})] : []),
        el('span', {className: 'product-go', ariaHidden: 'true', textContent: 'Escolher →'})));
    });
    const own = productsOf(doc).map(t => {
      const inCart = lines().filter(l => l.kind === 'configured' && l.productId === t.id).length;
      return el('li', {}, el('button', {type: 'button', className: 'product', id: `product-${t.id}`,
        onclick: () => { draft = blank(t); editing = -1; pricing = {status: 'idle', next: ''}; go('configured'); ask(); }},
        el('span', {className: 'product-name', textContent: t.name}),
        ...(t.summary ? [el('span', {className: 'product-about', textContent: t.summary})] : []),
        ...(inCart ? [el('span', {className: 'product-note', textContent: `${inCart} no seu pedido`})] : []),
        el('span', {className: 'product-go', ariaHidden: 'true', textContent: 'Escolher →'})));
    });
    return [
      el('p', {className: 'lead', textContent: 'O que você quer pedir hoje? Você pode juntar vários produtos no mesmo pedido, para o mesmo dia.'}),
      el('ul', {className: 'products'}, ...cards, ...own),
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
    if (extra.kind === 'configured') {
      const t = typeOf(doc, extra.productId), problem = t && broken(t, extra.config)[0];
      if (problem) price.idle(problem); else price.ask({extras: [extra]}, version);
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

  // A product the shop built: the questions come from its configuration, one block for each
  // question still open. Nothing here knows what a cake or a tart is.
  function configured(): HTMLElement[] {
    const line = draft as ConfiguredLine, found = typeOf(doc, line.productId);
    if (!found) return [back('menu', 'Voltar aos produtos'), el('p', {textContent: 'Este produto não está mais disponível.'})];
    const t: ProductType = found;
    const set = (c: Config) => { line.config = c; paint(); ask(); };
    const q = t.quantity, step = Math.max(1, q.step), min = Math.max(1, q.min);
    const c = line.config;
    const head: HTMLElement[] = [
      back('menu', 'Voltar aos produtos'),
      ...(t.summary ? [el('p', {className: 'hint', textContent: t.summary})] : []),
      ...(q.max > min ? [el('fieldset', {}, el('legend', {textContent: 'Quantidade'}),
        stepper('quantidade', c.quantity, () => set(resize(t, c, {quantity: c.quantity - step})), () => set(resize(t, c, {quantity: c.quantity + step})),
          c.quantity - step >= min, c.quantity + step <= q.max, undefined, step))] : []),
      ...(t.tiers && t.tiers.max > t.tiers.min ? [el('fieldset', {}, el('legend', {textContent: 'Andares'}),
        stepper('andares', c.tiers, () => set(resize(t, c, {tiers: c.tiers - 1})), () => set(resize(t, c, {tiers: c.tiers + 1})),
          c.tiers > t.tiers.min, c.tiers < t.tiers.max))] : []),
    ];
    const block = (s: Slot) => {
      const {attr, tier} = s, name = `q-${attr.id}-${tier}`;
      const legend = el('legend', {textContent: attr.name === s.title ? attr.name : s.title}, ...(attr.required ? [] : [el('small', {textContent: ' (opcional)'})]));
      const hint = [attr.hint, attr.max > 0 && (attr.interaction === 'multi' || attr.interaction === 'layers') ? `Até ${attr.max}.` : ''].filter(Boolean).join(' ');
      const note = (o: ProductType['attributes'][number]['options'][number]) => [o.weightG ? `${o.weightG} g` : '', o.charge === 'on_request' ? 'valor a combinar' : ''].filter(Boolean).join(' · ');
      let body: HTMLElement;
      if (attr.interaction === 'split') {
        return splitBlock(s);
      } else if (attr.interaction === 'text') {
        const input = el('textarea', {id: name, rows: 2, maxLength: 200, value: textOf(c, attr, tier), ariaLabel: s.title});
        input.oninput = () => { line.config = setText(t, line.config, attr, tier, input.value); ask(); };
        body = input;
      } else if (attr.interaction === 'single' || attr.interaction === 'size') {
        const chosen = attr.options.find(o => isOn(c, attr, tier, o.id))?.id ?? '';
        const unitOpt = attr.options.find(o => o.id === chosen && o.charge === 'per_unit');
        body = el('div', {}, radio(name, [...(attr.required ? [] : [{value: '', name: 'Sem esta escolha'}]),
          ...attr.options.map(o => ({value: o.id, name: o.name, note: note(o)}))], chosen,
          v => set(v ? toggle(t, line.config, attr, tier, v) : clear(t, line.config, attr, tier))),
        ...(unitOpt ? [unitStepper(unitOpt, attr, tier)] : []));
      } else {
        body = el('ul', {className: 'kind-rows'}, ...attr.options.map(o => {
          const on = isOn(c, attr, tier, o.id);
          if (attr.interaction === 'layers') {
            const n = countOf(c, attr, tier, o.id);
            return el('li', {className: 'kind-row' + (n ? ' on' : '')}, el('span', {className: 'name'}, o.name),
              stepper(o.name, n, () => set(stack(t, line.config, attr, tier, o.id, -1)), () => set(stack(t, line.config, attr, tier, o.id, 1)), n > 0, true));
          }
          if (o.charge === 'per_unit') return el('li', {className: 'kind-row' + (on ? ' on' : '')}, el('span', {className: 'name'}, o.name,
            ...(o.included ? [el('small', {textContent: `${o.included} sem custo`})] : [])), unitStepper(o, attr, tier));
          const input = el('input', {type: 'checkbox', id: `${name}-${o.id}`, checked: on});
          input.onchange = () => set(toggle(t, line.config, attr, tier, o.id));
          return el('li', {}, el('label', {className: 'option'}, input, el('span', {className: 'name'}, o.name, ...(note(o) ? [el('small', {textContent: note(o)})] : []))));
        }));
      }
      return el('fieldset', {}, legend, ...(hint ? [el('p', {className: 'hint', textContent: hint})] : []), body);
    };
    // A quantity divided among many options, such as a hundred savouries: a meter, a filter by
    // heading and a search. It only shows and hides rows, so typing is never interrupted by a redraw.
    const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function splitBlock(s: Slot): HTMLElement {
      const attr = s.attr, r = splitRules(t, line.config, attr), used = splitSum(line.config, attr), left = r.units - used;
      const chosenKinds = line.config.answers.find(a => a.attr === attr.id)?.options?.length ?? 0;
      const heading = (o: ProductType['attributes'][number]['options'][number]) => o.category || 'Outros';
      const headings = [...new Set(attr.options.map(heading))].sort((x, y) => (x === 'Outros' ? 1 : 0) - (y === 'Outros' ? 1 : 0));
      const pick = (c: Config) => set(c);
      const meter = el('div', {className: 'meter', role: 'progressbar', ariaLabel: 'Quantidade escolhida'});
      meter.setAttribute('aria-valuemin', '0'); meter.setAttribute('aria-valuemax', String(r.units)); meter.setAttribute('aria-valuenow', String(used));
      const bar = el('span'); bar.style.width = `${Math.min(100, used / Math.max(r.units, 1) * 100)}%`;
      meter.append(bar);
      const rows = attr.options.map(o => {
        const n = splitOf(line.config, attr, o.id);
        const canMore = n === 0 ? chosenKinds < r.maxKinds && left >= r.min : left >= r.step;
        const li = el('li', {className: 'kind-row' + (n ? ' on' : '')},
          el('span', {className: 'name'}, o.name, ...(o.note ? [el('small', {textContent: o.note})] : [])),
          stepper(o.name, n, () => pick(bumpSplit(t, line.config, attr, o.id, -1)), () => pick(bumpSplit(t, line.config, attr, o.id, 1)), n > 0, canMore, undefined, r.step));
        return {o, n, li};
      });
      const sections = headings.map(h => ({name: h, title: el('h3', {textContent: h}), list: el('ul', {className: 'kind-rows'}), rows: rows.filter(x => heading(x.o) === h)}));
      sections.forEach(sec => sec.list.append(...sec.rows.map(x => x.li)));
      const empty = el('p', {className: 'hint', role: 'status', textContent: 'Nada encontrado.'});
      const chips = el('div', {className: 'chips', role: 'group', ariaLabel: 'Filtrar'});
      const apply = () => {
        let any = false;
        for (const sec of sections) {
          let shown = 0;
          for (const x of sec.rows) {
            const hide = (find.group === 'Escolhidos' && x.n === 0) || (!!find.group && find.group !== 'Escolhidos' && find.group !== sec.name)
              || !plain(find.words).split(/\s+/).filter(Boolean).every(w => plain(x.o.name).includes(w));
            x.li.hidden = hide;
            if (!hide) shown++;
          }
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
      chips.append(chip('', `Todos (${attr.options.length})`), ...(chosenKinds || find.group === 'Escolhidos' ? [chip('Escolhidos', `Escolhidos (${chosenKinds})`)] : []),
        ...sections.map(sec => chip(sec.name, `${sec.name} (${sec.rows.length})`)));
      const search = el('input', {type: 'search', className: 'find', placeholder: 'Buscar…', ariaLabel: 'Buscar', value: find.words,
        oninput: () => { find.words = search.value; apply(); }});
      queueMicrotask(apply);
      return el('fieldset', {}, el('legend', {textContent: attr.name}),
        el('div', {className: 'meter-box'},
          el('p', {className: 'meter-text', role: 'status', textContent: left === 0 ? `Pronto: ${r.units} escolhidos` : `${used} de ${r.units} escolhidos`}), meter,
          el('p', {className: 'hint', textContent: `De ${r.step} em ${r.step}, mínimo ${r.min} de cada, até ${r.maxKinds} tipos.${left > 0 ? ` Faltam ${left}.` : ''}`})),
        ...(attr.options.length > 6 || headings.length > 1 ? [el('div', {className: 'filter'}, search, chips)] : []),
        ...sections.flatMap(sec => [sec.title, sec.list]), empty);
    }
    const unitStepper = (o: ProductType['attributes'][number]['options'][number], attr: ProductType['attributes'][number], tier: number) => {
      const n = unitsOf(c, attr, tier, o.id), max = o.maxQuantity ?? 1;
      const more = bumpUnits(o, n, 1), less = bumpUnits(o, n, -1), lot = Math.max(o.step ?? 1, 1);
      return stepper(o.name, n, () => set(setUnits(t, line.config, attr, tier, o.id, less)), () => set(setUnits(t, line.config, attr, tier, o.id, more)), n > 0, more > n && n < max, undefined, lot);
    };
    const problems = broken(t, c), left = pending(t, c);
    return [
      ...head, ...slots(t, c).map(block),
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
        el('span', {className: 'cart-amount', textContent: q?.cart?.extras[i] ? brl(q.cart.extras[i].totalCents) : ''}),
        el('div', {className: 'cart-actions'},
          el('button', {type: 'button', className: 'link', textContent: 'Alterar', onclick: () => {
            draft = structuredClone(l); editing = i; pricing = {status: 'idle', next: ''};
            go('configured'); ask();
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
    if (q?.cart && q.cart.ceilingCents > q.cart.totalCents) {
      parts.push(el('p', {className: 'notice', textContent: `Estimativa. O valor final segue o peso do que for pesado e fica entre ${brl(q.cart.floorCents ?? q.cart.totalCents)} e ${brl(q.cart.ceilingCents)}. Acima disso, só com a sua aprovação.`}));
    }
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

  const TITLES: Record<Screen, string> = {menu: 'Faça seu pedido', configured: 'Seu produto', cart: 'Revise e envie o pedido', sent: 'Pedido enviado com sucesso!'};
  function paint() {
    const content = {menu, configured, cart, sent: () => done(sent!)}[screen]();
    const title = screen === 'configured' && draft?.kind === 'configured' ? typeOf(doc, draft.productId)?.name ?? TITLES.configured : TITLES[screen];
    root.replaceChildren(el('h2', {id: 'home-title', tabIndex: -1, textContent: title}), ...content);
    if (screen === 'configured') paintPrice();
  }

  return {
    show() { $('home').hidden = false; screen = sent ? 'sent' : 'menu'; paint(); },
    hide() { $('home').hidden = true; },
    // Something changed outside (the cake page): read the cart again.
    refresh() { if (lines().length) askCart(); paint(); },
  };
}
