/* Em qual loja esta aba trabalha. A loja é da aba, não da sessão: vai no endereço (?loja=) e em cada pedido à API
   (cabeçalho X-Shop), e uma página nunca troca de loja depois de carregada (só ao entrar na conta). Trocar é abrir
   outra página. O que o navegador diz é só um pedido: o servidor confere o vínculo a cada vez.
   Carregado antes de tudo, porque embrulha o fetch que as outras telas usam. */
(() => {
  'use strict';
  const KEY = 'cs.loja';
  const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const raw = window.fetch.bind(window);
  // A escolha guardada leva o e-mail de quem escolheu: a de outra conta que usou a aba não vale.
  const store = {
    get() { try { const [id, email] = (sessionStorage.getItem(KEY) || '').split(' '); return {id, email}; } catch { return {}; } },
    set(id, email) { try { id ? sessionStorage.setItem(KEY, `${id} ${email}`) : sessionStorage.removeItem(KEY); } catch { /* sem armazenamento */ } },
  };

  const address = new URLSearchParams(location.search).get('loja') || '';
  // A escolha desta aba: a do endereço vence; sem ela, a que a aba já usava.
  const asked = UUID.test(address) ? address : '';
  let shop = '';        // a loja desta página, depois de conferida
  let data = null;      // lojas, empresas e limite da pessoa (null sem sessão)
  let denied = false;   // a loja pedida não é (ou deixou de ser) acessível
  const listeners = [];

  const open = () => (data?.shops || []).filter(s => s.open);
  const many = () => open().length > 1;

  async function load() {
    data = null; denied = false; shop = '';
    try {
      const res = await raw('/api/v1/shop/me/contexts', {credentials: 'same-origin', headers: {Accept: 'application/json'}});
      if (!res.ok) return;
      data = await res.json();
    } catch { return; }
    const kept = store.get();
    const chosen = asked || (kept.email === data.email && UUID.test(kept.id) ? kept.id : '');
    // Sem escolha, a da sessão. Com uma escolha que não vale mais, nada entra no lugar sem a pessoa ver.
    if (!chosen) shop = data.current;
    else if (open().some(s => s.id === chosen)) shop = chosen;
    else if (open().length) { denied = true; shop = chosen; }
    else shop = data.current;
    if (shop && !denied) {
      store.set(shop, data.email);
      // Com mais de uma loja, o endereço diz qual é: recarregar, voltar e duplicar a aba continuam na mesma.
      if (many() && !platform()) mark(shop);
    }
    listeners.forEach(fn => fn(data));
    if (denied) blocked();
  }

  const platform = () => document.body?.dataset.espaco === 'plataforma';
  function mark(id) {
    const url = new URL(location.href);
    if (url.searchParams.get('loja') === id) return;
    url.searchParams.set('loja', id);
    history.replaceState(history.state, '', url);
  }
  // O endereço de algo da loja para quem não manda cabeçalho: imagens, downloads e links.
  function withShop(u) {
    if (!shop || !many()) return u;
    const url = new URL(u, location.origin);
    url.searchParams.set('loja', shop);
    return url.pathname + url.search + url.hash;
  }

  let ready = load();

  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.origin);
    const method = (init.method || (typeof input === 'string' ? 'GET' : input.method) || 'GET').toUpperCase();
    const ours = url.origin === location.origin && url.pathname.startsWith('/api/v1/shop/');
    if (!ours) return raw(input, init);
    if (url.pathname.startsWith('/api/v1/shop/auth/')) {
      const res = await raw(input, init);
      // Quem acabou de entrar pode ser outra pessoa: a escolha anterior da aba não vale para ela.
      if (res.ok && url.pathname.endsWith('/auth/login')) {
        store.set('');
        ready = load();
        await ready;
      }
      if (res.ok && url.pathname.endsWith('/auth/logout')) store.set('');
      return res;
    }
    await ready;
    const headers = new Headers(init.headers || (typeof input === 'string' ? undefined : input.headers));
    if (shop && !headers.has('X-Shop')) headers.set('X-Shop', shop);
    const res = await raw(input, {...init, headers});
    if (res.status === 403 && headers.get('X-Shop') === shop) {
      const body = await res.clone().json().catch(() => null);
      if (body?.code === 'SHOP_ACCESS') { denied = true; blocked(); }
    }
    if (method !== 'GET' && res.ok) dirty = false;
    return res;
  };

  // A tela que aparece quando a loja desta aba não está mais disponível: nada dela fica à mostra.
  function blocked() {
    if (document.getElementById('sem-acesso')) return;
    const show = () => {
      if (document.getElementById('sem-acesso')) return;
      const box = document.createElement('div');
      box.id = 'sem-acesso';
      box.className = 'sem-acesso';
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'sem-acesso-titulo');
      const card = document.createElement('div');
      const title = Object.assign(document.createElement('h2'), {id: 'sem-acesso-titulo', textContent: 'Você não tem mais acesso a esta loja'});
      const text = Object.assign(document.createElement('p'), {textContent: 'O seu acesso foi encerrado ou a loja está suspensa. Escolha outra loja para continuar.'});
      card.append(title, text);
      for (const s of open().filter(s => s.id !== shop)) {
        const button = Object.assign(document.createElement('button'), {type: 'button', textContent: [s.name, s.unit].filter(Boolean).join(' · ')});
        button.onclick = () => go(s.id);
        card.append(button);
      }
      box.append(card);
      document.body.append(box);
      for (const node of document.body.children) if (node !== box) node.inert = true;
      card.querySelector('button')?.focus();
    };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', show) : show();
  }

  // Só o dono usa estas páginas: quem atende, ao trocar para uma loja onde não é dono, vai para os pedidos.
  const OWNER_ONLY = ['/painel/comecar', '/painel/custos', '/painel/empresa', '/painel/simulador', '/painel/modelos-predefinidos'];
  function destination(role) {
    let path = location.pathname.replace(/\/+$/, '') || '/painel';
    if (path.startsWith('/painel/modelos/')) path = '/painel/modelos'; // o que se editava é da outra loja
    if (path.startsWith('/painel/empresas') || path === '/painel/convite' || path === '/painel/rede') path = '/painel/comecar';
    if (role !== 'OWNER' && OWNER_ONLY.includes(path)) path = '/painel/pedidos';
    return path;
  }
  // go abre a loja escolhida em uma página nova, depois de o servidor confirmar o acesso. Até lá nada muda aqui.
  async function go(id, to) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 15000);
    try {
      const headers = {'X-Shop': id, 'Content-Type': 'application/json'};
      const res = await raw('/api/v1/shop/me', {headers, signal: abort.signal});
      if (!res.ok) throw new Error('acesso');
      const me = await res.json();
      // Só uma conveniência para a próxima entrada: não muda nada nas outras abas.
      await raw('/api/v1/shop/me/context', {method: 'PUT', headers, signal: abort.signal}).catch(() => {});
      store.set(id, data?.email);
      dirty = false;
      const url = to || destination(me.role);
      location.assign(url + (url.includes('?') ? '&' : '?') + 'loja=' + encodeURIComponent(id));
    } finally { clearTimeout(timer); }
  }

  // Há algo digitado e não salvo nesta página? Buscas e filtros não contam.
  let dirty = false;
  const typed = e => {
    const t = e.target;
    if (t.matches?.('input,textarea,select') && t.type !== 'search' && t.closest('main') && !t.closest('[data-efemero]')) dirty = true;
  };
  document.addEventListener('input', typed, true);
  document.addEventListener('change', typed, true);

  // Os links do painel levam a loja desta página, também quando abertos em outra aba.
  const carry = e => {
    const a = e.target.closest?.('a[href^="/painel"]');
    if (a && shop && many() && !denied) a.setAttribute('href', withShop(a.getAttribute('href')));
  };
  for (const type of ['pointerdown', 'click', 'auxclick', 'contextmenu', 'focusin']) document.addEventListener(type, carry, true);
  // Uma página trazida de volta pelo navegador continua na loja dela.
  window.addEventListener('pageshow', e => { if (e.persisted && shop) store.set(shop, data?.email); });

  window.Contexto = {
    ready: () => ready.then(() => data),
    on: fn => { listeners.push(fn); if (data) fn(data); },
    url: withShop,
    go,
    reload: () => { ready = load(); return ready.then(() => data); },
    get shop() { return shop; },
    get data() { return data; },
    get dirty() { return dirty; },
  };
})();
