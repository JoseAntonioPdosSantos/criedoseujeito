// "How many people will eat?": a small guide in the size step. It is built once
// and updated in place, so the plates and the meter animate instead of
// restarting at every touch.
import {$, el} from './dom';
import {advise, MAX_GUESTS, PARTIES, perGuest, SLICES, type Plan} from './portion';
import {kgText} from './sizing';
import type {Portion, Sizing} from './types';

const SHOWN = 60; // plates drawn; more would only be noise
const QUICK = [10, 20, 30, 50, 80];

export interface Helper { node: HTMLElement; update(): void; }

export function createHelper(sizing: Sizing, rules: Portion, plan: () => Plan, save: () => void, pick: (weightG: number) => void, chosen: () => number): Helper {
  const input = el('input', {type: 'number', id: 'guests', min: '1', max: String(MAX_GUESTS), inputMode: 'numeric',
    placeholder: '0'}) as HTMLInputElement;
  input.setAttribute('aria-describedby', 'helper-result');
  const less = el('button', {type: 'button', id: 'guests-less', textContent: '−', ariaLabel: 'Uma pessoa a menos'});
  const more = el('button', {type: 'button', id: 'guests-more', textContent: '+', ariaLabel: 'Uma pessoa a mais'});
  const plates = el('div', {className: 'plates', id: 'plates'});
  plates.setAttribute('aria-hidden', 'true');
  const extra = el('span', {className: 'more-plates'});
  const fill = el('div', {className: 'fill'});
  const track = el('div', {className: 'track'}, fill);
  const ticks = el('div', {className: 'ticks'});
  const result = el('p', {className: 'result', id: 'helper-result'});
  result.setAttribute('aria-live', 'polite');
  const use = el('button', {type: 'button', className: 'primary', id: 'use-size'});
  const kids = el('input', {type: 'checkbox', id: 'kids'}) as HTMLInputElement;

  const set = (apply: (p: Plan) => void) => { apply(plan()); save(); update(); };
  const setGuests = (n: number) => set(p => { p.guests = Math.max(0, Math.min(MAX_GUESTS, Math.round(n) || 0)); });
  input.oninput = () => set(p => { const n = Math.round(Number(input.value)); p.guests = n >= 1 ? Math.min(MAX_GUESTS, n) : 0; });
  input.onblur = () => { input.value = plan().guests ? String(plan().guests) : ''; };
  less.onclick = () => setGuests(plan().guests - 1);
  more.onclick = () => setGuests(plan().guests + 1);
  kids.onchange = () => set(p => { p.kids = kids.checked; });

  const radios = <T extends string>(title: string, name: string, items: {value: T; name: string; note: string}[], current: (p: Plan) => T,
    apply: (p: Plan, v: T) => void) => {
    const inputs = items.map(item => {
      const r = el('input', {type: 'radio', name, value: item.value, id: `${name}-${item.value}`}) as HTMLInputElement;
      r.onchange = () => set(p => apply(p, item.value));
      return {item, r};
    });
    const node = el('fieldset', {className: 'mini'}, el('legend', {textContent: title}),
      el('div', {className: 'options'}, ...inputs.map(({item, r}) =>
        el('label', {className: 'option'}, r, el('span', {className: 'name'}, item.name, el('small', {textContent: item.note}))))));
    return {node, sync: () => inputs.forEach(({item, r}) => { r.checked = item.value === current(plan()); })};
  };
  const party = radios('Que outras sobremesas haverá?', 'party', PARTIES, p => p.party, (p, v) => { p.party = v; });
  const slice = radios('Como é a fatia?', 'slice', SLICES, p => p.slice, (p, v) => { p.slice = v; });

  // Closed at first: the guide is there for whoever wants it.
  const node = el('details', {className: 'helper', id: 'helper'},
    el('summary', {textContent: 'Não sabe quantos quilos? Conte as pessoas'}),
    el('p', {className: 'hint', textContent: 'Diga quantas pessoas vão comer e mostramos o tamanho que costuma bastar.'}),
    el('div', {className: 'guests'}, less, el('label', {className: 'sr', htmlFor: 'guests', textContent: 'Quantas pessoas vão comer bolo'}), input, more),
    el('div', {className: 'quick'}, ...QUICK.map(n => el('button', {type: 'button', textContent: String(n), id: `quick-${n}`,
      ariaLabel: `${n} pessoas`, onclick: () => setGuests(n)}))),
    plates,
    el('div', {className: 'meter'}, track, ticks),
    result, use,
    el('details', {className: 'adjust', id: 'adjust'}, el('summary', {textContent: 'Ajustar a porção'}),
      party.node, slice.node,
      el('label', {className: 'option kids'}, kids, el('span', {className: 'name'}, 'A maioria são crianças', el('small', {textContent: 'porções menores'})))));

  function update() {
    const p = plan();
    if (document.activeElement !== input) input.value = p.guests ? String(p.guests) : '';
    kids.checked = p.kids;
    party.sync(); slice.sync();

    // one plate per person, new ones popping in one after the other
    const want = Math.min(p.guests, SHOWN);
    while (plates.children.length > want) plates.lastElementChild!.remove();
    for (let i = plates.children.length; i < want; i++) {
      const plate = el('span', {className: 'plate'});
      plate.style.animationDelay = `${Math.min(i, 12) * 25}ms`;
      plates.append(plate);
    }
    extra.textContent = p.guests > SHOWN ? `+${p.guests - SHOWN}` : '';
    if (extra.textContent) plates.append(extra); else extra.remove();

    const a = advise(p, sizing, rules);
    const mark = a ? Math.min(100, (a.weightG / sizing.maxG) * 100) : 0;
    fill.style.width = `${a ? Math.min(100, (Math.min(a.grams, sizing.maxG) / sizing.maxG) * 100) : 0}%`;
    fill.dataset.over = a?.over ? '1' : '';
    ticks.replaceChildren(...(a ? [(() => {
      const tick = el('span', {className: 'tick', textContent: kgText(a.weightG)});
      tick.style.left = `${mark}%`;
      tick.dataset.pick = '1';
      return tick;
    })()] : []));

    if (!a) {
      result.textContent = 'Informe o número de pessoas para ver a sugestão.';
      use.hidden = true;
      return;
    }
    const conta = `${p.guests} ${p.guests === 1 ? 'pessoa' : 'pessoas'} × ${perGuest(p, rules)} g = ${kgText(a.grams)} de bolo pronto.`;
    if (a.over) {
      result.textContent = `${conta} Passa do maior bolo da confeitaria (${kgText(sizing.maxG)}), que dá ${a.short} fatias a menos: peça o maior e fale com a confeitaria sobre um bolo extra.`;
    } else if (a.roomy) {
      result.textContent = `${conta} O menor bolo desta confeitaria é de ${kgText(a.weightG)}, mais do que o necessário: vai sobrar bastante.`;
    } else {
      result.textContent = `${conta} Sugestão: ${kgText(a.weightG)}${a.spare ? `, com ${a.spare} ${a.spare === 1 ? 'fatia' : 'fatias'} de folga para repetir` : ''}.`;
    }
    use.hidden = false;
    use.disabled = chosen() === a.weightG;
    use.textContent = use.disabled ? `${kgText(a.weightG)} já escolhido ✓` : `Usar ${kgText(a.weightG)}`;
    use.onclick = () => pick(a.weightG);
  }
  update();
  return {node, update};
}
