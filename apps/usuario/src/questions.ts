// The fields of a configured product's questions, shared by the builder and the
// one-page screen. Nothing here knows what a cake or a tart is.
import {bumpSplit, bumpUnits, clear, countOf, inMode, isOn, setText, setUnits, sizeMode, sizeModes, splitOf, splitRules, splitSum, stack, textOf, toggle, unavailable, unitsOf, type Config, type SizeMode, type Slot} from './configured';
import {el} from './dom';
import {COLORS} from './render/shared';
import {kgText} from './sizing';
import {MANY} from './steps';
import type {PChoice, PQuestion, ProductType} from './types';

export interface Host {
  type(): ProductType; config(): Config;
  set(next: Config): void; // a tap: keep it and redraw
  typed(next: Config): void; // while writing: keep it without redrawing
  popular?: Set<string>; // options this shop's customers choose most
  // "By size" or "by the kilo", when the product is sold both ways.
  mode(): SizeMode | '';
  setMode(next: SizeMode): void;
  // How an optional single answer is taken off.
  none: 'radio' | 'button';
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ALL = '', TOP = '★';

export const stepper = (label: string, value: number, less: () => void, more: () => void, canLess: boolean, canMore: boolean, text?: string, lot = 1) =>
  el('div', {className: 'stepper' + (lot > 1 ? ' lot' : '')},
    el('button', {type: 'button', ariaLabel: `Diminuir ${label}`, textContent: lot > 1 ? `−${lot}` : '−', disabled: !canLess, onclick: less}),
    el('output', {className: 'count', ariaLive: 'polite', textContent: text ?? String(value)}),
    el('button', {type: 'button', ariaLabel: `Aumentar ${label}`, textContent: lot > 1 ? `+${lot}` : '+', disabled: !canMore, onclick: more}));

export interface Choice { value: string; name: string; note?: string; swatch?: string; checked: boolean; disabled?: boolean; category?: string; popular?: boolean; }

export function createQuestions(host: Host) {
  // Long lists get a search box and a line with what is chosen, so nobody scrolls to find it.
  const searches = new Map<string, string>(), shelf = new Map<string, string>();

  function choices(title: string, name: string, multiple: boolean, given: Choice[], pick: (value: string, on: boolean) => void, hint = '', clearAll?: () => void) {
    const many = given.length > MANY;
    // The most chosen come first (up to 6), marked; the rest keep the shop's order.
    const top = many ? given.filter(i => i.popular).slice(0, 6) : [];
    const items = many ? [...top, ...given.filter(i => !top.includes(i))] : given;
    const labels = items.map(item => {
      const input = el('input', {type: multiple ? 'checkbox' : 'radio', name, value: item.value, id: `${name}-${item.value || 'none'}`,
        checked: item.checked, disabled: !!item.disabled});
      input.onchange = () => pick(item.value, input.checked);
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
    // A choice that was made can be taken back, not only swapped for another.
    if (clearAll && given.some(i => i.checked)) {
      set.append(el('button', {type: 'button', className: 'link clear-choice', id: `clear-${name}`, textContent: 'Limpar seleção', onclick: clearAll}));
    }
    return set;
  }

  const note = (o: PChoice) => [o.weightG && !o.name.includes('kg') ? kgText(o.weightG) : '', o.charge === 'on_request' ? 'sob consulta' : '', o.note ?? ''].filter(Boolean).join(' · ');
  const swatch = (attr: PQuestion, o: PChoice) => {
    const group = attr.visual as keyof typeof COLORS;
    return group === 'sponge' || group === 'filling' || group === 'color' ? COLORS[group][o.look ?? ''] || COLORS[group].generic || COLORS[group].ivory : undefined;
  };

  function unitStepper(o: PChoice, attr: PQuestion, tier: number) {
    const c = host.config(), t = host.type();
    const n = unitsOf(c, attr, tier, o.id), max = o.maxQuantity ?? 1;
    const more = bumpUnits(o, n, 1), less = bumpUnits(o, n, -1), lot = Math.max(o.step ?? 1, 1);
    return stepper(o.name, n, () => host.set(setUnits(t, host.config(), attr, tier, o.id, less)), () => host.set(setUnits(t, host.config(), attr, tier, o.id, more)),
      n > 0, more > n && n < max, undefined, lot);
  }

  // Asked first, only when the product is sold by size and by the kilo.
  function modeChoice(attr: PQuestion, tier = 0): HTMLElement {
    const t = host.type(), c = host.config(), mode = sizeMode(c, attr, host.mode());
    const items: Choice[] = sizeModes(attr).map(value => {
      const none = inMode(attr, value).every(o => unavailable(t, c, attr, tier, o));
      return {value, name: value === 'kilo' ? 'Por quilo' : 'Por tamanho', checked: mode === value, disabled: none && mode !== value,
        note: none ? 'não disponível com as suas escolhas' : ''};
    });
    return choices('Como quer pedir?', `${attr.id}-mode${attr.repeat === 'tier' ? `-${tier}` : ''}`, false, items, v => host.setMode(v as SizeMode));
  }

  // One question; suffix names the tier when the page shows one tier at a time.
  function block(s: Slot, title = s.title): HTMLElement {
    const {attr, tier} = s, name = attr.repeat === 'tier' ? `${attr.id}-${tier}` : attr.id;
    const t = host.type(), c = host.config();
    const heading = title + (attr.required ? '' : ' (opcional)');
    // Sold both ways: the way first, then only the sizes of that way.
    const both = attr.interaction === 'size' && sizeModes(attr).length > 1;
    const mode = both ? sizeMode(c, attr, host.mode()) : undefined;
    if (both && !mode) return el('div', {}, modeChoice(attr, tier));
    const offered = mode ? inMode(attr, mode) : attr.options;
    const why = (o: PChoice) => unavailable(t, c, attr, tier, o, host.mode());
    const limit = attr.max > 0 && (attr.interaction === 'multi' || attr.interaction === 'layers');
    const hint = [attr.hint, limit ? `Até ${attr.max}.` : ''].filter(Boolean).join(' ');
    const fieldset = (...body: HTMLElement[]) => el('fieldset', {}, el('legend', {textContent: heading}),
      ...(hint ? [el('p', {className: 'hint', textContent: hint})] : []), ...body);

    if (attr.interaction === 'split') return split(s);
    if (attr.interaction === 'text') {
      const input = el('textarea', {id: name, rows: 2, maxLength: 200, value: textOf(c, attr, tier), ariaLabel: title});
      input.oninput = () => host.typed(setText(t, host.config(), attr, tier, input.value));
      return fieldset(input);
    }
    const perUnit = attr.options.some(o => o.charge === 'per_unit');
    if (attr.interaction === 'layers') {
      return fieldset(el('ul', {className: 'kind-rows'}, ...attr.options.map(o => {
        const n = countOf(c, attr, tier, o.id), no = why(o);
        return el('li', {className: 'kind-row' + (n ? ' on' : '')}, el('span', {className: 'name'}, o.name, ...(no ? [el('small', {textContent: no})] : [])),
          stepper(o.name, n, () => host.set(stack(t, host.config(), attr, tier, o.id, -1)), () => host.set(stack(t, host.config(), attr, tier, o.id, 1)), n > 0, !no));
      })));
    }
    const single = attr.interaction === 'single' || attr.interaction === 'size';
    if (!single && perUnit) {
      return fieldset(el('ul', {className: 'kind-rows'}, ...attr.options.map(o => {
        const on = isOn(c, attr, tier, o.id);
        if (o.charge === 'per_unit') return el('li', {className: 'kind-row' + (on ? ' on' : '')}, el('span', {className: 'name'}, o.name,
          ...(o.included ? [el('small', {textContent: `${o.included} sem custo`})] : [])), unitStepper(o, attr, tier));
        const no = why(o), words = [note(o), no].filter(Boolean).join(' · ');
        const input = el('input', {type: 'checkbox', id: `${name}-${o.id}`, name, checked: on, disabled: !on && !!no});
        input.onchange = () => host.set(toggle(t, host.config(), attr, tier, o.id));
        return el('li', {}, el('label', {className: 'option'}, input, el('span', {className: 'name'}, o.name, ...(words ? [el('small', {textContent: words})] : []))));
      })));
    }
    const chosen = attr.options.filter(o => isOn(c, attr, tier, o.id));
    const full = !single && attr.max > 0 && chosen.length >= attr.max;
    const items: Choice[] = offered.map(o => ({value: o.id, name: o.name, note: [note(o), why(o)].filter(Boolean).join(' · '), checked: chosen.includes(o),
      disabled: !chosen.includes(o) && (full || !!why(o)), category: o.category, popular: host.popular?.has(o.id), swatch: swatch(attr, o)}));
    if (single && !attr.required && host.none === 'radio') items.unshift({value: '', name: 'Sem esta escolha', checked: !chosen.length});
    const set = choices(heading, name, !single, items,
      v => host.set(v ? toggle(t, host.config(), attr, tier, v) : clear(t, host.config(), attr, tier)),
      [hint, full ? `Máximo de ${attr.max}: desmarque uma opção para trocar.` : ''].filter(Boolean).join(' '),
      // An optional answer already has its own way off (the "no choice" row or button).
      attr.required || !single ? () => host.set(clear(t, host.config(), attr, tier)) : undefined);
    if (single && !attr.required && host.none === 'button' && chosen.length) {
      set.append(el('button', {type: 'button', className: 'link', id: `no-${name}`, textContent: attr.visual === 'color' ? 'Tirar a cor' : 'Tirar a escolha',
        onclick: () => host.set(clear(t, host.config(), attr, tier))}));
    }
    const unit = single ? chosen.find(o => o.charge === 'per_unit') : undefined;
    if (unit) set.append(unitStepper(unit, attr, tier));
    return both ? el('div', {}, modeChoice(attr, tier), set) : set;
  }

  // A quantity divided among many options, such as a hundred savouries: a meter, a filter by
  // heading and a search. It only shows and hides rows, so typing is never interrupted by a redraw.
  let find = {group: '', words: ''};
  function split(s: Slot): HTMLElement {
    const attr = s.attr, t = host.type(), c = host.config();
    const r = splitRules(t, c, attr), used = splitSum(c, attr), left = r.units - used;
    const chosenKinds = c.answers.find(a => a.attr === attr.id)?.options?.length ?? 0;
    const heading = (o: PChoice) => o.category || 'Outros';
    const headings = [...new Set(attr.options.map(heading))].sort((x, y) => (x === 'Outros' ? 1 : 0) - (y === 'Outros' ? 1 : 0));
    const meter = el('div', {className: 'meter', role: 'progressbar', ariaLabel: 'Quantidade escolhida'});
    meter.setAttribute('aria-valuemin', '0'); meter.setAttribute('aria-valuemax', String(r.units)); meter.setAttribute('aria-valuenow', String(used));
    const bar = el('span'); bar.style.width = `${Math.min(100, used / Math.max(r.units, 1) * 100)}%`;
    meter.append(bar);
    const rows = attr.options.map(o => {
      const n = splitOf(c, attr, o.id);
      const canMore = n === 0 ? chosenKinds < r.maxKinds && left >= r.min : left >= r.step;
      const li = el('li', {className: 'kind-row' + (n ? ' on' : '')},
        el('span', {className: 'name'}, o.name, ...(o.note ? [el('small', {textContent: o.note})] : [])),
        stepper(o.name, n, () => host.set(bumpSplit(t, host.config(), attr, o.id, -1)), () => host.set(bumpSplit(t, host.config(), attr, o.id, 1)), n > 0, canMore, undefined, r.step));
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
            || !fold(find.words).split(/\s+/).filter(Boolean).every(w => fold(x.o.name).includes(w));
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

  return {choices, block, modeChoice, reset() { find = {group: '', words: ''}; }};
}
