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

  // Onde a página tem <div data-fuso>, a pessoa escolhe o seu.
  for (const host of document.querySelectorAll('[data-fuso]')) {
    const select = document.createElement('select');
    for (const name of new Set([zone, device, ...Intl.supportedValuesOf('timeZone')])) {
      select.append(new Option(name.replaceAll('_', ' '), name, false, name === zone));
    }
    const label = document.createElement('label');
    label.append('Meu fuso horário', select);
    const note = document.createElement('p');
    note.className = 'hint';
    note.setAttribute('role', 'status');
    note.textContent = 'Os horários aparecem para você neste fuso.';
    select.onchange = async () => {
      try {
        await save(select.value, false);
        location.reload();
      } catch {
        note.textContent = 'Não foi possível salvar o fuso. Tente de novo.';
      }
    };
    host.replaceChildren(label, note);
  }

  return {
    get zone() { return zone; },
    dateTime: (iso, options = {dateStyle: 'short', timeStyle: 'short'}) => format(iso, options),
    date: (iso, options = {day: '2-digit', month: '2-digit', year: 'numeric'}) => format(iso, options),
  };
})();
