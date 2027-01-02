// The shop window (decision 0080). The page works without this: it only folds the filters on a phone and keeps
// favorites in the person's own account (decision 0068). Nothing about the reader is kept in this browser.
(function () {
  document.documentElement.classList.add('js');
  var open = document.querySelector('.filtros-abrir'), filters = document.getElementById('filtros');
  if (open && filters) {
    open.hidden = false;
    open.addEventListener('click', function () {
      open.setAttribute('aria-expanded', String(filters.classList.toggle('aberto')));
    });
  }

  var buttons = Array.prototype.slice.call(document.querySelectorAll('button.fav'));
  if (!buttons.length) return;
  var notice = document.getElementById('aviso'), mine = null, timer;

  // A message, with a way on when there is one. It opens apart, so the search stays as it is.
  function say(text, href, label) {
    clearTimeout(timer);
    notice.replaceChildren(document.createTextNode(text + ' '));
    if (href) {
      var a = document.createElement('a');
      a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = label;
      notice.append(a);
    } else timer = setTimeout(function () { notice.replaceChildren(); }, 5000);
  }
  function kept(b) {
    if (!mine) return null;
    return mine.favorites.find(function (f) {
      return f.list === 'FAVORITE' && (f.product || '') === b.dataset.produto && (f.shop === b.dataset.loja || f.shop === b.dataset.slug);
    }) || null;
  }
  function paint() {
    buttons.forEach(function (b) {
      var on = !!kept(b);
      b.setAttribute('aria-pressed', String(on));
      b.firstChild.textContent = on ? '♥' : '♡';
      b.hidden = false;
    });
  }
  // Read again each time: the person may have come in, or left, in another tab.
  async function read() {
    var res = await fetch('/api/v1/account/personal', {headers: {Accept: 'application/json'}});
    var body = await res.json().catch(function () { return null; });
    mine = res.ok ? body : null;
    paint();
    return {status: res.status, code: body && body.code};
  }
  async function toggle(b) {
    var got = await read();
    if (!mine) {
      if (got.code === 'EMAIL_UNCONFIRMED') return say('Confirme o seu e-mail para salvar favoritos.', '/conta', 'Abrir minha conta');
      return say('Para salvar, entre com o e-mail e a senha da sua conta e volte a esta aba.', '/conta', 'Entrar na conta');
    }
    var found = kept(b);
    if (!found && mine.consents.indexOf('PERSONAL') < 0) {
      return say('Autorize “Guardar meu espaço” na sua conta e volte a esta aba.', '/conta#favoritos', 'Abrir favoritos');
    }
    var res = found
      ? await fetch('/api/v1/account/personal/favorites/' + encodeURIComponent(found.id), {method: 'DELETE'})
      : await fetch('/api/v1/account/personal/favorites', {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({list: 'FAVORITE', shop: b.dataset.loja, product: b.dataset.produto})});
    if (!res.ok) {
      var problem = await res.json().catch(function () { return null; });
      return say((problem && problem.title) || 'Não foi possível salvar agora.');
    }
    await read();
    say(found ? 'Removido dos favoritos.' : 'Salvo nos favoritos.');
  }
  var offline = function () { say('Sem conexão. Tente de novo.'); };
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      b.disabled = true;
      toggle(b).catch(offline).finally(function () { b.disabled = false; b.focus(); });
    });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) read().catch(function () {}); });
  read().catch(paint);
})();
