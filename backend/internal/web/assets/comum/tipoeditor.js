'use strict';
// Visual editor of a configurable product (decision 0013). It edits a product
// object in place and says when it changed; the page decides where to save.
// Nothing here names a kind of product, a step or an option: it all comes from
// the object. Used by the shop's panel and by the platform's library.
const ProductEditor = (() => {
  const INTERACTIONS = {single: 'Escolha uma opção', multi: 'Escolha várias', layers: 'Montar camadas (pode repetir)',
    size: 'Tamanho (com peso)', text: 'Texto livre', split: 'Dividir a quantidade entre as opções'};
  const CHARGES = {fixed: 'Valor fixo', per_kg: 'Por quilo', per_unit: 'Por unidade', on_request: 'Sob consulta', by_size: 'Por tamanho (tabela)'};
  const BY_KILO = '*'; // the column of a price table for the sizes sold by the kilo
  const CELL = {value: 'Tem preço', ask: 'Sob consulta', off: 'Não faço'};
  const ROLES = {sponge: 'Massa', filling: 'Recheio', frosting: 'Cobertura', color: 'Cor', finish: 'Acabamento', decoration: 'Decoração', shape: 'Formato'};
  const ALLERGENS = {gluten: 'Glúten', leite: 'Leite', lactose: 'Lactose', ovos: 'Ovos', soja: 'Soja', amendoim: 'Amendoim',
    castanhas: 'Castanhas', peixes: 'Peixes', crustaceos: 'Crustáceos', latex: 'Látex'};
  const LOOKS = {generic: 'Genérico', vanilla: 'Baunilha', chocolate: 'Chocolate', 'red-velvet': 'Red velvet', carrot: 'Cenoura',
    brigadeiro: 'Brigadeiro', 'milk-powder': 'Leite em pó', strawberry: 'Morango', 'dulce-de-leche': 'Doce de leite',
    whipped: 'Chantilly', ganache: 'Ganache', buttercream: 'Buttercream', ivory: 'Marfim', rose: 'Rosa', cocoa: 'Cacau',
    blue: 'Azul', green: 'Verde', smooth: 'Liso', drip: 'Escorrido', naked: 'Naked', none: 'Nenhuma', flowers: 'Flores',
    strawberries: 'Morangos', sprinkles: 'Confeitos coloridos', candle: 'Vela', round: 'Redondo', square: 'Quadrado',
    rectangle: 'Retangular', ring: 'Com furo no meio', hexagon: 'Hexagonal', cornmeal: 'Fubá', orange: 'Laranja', lemon: 'Limão', coconut: 'Coco',
    'red-fruits': 'Frutas vermelhas', 'vanilla-cream': 'Creme', mousse: 'Mousse', fondant: 'Pasta americana', 'powdered-sugar': 'Açúcar de confeiteiro',
    cinnamon: 'Açúcar e canela', goiabada: 'Goiabada', milk: 'Calda de leite', granulado: 'Granulado de chocolate', chips: 'Gotas de chocolate',
    shavings: 'Raspas de chocolate', raisins: 'Passas', nuts: 'Nozes e castanhas', fruits: 'Frutas', cream: 'Chantilly em bicos', card: 'Cartão',
    gold: 'Folhas de ouro', couple: 'Noivinhos', columns: 'Colunas', bear: 'Ursinho', animals: 'Animais', stars: 'Nuvens e estrelas'};

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
    return node;
  };
  // Node.append writes null as the word "null": every append goes through this.
  const put = (node, ...children) => node.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';
  const unique = (base, taken) => { let id = base, n = 2; while (taken.includes(id)) id = `${base.slice(0, 36)}-${n++}`; return id; };
  const move = (list, i, d) => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; list.forEach((x, k) => { x.position = k; }); };

  // ---- ready-made options (assets/biblioteca.json), for steps tied to the drawing
  let library;
  const loadLibrary = async () => library ||= await (await fetch('/assets/biblioteca.json')).json();
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const sameName = s => plain(s).trim().split(/\s+/).map(w => w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w).join(' ');
  // The drawing only knows a few looks: a new option gets the nearest one.
  function guessLook(role, name) {
    const n = plain(name), has = (...words) => words.some(w => n.includes(w));
    const pick = {
      sponge: () => has('red velvet') ? 'red-velvet' : has('cenoura') ? 'carrot' : has('chocolate') && !has('branco') ? 'chocolate' : has('baunilha') ? 'vanilla' : 'generic',
      filling: () => has('brigadeiro') ? 'brigadeiro' : has('ninho', 'leite em po') ? 'milk-powder' : has('morango') ? 'strawberry' : has('doce de leite') ? 'dulce-de-leche' : 'generic',
      frosting: () => has('chantilly') ? 'whipped' : has('ganache') ? 'ganache' : has('buttercream') ? 'buttercream' : 'generic',
      color: () => has('rosa', 'magenta', 'fucsia', 'salmao', 'coral') ? 'rose' : has('azul') ? 'blue' : has('verde') ? 'green'
        : has('marrom', 'chocolate', 'cacau', 'cafe', 'caramelo', 'taupe', 'bronze', 'cobre', 'terracota', 'vinho', 'bordo', 'marsala') ? 'cocoa' : 'ivory',
      finish: () => has('naked') ? 'naked' : has('drip', 'escorrido') ? 'drip' : 'smooth',
      decoration: () => has('morango') ? 'strawberries' : has('flor', 'rosa', 'orquidea', 'margarida', 'girassol', 'lavanda') ? 'flowers'
        : has('granulado', 'confete', 'drageado') ? 'sprinkles' : has('vela') ? 'candle' : 'generic',
      shape: () => has('redondo') ? 'round' : has('quadrado') ? 'square' : 'generic',
    }[role];
    return pick ? pick() : 'generic';
  }

  function mount(root, type, {onChange = () => {}, vocab = {}, notify = () => {}, photo = null, categories = [], readiness = null, tabs = null} = {}) {
    const open = new Set(); // attribute ids whose card is open
    const openAllergens = new Set(); // options whose allergen block is open: it must survive a redraw
    const allergens = vocab.allergens?.length ? vocab.allergens : Object.keys(ALLERGENS);
    type.groups ||= []; type.attributes ||= []; type.rules ||= [];
    let previewNode = null;
    const changed = () => { onChange(type); if (previewNode?.isConnected) { const fresh = previewCard(); Object.assign(fresh.dataset, previewNode.dataset); previewNode.replaceWith(fresh); previewNode = fresh; } };
    const redo = () => { changed(); render(); };

    const text = (value, set, props = {}) => el('input', {type: 'text', value: value ?? '', maxLength: props.max || 80,
      oninput: e => { set(e.target.value); changed(); }, ...props.extra});
    const num = (value, set, {min = 0, max = 100000, step = 1} = {}) => el('input', {type: 'number', min, max, step, value: value ?? '',
      oninput: e => { set(e.target.value === '' ? 0 : Number(e.target.value)); changed(); }});
    // A number with decimals as a person writes it in Brazil: comma, never a dot. The browser's own
    // number field follows the browser's language and would show "1.5"; this one always shows "1,5".
    const shown = n => (n === '' || n == null ? '' : String(n).replace('.', ','));
    const tidy = (text, places) => {
      const [whole, ...rest] = text.replace(/[^\d.,]/g, '').replace(/\./g, ',').split(',');
      return rest.length ? `${whole},${rest.join('').replace(/\D/g, '').slice(0, places)}` : whole;
    };
    const decimal = (value, set, {min = 0, max = 100000, places = 2, touch = true} = {}) => el('input', {
      type: 'text', inputMode: 'decimal', autocomplete: 'off', maxLength: 8, value: shown(value),
      oninput: e => {
        const input = e.target, at = input.selectionStart ?? input.value.length, clean = tidy(input.value, places);
        if (clean !== input.value) { const caret = tidy(input.value.slice(0, at), places).length; input.value = clean; input.setSelectionRange(caret, caret); }
        const n = clean === '' ? 0 : Number(clean.replace(',', '.'));
        const bad = Number.isNaN(n) || n < min || n > max;
        input.setCustomValidity(bad ? `Digite um valor de ${shown(min)} a ${shown(max)}, como 1,5` : '');
        if (!bad) { set(n); if (touch) changed(); }
      },
      onblur: e => { if (e.target.validity.valid && e.target.value !== '') e.target.value = shown(Number(e.target.value.replace(',', '.'))); }});
    const money = (value, set) => Dinheiro.input(value, v => { set(v); changed(); }, {placeholder: 'sem preço'});
    const check = (label, value, set, structural) => el('label', {className: 'check'},
      el('input', {type: 'checkbox', checked: !!value, onchange: e => { set(e.target.checked); structural ? redo() : changed(); }}), label);
    const select = (value, entries, set, structural = true) => {
      const s = el('select', {onchange: e => { set(e.target.value); structural ? redo() : changed(); }},
        ...entries.map(([v, t]) => el('option', {value: v, textContent: t})));
      s.value = value ?? '';
      return s;
    };
    const field = (label, input, hint) => el('label', {}, label, input, hint ? el('small', {className: 'hint', textContent: hint}) : null);
    const button = (label, fn, extra = {}) => el('button', {type: 'button', textContent: label, onclick: fn, ...extra});
    const order = () => {
      const rank = Object.fromEntries(type.groups.map(g => [g.id, g.position]));
      return [...type.attributes].sort((a, b) => (rank[a.groupId] - rank[b.groupId]) || a.position - b.position || a.id.localeCompare(b.id));
    };
    const attrOf = id => type.attributes.find(a => a.id === id);

    // Which 3D drawing the customer sees for this product.
    function drawingField() {
      const picture = drawingPicture(type, 96);
      const select = el('select', {onchange: e => { type.drawing = e.target.value; picture.src = `/assets/desenhos/${drawingOf(type)}.png`; }},
        ...Object.entries(DRAWINGS).map(([value, name]) => el('option', {value, textContent: name})));
      select.value = drawingOf(type);
      return el('div', {className: 'drawing-field'}, picture, field('Desenho 3D que o cliente vê', select));
    }

    // A heading as the shop already uses it is offered, so one word is not typed two ways.
    function categoryInput() {
      const list = el('datalist', {id: 'categories'}, ...[...new Set(categories)].map(c => el('option', {value: c})));
      const input = text(type.category, v => { type.category = v.trim(); }, {max: 40, extra: {autocomplete: 'off'}});
      input.setAttribute('list', 'categories');
      return el('span', {}, input, list);
    }

    // The shop's photo of the product, shown on its public page and in the menu.
    // It is saved at once, apart from the draft: the server checks and rewrites it.
    function photoField() {
      const img = el('img', {className: 'photo-preview', alt: 'Foto do produto', width: 96, height: 96, hidden: true});
      const note = el('small', {className: 'hint', role: 'status'});
      const input = el('input', {type: 'file', accept: 'image/png,image/jpeg,image/webp', hidden: true});
      const remove = button('Remover foto', async () => {
        try { await photo.remove(); img.hidden = true; remove.hidden = true; note.textContent = 'Foto removida.'; }
        catch (e) { note.textContent = e.message; }
      }, {hidden: true, className: 'link'});
      const show = () => { img.onload = () => { img.hidden = false; remove.hidden = false; }; img.onerror = () => { img.hidden = true; remove.hidden = true; }; img.src = photo.url(); };
      input.onchange = async () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        note.textContent = 'Enviando a foto…';
        try { await photo.upload(file); note.textContent = 'Foto salva. Ela aparece na loja quando você publicar o catálogo.'; show(); }
        catch (e) { note.textContent = e.message; }
      };
      show();
      return el('div', {className: 'photo-field'}, img,
        el('div', {}, el('label', {className: 'button'}, 'Enviar foto do produto', input), remove,
          el('small', {className: 'hint', textContent: 'JPEG, PNG ou WebP. Sem foto, a loja mostra o desenho.'}), note));
    }

    // ---- product
    // The product card is two groups of fields: who it is (shown in the tab Produto) and how it is
    // priced, counted and scheduled (tab Preços). Without tabs (the platform's library) both show together.
    function productParts() {
      const tiered = !!type.tiers;
      const identity = [
        field('Nome', text(type.name, v => { type.name = v; })),
        field('Descrição curta', text(type.summary, v => { type.summary = v; }, {max: 300})),
        drawingField(),
        ...(photo ? [photoField()] : []),
        // Where the product sits on the public shop: its heading and the highlights.
        ...(photo ? [el('div', {className: 'grid2'},
          field('Categoria na loja', categoryInput(), 'Agrupa os produtos na loja. Vazio: aparece só em "Todos".'),
          el('div', {}, check('Destaque na loja', type.featured, v => { type.featured = v; }),
            el('small', {className: 'hint', textContent: 'Até 3 destaques aparecem no topo da loja, na ordem dos produtos.'})))] : []),
        check('À venda (ligado)', type.active, v => { type.active = v; }, true)];
      const pricing = [
        check('Valor combinado com cada cliente (sem preço fixo)', type.priceOnRequest, v => { type.priceOnRequest = v; if (v) { type.baseCents = null; type.basePerKgCents = null; } }),
        el('small', {className: 'hint', textContent: 'Para quando o preço depende da conversa. A loja mostra "valor combinado no pedido" e a estimativa avisa que o valor será combinado. Não vale junto com preço base.'}),
        el('div', {className: 'grid2'},
          field('Preço base (R$)', money(type.baseCents, v => { type.baseCents = v; }), 'Somado a tudo. Pode ficar vazio se o preço vier das opções.'),
          field('Preço base por quilo (R$)', money(type.basePerKgCents, v => { type.basePerKgCents = v; }), 'Exige uma etapa de tamanho com peso.')),
        el('div', {className: 'grid3'},
          field('Quantidade mínima', num(type.quantity?.min, v => { (type.quantity ||= {}).min = v; }, {min: 1, max: 1000})),
          field('Quantidade máxima', num(type.quantity?.max, v => { (type.quantity ||= {}).max = v; }, {min: 1, max: 1000})),
          field('De quanto em quanto', num(type.quantity?.step, v => { (type.quantity ||= {}).step = v; }, {min: 1, max: 1000}))),
        check('O produto tem andares', tiered, v => { type.tiers = v ? {min: 1, max: 3} : null; if (!v) type.attributes.forEach(a => { if (a.repeat) delete a.repeat; }); }, true),
        tiered ? el('div', {className: 'grid2'},
          field('Mínimo de andares', num(type.tiers.min, v => { type.tiers.min = v; }, {min: 1, max: 10})),
          field('Máximo de andares', num(type.tiers.max, v => { type.tiers.max = v; }, {min: 1, max: 10}))) : null,
        field('Prazo mínimo (dias)', num(type.leadDays, v => { type.leadDays = v; }, {min: 0, max: 365})),
        field('Pontos de produção na agenda', num(type.points, v => { type.points = v; }, {min: 0, max: 1000}),
          'Quanto cada unidade pesa na capacidade do dia (de cada lote, se vender por lote).'),
        check('Vendido por lote (ex.: cento de salgados)', !!type.lot, v => { type.lot = v ? {size: 100} : null; if (!v) type.attributes.forEach(a => { if (a.interaction === 'split') { a.interaction = 'multi'; delete a.split; } }); }, true),
        type.lot ? field('Unidades que o preço base paga', num(type.lot.size, v => { type.lot.size = v; }, {min: 1, max: 100000}),
          'A quantidade pedida vira unidades e o preço base segue em proporção.') : null];
      return {identity, pricing};
    }
    function productCard(part) {
      const {identity, pricing} = productParts();
      if (part === 'identity') return el('section', {}, el('h2', {textContent: 'O produto'}), ...identity);
      if (part === 'pricing') return el('section', {}, el('h2', {textContent: 'Preço, quantidade e prazo'}), ...pricing);
      return el('section', {}, el('h2', {textContent: 'O produto'}), ...identity, ...pricing);
    }

    // ---- bulk helpers: what usually blocks publishing a whole product
    function bulkCard() {
      const opts = () => type.attributes.flatMap(a => a.options.map(o => ({a, o})));
      const single = ({a, o}) => o.active && a.interaction !== 'split' && o.charge !== 'on_request' && o.charge !== 'by_size' && o.priceCents == null;
      const noPrice = opts().filter(single).length;
      const cols = columns();
      const gaps = opts().filter(({o}) => o.active && o.charge === 'by_size' && (!cols.length || missingCells(o, cols))).length;
      const toReview = opts().filter(({o}) => o.active && o.edible && !o.allergensReviewed).length;
      if (!noPrice && !toReview && !gaps) return null;
      return el('section', {}, el('h2', {textContent: 'Resolver em lote'}),
        el('p', {className: 'hint', textContent: `${noPrice} opções sem valor, ${gaps} com a tabela de preço incompleta e ${toReview} com alergênicos por conferir. Confira cada alergênico antes de marcar: o cliente confia nesta informação.`}),
        noPrice ? button('Preços vazios começam em R$ 0,00', () => { opts().filter(single).forEach(({o}) => { o.priceCents = 0; }); redo(); }) : null,
        toReview ? button('Marcar todos os alergênicos como conferidos', () => { opts().forEach(({o}) => { if (o.active && o.edible) o.allergensReviewed = true; }); redo(); }) : null);
    }

    // ---- assembly, weight and weighing (products with weight or tiers)
    // part: 'rules' is only the rules by number of tiers; 'weight' the rest; none, both together.
    function weightCard(part) {
      const tiered = !!type.tiers;
      const fees = type.tierFees ||= [];
      const bands = type.weightBands ||= [];
      const kids = [el('h2', {textContent: part === 'rules' ? 'Regras por quantidade de andares' : 'Montagem, prazo por peso e pesagem'}),
        part === 'rules' ? null : el('p', {className: 'hint', textContent: 'Opcional. Serve para produtos vendidos por peso, como bolos de festa.'})];
      const tierKids = [];
      if (tiered) {
        const parts = f => (f.splitBps || []).map(b => shown(b / 100)).join(' + ');
        tierKids.push(part === 'rules' ? null : el('h3', {textContent: 'Regras por quantidade de andares'}),
          el('p', {className: 'hint', textContent: 'Opcional. Só o que estiver preenchido vale.'}),
          ...fees.map((f, i) => el('div', {className: 'row'},
            field('Andares', num(f.tiers, v => { f.tiers = v; }, {min: 1, max: 10})),
            check('Oferecido', !f.off, v => { f.off = !v; }),
            field('Peso mínimo (kg)', decimal(f.minG ? f.minG / 1000 : '', v => { f.minG = Math.round(v * 1000); }, {min: 0, max: 100, places: 3})),
            field('Divisão do peso em %, de baixo para cima', text(parts(f), v => {
              f.splitBps = v.trim() ? v.split('+').map(x => Math.round(Number(x.trim().replace(',', '.')) * 100) || 0) : [];
            }, {max: 60}), 'Ex.: 60 + 40'),
            field('Taxa de montagem (R$)', money(f.cents, v => { f.cents = v; })),
            field('Dias a mais', num(f.extraLeadDays, v => { f.extraLeadDays = v; }, {min: 0, max: 365})),
            field('Pontos a mais', num(f.extraPoints, v => { f.extraPoints = v; }, {min: 0, max: 1000})),
            button('Remover', () => { fees.splice(i, 1); redo(); }, {ariaLabel: `Remover regra de ${f.tiers} andares`}))),
          button('Adicionar regra por andares', () => { fees.push({tiers: Math.max(1, ...fees.map(f => f.tiers + 1)), cents: null, extraLeadDays: 0, extraPoints: 0}); redo(); }));
      }
      if (part === 'rules') return tierKids.length ? el('section', {}, kids[0], ...tierKids) : null;
      if (!part) kids.push(...tierKids);
      kids.push(el('h3', {textContent: 'Prazo e pontos da agenda por peso'}),
        ...bands.map((b, i) => el('div', {className: 'row'},
          field('Até (gramas)', num(b.upToG, v => { b.upToG = v; }, {min: 1, max: 100000})),
          field('Prazo (dias)', num(b.leadDays, v => { b.leadDays = v; }, {min: 0, max: 365})),
          field('Pontos', num(b.points, v => { b.points = v; }, {min: 0, max: 1000})),
          button('Remover', () => { bands.splice(i, 1); redo(); }, {ariaLabel: `Remover faixa até ${b.upToG} g`}))),
        button('Adicionar faixa de peso', () => { bands.push({upToG: (bands.at(-1)?.upToG || 0) + 1000, leadDays: 0, points: 0}); redo(); }),
        check('O valor final segue o peso do produto pronto', !!type.weighing, v => { type.weighing = v ? {toleranceBps: 1000} : null; }, true),
        type.weighing ? field('Variação aceita no peso (%)', decimal(type.weighing.toleranceBps / 100, v => { type.weighing.toleranceBps = Math.round(v * 100); }, {min: 0, max: 50}),
          'O cliente vê o valor estimado e a faixa entre o mínimo e o máximo da pesagem.') : null);
      return el('section', {}, ...kids);
    }

    // ---- groups
    function groupsCard() {
      return el('section', {}, el('h2', {textContent: 'Grupos de etapas'}),
        el('p', {className: 'hint', textContent: 'Os grupos organizam e ordenam as etapas que o cliente vê.'}),
        ...type.groups.map((g, i) => el('div', {className: 'row'},
          field('Nome do grupo', text(g.name, v => { g.name = v; })),
          button('↑', () => { move(type.groups, i, -1); redo(); }, {ariaLabel: `Subir ${g.name}`, disabled: i === 0}),
          button('↓', () => { move(type.groups, i, 1); redo(); }, {ariaLabel: `Descer ${g.name}`, disabled: i === type.groups.length - 1}),
          button('Remover', () => {
            if (type.attributes.some(a => a.groupId === g.id)) { notify('Mova ou remova as etapas deste grupo antes de removê-lo.', true); return; }
            type.groups.splice(i, 1); type.groups.forEach((x, k) => { x.position = k; }); redo();
          }))),
        button('Adicionar grupo', () => {
          const name = `Grupo ${type.groups.length + 1}`;
          type.groups.push({id: unique(slug(name), type.groups.map(g => g.id)), name, position: type.groups.length}); redo();
        }));
    }

    // The library: a searchable list; what is ticked becomes an option of the step.
    async function openLibrary(a) {
      const data = (await loadLibrary())[a.visual] || [];
      const dialog = el('dialog', {className: 'library'});
      dialog.setAttribute('aria-label', 'Biblioteca de opções');
      const found = item => a.options.find(o => [item.name, ...(item.igual || [])].some(n => sameName(o.name) === sameName(n)));
      const on = item => !!found(item)?.active;
      const byKilo = ['sponge', 'filling', 'frosting'].includes(a.visual);
      let query = '';
      const body = el('div', {}), counter = el('p', {className: 'message', role: 'status'});
      function mark(item, section, checked) {
        const have = found(item);
        if (have) have.active = checked;
        else if (checked) {
          a.options.push({id: unique(slug(item.name), a.options.map(o => o.id)), name: item.name, active: true, position: a.options.length,
            look: guessLook(a.visual, item.name), charge: byKilo ? 'per_kg' : 'fixed', priceCents: 0, // new ones start at R$ 0,00
            category: section.title === 'Tipos' ? '' : section.title, edible: !['color', 'finish', 'shape'].includes(a.visual),
            allergensReviewed: !!item.contem, contains: [...(item.contem || [])], mayContain: []});
        }
      }
      const count = () => {
        const all = data.flatMap(x => x.items);
        counter.textContent = `${all.filter(on).length} de ${all.length} marcadas. Depois informe o preço do que custa a mais. Os itens que o guia (RDC 727/2022) cobre entram com os alergênicos marcados.`;
      };
      function draw() {
        body.replaceChildren(...data.map(section => {
          const items = section.items.filter(i => !query || plain(i.name).includes(query));
          if (!items.length) return el('span');
          const all = checked => { items.forEach(i => mark(i, section, checked)); count(); draw(); };
          return el('fieldset', {className: 'lib-section'}, el('legend', {textContent: section.title}),
            el('div', {className: 'lib-tools'}, button('Marcar todas', () => all(true)), button('Limpar', () => all(false))),
            el('div', {className: 'lib-items'}, ...items.map(i => el('label', {},
              el('input', {type: 'checkbox', checked: on(i), onchange: e => { mark(i, section, e.target.checked); count(); }}), i.name))));
        }));
      }
      put(dialog, el('h2', {textContent: 'Biblioteca: ' + a.name}),
        el('label', {className: 'search'}, 'Buscar', el('input', {type: 'search', oninput: e => { query = plain(e.target.value.trim()); draw(); }})),
        counter, body, button('Concluir', () => dialog.close(), {className: 'primary'}));
      dialog.onclose = () => { dialog.remove(); redo(); };
      document.body.append(dialog);
      count();
      draw();
      dialog.showModal();
    }

    // Weights in equal steps, keeping what each one already had.
    function sizeGenerator(a) {
      // Only the sizes sold by weight are replaced: "P", "20 cm" and the like stay.
      const kilo = a.options.some(o => o.byWeight);
      const weighed = o => (kilo ? !!o.byWeight : !!o.weightG);
      const weights = a.options.filter(weighed).map(o => o.weightG).filter(Boolean).sort((x, y) => x - y);
      const range = {from: (weights[0] || 1000) / 1000, to: (weights.at(-1) || 6000) / 1000, step: ((weights[1] - weights[0]) || 500) / 1000};
      const input = key => decimal(range[key], v => { range[key] = v; }, {min: 0.1, max: 100, places: 3, touch: false});
      return el('details', {}, el('summary', {textContent: 'Gerar pesos de quanto em quanto'}),
        el('div', {className: 'grid3'}, field('Menor (kg)', input('from')), field('Maior (kg)', input('to')), field('De quanto em quanto (kg)', input('step'))),
        button('Gerar tamanhos', () => {
          const from = Math.round(range.from * 1000), to = Math.round(range.to * 1000), step = Math.round(range.step * 1000);
          if (!(from > 0 && to >= from && step > 0) || (to - from) / step > 199) { notify('Confira os pesos: menor, maior e o intervalo (até 200 tamanhos).', true); return; }
          const next = [];
          for (let g = from; g <= to; g += step) {
            next.push(a.options.find(o => weighed(o) && o.weightG === g) || {id: unique('g' + g, a.options.map(o => o.id)), name: `${String(g / 1000).replace('.', ',')} kg`,
              active: true, charge: 'fixed', priceCents: 0, weightG: g, byWeight: true, edible: false, allergensReviewed: false, contains: [], mayContain: []});
          }
          const kept = a.options.filter(o => !weighed(o));
          a.options.filter(o => weighed(o) && !next.includes(o)).forEach(o => removeOption(a, o));
          a.options.splice(0, a.options.length, ...[...kept, ...next.map(o => ({...o, byWeight: true}))].map((o, i) => ({...o, position: i})));
          redo();
        }));
    }

    // ---- price tables: one column for each size sold by the unit, one for the kilo
    function columns() {
      const out = [];
      for (const a of order()) {
        if (a.interaction !== 'size' || !a.active) continue;
        for (const o of [...a.options].sort((x, y) => x.position - y.position)) {
          if (!o.active) continue;
          const key = o.byWeight ? BY_KILO : o.id;
          if (!out.some(c => c.key === key)) out.push({key, label: o.byWeight ? 'Por quilo' : o.name});
        }
      }
      return out;
    }
    const filled = cell => !!cell && (cell.off || cell.onRequest || (cell.cents !== null && cell.cents !== undefined));
    const missingCells = (o, cols) => cols.filter(c => !filled(o.prices?.[c.key])).length;
    const tableAllowed = a => ['single', 'multi', 'layers'].includes(a.interaction);

    function priceCell(o, col) {
      const cell = o.prices?.[col.key];
      const state = cell?.off ? 'off' : cell?.onRequest ? 'ask' : 'value';
      const put = next => { (o.prices ||= {})[col.key] = next; };
      const input = money(cell?.cents, v => put({cents: v}));
      input.setAttribute('aria-label', `${o.name}, ${col.label}: valor em reais`);
      input.hidden = state !== 'value';
      const how = el('select', {onchange: e => {
        const v = e.target.value;
        put(v === 'off' ? {cents: null, off: true} : v === 'ask' ? {cents: null, onRequest: true} : {cents: null});
        input.value = '';
        input.hidden = v !== 'value';
        changed();
      }}, ...Object.entries(CELL).map(([value, textContent]) => el('option', {value, textContent})));
      how.value = state;
      how.setAttribute('aria-label', `${o.name}, ${col.label}: como vende`);
      return el('div', {className: 'price-cell'}, el('strong', {textContent: col.key === BY_KILO ? 'Por quilo (R$/kg)' : `${col.label} (R$)`}), input, how);
    }
    function priceTable(o) {
      const cols = columns();
      if (!cols.length) return el('p', {className: 'hint', textContent: 'Crie antes uma etapa de tamanho com opções ativas: elas são as colunas da tabela.'});
      return el('div', {className: 'price-table', role: 'group', ariaLabel: `Preço de ${o.name} por tamanho`}, ...cols.map(c => priceCell(o, c)));
    }

    // Turns a whole step into a price table, keeping the values it already had.
    function useTable(a) {
      const cols = columns();
      for (const o of a.options) {
        if (!['fixed', 'per_kg'].includes(o.charge)) continue; // on request and per unit stay as they are
        const kilo = o.charge === 'per_kg';
        o.prices = {};
        if (o.priceCents != null) {
          for (const c of cols) if ((c.key === BY_KILO) === kilo) o.prices[c.key] = {cents: o.priceCents};
        }
        o.charge = 'by_size';
        o.priceCents = null;
      }
      redo();
    }
    function dropTable(a) {
      for (const o of a.options) {
        if (o.charge !== 'by_size') continue;
        o.charge = 'fixed';
        o.priceCents = 0; // a price starts at R$ 0,00, never empty
        delete o.prices;
      }
      redo();
    }

    // The same values for a whole heading, such as every traditional flavour.
    function fillTable(a) {
      const cols = columns(), rows = a.options.filter(o => o.charge === 'by_size');
      if (!cols.length || !rows.length) return null;
      const cats = [...new Set(rows.map(o => o.category).filter(Boolean))];
      const which = el('select', {}, el('option', {value: '', textContent: 'Todas as opções'}), ...cats.map(c => el('option', {value: c, textContent: c})));
      const values = cols.map(c => ({c, input: Dinheiro.input(null)}));
      return el('details', {className: 'bulk'}, el('summary', {textContent: 'Preencher a tabela em lote'}),
        el('p', {className: 'hint', textContent: 'Preenche as colunas que você digitar; as vazias e as marcadas como "Não faço" ficam como estão.'}),
        cats.length ? field('Quais opções', which) : null,
        el('div', {className: 'price-table'}, ...values.map(({c, input}) => field(c.key === BY_KILO ? 'Por quilo (R$/kg)' : `${c.label} (R$)`, input))),
        button('Aplicar à tabela', () => {
          const typed = values.filter(v => Number.isFinite(Dinheiro.parse(v.input.value)));
          if (!typed.length) { notify('Digite ao menos um valor para aplicar.', true); return; }
          const chosen = rows.filter(o => !which.value || o.category === which.value);
          for (const o of chosen) for (const {c, input} of typed) if (!o.prices?.[c.key]?.off) (o.prices ||= {})[c.key] = {cents: Dinheiro.parse(input.value)};
          notify(`Aplicado a ${chosen.length} opções. Salve o rascunho.`);
          redo();
        }));
    }

    function priceControls(a) {
      if (!tableAllowed(a) || !a.options.length) return null;
      const some = a.options.some(o => o.charge === 'by_size');
      const can = a.options.some(o => ['fixed', 'per_kg'].includes(o.charge));
      const drop = button('Voltar a um valor só (apaga a tabela)', () => {
        if (!drop.dataset.armed) { drop.dataset.armed = '1'; drop.textContent = 'Confirmar: apagar a tabela'; return; }
        dropTable(a);
      });
      return el('div', {className: 'price-controls'},
        ['multi', 'layers'].includes(a.interaction) ? field('Quando o cliente escolhe mais de uma',
          select(a.priceRule || '', [['', 'Somar todas'], ['highest', 'Cobrar só a mais cara']], v => { if (v) a.priceRule = v; else delete a.priceRule; }, false)) : null,
        can ? button('O preço muda conforme o tamanho', () => {
          if (!columns().length) { notify('Crie antes uma etapa de tamanho: as opções dela são as colunas da tabela.', true); return; }
          useTable(a);
        }) : null,
        some ? drop : null,
        some ? fillTable(a) : null);
    }

    // ---- steps
    function optionRows(a) {
      return a.options.map((o, i) => {
        const table = o.charge === 'by_size';
        const priced = o.charge !== 'on_request' && a.interaction !== 'split';
        const gaps = table ? missingCells(o, columns()) : 0;
        const charges = Object.entries(CHARGES).filter(([k]) => k !== 'by_size' || tableAllowed(a));
        const here = readiness && o.active ? readiness.issuesFor(a.id, o.id) : [];
        return el('div', {className: 'opt' + (o.active ? '' : ' off'), id: `opt-${a.id}-${o.id}`},
          here.length ? el('div', {}, ...here.map(i => Prontidao.ContextualIssueIndicator([i], {label: i.message, onClick: () => readiness.open(i.id)}))) : null,
          el('div', {className: 'row'},
            field('Opção', text(o.name, v => { o.name = v; }, {max: 60})),
            check('Ativa', o.active, v => { o.active = v; }, true),
            button('↑', () => { move(a.options, i, -1); redo(); }, {ariaLabel: `Subir ${o.name}`, disabled: i === 0}),
            button('↓', () => { move(a.options, i, 1); redo(); }, {ariaLabel: `Descer ${o.name}`, disabled: i === a.options.length - 1}),
            button('Remover', () => { removeOption(a, o); redo(); })),
          el('div', {className: 'grid3'},
            a.interaction === 'split' ? el('p', {className: 'hint', textContent: 'O valor vem do preço do lote do produto.'}) : field('Como cobra', select(o.charge, charges, v => {
              o.charge = v;
              if (v === 'by_size') { o.priceCents = null; o.prices ||= {}; } else delete o.prices;
              if (v === 'per_unit') { o.maxQuantity ||= 10; o.included ||= 0; } else { o.maxQuantity = 0; o.included = 0; o.minQuantity = 0; o.step = 0; }
              if (v === 'on_request') o.priceCents = null;
            })),
            a.interaction === 'split' ? null : table ? el('p', {className: 'hint' + (gaps ? ' warn' : ''), textContent: gaps ? `Faltam ${gaps} valor(es) na tabela.` : 'Tabela preenchida.'}) : priced ? field(o.charge === 'per_kg' ? 'Valor por quilo (R$)' : o.charge === 'per_unit' ? 'Valor por unidade (R$)' : 'Valor (R$)',
              money(o.priceCents, v => { o.priceCents = v; })) : el('p', {className: 'hint', textContent: 'O valor fica para você combinar com o cliente.'}),
            a.interaction === 'size' ? field(o.byWeight ? 'Peso (g)' : 'Peso (g), opcional', num(o.weightG || '', v => { o.weightG = v; }, {min: 0, max: 100000})) : null),
          a.interaction === 'size' ? check('Vendido por quilo (o preço segue o peso)', o.byWeight, v => { if (v) o.byWeight = true; else delete o.byWeight; }, true) : null,
          table ? priceTable(o) : null,
          o.charge === 'per_unit' ? el('div', {className: 'grid2'},
            field('Unidades sem custo', num(o.included, v => { o.included = v; }, {max: 1000})),
            field('Máximo de unidades', num(o.maxQuantity, v => { o.maxQuantity = v; }, {min: 1, max: 1000})),
            field('Mínimo de unidades', num(o.minQuantity, v => { o.minQuantity = v; }, {min: 0, max: 1000})),
            field('Vendido de quanto em quanto', num(o.step, v => { o.step = v; }, {min: 0, max: 1000}))) : null,
          el('div', {className: 'grid2'},
            field('Categoria (opcional)', text(o.category, v => { o.category = v; }, {max: 40}), 'Agrupa as opções para o cliente filtrar.'),
            field('Observação (opcional)', text(o.note, v => { o.note = v; }, {max: 60}))),
          a.visual ? field('Aparência no desenho', select(o.look || 'generic', (vocab.looks?.[a.visual] || ['generic']).map(k => [k, LOOKS[k] || k]), v => { o.look = v; }, false)) : null,
          a.interaction === 'size' ? null : el('details', {open: openAllergens.has(`${a.id}.${o.id}`),
            ontoggle: e => { const key = `${a.id}.${o.id}`; e.target.open ? openAllergens.add(key) : openAllergens.delete(key); }},
            el('summary', {textContent: o.edible ? (o.allergensReviewed ? 'Alergênicos · conferidos' : 'Alergênicos · por conferir') : 'Alergênicos'}),
            check('É um alimento (precisa declarar alergênicos)', o.edible, v => { o.edible = v; openAllergens.add(`${a.id}.${o.id}`); }, true),
            o.edible && !o.allergensReviewed ? button('Não contém nenhum alergênico', () => { o.contains = []; o.mayContain = []; o.allergensReviewed = true; redo(); },
              {ariaLabel: `Confirmar que ${o.name} não contém nenhum alergênico`}) : null,
            o.edible ? [check('Já conferi os alergênicos desta opção', o.allergensReviewed, v => { o.allergensReviewed = v; }, true),
              el('div', {className: 'allergens'}, ...allergens.map(al => el('fieldset', {},
                el('legend', {textContent: ALLERGENS[al] || al}),
                check('Contém', o.contains?.includes(al), v => toggle(o, 'contains', al, v)),
                check('Pode conter', o.mayContain?.includes(al), v => toggle(o, 'mayContain', al, v)))))] : null));
      });
    }
    function toggle(o, list, al, on) {
      o[list] = (o[list] || []).filter(x => x !== al);
      if (on) o[list].push(al);
      o.allergensReviewed = false;
      changed();
    }
    function removeOption(a, o) {
      a.options.splice(a.options.indexOf(o), 1);
      a.options.forEach((x, k) => { x.position = k; });
      type.attributes.forEach(b => { b.visibleWhen = (b.visibleWhen || []).map(c => c.attr === a.id ? {...c, in: c.in.filter(x => x !== o.id)} : c).filter(c => c.in.length); if (!b.visibleWhen.length) delete b.visibleWhen; });
      type.rules = type.rules.filter(r => ![r.if, ...r.then].some(x => x.attr === a.id && x.option === o.id));
    }
    function removeAttribute(a) {
      type.attributes.splice(type.attributes.indexOf(a), 1);
      type.attributes.forEach(b => { b.visibleWhen = (b.visibleWhen || []).filter(c => c.attr !== a.id); if (!b.visibleWhen.length) delete b.visibleWhen; });
      type.rules = type.rules.filter(r => ![r.if, ...r.then].some(x => x.attr === a.id));
    }
    function conditions(a) {
      const earlier = order().slice(0, order().findIndex(x => x.id === a.id)).filter(x => x.interaction !== 'text' && x.options.length);
      const list = a.visibleWhen || [];
      return el('div', {className: 'cond'}, el('h4', {textContent: 'Aparece só se…'}),
        list.length ? null : el('p', {className: 'hint', textContent: 'Sempre aparece.'}),
        ...list.map((c, i) => {
          const src = attrOf(c.attr);
          return el('div', {className: 'row'},
            field('Etapa', select(c.attr, earlier.map(x => [x.id, x.name]), v => { c.attr = v; c.in = []; })),
            el('div', {}, ...(src?.options || []).map(o => check(o.name, c.in.includes(o.id), v => { c.in = c.in.filter(x => x !== o.id); if (v) c.in.push(o.id); }))),
            button('Remover condição', () => { list.splice(i, 1); if (!list.length) delete a.visibleWhen; redo(); }));
        }),
        earlier.length ? button('Adicionar condição', () => { (a.visibleWhen ||= []).push({attr: earlier[0].id, in: []}); redo(); }) : null);
    }
    function attributeCard(a, index, siblings) {
      const active = a.options.filter(o => o.active).length;
      const hidden = !a.active ? 'desligada' : a.interaction !== 'text' && !active ? 'sem opções ativas: o cliente não vê' : '';
      const isOpen = open.has(a.id);
      const card = el('div', {className: 'pstep' + (hidden ? ' off' : ''), id: `step-${a.id}`},
        el('div', {className: 'row'},
          el('div', {className: 'pstep-title'}, el('strong', {textContent: a.name || '(sem nome)'}),
            readiness ? Prontidao.ContextualIssueIndicator(readiness.issuesFor(a.id), {onClick: () => readiness.open(readiness.issuesFor(a.id)[0]?.id)}) : null,
            el('small', {textContent: [INTERACTIONS[a.interaction], a.required ? 'obrigatória' : 'opcional', a.interaction === 'text' ? '' : `${active} de ${a.options.length} opções ativas`, hidden && `⚠ ${hidden}`].filter(Boolean).join(' · ')})),
          button('↑', () => { const k = siblings[index - 1]; if (k) { [a.position, k.position] = [k.position, a.position]; } redo(); }, {ariaLabel: `Subir ${a.name}`, disabled: index === 0}),
          button('↓', () => { const k = siblings[index + 1]; if (k) { [a.position, k.position] = [k.position, a.position]; } redo(); }, {ariaLabel: `Descer ${a.name}`, disabled: index === siblings.length - 1}),
          button(isOpen ? 'Fechar' : 'Editar', () => { isOpen ? open.delete(a.id) : open.add(a.id); render(); }, {ariaExpanded: String(isOpen)})));
      if (!isOpen) return card;
      put(card,
        field('Pergunta ao cliente', text(a.name, v => { a.name = v; }, {max: 60})),
        field('Dica (opcional)', text(a.hint, v => { a.hint = v; }, {max: 120})),
        el('div', {className: 'grid2'},
          field('Grupo', select(a.groupId, type.groups.map(g => [g.id, g.name]), v => { a.groupId = v; })),
          field('Como o cliente responde', select(a.interaction, Object.entries(INTERACTIONS), v => {
            a.interaction = v;
            if (v === 'text') { a.options = []; a.visual = ''; }
            if (!['multi', 'layers'].includes(v)) { a.min = 0; a.max = 0; }
            if (v === 'split') { a.split ||= {step: 25, minEach: 25, maxKinds: 4}; a.required = true; } else delete a.split;
            if (!['single', 'multi'].includes(v)) a.visual = '';
            if (!['multi', 'layers'].includes(v)) delete a.priceRule;
            if (!['single', 'multi', 'layers'].includes(v)) a.options.forEach(o => { if (o.charge === 'by_size') { o.charge = 'fixed'; delete o.prices; } });
          }))),
        check('Obrigatória', a.required, v => { a.required = v; }),
        check('Ligada (o cliente vê esta etapa)', a.active, v => { a.active = v; }, true),
        ['multi', 'layers'].includes(a.interaction) ? el('div', {className: 'grid2'},
          field('Mínimo de escolhas', num(a.min, v => { a.min = v; }, {max: 200})),
          field('Máximo de escolhas (0 = sem limite)', num(a.max, v => { a.max = v; }, {max: 200}))) : null,
        a.interaction === 'split' ? el('div', {className: 'grid3'},
          field('Cada parte, de quanto em quanto', num(a.split.step, v => { a.split.step = v; }, {min: 1, max: 100000})),
          field('Mínimo de cada opção', num(a.split.minEach, v => { a.split.minEach = v; }, {min: 0, max: 100000})),
          field('Tipos diferentes por lote', num(a.split.maxKinds, v => { a.split.maxKinds = v; }, {min: 1, max: 200}))) : null,
        type.tiers ? check('Responder uma vez para cada andar', a.repeat === 'tier', v => { if (v) a.repeat = 'tier'; else delete a.repeat; }) : null,
        a.interaction === 'size' ? sizeGenerator(a) : null,
        ['single', 'multi'].includes(a.interaction) ? field('Desenho do bolo', select(a.visual || '', [['', 'Sem desenho'], ...Object.entries(ROLES)], v => { a.visual = v; }),
          'Liga esta etapa à ilustração do bolo, quando houver.') : null,
        conditions(a));
      if (a.interaction !== 'text') {
        put(card, el('h4', {textContent: 'Opções'}),
          a.visual ? button('Adicionar da biblioteca', () => openLibrary(a).catch(() => notify('Não foi possível abrir a biblioteca.', true))) : null,
          priceControls(a),
          ...optionRows(a),
          button('Adicionar opção', () => {
            const name = `Opção ${a.options.length + 1}`;
            a.options.push({id: unique(slug(name), a.options.map(o => o.id)), name, active: true, position: a.options.length, charge: 'fixed', priceCents: 0,
              edible: false, allergensReviewed: false, contains: [], mayContain: []});
            redo();
          }));
      }
      put(card, button('Remover esta etapa', () => {
        if (!card.dataset.armed) { card.dataset.armed = '1'; card.lastChild.textContent = 'Confirmar: remover etapa'; return; }
        removeAttribute(a); open.delete(a.id); redo();
      }, {className: 'danger'}));
      return card;
    }
    function stepsCard() {
      const all = order();
      return el('section', {}, el('h2', {textContent: 'Etapas da montagem'}),
        el('p', {className: 'hint', textContent: 'O cliente responde as etapas nesta ordem. Uma etapa desligada, ou ligada mas sem nenhuma opção ativa, não aparece para ele.'}),
        ...type.groups.map(g => {
          const here = all.filter(a => a.groupId === g.id);
          return el('div', {className: 'group'}, el('h3', {textContent: g.name}),
            here.length ? null : el('p', {className: 'hint', textContent: 'Nenhuma etapa neste grupo.'}),
            ...here.map((a, i) => attributeCard(a, i, here)),
            button('Adicionar etapa em ' + g.name, () => {
              const name = 'Nova etapa';
              const a = {id: unique(slug(name), type.attributes.map(x => x.id)), groupId: g.id, name, active: true, position: here.length,
                interaction: 'single', required: false, min: 0, max: 0, options: []};
              type.attributes.push(a); open.add(a.id); redo();
            }));
        }), type.groups.length ? null : el('p', {className: 'hint', textContent: 'Crie um grupo primeiro.'}));
    }

    // ---- rules
    function refPicker(ref, onPick) {
      const attrs = type.attributes.filter(a => a.options.length);
      const a = attrOf(ref.attr) || attrs[0];
      return el('div', {className: 'grid2'},
        select(ref.attr, attrs.map(x => [x.id, x.name]), v => { ref.attr = v; ref.option = attrOf(v).options[0]?.id || ''; onPick(); }),
        select(ref.option, (a?.options || []).map(o => [o.id, o.name]), v => { ref.option = v; }, false));
    }
    function rulesCard() {
      const attrs = type.attributes.filter(a => a.options.length);
      return el('section', {}, el('h2', {textContent: 'Regras entre opções'}),
        el('p', {className: 'hint', textContent: 'Combinações que o cliente não pode fazer ou que dependem de outra escolha.'}),
        ...type.rules.map((r, i) => el('div', {className: 'rule'},
          el('div', {className: 'grid2'},
            field('Regra', select(r.kind, [['requires', 'Se escolher… então precisa também de…'], ['excludes', 'Se escolher… então não pode escolher…']], v => { r.kind = v; })),
            field('Mensagem para o cliente', text(r.note, v => { r.note = v; }, {max: 200}))),
          el('h4', {textContent: 'Se escolher'}), refPicker(r.if, redo),
          el('h4', {textContent: r.kind === 'requires' ? 'Precisa também de' : 'Não pode escolher'}),
          ...r.then.map((t, k) => el('div', {className: 'row'}, refPicker(t, redo),
            r.then.length > 1 ? button('Tirar', () => { r.then.splice(k, 1); redo(); }) : null)),
          button('Mais uma opção', () => { r.then.push({attr: attrs[0].id, option: attrs[0].options[0].id}); redo(); }),
          button('Remover regra', () => { type.rules.splice(i, 1); redo(); }, {className: 'danger'}))),
        attrs.length ? button('Adicionar regra', () => {
          type.rules.push({kind: 'requires', if: {attr: attrs[0].id, option: attrs[0].options[0].id}, then: [{attr: attrs[0].id, option: attrs[0].options[0].id}], note: ''}); redo();
        }) : null);
    }

    // ---- what the customer will see
    function previewCard() {
      const rows = order().map(a => {
        const seen = a.active && (a.interaction === 'text' || a.options.some(o => o.active));
        const when = (a.visibleWhen || []).map(c => `${attrOf(c.attr)?.name || '?'}: ${c.in.map(id => attrOf(c.attr)?.options.find(o => o.id === id)?.name || id).join(' ou ')}`).join('; ');
        return el('li', {className: seen ? '' : 'off'}, el('strong', {textContent: a.name}),
          el('small', {textContent: seen ? [a.required ? 'obrigatória' : 'opcional', a.repeat ? 'por andar' : '', when && `só se ${when}`,
            a.interaction === 'text' ? 'texto' : a.options.filter(o => o.active).map(o => o.name).join(', ')].filter(Boolean).join(' · ') : 'não aparece para o cliente'}));
      });
      return el('section', {}, el('h2', {textContent: 'O que o cliente vai ver'}),
        type.active ? null : el('p', {className: 'hint', textContent: 'Este produto está desligado: o cliente não o vê.'}),
        rows.length ? el('ol', {className: 'preview'}, ...rows) : el('p', {className: 'hint', textContent: 'Nenhuma etapa ainda: o cliente escolheria só a quantidade.'}));
    }

    // Tabs (the shop's panel): each field of the editor is in exactly one of them.
    const TABS = [['produto', 'Produto'], ['etapas', 'Etapas e opções'], ['precos', 'Preços'], ['regras', 'Regras']];
    let current = tabs?.current && [...TABS.map(t => t[0]), 'modelos'].includes(tabs.current) ? tabs.current : 'etapas';
    function tabBar() {
      const list = tabs.presetsHref ? [...TABS, ['modelos', 'Modelos prontos']] : TABS;
      const bar = el('div', {className: 'pe-tabs', role: 'tablist', ariaLabel: 'Seções do produto'}, ...list.map(([k, label]) => el('button', {
        type: 'button', role: 'tab', id: `tab-${k}`, textContent: label, ariaSelected: String(k === current), tabIndex: k === current ? 0 : -1,
        onclick: () => setTab(k, true),
        onkeydown: e => {
          const at = list.findIndex(t => t[0] === k), to = {ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: list.length - 1}[e.key];
          if (to === undefined) return;
          e.preventDefault();
          setTab(list[(to + list.length) % list.length][0], true);
        }})));
      return bar;
    }
    function setTab(k, focus) {
      if (k === current) return;
      current = k;
      tabs?.onTab?.(k);
      render();
      if (focus) root.querySelector(`#tab-${k}`)?.focus();
    }
    // The product's ready-made models (presets): what the customer may start from. Managed on their own page,
    // which keeps the full editing; here they are seen where the product is managed.
    function presetsPanel() {
      const list = [...(type.presets || [])].sort((a, b) => a.position - b.position);
      const review = tabs.presetReview || {};
      return el('section', {id: 'presets-panel'}, el('h2', {textContent: 'Modelos prontos'}),
        el('p', {className: 'hint', textContent: 'Combinações já montadas deste produto: o cliente pode começar por uma delas ou do zero, e muda o que quiser. Opções, preços e alergênicos vêm sempre do produto. Não são os "modelos de produto" da biblioteca, que servem para criar produtos.'}),
        el('a', {className: 'button primary', id: 'presets-manage', href: tabs.presetsHref, textContent: 'Gerenciar modelos prontos'}),
        list.length ? el('ul', {className: 'pre-list'}, ...list.map(p => {
          const why = review[p.id];
          const pic = el('span', {className: 'nopic', ariaHidden: 'true'});
          const img = el('img', {src: `/api/v1/shop/products/${encodeURIComponent(`${type.id}.${p.id}`)}/photo`, alt: '', width: 72, height: 72, loading: 'lazy'});
          img.onerror = () => img.replaceWith(pic);
          return el('li', {className: 'pre-card', id: `pre-${p.id}`}, img,
            el('div', {}, el('h3', {textContent: p.name}), p.summary ? el('p', {textContent: p.summary}) : null,
              el('p', {}, el('span', {className: 'pre-chip' + (p.active ? '' : ' off'), textContent: p.active ? 'Ligado' : 'Desligado'}),
                p.featured ? el('span', {className: 'pre-chip', textContent: '★ Destaque'}) : null,
                why ? el('span', {className: 'pre-chip warn', textContent: `Precisa de revisão: ${why}. O cliente não vê este modelo.`}) : null)),
            el('div', {className: 'pre-actions'}, el('a', {className: 'button', href: `${tabs.presetsHref}#pre-${encodeURIComponent(p.id)}`, ariaLabel: `Editar o modelo ${p.name}`, textContent: 'Editar'})));
        })) : el('p', {className: 'hint', id: 'presets-empty', textContent: 'Este produto ainda não tem modelos prontos. O cliente continua podendo montar do zero.'}));
    }
    function render() {
      const keep = root.scrollTop;
      previewNode = previewCard();
      if (!tabs) {
        // Each block says which part of the product it is, for who wants to show one part at a time (the platform's editor).
        root.replaceChildren(...[['produto', productCard()], ['etapas', bulkCard()], ['montagem', weightCard()], ['grupos', groupsCard()],
          ['etapas', stepsCard()], ['montagem', rulesCard()], ['previa', previewNode]].filter(([, n]) => n).map(([part, n]) => { n.dataset.part = part; return n; }));
      } else {
        const panels = {
          produto: [productCard('identity')],
          etapas: [readiness?.groupList?.(), groupsCard(), stepsCard(), previewNode],
          precos: [productCard('pricing'), weightCard('weight')],
          regras: [weightCard('rules'), rulesCard()],
          modelos: [presetsPanel()],
        };
        const bar = tabBar();
        bar.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-controls', 'tabpanel'));
        root.replaceChildren(bar, (() => { const panel = el('div', {role: 'tabpanel', id: 'tabpanel', tabIndex: -1}, ...(panels[current] || []).filter(Boolean)); panel.setAttribute('aria-labelledby', `tab-${current}`); return panel; })());
      }
      root.scrollTop = keep;
    }
    // Every option charged as a plain amount starts at R$ 0,00: an empty price is never left for
    // publishing to find. This also settles products copied before that rule.
    let zeroed = 0;
    for (const a of type.attributes) {
      if (a.interaction === 'split' || a.interaction === 'text') continue;
      for (const o of a.options) if (o.priceCents == null && o.charge !== 'on_request' && o.charge !== 'by_size') { o.priceCents = 0; zeroed++; }
    }
    if (zeroed) { changed(); notify(`${zeroed} ${zeroed === 1 ? 'opção sem valor começou' : 'opções sem valor começaram'} em R$ 0,00. Salve o rascunho para guardar.`); }
    render();

    // Takes the shop to what a pending item is about: opens the step, scrolls to the option (or the
    // section of the product) and puts the cursor in the field that is missing. Returns false when it
    // cannot tell where it is, so the caller can say so.
    function reveal({tab = '', attrId = '', optionId = '', step = '', option = '', section = '', price = false, allergens = false}) {
      let target = null;
      if (tabs && tab && tab !== current) setTab(tab);
      const a = attrId ? type.attributes.find(x => x.id === attrId) : step ? type.attributes.find(x => plain(x.name) === plain(step)) : null;
      if (a) {
        open.add(a.id);
        render();
        const o = optionId ? a.options.find(x => x.id === optionId) : option ? a.options.find(x => plain(x.name) === plain(option)) : null;
        if (o && allergens) { openAllergens.add(`${a.id}.${o.id}`); render(); }
        target = document.getElementById(o ? `opt-${a.id}-${o.id}` : `step-${a.id}`);
      } else if (section) {
        target = [...root.querySelectorAll('section')].find(s => plain(s.querySelector('h2')?.textContent || '').includes(plain(section)));
      }
      if (!target) return false;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({block: 'center', behavior: calm ? 'auto' : 'smooth'});
      target.classList.remove('flash');
      void target.offsetWidth;
      target.classList.add('flash');
      const field = (allergens && target.querySelector('details[open] input[type=checkbox]')) || (price && target.querySelector('input[inputmode=decimal]')) || target.querySelector('input:not([type=checkbox]),select,button');
      field?.focus({preventScroll: true});
      return true;
    }
    return {render, reveal, zeroed, setTab, tab: () => current};
  }
  return {mount, allergens: ALLERGENS};
})();
