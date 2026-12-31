'use strict';
// The templates of the shop's public page (decision 0056), inside "Aparência e marca": the cards, with the
// shop's own name, colours and pictures, and the preview, which is the real page asked for its draft. The
// frame runs without forms and pop-ups and the page in preview mode sends nothing.
window.ModelosVitrine = (() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.flat().filter(Boolean));
    return n;
  };
  const TEMPLATES = [
    ['classic', 'Clássico', 'A página de antes: apresentação da loja, destaques e grade de produtos.'],
    ['atelier', 'Atelier', 'Capa editorial com foto ao lado do texto e cartões leves.'],
    ['gallery', 'Gallery', 'Foto grande e grade de imagens, para quem vende pelo olhar.'],
    ['essential', 'Essential', 'Lista compacta e rápida, para catálogos grandes e compras repetidas.'],
    ['studio', 'Studio', 'A criação em destaque na capa, para quem personaliza.'],
  ];
  const DEVICES = {desktop: [1280, 800], phone: [390, 760]};
  let slug = '', shop = null, photos = [], asked = false, last = null, previewing = '', device = 'desktop';

  const own = url => typeof url === 'string' && url.startsWith(`/api/v1/public/shops/${slug}/products/`);
  const picture = url => el('span', {className: 'mini-pic'}, own(url) ? el('img', {src: url, alt: '', loading: 'lazy'}) : null);

  function miniature(id, name) {
    const head = el('span', {className: 'mini-head', textContent: name});
    const hero = el('span', {className: 'mini-hero'}, el('span', {className: 'mini-text'}, el('i'), el('i'), el('b')), picture(shop?.heroPhotoUrl));
    const items = el('span', {className: 'mini-items'}, [0, 1, 2, 3].map(i => el('span', {className: 'mini-item'}, picture(photos[i]), el('i'))));
    const box = el('span', {className: 'mini', ariaHidden: 'true'}, head, hero, items);
    box.dataset.tpl = id;
    return box;
  }

  // The shop's own name and pictures for the miniatures, asked once; without them the drawing stays plain.
  async function read() {
    if (asked || !slug) return;
    asked = true;
    try {
      const api = `/api/v1/public/shops/${encodeURIComponent(slug)}`;
      const [a, b] = await Promise.all([fetch(`${api}?previa=rascunho`), fetch(`${api}/products?por=4`)]);
      if (a.ok) shop = await a.json();
      if (b.ok) photos = (await b.json()).items.map(p => p.photoUrl);
    } catch { return; }
    if (last) draw(last);
  }

  function draw(state) {
    const {cfg, published, fallback, tokens} = state;
    const chosen = cfg.storefrontTemplate || fallback;
    const live = published ? published.config.storefrontTemplate || fallback : fallback;
    const name = cfg.identity.displayName || 'Sua loja';
    const box = $('tpl-pick');
    const focused = document.activeElement?.closest?.('#tpl-pick') ? document.activeElement.id : '';
    for (const [k, v] of Object.entries(tokens || {})) if (/^--[a-z-]+$/.test(k) && /^#[0-9A-Fa-f]{6}$/.test(v)) box.style.setProperty(k, v);
    box.replaceChildren(...TEMPLATES.map(([id, title, about]) => {
      const radio = el('input', {type: 'radio', name: 'template', value: id, id: `tpl-${id}`, checked: id === chosen});
      radio.onchange = () => state.pick(id);
      const see = el('button', {type: 'button', textContent: 'Ver prévia', ariaLabel: `Ver prévia do modelo ${title}`, onclick: () => open(id)});
      const marks = el('span', {className: 'tpl-marks'},
        id === live ? el('span', {className: 'badge', textContent: 'Publicado'}) : null,
        id === chosen && chosen !== live ? el('span', {className: 'badge warn', textContent: 'No rascunho'}) : null);
      const card = el('div', {className: 'tpl-card'},
        el('label', {htmlFor: `tpl-${id}`}, miniature(id, name), el('span', {className: 'tpl-title'}, radio, el('strong', {textContent: title})), el('small', {textContent: about})),
        marks, see);
      card.dataset.chosen = String(id === chosen);
      return card;
    }));
    if (focused) $(focused)?.focus({preventScroll: true});
  }

  function render(state) {
    last = state;
    slug = state.slug;
    draw(state);
    void read();
  }

  // ---- the preview: the real page, asked for the draft ----
  function fit() {
    const [w, h] = DEVICES[device];
    const stage = $('sp-stage'), frame = $('sp-frame');
    // Room left in the window under the dialog's bar, so the whole device shows.
    const scale = Math.min(1, stage.clientWidth / w, Math.max(320, innerHeight * .94 - 140) / h);
    frame.style.width = `${w}px`;
    frame.style.height = `${h}px`;
    frame.style.transform = `scale(${scale})`;
    $('sp-device').style.width = `${Math.floor(w * scale)}px`;
    $('sp-device').style.height = `${Math.floor(h * scale)}px`;
    for (const b of document.querySelectorAll('[data-device]')) b.setAttribute('aria-pressed', String(b.dataset.device === device));
  }
  function open(id) {
    if (!slug) return;
    previewing = id;
    const title = TEMPLATES.find(t => t[0] === id)[1];
    $('sp-title').textContent = `Prévia: ${title}`;
    $('sp-note').textContent = 'Nada é publicado nem enviado. Cores, logo e nome são os do último rascunho salvo'
      + (last?.dirty ? ': há alterações que você ainda não salvou.' : '.');
    $('sp-frame').src = `/${encodeURIComponent(slug)}?previa=rascunho&vitrine=${previewing}`;
    $('store-preview').showModal();
    fit();
  }
  $('sp-close').onclick = () => $('store-preview').close();
  $('store-preview').addEventListener('close', () => { $('sp-frame').src = 'about:blank'; });
  for (const b of document.querySelectorAll('[data-device]')) b.onclick = () => { device = b.dataset.device; fit(); };
  $('tpl-preview').onclick = () => open(last?.cfg.storefrontTemplate || last?.fallback || 'classic');
  addEventListener('resize', () => { if ($('store-preview').open) fit(); });

  return {render};
})();
