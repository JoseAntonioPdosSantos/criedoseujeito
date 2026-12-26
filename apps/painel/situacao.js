'use strict';
// Freeze, turn off or delete the shop (decision 0047). The server decides; this page shows where the shop stands.
const $ = id => document.getElementById(id);
const say = (id, text, error = false) => { $(id).textContent = text; $(id).classList.toggle('error', error); };
const day = iso => new Date(iso).toLocaleDateString('pt-BR');

const NOW = {
  ACTIVE: () => ['Loja aberta', 'Funcionando normalmente.'],
  FROZEN: s => ['Loja congelada', `Desde ${day(s.since)}. A vitrine está no ar, sem receber encomendas novas.`],
  DEACTIVATED: s => ['Loja desativada', `Desde ${day(s.since)}. Ninguém do público vê a loja.`],
  DELETION_PENDING: s => ['Exclusão aguardando encomendas', `A loja ficou congelada porque há ${s.pendingOrders === 1 ? '1 encomenda em andamento' : `${s.pendingOrders} encomendas em andamento`}. Entregue, recuse ou cancele. Sem pendências, ela sai do ar e é apagada a partir de ${day(s.eraseOn)}.`],
  DELETION_SCHEDULED: s => ['Exclusão agendada', `A loja está fora do ar e será apagada a partir de ${day(s.eraseOn)}. Até lá você pode cancelar.`],
};

function draw(s) {
  const [title, text] = NOW[s.mode](s), deleting = s.mode.startsWith('DELETION');
  $('message').textContent = '';
  $('now').hidden = false;
  $('now-title').textContent = title;
  $('now-text').textContent = text;
  $('resume').hidden = !s.owner || !['FROZEN', 'DEACTIVATED'].includes(s.mode);
  $('cancel-delete').hidden = !s.owner || !deleting;
  $('orders-link').hidden = s.mode !== 'DELETION_PENDING';
  $('options').hidden = !s.owner || deleting;
  $('freeze-card').hidden = s.mode === 'FROZEN';
  $('deactivate-card').hidden = s.mode === 'DEACTIVATED';
  $('delete-card').hidden = !s.owner || deleting;
  $('delete-name').textContent = s.name;
  $('delete-pending').hidden = !s.pendingOrders;
  $('delete-pending').textContent = `Você tem ${s.pendingOrders === 1 ? '1 encomenda em andamento' : `${s.pendingOrders} encomendas em andamento`}. A loja precisa ficar congelada até você resolver todas; só então será excluída.`;
  if (!s.owner) say('message', 'Somente quem responde pela loja pode mudar a situação dela.');
  window.MnFaixa?.(s);
}

async function call(method, body) {
  const res = await fetch('/api/v1/shop/lifecycle', {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.errors?.[0]?.message || data.title || 'Não foi possível concluir. Tente novamente.'), {status: res.status});
  return data;
}

async function act(button, action, done) {
  button.disabled = true;
  try {
    draw(await call('POST', {action}));
    say('message', done);
    scrollTo({top: 0});
  } catch (error) {
    say('message', error.message, true);
  }
  button.disabled = false;
}
$('freeze').onclick = e => act(e.target, 'freeze', 'Loja congelada.');
$('deactivate').onclick = e => act(e.target, 'deactivate', 'Loja desativada.');
$('resume').onclick = e => act(e.target, 'resume', 'Loja reaberta.');
$('cancel-delete').onclick = e => act(e.target, 'cancel-delete', 'Exclusão cancelada. Sua loja continua com você.');

$('delete-form').onsubmit = async e => {
  e.preventDefault();
  const name = $('delete-typed').value, password = $('delete-password').value;
  if (!name.trim() || !password) { say('delete-message', 'Escreva o nome da loja e a sua senha.', true); return; }
  say('delete-message', 'Enviando…');
  try {
    const state = await call('POST', {action: 'delete', name, password});
    $('delete-form').reset();
    say('delete-message', '');
    draw(state);
    say('message', 'Pedido de exclusão registrado.');
    scrollTo({top: 0});
  } catch (error) {
    say('delete-message', error.message, true);
  }
};

(async () => {
  try {
    const res = await fetch('/api/v1/shop/lifecycle');
    if (res.status === 401) { location.assign('/painel'); return; }
    if (res.status === 403) { say('message', 'Seu perfil não permite ver a situação da loja.'); return; }
    if (!res.ok) throw new Error();
    draw(await res.json());
  } catch {
    say('message', 'Não foi possível carregar. Recarregue a página.', true);
  }
})();
