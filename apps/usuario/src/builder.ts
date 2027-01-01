// The page of a product with a drawing: free steps around one configuration,
// beside its preview, ending in an order. Which steps and fields there are comes
// from the product's own questions.
import {agendaLoader, calendar, longDay, orderWhen, slotText, windowChoices, type Agenda} from './agenda';
import {viewerZone} from './fuso';
import {allergenBlock} from './allergens';
import {createCategories} from './categories';
import {answerNames, describe, isDrawn, sized, sizeText, views, visual} from './cake';
import {blank, broken, clear, pending, resize, restore, sizeMode, sizeModes, sizeOf, slots, tiersOf, toggle, unavailable, weightOf, type Config, type ConfiguredLine, type SizeMode} from './configured';
import {$, brl, el} from './dom';
import {haveAccount} from './signin';
import {lines, setLines, words} from './extras';
import {createHelper, type Helper} from './helper';
import {roleOf} from './looks';
import {send, type Contact, type SentOrder} from './order';
import {againNote, pastOrders as orderList, type Again} from './again';
import type {Availability} from './ready';
import {simulatedMessage, simulationNote} from './simulated';
import {advise, blankPlan, perGuest, restorePlan, type Plan} from './portion';
import {discard, MAX as MAX_PHOTOS, upload, type Picture} from './photos';
import {pricer, type Pricing} from './pricing';
import {createQuestions, type Choice} from './questions';
import {kgText, tiersText} from './sizing';
import {createStage} from './stage';
import {layout, type Page} from './steps';
import type {Mode} from './render/shared';
import type {Cart, Catalog, PChoice, ProductType, Quote} from './types';

export interface BuilderOptions {
  slug: string; version: number; doc: Catalog; type: ProductType; name: string; orders: SentOrder[]; popular: Set<string>;
  repeat(order: SentOrder): void; // order an earlier order again
  ready?: (order: SentOrder) => Availability; // what a ready-made reservation can be today
  stale(): void; gone(): void; stop(code: string): void;
}

interface State {
  version: number; config: Config; zoneId: string; day: string; window: string; step: number; editing: number; plan: Plan;
  tiered: boolean; // a number of tiers was chosen
  mode: SizeMode | ''; // by size or by the kilo, when sold both ways
}

const storageKey = (slug: string, id: string) => `cake.v8:${slug}:${id}`;

// What is known of a product already begun in this visit.
export function begun(slug: string, doc: Catalog): {id: string; text: string}[] {
  return (doc.productTypes ?? []).filter(isDrawn).flatMap(t => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey(slug, t.id)) || 'null');
      const line = saved && restore(doc, {productId: t.id, config: saved.config});
      if (!line || !sizeText(t, line.config)) return [];
      return [{id: t.id, text: [`${t.name} em andamento: ${sizeText(t, line.config)}`, t.tiers ? tiersText(tiersOf(t, line.config)) : ''].filter(Boolean).join(', ') + '.'}];
    } catch { return []; }
  });
}

export const tierNames = (n: number) => (n === 1 ? ['Único'] : n === 2 ? ['De baixo', 'De cima'] : n === 3 ? ['De baixo', 'Do meio', 'De cima']
  : Array.from({length: n}, (_, i) => `${i + 1}º`));

// The preview and its buttons are one per page, shared by every product.
let stage: ReturnType<typeof createStage> | undefined;
let tapped = () => {};
let categories: ReturnType<typeof createCategories> | undefined;
// Where the questions can be read: under the preview on small screens, where it
// stays on top, and under the categories where they stay on top instead.
function contentTop(): number {
  const preview = $('preview').getBoundingClientRect(), builder = $('builder').getBoundingClientRect();
  if (preview.left < builder.left - 1 || getComputedStyle($('preview')).position !== 'sticky') {
    const bar = document.querySelector<HTMLElement>('#panel > .cats');
    return bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0;
  }
  return Math.max(0, preview.bottom);
}
function theStage() {
  if (stage) return stage;
  stage = createStage($('viewport'), document.getElementById('cake') as unknown as SVGSVGElement, {
    change(kind, can3d) {
      $('toggle3d').hidden = !can3d;
      $('toggle3d').setAttribute('aria-pressed', String(kind === '3d'));
      for (const id of ['left', 'right', 'reset', 'closer', 'farther']) $(id).hidden = kind !== '3d';
    },
    tap: () => { if (!$<HTMLDialogElement>('viewer').open) tapped(); },
  });
  $<HTMLDialogElement>('viewer').addEventListener('close', () => {
    $('preview').prepend($('scene'));
    stage!.setFull(false);
  });
  stage.start();
  return stage;
}

export function createBuilder(o: BuilderOptions) {
  const {doc, version, type: t} = o;
  const key = storageKey(o.slug, t.id);
  const pages = layout(t);
  const size = sizeOf(t);
  const pageOf = (id: string) => Math.max(0, pages.findIndex(p => p.questions.includes(id)));
  const DATE = pages.findIndex(p => p.kind === 'date');
  const question = (id: string) => t.attributes.find(a => a.id === id)!;
  const cutView = (step: number) => pages[step].questions.some(id => ['sponge', 'filling'].includes(question(id).visual ?? ''));
  const fresh = (): State => ({version, config: blank(t).config, tiered: false, mode: '', zoneId: '-', day: '', window: '', step: 0, editing: 0, plan: blankPlan()});
  // A saved draft is only trusted as far as the catalogue confirms it.
  function saved(): State {
    let raw: any;
    try { raw = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { raw = null; }
    if (!raw || raw.version !== version) return fresh();
    return {
      version, config: restore(doc, {productId: t.id, config: raw.config})?.config ?? blank(t).config,
      tiered: raw.tiered === true, mode: raw.mode === 'unit' || raw.mode === 'kilo' ? raw.mode : '',
      zoneId: (doc.zones ?? []).some(z => z.id === raw.zoneId) ? raw.zoneId : '-',
      day: /^\d{4}-\d{2}-\d{2}$/.test(raw.day) ? raw.day : '', window: typeof raw.window === 'string' ? raw.window : '',
      step: Number.isInteger(raw.step) ? Math.max(0, Math.min(raw.step, pages.length - 1)) : 0,
      editing: Number.isInteger(raw.editing) ? Math.max(0, Math.min(raw.editing, 9)) : 0,
      plan: restorePlan(raw.plan),
    };
  }
  let state = saved();
  // A product without a filling has nothing to slice or to pull apart.
  const offered = views(t);
  const viewAt = (step: number): Mode => cutView(step) && offered.includes('cut') ? 'cut' : 'whole';
  let view: Mode = viewAt(state.step);
  let pricing: Pricing = {status: 'loading'};
  let asked = '';
  let agenda: Agenda = {status: 'loading'};
  let month = '';
  let orders = o.orders;
  // Personal data stays in memory only: nothing of it is kept in the browser.
  const contact: Contact = {name: o.name, address: '', cakeMessage: '', notes: '', accepted: false};
  let accepted = ''; // the order that was accepted
  let trouble = ''; // why the last attempt to send failed
  let sending = false;
  let pictures: Picture[] = []; // sent to the server, waiting for the order
  let uploading = 0;
  let photoTrouble = '';
  let sent: SentOrder | undefined;
  let sizeNotice = '';
  let started: Again | undefined; // the earlier order this one began from

  const price = pricer(next => { pricing = next; paintPrice(); }, o.stale, o.gone);
  const dates = agendaLoader(next => {
    agenda = next;
    if (state.step === DATE || pages[state.step].kind === 'review') refresh();
    paintSteps();
  }, o.gone);
  const fields = createQuestions({
    type: () => t, config: () => state.config, popular: o.popular, none: 'button',
    set: next => change(() => { state.config = next; }),
    mode: () => state.mode,
    setMode: next => change(() => {
      state.mode = next;
      // The size of the other way no longer applies.
      for (let i = 0; size && i < (size.repeat === 'tier' ? tiersOf(t, state.config) : 1); i++) state.config = clear(t, state.config, size, i);
      sizeNotice = '';
    }),
    typed: next => { state.config = next; keep(); paintCake(); askPrice(); }, // a name shows on the cake as it is written
  });

  const keep = () => { try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* nothing to keep */ } };
  const receiving_ = () => ({delivery: state.zoneId !== '-', zoneId: state.zoneId === '-' ? '' : state.zoneId});
  const line = () => ({kind: 'configured' as const, productId: t.id, config: state.config});
  // This product and whatever else is in the order, as the server prices them.
  const wholeOrder = () => ({...receiving_(), extras: [line(), ...lines()]});
  // An answer the server would refuse is not asked about.
  const askable = () => (broken(t, state.config).length ? {...receiving_(), extras: lines()} : wholeOrder());
  // True while the wanted date is known to take this order.
  const dateFits = () => agenda.status === 'ok' && agenda.days.includes(state.day) && agenda.windows.includes(state.window);

  function askPrice(again = false) {
    const problem = broken(t, state.config)[0];
    const body = wholeOrder();
    const signature = JSON.stringify([problem ?? '', body]);
    if (signature === asked && !again) return;
    asked = signature;
    if (!sized(t, state.config)) return price.idle('Escolha o tamanho para começar');
    if (problem) return price.idle(problem);
    price.ask(body, version);
  }

  function paintCake() {
    const s = theStage();
    const bar = document.querySelector<HTMLElement>('#scene > .views')!;
    const spec = visual(t, state.config);
    // A number or letter cake is already open: there is no slice or stack to show.
    const modes: Mode[] = spec.shape === 'number' || spec.shape === 'letter' ? ['whole'] : offered;
    if (!modes.includes(view)) view = 'whole';
    bar.hidden = modes.length === 1;
    for (const radio of bar.querySelectorAll<HTMLInputElement>('input')) radio.parentElement!.hidden = !modes.includes(radio.value as Mode);
    s.show(spec, view);
    $('viewport').setAttribute('aria-label', describe(t, state.config, view));
    for (const radio of document.querySelectorAll<HTMLInputElement>('input[name=view]')) {
      radio.checked = radio.value === view;
      radio.disabled = !sized(t, state.config);
    }
    $<HTMLButtonElement>('enlarge').disabled = !sized(t, state.config);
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
    keep();
    paintSteps();
    refresh();
    paintCake();
    askPrice();
    dates.ask(askable());
  }

  function go(step: number) {
    change(() => {
      state.step = step;
      view = viewAt(step);
    });
    const heading = $('step-title');
    heading.focus({preventScroll: true});
    const top = $('builder').getBoundingClientRect().top - $('preview').getBoundingClientRect().height - 8;
    if (top < 0) scrollBy({top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }

  const answered = (id: string) => state.config.answers.some(a => a.attr === id);
  const complete = (i: number): boolean => {
    const page = pages[i];
    if (page.kind === 'date') return dateFits();
    if (page.kind === 'review') return false;
    const left = pending(t, state.config);
    const asked_ = slots(t, state.config).filter(s => page.questions.includes(s.attr.id));
    if (page.kind === 'decoration') return page.questions.some(answered);
    return asked_.every(s => !left.includes(s.title)) && (page.kind !== 'size' || sized(t, state.config));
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

  function receiving() {
    if (!doc.zones?.length) return [];
    return [fields.choices('Como receber', 'zone', false, [
      {value: '-', name: 'Vou retirar', checked: state.zoneId === '-'},
      ...doc.zones.map(z => ({value: z.id, name: 'Entrega: ' + z.name, checked: z.id === state.zoneId})),
    ], id => change(() => { state.zoneId = id; }))];
  }

  const pastOrders = () => orderList(orders, o.repeat, o.ready);

  function dateStep() {
    const parts: HTMLElement[] = [...receiving()];
    if (trouble) parts.unshift(el('p', {className: 'warning', role: 'alert', textContent: trouble}));
    if (agenda.status === 'loading') parts.push(el('p', {className: 'hint', textContent: 'Consultando a agenda…'}));
    else if (agenda.status === 'error') {
      parts.push(el('p', {textContent: 'Não foi possível consultar a agenda.'}),
        el('button', {type: 'button', className: 'link', textContent: 'Tentar de novo',
          onclick: () => dates.ask(askable(), true)}));
    } else if (!agenda.open) {
      parts.push(el('p', {className: 'notice', textContent: 'Esta confeitaria ainda não recebe pedidos por aqui. Fale com ela pelo WhatsApp.'}));
    } else if (!agenda.days.length) {
      parts.push(el('p', {textContent: 'Não há datas livres para este pedido. Fale com a confeitaria ou escolha um tamanho menor.'}));
    } else {
      if (state.day && !agenda.days.includes(state.day)) {
        parts.push(el('p', {className: 'warning', textContent: `${longDay(state.day)} não está disponível para este pedido. Escolha outro dia.`}));
      }
      parts.push(
        calendar(agenda.days, state.day, month,
          day => change(() => { state.day = day; trouble = ''; }),
          to => { month = to; refresh(); }),
        fields.choices('Horário', 'window', false, windowChoices(agenda, state.day, state.window),
          w => change(() => { state.window = w; trouble = ''; })),
        ...(state.day || state.window ? [el('button', {type: 'button', className: 'link clear-choice', id: 'clear-date', textContent: 'Limpar data e horário',
          onclick: () => change(() => { state.day = ''; state.window = ''; trouble = ''; })})] : []),
        el('p', {className: 'hint', textContent: 'A data só fica reservada quando você envia o pedido.'}));
    }
    return parts;
  }

  // ---- size ----
  const fee = (n: number) => t.tierFees?.find(f => f.tiers === n);
  const tierChoices = () => t.tiers ? Array.from({length: t.tiers.max - t.tiers.min + 1}, (_, i) => t.tiers!.min + i).filter(n => !fee(n)?.off) : [1];
  // One weight for the whole product, in many steps, moves with − and +; a few
  // sizes, or one size per tier, are picked from a list.
  const both = !!size && sizeModes(size).length > 1;
  const weighed = !size || size.repeat === 'tier' ? [] : size.options.filter(w => !both || w.byWeight);
  const weights: PChoice[] = weighed.every(w => w.weightG) ? [...weighed].sort((a, b) => (a.weightG ?? 0) - (b.weightG ?? 0)) : [];
  const stepped = weights.length > 6;
  // The − and + are on screen: there are many weights and the customer buys by weight.
  const stepping = () => stepped && (!both || sizeMode(state.config, size!, state.mode) === 'kilo');
  const minOf = (tiers: number) => Math.max(weights[0]?.weightG ?? 0, fee(tiers)?.minG ?? 0);
  const fitting = () => weights.filter(w => (w.weightG ?? 0) >= minOf(tiersOf(t, state.config)) && !unavailable(t, state.config, size!, 0, w, state.mode));
  const grams = () => weightOf(t, state.config);
  const top = () => weights[weights.length - 1]?.weightG ?? 0;

  // Round is the usual shape: picking a size starts with it, still changeable.
  function defaultShape(c: Config): Config {
    const attr = t.attributes.find(a => a.visual === 'shape');
    if (!attr || c.answers.some(a => a.attr === attr.id) || !attr.options.some(x => x.look === 'round')) return c;
    return toggle(t, c, attr, 0, attr.options.find(x => x.look === 'round')!.id);
  }
  const withWeight = (c: Config, w: PChoice) => defaultShape(toggle(t, clear(t, c, size!, 0), size!, 0, w.id));
  function setWeight(w: PChoice) {
    state.config = withWeight(state.config, w);
    sizeNotice = '';
  }
  // A number of tiers heavier than the weight raises the weight, and says so.
  function setTiers(n: number) {
    state.config = resize(t, state.config, {tiers: n});
    state.tiered = true;
    sizeNotice = '';
    if (stepping() && grams() && grams() < minOf(n)) {
      const w = fitting()[0];
      if (w) { state.config = withWeight(state.config, w); sizeNotice = `Para ${tiersText(n)} o mínimo é ${kgText(w.weightG!)}: ajustamos o peso.`; }
    }
  }
  // From the calculator: the weight, and more tiers only if this many cannot take it.
  function useWeight(wanted: number) {
    const w = fitting().find(x => (x.weightG ?? 0) >= wanted) ?? fitting().at(-1);
    if (w) setWeight(w);
  }

  const sizing = {stepG: stepped ? (weights[1].weightG! - weights[0].weightG!) : 0, minG: weights[0]?.weightG ?? 0, maxG: top()};
  const peopleAt = (g: number) => Math.floor(g / perGuest(state.plan, doc.portion));
  // Said under the weight; it follows the calculator without redrawing the step.
  function weightHint() {
    const advice = advise(state.plan, sizing, doc.portion);
    const parts = [`De ${kgText(minOf(tiersOf(t, state.config)))} a ${kgText(top())}, de ${kgText(sizing.stepG)} em ${kgText(sizing.stepG)}.`];
    if (grams() && state.plan.guests) {
      parts.push(`${kgText(grams())} serve cerca de ${peopleAt(grams())} pessoas.`);
      if (advice && !advice.over && advice.weightG === grams()) parts.push('É o que a calculadora sugeriu.');
    } else if (grams()) {
      parts.push(`Serve cerca de ${Math.floor(grams() / doc.portion.sliceG)} fatias.`);
    }
    return parts.join(' ');
  }
  // Built once: it updates itself in place so its animation is not restarted.
  const helper: Helper | undefined = stepped ? createHelper(sizing, doc.portion, () => state.plan,
    () => { keep(); const hint = document.getElementById('weight-hint'); if (hint) hint.textContent = weightHint(); },
    g => change(() => useWeight(g)), grams) : undefined;

  function weightField() {
    const list = fitting(), at = list.findIndex(w => w.weightG === grams()), lot = kgText(sizing.stepG);
    const less = el('button', {type: 'button', id: 'weight-less', textContent: '−', ariaLabel: `${lot} a menos`,
      disabled: at <= 0, onclick: () => change(() => setWeight(list[at - 1]))});
    const more = el('button', {type: 'button', id: 'weight-more', textContent: '+', ariaLabel: `${lot} a mais`,
      disabled: at === list.length - 1, onclick: () => change(() => setWeight(list[at + 1]))});
    const shown = el('output', {id: 'weight', textContent: grams() ? kgText(grams()) : 'Escolha'});
    shown.setAttribute('aria-live', 'polite');
    return el('fieldset', {className: 'weight'}, el('legend', {textContent: 'Quantos quilos?'}),
      el('div', {className: 'stepper'}, less, shown, more),
      el('p', {className: 'hint', id: 'weight-hint', textContent: weightHint()}),
      ...(sizeNotice ? [el('p', {className: 'warning', textContent: sizeNotice})] : []));
  }

  function sizeStep(page: Page) {
    helper?.update();
    const parts: HTMLElement[] = [...pastOrders()];
    if (stepping()) parts.push(...(both ? [fields.modeChoice(size!)] : []), helper!.node, weightField());
    else if (stepped) parts.push(...slots(t, state.config).filter(s => s.attr.id === size!.id).map(s => fields.block(s, s.attr.name)));
    if (tierChoices().length > 1) {
      parts.push(fields.choices('Quantos andares?', 'tiers', false, tierChoices().map(n => ({
        value: String(n), name: tiersText(n),
        note: stepping() && minOf(n) > minOf(tierChoices()[0]) ? `a partir de ${kgText(minOf(n))}` : '',
        checked: n === tiersOf(t, state.config) && (state.tiered || !size || grams() > 0),
      })), n => change(() => setTiers(Number(n)))));
    }
    return [...parts, ...questionBlocks(stepped ? page.questions.filter(id => id !== size!.id) : page.questions)];
  }

  // The questions of a page. When some repeat per tier, one tier is shown at a time.
  function questionBlocks(ids: string[]): HTMLElement[] {
    const open = slots(t, state.config).filter(s => ids.includes(s.attr.id));
    const n = tiersOf(t, state.config);
    const marked = (s: (typeof open)[number], title: string) => {
      const block = fields.block(s, title);
      block.dataset.question = s.attr.id;
      return block;
    };
    if (n <= 1 || !open.some(s => s.attr.repeat === 'tier')) return open.map(s => marked(s, s.attr.name));
    state.editing = Math.max(0, Math.min(state.editing, n - 1));
    const names = tierNames(n), left = pending(t, state.config);
    const tabs = fields.choices('Qual andar?', 'tier', false, names.map((name, i): Choice => ({
      value: String(i), checked: i === state.editing,
      name: name + (slots(t, state.config).filter(s => s.tier === i && s.attr.repeat === 'tier' && s.attr.required).every(s => !left.includes(s.title)) ? ' ✓' : ''),
    })), i => change(() => { state.editing = Number(i); }));
    tabs.className = 'tabs';
    return [tabs, ...open.filter(s => s.attr.repeat !== 'tier' || s.tier === state.editing)
      .map(s => marked(s, s.attr.repeat === 'tier' ? `${s.attr.name} — ${names[state.editing].toLowerCase()}` : s.attr.name))];
  }

  // A step with more than one question starts with a way to each of them.
  function categorised(blocks: HTMLElement[]): HTMLElement[] {
    const shown = blocks.filter(b => b.dataset.question);
    if (shown.length < 2) return blocks;
    const list = shown.map(b => {
      const a = question(b.dataset.question!);
      return {id: a.id, name: a.name, icon: roleOf(a) ?? (a.interaction === 'size' ? 'size' : 'other'), done: answered(a.id)};
    });
    categories ??= createCategories(contentTop);
    return [categories.build(list, shown), ...blocks];
  }

  // ---- review ----
  function reviewStep() {
    const c = state.config, n = tiersOf(t, c);
    const zone = doc.zones?.find(z => z.id === state.zoneId);
    const shape = t.attributes.find(a => a.visual === 'shape');
    const rows: [string, string, number][] = [
      ['Data', state.day && state.window && agenda.status === 'ok' ? slotText(state.day, state.window, agenda.timezone) : '', DATE],
      ['Receber', zone ? 'Entrega: ' + zone.name : 'Vou retirar', DATE],
    ];
    if (size || n > 1) {
      const chosenSize = sizeText(t, c);
      rows.push(['Tamanho', [chosenSize, chosenSize && t.tiers ? tiersText(n) : '', shape ? answerNames(c, shape, 0).toLowerCase() : ''].filter(Boolean).join(', '), 0]);
    }
    const open = slots(t, c).filter(s => s.attr.interaction !== 'size' && s.attr.visual !== 'shape');
    const flavour = (i: number) => open.filter(s => s.attr.repeat === 'tier' && s.tier === i);
    let flavoured = false;
    for (const s of open) {
      if (s.attr.repeat === 'tier') {
        if (flavoured) continue;
        flavoured = true;
        for (let i = 0; i < n; i++) {
          rows.push([n > 1 ? `Andar ${tierNames(n)[i].toLowerCase()}` : 'Sabor',
            flavour(i).map(x => answerNames(c, x.attr, i)).filter(Boolean).join(' com '), pageOf(s.attr.id)]);
        }
        continue;
      }
      const value = answerNames(c, s.attr, 0) || (s.attr.required ? '' : s.attr.visual === 'color' ? 'Sem cor' : 'Nenhuma');
      rows.push([s.attr.name, value, pageOf(s.attr.id)]);
    }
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
        onclick: () => change(() => { state = fresh(); view = 'whole'; trouble = ''; })})];
  }

  // What is still missing before the order can go.
  function missing(): string[] {
    const cart = current()?.cart;
    return [
      agenda.status === 'ok' && !agenda.open ? 'a confeitaria ainda não abriu a agenda de pedidos' : !dateFits() ? 'a data e o horário' : '',
      broken(t, state.config)[0] ?? (!cart ? (sized(t, state.config) ? 'o preço' : 'o tamanho') : cart.missing.join(', ')),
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
    const order = JSON.stringify(wholeOrder());
    const check = el('input', {type: 'checkbox', id: 'accept', checked: accepted === order,
      onchange: () => { accepted = check.checked ? order : ''; }});
    if (agenda.status === 'ok' && !agenda.open) {
      return [el('p', {className: 'notice', textContent: 'Esta confeitaria ainda não recebe pedidos por aqui. Fale com ela pelo WhatsApp.'}),
        el('p', {id: 'trouble', className: 'warning', role: 'alert', textContent: trouble})];
    }
    return [
      el('h3', {textContent: 'Seu pedido'}),
      haveAccount(t.id),
      field('name', 'Seu nome', 80, {autocomplete: 'name'}),
      ...(state.zoneId !== '-' ? [field('address', 'Endereço de entrega', 300, {autocomplete: 'street-address'})] : []),
      field('cakeMessage', 'Frase no bolo (opcional)', 60),
      field('notes', 'Observações (opcional)', 500),
      ...photoSection(),
      el('p', {className: 'hint', textContent: 'Tem alergia ou restrição? Fale direto com a confeiteira antes de pedir.'}),
      el('label', {className: 'option accept'}, check, el('span', {textContent: 'Li o resumo, o valor e os alergênicos deste pedido.'})),
      el('p', {id: 'trouble', className: 'warning', role: 'alert', textContent: trouble}),
      el('p', {className: 'notice', textContent: 'Sem pagamento agora. O pedido só vale depois que a confeitaria confirmar.'}),
    ];
  }

  async function submit() {
    const left = missing(), cart = current()?.cart;
    if (left.length || !cart) {
      trouble = `Falta: ${left.join('; ')}.`;
      refresh();
      return document.getElementById('trouble')?.scrollIntoView({block: 'center', behavior: 'auto'});
    }
    sending = true;
    trouble = '';
    paintSteps();
    refresh();
    const outcome = await send({
      selection: receiving_(), extras: [line(), ...lines()], catalogVersion: version, day: state.day, window: state.window, timezone: viewerZone(),
      name: contact.name, address: state.zoneId === '-' ? '' : contact.address, cakeMessage: contact.cakeMessage, notes: contact.notes,
      totalCents: cart.totalCents, ceilingCents: cart.ceilingCents, accepted: true,
      photoIds: pictures.map(p => p.id),
    });
    sending = false;
    paintSteps();
    if (outcome.ok) {
      sent = outcome.order;
      started = undefined;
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
    if (outcome.code === 'LINK_UNAVAILABLE') return o.stop(outcome.code);
    if (outcome.code === 'CATALOG_CHANGED') return location.reload();
    if (outcome.code === 'PRICE_CHANGED') askPrice(true);
    if (outcome.code !== 'SLOT_UNAVAILABLE') setTimeout(() => document.getElementById('trouble')?.scrollIntoView({block: 'center'}));
    if (outcome.code === 'SLOT_UNAVAILABLE') {
      dates.ask(askable(), true);
      return go(DATE); // the reason shows there
    }
    refresh();
  }

  function doneScreen(order: SentOrder) {
    return [
      ...simulationNote(order),
      el('div', {className: 'success', role: 'status'},
        el('span', {className: 'tick', 'aria-hidden': 'true', textContent: '✓'}),
        el('p', {textContent: 'Recebemos o seu pedido. Guarde o número:'}),
        el('p', {className: 'number-label', textContent: 'Número do pedido'}),
        el('strong', {className: 'protocol', textContent: order.protocol})),
      el('p', {textContent: `Para ${orderWhen(order)}.`}),
      el('p', {textContent: `Estimativa: ${brl(order.totalCents)}${order.partial ? ' + itens a calcular' : ''}.`}),
      el('p', {className: 'warning', textContent: 'Ainda não está confirmado. A confeitaria vai responder pelo WhatsApp.'}),
      ...simulatedMessage(order),
      el('button', {type: 'button', textContent: 'Montar outro bolo', onclick: () => {
        sent = undefined;
        accepted = '';
        change(() => { state = fresh(); view = 'whole'; });
        dates.ask(askable(), true);
        scrollTo({top: 0, behavior: 'auto'});
      }}),
    ];
  }

  function paintPanel() {
    const page = pages[state.step];
    const content = sent ? doneScreen(sent) : page.kind === 'list' ? categorised(questionBlocks(page.questions))
      : page.kind === 'size' ? sizeStep(page) : page.kind === 'decoration' ? categorised(questionBlocks(page.questions))
      : page.kind === 'date' ? dateStep() : reviewStep();
    const only = page.questions.length === 1 ? question(page.questions[0]).name.toLowerCase() : '';
    const heading = page.kind === 'list' ? (only ? `Escolha: ${only}` : 'Escolha as opções')
      : {size: t.attributes.some(a => a.visual === 'shape') ? 'Tamanho e formato' : 'Tamanho', decoration: 'Decoração', date: 'Data e entrega', review: 'Revise e envie o pedido'}[page.kind];
    const title = el('h2', {id: 'step-title', tabIndex: -1, textContent: sent ? 'Pedido enviado com sucesso!' : heading});
    $('panel').replaceChildren(title, ...(started && !sent ? [againNote(started)] : []), ...content);
    paintQuote();
  }

  const current = (): Quote | undefined => (pricing.status === 'fresh' ? pricing.quote : undefined);
  const mine = (cart: Cart) => cart.extras[0];

  function allergens(): HTMLElement[] {
    const quote = current();
    if (!quote) {
      const why = pricing.status === 'loading' ? 'Atualizando a lista…'
        : pricing.status === 'error' ? 'Não foi possível confirmar os alergênicos deste bolo.'
        : 'A lista aparece depois que você escolher o tamanho.';
      return [el('h3', {textContent: 'Alergênicos'}), el('p', {textContent: why})];
    }
    return allergenBlock(quote.cart, quote.cart.complete);
  }

  // What the customer accepts: a closed price, or the range of the weighing.
  function terms(cart: Cart) {
    let text = cart.ceilingCents > cart.totalCents
      ? `Estimativa de ${brl(cart.totalCents)}. O valor final segue o peso do bolo pronto e fica entre ${brl(cart.floorCents)} e ${brl(cart.ceilingCents)}. Acima disso, só com a sua aprovação.`
      : 'Preço fechado: o valor não muda com a pesagem.';
    if (cart.partial) text += ' Há itens que a confeiteira ainda vai calcular e que não estão neste valor.';
    return text;
  }

  function breakdown(): HTMLElement[] {
    const title = el('h3', {textContent: 'O que compõe o preço'});
    const cart = current()?.cart;
    if (!cart) return [title, el('p', {textContent: pricing.status === 'idle' ? pricing.next : pricing.status === 'loading' ? 'Calculando…' : 'Preço indisponível.'})];
    const g = mine(cart)?.weightG ?? 0;
    const about = [g ? `Cerca de ${kgText(g)}, ${Math.floor(g / doc.portion.sliceG)} fatias.` : '', cart.leadDays ? `Pedir com ${cart.leadDays} dias de antecedência.` : ''].filter(Boolean).join(' ');
    const rows = [...cart.extras.flatMap(e => e.lines), ...(cart.deliveryLine ? [cart.deliveryLine] : [])];
    return [title,
      el('p', {textContent: about}),
      el('ul', {className: 'lines'}, ...rows.map(l => el('li', {}, el('span', {textContent: l.label}),
        el('span', {textContent: l.amountCents == null ? 'a calcular' : brl(l.amountCents)})))),
      el('p', {textContent: cart.complete ? '' : `Falta escolher: ${cart.missing.join(', ')}.`}),
      el('p', {className: 'notice', textContent: terms(cart)})];
  }

  function paintQuote() {
    document.getElementById('quote')?.replaceChildren(...breakdown(), ...allergens());
    const sheet = $<HTMLDialogElement>('sheet');
    if (sheet.open) $('sheet-body').replaceChildren(...(sheet.dataset.kind === 'price' ? breakdown : allergens)());
  }

  function paintPrice() {
    const cart = current()?.cart;
    let label = '', value = '';
    if (pricing.status === 'idle') value = pricing.next;
    else if (pricing.status === 'loading') value = 'Calculando…';
    else if (pricing.status === 'error') { label = pricing.message; value = 'Preço indisponível'; }
    else if (cart && !cart.complete) {
      const left = mine(cart)?.missing.length ? mine(cart).missing : cart.missing;
      value = left.length > 2 ? `Faltam ${left.length} escolhas` : 'Falta ' + left.join(' e ');
    } else if (cart) {
      label = cart.ceilingCents > cart.totalCents ? 'Valor estimado' : 'Valor';
      value = brl(cart.totalCents) + (cart.partial ? ' + itens a calcular' : '');
    }
    $('price-label').textContent = label;
    $('price-value').textContent = value;
    $('price').dataset.status = pricing.status;
    $('price').dataset.money = cart?.complete ? '1' : ''; // an amount is shown large, words are not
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
    if (!sized(t, state.config)) return;
    const dialog = $<HTMLDialogElement>('viewer');
    $('viewer-body').append($('scene'));
    dialog.showModal();
    theStage().setFull(true);
  }

  // The buttons of the page act on the product on screen.
  function bind() {
    tapped = enlarge;
    $('enlarge').onclick = enlarge;
    $('toggle3d').onclick = () => theStage().toggle();
    $('left').onclick = () => theStage().rotate(-Math.PI / 4);
    $('right').onclick = () => theStage().rotate(Math.PI / 4);
    $('reset').onclick = () => theStage().reset();
    $('closer').onclick = () => theStage().zoom(1.25);
    $('farther').onclick = () => theStage().zoom(.8);
    $('back').onclick = () => go(state.step - 1);
    $('next').onclick = () => (state.step === pages.length - 1 ? submit() : go(state.step + 1));
    $('price').onclick = () => sheet('price');
    $('allergens').onclick = () => sheet('allergens');
    $('retry').onclick = () => askPrice(true);
    for (const radio of document.querySelectorAll<HTMLInputElement>('input[name=view]')) {
      radio.onchange = () => { view = radio.value as Mode; paintCake(); };
    }
  }

  function start() {
    bind();
    $('app').hidden = false;
    paintSteps();
    paintPanel();
    paintCake();
    askPrice(true);
    dates.ask(askable(), true);
  }
  return {
    start,
    // Back from the other products: what is in the order may have changed.
    refresh() { asked = ''; start(); },
    // A preset as the start of this one: its answers, as a copy; the date and contact are chosen after.
    from(line: ConfiguredLine) {
      started = undefined; sent = undefined; accepted = ''; pictures = [];
      state = {...fresh(), config: structuredClone(line.config), tiered: line.config.tiers > 0};
      view = viewAt(0);
      asked = '';
      start();
      keep();
    },
    // An earlier order as the start of this one: the date is chosen again.
    again(a: Again, lead: ConfiguredLine) {
      started = a;
      sent = undefined; accepted = '';
      contact.address = a.address; contact.cakeMessage = a.cakeMessage; contact.notes = a.notes; contact.accepted = false;
      pictures = [];
      state = {...fresh(), config: lead.config, tiered: true, zoneId: a.zoneId, step: DATE};
      view = viewAt(DATE);
      asked = '';
      start();
      keep();
      $('step-title').focus({preventScroll: true});
    },
  };
}
