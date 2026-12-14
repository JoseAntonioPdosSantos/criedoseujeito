'use strict';
const $ = id => document.getElementById(id);
function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}
let address = '';

async function load() {
  const res = await fetch('/api/v1/shop/preview', {method: 'POST'});
  if (res.status === 401) { location.href = '/painel'; return; }
  const data = await res.json();
  if (!res.ok) throw new Error(res.status === 403 ? 'Só a dona da loja pode abrir a prévia.' : data.title);
  address = data.url;
  const url = new URL(data.url);
  // The same page the customer gets, on this address; a blank first makes it start over.
  $('screen').src = 'about:blank';
  setTimeout(() => { $('screen').src = url.pathname + url.hash; }, 50);
  $('panel').hidden = false;
}
const guard = fn => async () => { try { await fn(); } catch (e) { say(e.message, true); } };

$('reload').onclick = guard(load);
$('copy').onclick = guard(async () => {
  try {
    await navigator.clipboard.writeText(address);
    say('Link copiado. Abra no seu celular: é a mesma prévia.');
  } catch {
    say(`Copie o endereço: ${address}`);
  }
});
guard(load)();
