'use strict';
// Opening another link in a page already open only changes the fragment.
addEventListener('hashchange', () => location.reload());
(async () => {
  const $ = id => document.getElementById(id);
  // The token travels in the fragment, which never reaches server logs; it is
  // removed from the address as soon as it is read.
  const token = location.hash.slice(1);
  if (token) history.replaceState(null, '', location.pathname);
  try {
    const res = token
      ? await fetch('/api/v1/public/sessions', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({token})})
      : await fetch('/api/v1/public/me');
    const data = await res.json();
    if (!res.ok) throw new Error(data.code);
    $('shop').textContent = data.shopName;
    $('text').textContent = (data.name ? `Olá, ${data.name}! ` : 'Olá! ') +
      'Seu link está funcionando. A montagem do bolo ficará disponível aqui em breve.';
    if (data.instagramUrl) {
      $('instagram').href = data.instagramUrl;
      $('instagram').textContent = data.instagramLabel || 'Ver no Instagram';
      $('instagram').hidden = false;
    }
  } catch (e) {
    const gone = e.message === 'LINK_UNAVAILABLE';
    $('shop').textContent = gone ? 'Link indisponível' : 'Não foi possível abrir';
    $('text').textContent = gone
      ? 'Este link não está mais ativo. Peça um novo pelo WhatsApp da confeitaria.'
      : 'Confira sua conexão e toque novamente no link que você recebeu.';
  }
})();
