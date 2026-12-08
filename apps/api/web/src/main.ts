// The customer's page: five free steps around one configuration.
import {blank, clampQuantity, describe, find, options, restore, selection, size, tierCount, TIER_NAMES, visual, type State} from './state';
import {pricer, type Pricing} from './pricing';
import {createStage} from './stage';
import {COLORS, type Mode} from './render/shared';
import type {Catalog, Customer, Group, Option, Quote} from './types';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]) {
  const node = Object.assign(document.createElement(tag), props) as HTMLElementTagNameMap[K];
  node.append(...children);
  return node;
}
const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const ALLERGENS: Record<string, string> = {gluten: 'glúten', leite: 'leite', lactose: 'lactose', ovos: 'ovos', soja: 'soja',
  amendoim: 'amendoim', castanhas: 'castanhas e nozes', peixes: 'peixes', crustaceos: 'crustáceos', latex: 'látex'};
const STEPS = ['Tamanho', 'Sabores', 'Cobertura', 'Decoração', 'Revisão'];
const slug = location.pathname.split('/')[1];

// Opening another link in a page already open only changes the fragment.
addEventListener('hashchange', () => location.reload());

function stop(code: string) {
  $('app').hidden = true;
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
    const menu: { version: number; document: Catalog } = await json('/api/v1/public/catalog');
    $('message').textContent = customer.name ? `Olá, ${customer.name}! Vamos montar seu bolo.` : 'Olá! Vamos montar seu bolo.';
    builder(menu.version, menu.document);
  } catch (e) {
    stop((e as Error).message);
  }
}

function builder(version: number, doc: Catalog) {
  const key = `cake.v3:${slug}`;
  let saved: string | null = null;
  try { saved = sessionStorage.getItem(key); } catch { /* private mode */ }
  let state: State = restore(saved, version, doc);
  let view: Mode = state.step === 1 ? 'cut' : 'whole';
  let pricing: Pricing = {status: 'loading'};
  let asked = '';

  const box = $('viewport');
  const stage = createStage(box, document.getElementById('cake') as unknown as SVGSVGElement, {
    change(kind, can3d) {
      $('toggle3d').hidden = !can3d;
      $('toggle3d').setAttribute('aria-pressed', String(kind === '3d'));
      for (const id of ['left', 'right', 'closer', 'farther']) $(id).hidden = kind !== '3d';
    },
    tap: () => { if (!$<HTMLDialogElement>('viewer').open) enlarge(); },
  });

  const price = pricer(
    next => { pricing = next; paintPrice(); },
    () => location.reload(),
    () => stop('LINK_UNAVAILABLE'),
  );

  function askPrice(again = false) {
    const body = selection(doc, state);
    const signature = JSON.stringify(body);
    if (signature === asked && !again) return;
    asked = signature;
    // The server needs at least these two to price anything.
    if (!size(doc, state)) return price.idle('Escolha o tamanho para começar');
    if (!state.shape) return price.idle('Agora escolha o formato');
    price.ask(body, version);
  }

  function paintCake() {
    stage.show(visual(doc, state), view);
    box.setAttribute('aria-label', describe(doc, state, view));
    for (const radio of document.querySelectorAll<HTMLInputElement>('input[name=view]')) {
      radio.checked = radio.value === view;
      radio.disabled = !size(doc, state);
    }
    $<HTMLButtonElement>('enlarge').disabled = !size(doc, state);
  }

  // Applies a change and keeps the focus where the person was.
  function change(apply: () => void) {
    const focused = document.activeElement?.id;
    apply();
    try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* nothing to keep */ }
    paintSteps();
    paintPanel();
    paintCake();
    askPrice();
    if (focused) $(focused)?.focus({preventScroll: true});
  }

  function go(step: number) {
    change(() => {
      state.step = step;
      view = step === 1 ? 'cut' : 'whole';
    });
    const heading = $('step-title');
    heading.focus({preventScroll: true});
    const top = $('builder').getBoundingClientRect().top - $('preview').getBoundingClientRect().height - 8;
    if (top < 0) scrollBy({top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }

  const complete = (step: number): boolean => {
    const tiers = state.tiers.slice(0, tierCount(doc, state));
    return [
      !!size(doc, state) && !!state.shape,
      tiers.length > 0 && tiers.every(t => t.spongeId && t.fillingIds.length),
      !!state.frostingId && !!state.finishId,
      state.decorations.length > 0,
      false,
    ][step];
  };

  function paintSteps() {
    $('steps').replaceChildren(...STEPS.map((name, i) => {
      const button = el('button', {type: 'button', id: `step-${i}`, onclick: () => go(i)},
        el('span', {className: 'number', textContent: complete(i) ? '✓' : String(i + 1)}), el('span', {textContent: name}));
      if (i === state.step) button.setAttribute('aria-current', 'step');
      if (complete(i)) button.append(el('span', {className: 'sr', textContent: ' (feito)'}));
      return el('li', {}, button);
    }));
    $<HTMLButtonElement>('back').hidden = state.step === 0;
    $<HTMLButtonElement>('next').hidden = state.step === STEPS.length - 1;
  }

  interface Choice { value: string; name: string; note?: string; swatch?: string; checked: boolean; disabled?: boolean; }

  function choices(title: string, name: string, multiple: boolean, items: Choice[], pick: (value: string, on: boolean) => void, hint = '') {
    return el('fieldset', {}, el('legend', {textContent: title}),
      el('div', {className: 'options'}, ...items.map(item => {
        const input = el('input', {type: multiple ? 'checkbox' : 'radio', name, value: item.value, id: `${name}-${item.value}`,
          checked: item.checked, disabled: !!item.disabled});
        input.onchange = () => change(() => pick(item.value, input.checked));
        const label = el('label', {className: 'option'}, input);
        if (item.swatch) {
          const dot = el('span', {className: 'swatch'});
          dot.style.background = item.swatch;
          label.append(dot);
        }
        label.append(el('span', {className: 'name'}, item.name, ...(item.note ? [el('small', {textContent: item.note})] : [])));
        return label;
      })),
      ...(hint ? [el('p', {className: 'hint', textContent: hint})] : []));
  }

  const note = (o: Option) => (o.charge === 'on_request' ? 'sob consulta' : '');
  const swatch = (group: 'sponge' | 'filling' | 'color', o: Option) => COLORS[group][o.look] || COLORS[group].generic;
  const single = (title: string, group: Group, current: string, pick: (id: string) => void) =>
    choices(title, group, false, options(doc, group).map(o => ({
      value: o.id, name: o.name, note: note(o), checked: o.id === current,
      swatch: group === 'sponge' || group === 'color' ? swatch(group, o) : undefined,
    })), pick);

  // Flavours of the tier being edited, or of every tier in single-flavour shops.
  const edit = (apply: (t: State['tiers'][number]) => void) =>
    (doc.singleFlavor ? state.tiers : [state.tiers[state.editing]]).forEach(apply);

  function sizeStep() {
    return [
      choices('Tamanho', 'size', false, doc.sizes.map(s => ({
        value: s.id, name: s.name, note: `${s.servings} fatias`, checked: s.id === state.sizeId,
      })), id => { state.sizeId = id; }),
      choices('Formato', 'shape', false, doc.shapes.map(s => ({
        value: s, name: s === 'round' ? 'Redondo' : 'Quadrado', checked: s === state.shape,
      })), s => { state.shape = s; }),
    ];
  }

  function flavourStep() {
    const n = tierCount(doc, state);
    if (!n) return [needSize()];
    state.editing = Math.max(0, Math.min(state.editing, n - 1));
    const tier = state.tiers[state.editing], names = TIER_NAMES(n), parts: HTMLElement[] = [];
    if (n > 1 && !doc.singleFlavor) {
      const tabs = choices('Qual andar?', 'tier', false, names.map((name, i) => ({
        value: String(i), name: name + (state.tiers[i].spongeId && state.tiers[i].fillingIds.length ? ' ✓' : ''), checked: i === state.editing,
      })), i => { state.editing = Number(i); });
      tabs.className = 'tabs';
      parts.push(tabs);
    }
    const suffix = n > 1 && !doc.singleFlavor ? ` — ${names[state.editing].toLowerCase()}` : '';
    const full = doc.maxFillings > 1 && tier.fillingIds.length >= doc.maxFillings;
    parts.push(
      single('Massa' + suffix, 'sponge', tier.spongeId, id => edit(t => { t.spongeId = id; })),
      choices('Recheio' + suffix + (doc.maxFillings > 1 ? ' (até 2)' : ''), 'filling', doc.maxFillings > 1,
        options(doc, 'filling').map(o => ({
          value: o.id, name: o.name, note: note(o), swatch: swatch('filling', o),
          checked: tier.fillingIds.includes(o.id), disabled: full && !tier.fillingIds.includes(o.id),
        })), (id, on) => {
          const next = doc.maxFillings === 1 ? [id] : on ? [...tier.fillingIds, id] : tier.fillingIds.filter(x => x !== id);
          edit(t => { t.fillingIds = [...next]; });
        }, full ? `Máximo de ${doc.maxFillings} recheios: desmarque um para trocar.` : ''));
    return parts;
  }

  function coatingStep() {
    const parts: HTMLElement[] = [single('Cobertura', 'frosting', state.frostingId, id => { state.frostingId = id; })];
    if (options(doc, 'color').length) {
      const colors = single('Cor (opcional)', 'color', state.colorId, id => { state.colorId = id; });
      if (state.colorId) {
        colors.append(el('button', {type: 'button', className: 'link', id: 'no-color', textContent: 'Tirar a cor',
          onclick: () => change(() => { state.colorId = ''; })}));
      }
      parts.push(colors);
    }
    parts.push(single('Acabamento', 'finish', state.finishId, id => { state.finishId = id; }));
    return parts;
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
    el('button', {type: 'button', className: 'link', textContent: 'Ir para o tamanho', onclick: () => go(0)}));

  function reviewStep() {
    const names = (group: Group, ids: string[]) => ids.map(id => find(doc, group, id)?.name).filter(Boolean).join(' e ');
    const tiers = state.tiers.slice(0, tierCount(doc, state)), titles = TIER_NAMES(tiers.length || 1);
    const rows: [string, string, number][] = [
      ['Tamanho', [size(doc, state)?.name, {round: 'redondo', square: 'quadrado'}[state.shape as 'round']].filter(Boolean).join(', '), 0],
      ...tiers.map((t, i): [string, string, number] => [tiers.length > 1 ? `Andar ${titles[i].toLowerCase()}` : 'Sabor',
        [names('sponge', [t.spongeId]), names('filling', t.fillingIds)].filter(Boolean).join(' com '), 1]),
      ['Cobertura', [names('frosting', [state.frostingId]), names('color', [state.colorId]), names('finish', [state.finishId])].filter(Boolean).join(', '), 2],
      ['Decoração', state.decorations.map(d => find(doc, 'decoration', d.id)!.name + (d.quantity > 1 ? ` × ${d.quantity}` : '')).join(', ') || 'Nenhuma', 3],
    ];
    const summary = el('dl', {className: 'summary'}, ...rows.flatMap(([term, value, step]) => [
      el('dt', {textContent: term}),
      el('dd', {}, el('span', {textContent: value || 'A escolher'}),
        el('button', {type: 'button', className: 'link', onclick: () => go(step)}, 'Alterar', el('span', {className: 'sr', textContent: ` ${term}`}))),
    ]));
    const parts: HTMLElement[] = [summary];
    if (doc.zones?.length) {
      parts.push(choices('Como receber', 'zone', false, [
        {value: '-', name: 'Vou retirar', checked: state.zoneId === '-'},
        ...doc.zones.map(z => ({value: z.id, name: 'Entrega: ' + z.name, checked: z.id === state.zoneId})),
      ], id => { state.zoneId = id; }));
    }
    parts.push(el('div', {id: 'quote'}),
      el('p', {className: 'notice', textContent: 'Prévia de teste: escolher data, enviar fotos e fazer o pedido ainda não estão disponíveis.'}),
      el('button', {type: 'button', className: 'link', textContent: 'Começar de novo',
        onclick: () => { change(() => { state = blank(version); view = 'whole'; }); }}));
    return parts;
  }

  function paintPanel() {
    const content = [sizeStep, flavourStep, coatingStep, decorationStep, reviewStep][state.step]();
    const title = el('h2', {id: 'step-title', tabIndex: -1,
      textContent: ['Tamanho e formato', 'Massa e recheio', 'Cobertura e acabamento', 'Decoração', 'Revise seu bolo'][state.step]});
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
    const a = quote.allergens, list = (codes: string[]) => codes.map(c => ALLERGENS[c] || c).join(', ');
    const lines = [
      a.contains.length ? `Contém: ${list(a.contains)}.` : quote.complete ? 'Nenhum alergênico da lista foi declarado pela loja.' : '',
      a.mayContain.length ? `Pode conter: ${list(a.mayContain)}.` : '',
      a.unknown ? 'Há itens sem informação: pergunte à confeiteira.' : '',
      quote.complete ? '' : 'A lista ainda está incompleta: termine as escolhas.',
    ].filter(Boolean);
    return [title, el('p', {textContent: lines.join(' ')}), el('p', {className: 'notice', textContent: quote.allergenNotice})];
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
    if (!size(doc, state)) return;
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
  $('closer').onclick = () => stage.zoom(1.25);
  $('farther').onclick = () => stage.zoom(.8);
  $('back').onclick = () => go(state.step - 1);
  $('next').onclick = () => go(state.step + 1);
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
}

void open();
