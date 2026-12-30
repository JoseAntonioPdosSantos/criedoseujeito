'use strict';
// Freeze, turn off or delete the shop (decision 0047). The server decides; this page shows where the shop stands.
const $ = id => document.getElementById(id);
const say = (id, text, error = false) => { $(id).textContent = text; $(id).classList.toggle('error', error); };
const day = iso => new Date(iso).toLocaleDateString('pt-BR');

const many = n => n === 1 ? '1 encomenda em andamento' : `${n} encomendas em andamento`;
const NOW = {
  ACTIVE: () => ['Loja aberta', 'Funcionando normalmente.'],
  FROZEN: s => ['Loja congelada', `Desde ${day(s.since)}. A vitrine está no ar, sem receber encomendas novas.`],
  DEACTIVATED: s => ['Loja desativada', `Desde ${day(s.since)}. Ninguém do público vê a loja.`],
  DELETION_PENDING: s => ['Exclusão aguardando encomendas', `A loja não será excluída enquanto houver encomendas pendentes: há ${many(s.pendingOrders)}. Ela está congelada. Entregue, recuse ou cancele; resolvida a última, a loja é removida. Se até ${day(s.eraseOn)} ainda houver pendências, ela será excluída assim mesmo.`],
  DELETION_SCHEDULED: s => ['Exclusão agendada', `A loja está fora do ar e será apagada a partir de ${day(s.eraseOn)}${s.pendingOrders ? `, inclusive com ${many(s.pendingOrders)}` : ''}. Até lá você pode cancelar.`],
};

function draw(s) {
  const deleting = s.mode.startsWith('DELETION');
  const [title, text] = s.byPlatform ? ['Loja em remoção', `A administração da plataforma está removendo esta loja. Ela está fora do ar e será apagada a partir de ${day(s.eraseOn)}. Fale com o suporte.`] : NOW[s.mode](s);
  $('message').textContent = '';
  $('now').hidden = false;
  $('now-title').textContent = title;
  $('now-text').textContent = text;
  $('resume').hidden = !s.owner || !['FROZEN', 'DEACTIVATED'].includes(s.mode);
  $('cancel-delete').hidden = !s.owner || !deleting || !!s.byPlatform;
  $('orders-link').hidden = s.mode !== 'DELETION_PENDING';
  $('options').hidden = !s.owner || deleting;
  $('freeze-card').hidden = s.mode === 'FROZEN';
  $('deactivate-card').hidden = s.mode === 'DEACTIVATED';
  drawDelete(s);
  if (!s.owner) say('message', 'Somente quem responde pela loja pode mudar a situação dela.');
  window.MnFaixa?.(s);
}

// With orders open there is a choice; while they are waited for, only deleting anyway is left to choose.
let current;
function drawDelete(s) {
  current = s;
  const waiting = s.mode === 'DELETION_PENDING', p = s.policy;
  $('delete-card').hidden = !s.owner || s.mode === 'DELETION_SCHEDULED' || (waiting && !p.allowForce);
  $('delete-name').textContent = s.name;
  $('delete-when').textContent = s.pendingOrders ? '' : `Você tem ${p.graceDays} dias para desistir.`;
  $('delete-pending').hidden = !s.pendingOrders;
  $('delete-pending').textContent = waiting ? 'Se você não conseguir resolver as encomendas, ainda pode excluir assim mesmo.'
    : `Sua loja não será excluída agora, porque há ${many(s.pendingOrders)}. Escolha abaixo como seguir.`;
  $('delete-choice').hidden = !s.pendingOrders;
  $('choice-wait').hidden = $('wait-text').hidden = waiting;
  $('choice-force').hidden = $('force-text').hidden = !p.allowForce;
  $('wait-text').textContent = `A loja fica congelada. Resolvida a última encomenda, ela é apagada em poucos minutos, sem outro prazo para desistir. Se em ${p.pendingDays} dias ainda houver pendências, será excluída assim mesmo.`;
  $('force-text').textContent = `A loja sai do ar e é apagada em ${p.graceDays} dias, com as encomendas em aberto. Quem encomendou perde o acesso ao pedido.`;
  risk();
}
const chosen = () => current.pendingOrders ? document.querySelector('input[name=orders]:checked')?.value || '' : '';
function risk() { $('risk').hidden = chosen() !== 'force'; if ($('risk').hidden) $('accept-risk').checked = false; }
$('delete-choice').onchange = risk;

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
  const orders = chosen(), acceptRisk = $('accept-risk').checked;
  if (current.pendingOrders && !orders) { say('delete-message', 'Escolha o que fazer com as encomendas em andamento.', true); return; }
  if (orders === 'force' && !acceptRisk) { say('delete-message', 'Confirme que você assume o risco.', true); return; }
  if (!name.trim() || !password) { say('delete-message', 'Escreva o nome da loja e a sua senha.', true); return; }
  say('delete-message', 'Enviando…');
  try {
    const state = await call('POST', {action: 'delete', name, password, orders, acceptRisk});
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
