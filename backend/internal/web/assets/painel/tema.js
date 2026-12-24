/* Identidade da empresa no espaço de gestão. Só roda depois que o servidor
   confirma a sessão e a empresa: sem sessão (o login, por exemplo) a tela fica
   com a marca institucional. Aceita só chaves conhecidas e cores #RRGGBB: nada
   do que vem da rede vira CSS, HTML ou link. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('tema-pendente');
  const KEYS = new Set(['--brand-primary', '--brand-secondary', '--brand-accent', '--background', '--surface', '--surface-soft',
    '--surface-selected', '--border', '--control-border', '--text-primary', '--text-secondary', '--primary-action', '--on-primary',
    '--primary-hover', '--secondary-action', '--on-secondary', '--accent', '--accent-foreground', '--accent-text', '--focus']);
  const HEX = /^#[0-9A-Fa-f]{6}$/;
  const LOGO = '/assets/brand/logo.svg';
  const ASSETS = '/api/v1/shop/branding/assets/';
  const SHAPES = new Set(['circle', 'rounded', 'wide', 'free']);
  const RADIUS = new Set(['discreet', 'standard', 'soft']);
  const RADIUS_NAME = {discreet: 'discreto', standard: 'padrao', soft: 'suave'};
  const set = new Set();

  const brand = () => document.getElementById('brand');
  const signature = () => document.getElementById('assinatura');
  // Imagens da loja não mandam cabeçalho: a loja vai no endereço (contexto.js).
  const img = (src, alt) => Object.assign(document.createElement('img'), {src: window.Contexto ? window.Contexto.url(src) : src, alt, decoding: 'async'});

  function clear() {
    for (const k of set) root.style.removeProperty(k);
    set.clear();
    delete root.dataset.raio;
    delete root.dataset.densidade;
  }

  // Everything outside a shop's own space, and the shop's space before it is known.
  function institutional() {
    clear();
    const b = brand();
    if (b) { b.replaceChildren(img(LOGO, 'Crie do Seu Jeito')); b.removeAttribute('aria-label'); }
    const s = signature();
    if (s) s.hidden = true;
    root.classList.remove('tema-pendente');
  }

  function initials(name) {
    const w = name.split(/\s+/).filter(Boolean);
    return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
  }

  function company(view) {
    clear();
    // Revision 0: nothing published, so the shop keeps the platform's palette and only shows its name.
    for (const [k, v] of Object.entries(view.revision > 0 ? view.tokens || {} : {})) {
      if (KEYS.has(k) && HEX.test(v)) { root.style.setProperty(k, v); set.add(k); }
    }
    const m = view.management;
    if (m && RADIUS.has(m.radiusPreset)) root.dataset.raio = RADIUS_NAME[m.radiusPreset];
    if (m && m.density === 'compact') root.dataset.densidade = 'compacta';
    const b = brand();
    if (b) {
      const name = (view.displayName || '').slice(0, 60);
      if (view.logoUrl && view.logoUrl.startsWith(ASSETS)) {
        // The logo goes in the frame the shop chose, and the name stays beside it (unless the shop took it away).
        const shape = SHAPES.has(view.logoShape) ? view.logoShape : 'circle';
        const frame = Object.assign(document.createElement('span'), {className: 'logo-marca'});
        frame.dataset.forma = shape;
        frame.append(img(view.logoUrl, name && view.logoHideName ? name : ''));
        const label = Object.assign(document.createElement('span'), {className: 'nome' + (view.logoHideName ? ' so-leitor' : ''), textContent: name});
        b.replaceChildren(frame, label);
      } else if (name) {
        const mark = Object.assign(document.createElement('span'), {className: 'iniciais', textContent: initials(name)});
        mark.setAttribute('aria-hidden', 'true');
        b.replaceChildren(mark, Object.assign(document.createElement('span'), {className: 'nome', textContent: name}));
      } else {
        b.replaceChildren(img(LOGO, 'Crie do Seu Jeito'));
      }
    }
    const icon = document.querySelector('link[rel=icon]');
    if (icon && view.iconUrl && view.iconUrl.startsWith(ASSETS)) icon.href = window.Contexto ? window.Contexto.url(view.iconUrl) : view.iconUrl;
    const s = signature();
    if (s) {
      s.replaceChildren(document.createTextNode('Plataforma '), img(LOGO, 'Crie do Seu Jeito'));
      s.hidden = false;
    }
    root.classList.remove('tema-pendente');
  }

  async function load() {
    try {
      const res = await fetch('/api/v1/shop/theme', {credentials: 'same-origin', headers: {Accept: 'application/json'}});
      if (!res.ok) return institutional();
      company(await res.json());
    } catch {
      institutional();
    }
  }

  window.Tema = {load, institutional, company};
  document.addEventListener('DOMContentLoaded', () => { if (document.body.dataset.espaco !== 'plataforma') load(); else institutional(); });
})();
