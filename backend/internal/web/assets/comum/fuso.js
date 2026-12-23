'use strict';
// O fuso de quem está vendo (decisão 0039). Os horários chegam como instantes; aqui eles são escritos no fuso
// que a pessoa escolheu, ou no do aparelho enquanto ela não escolher.
const Fuso = (() => {
  const device = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const path = location.pathname;
  const api = path.startsWith('/admin') ? '/api/v1/admin/me/timezone'
    : path.startsWith('/conta') ? '/api/v1/account/timezone' : '/api/v1/shop/me/timezone';
  const key = 'fuso:' + api;
  let zone = localStorage.getItem(key) || device;

  async function save(timezone, onlyIfUnset) {
    const res = await fetch(api, {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({timezone, onlyIfUnset})});
    if (!res.ok) return false; // sem sessão ainda: vale o que já se sabe
    const shown = zone;
    zone = (await res.json()).timezone;
    localStorage.setItem(key, zone);
    return shown !== zone;
  }

  // A tela pode ter sido escrita com um fuso antigo (outro aparelho mudou a escolha): então recarrega uma vez.
  save(device, true).then(changed => { if (changed) location.reload(); }).catch(() => {});

  const format = (iso, options) => new Date(iso).toLocaleString('pt-BR', {...options, timeZone: zone});

  function picker(host, text, current, hint, choose) {
    const select = document.createElement('select');
    for (const name of new Set([current, device, ...Intl.supportedValuesOf('timeZone')])) {
      select.append(new Option(name.replaceAll('_', ' '), name, false, name === current));
    }
    const label = document.createElement('label');
    label.append(text, select);
    const note = document.createElement('p');
    note.className = 'hint';
    note.setAttribute('role', 'status');
    note.textContent = hint;
    select.onchange = async () => {
      try {
        await choose(select.value);
        location.reload();
      } catch {
        note.textContent = 'Não foi possível salvar o fuso. Tente de novo.';
      }
    };
    host.replaceChildren(label, note);
  }

  // Onde a página tem <div data-fuso>, a pessoa escolhe o seu.
  for (const host of document.querySelectorAll('[data-fuso]')) {
    picker(host, 'Meu fuso horário', zone, 'Os horários aparecem para você neste fuso.', name => save(name, false));
  }
  // E <div data-fuso-loja> é o da loja: o da agenda e do "hoje" dela.
  for (const host of document.querySelectorAll('[data-fuso-loja]')) {
    fetch('/api/v1/shop/settings').then(res => (res.ok ? res.json() : null)).then(shop => {
      if (!shop) return;
      picker(host, 'Fuso da loja', shop.timezone, 'A agenda e os horários de retirada são configurados neste fuso. Pedidos já feitos não mudam de momento.', async name => {
        const res = await fetch('/api/v1/shop/timezone', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({timezone: name})});
        if (!res.ok) throw new Error(res.status);
      });
    }).catch(() => {});
  }

  // O "hoje" da loja, que é o dia dos pedidos, custos e fechamentos dela: não o do aparelho.
  let shopZone = null;
  async function shopToday() {
    if (!shopZone) {
      try {
        const res = await fetch('/api/v1/shop/settings');
        if (res.ok) shopZone = (await res.json()).timezone;
      } catch { /* sem resposta: fica o fuso de quem vê, e o servidor confere a data */ }
    }
    return new Date().toLocaleDateString('en-CA', {timeZone: shopZone || zone});
  }

  return {
    shopToday,
    get zone() { return zone; },
    dateTime: (iso, options = {dateStyle: 'short', timeStyle: 'short'}) => format(iso, options),
    date: (iso, options = {day: '2-digit', month: '2-digit', year: 'numeric'}) => format(iso, options),
  };
})();
