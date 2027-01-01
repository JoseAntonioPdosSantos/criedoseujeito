// Uses a running set of programs, old or current, over the database as it is, and says what works. It writes
// (orders, an erased customer, a deleted account), so run it on a copy made for the rehearsal.
//   node sondar.mjs <state.json>
import {readFileSync} from 'node:fs';
import {client, sql, shops, PASSWORD, openLink, placeOrder, makeAccount, mailToken, BASE} from './comum.mjs';

const state = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const out = [];
const list = json => Array.isArray(json) ? json : json.items ?? json.links;
async function check(name, fn) {
  try { out.push(`  ${'ok  '} ${name}: ${await fn() ?? ''}`); }
  catch (e) { out.push(`  FALHA ${name}: ${e.message.slice(0, 220)}`); }
}
const owner = client(), owner2 = client();
const count = slug => sql(`SELECT count(*) FROM customer_order o JOIN tenant t ON t.id = o.tenant_id WHERE t.slug = '${slug}'`);
const old = state.accounts.find(a => !a.nova && !a.unconfirmed), made = state.accounts.find(a => a.nova), pending = state.accounts.find(a => a.unconfirmed);

await check('readyz', async () => { const s = (await fetch(BASE + '/readyz')).status; if (s !== 204) throw new Error(s); return s; });
await check('entrada da dona', async () => {
  await owner('POST', '/api/v1/shop/auth/login', {email: `${shops[0]}@exemplo.test`, password: PASSWORD}, {expect: [200, 204]});
  await owner2('POST', '/api/v1/shop/auth/login', {email: `${shops[1]}@exemplo.test`, password: PASSWORD}, {expect: [200, 204]});
});
await check('pedidos do painel', async () => {
  const {json} = await owner('GET', '/api/v1/shop/orders', null, {expect: [200]});
  if (String(json.orders.length) !== count(shops[0])) throw new Error(`${json.orders.length} na tela, ${count(shops[0])} no banco`);
  return `${json.orders.length} de ${count(shops[0])}`;
});
await check('clientes do painel', async () => {
  const all = list((await owner('GET', '/api/v1/shop/links', null, {expect: [200]})).json);
  return `${all.length} links; linha vazia de conta juntada aparece: ${all.some(l => l.phone.endsWith('99999')) ? 'SIM' : 'não'}`;
});
await check('confirmar um pedido', async () => {
  const {json} = await owner('GET', '/api/v1/shop/orders', null, {expect: [200]});
  const o = json.orders.find(o => o.status === 'ENVIADO');
  await owner('POST', `/api/v1/shop/orders/${o.id}/decision`, {action: 'confirm'}, {expect: [200]});
});
await check('link antigo, pedido novo e repetição idempotente', async () => {
  const s = await openLink(state.links[4].token);
  const first = await placeOrder(s, 'ensaio-sonda-pedido-0001');
  const again = await s('POST', '/api/v1/public/orders', first.body, {expect: [200, 201], headers: {'Idempotency-Key': 'ensaio-sonda-pedido-0001'}});
  if (again.json.protocol !== first.json.protocol) throw new Error('a repetição criou outro pedido');
  return first.json.protocol;
});
// What the session is shown of other shops: the history of orders, or the list of shops of the older programs.
const reach = async s => {
  const orders = await s('GET', '/api/v1/account/orders'), places = await s('GET', '/api/v1/account/shops');
  const seen = [...new Set((orders.json?.orders || []).map(o => o.shop.slug))].sort();
  const listed = (places.json?.shops || places.json?.items || (Array.isArray(places.json) ? places.json : [])).map(x => `${x.slug}(${x.orders})`).sort();
  return `histórico HTTP ${orders.status} ${seen.join('+') || '-'}, lojas HTTP ${places.status} ${listed.join('+') || '-'}`;
};
const signIn = async a => {
  const s = client();
  await s('POST', '/api/v1/account/login', {email: a.email, password: PASSWORD}, {expect: [200]});
  const me = (await s('GET', '/api/v1/account/me', null, {expect: [200]})).json;
  return {s, text: `me ${JSON.stringify({allShops: me.allShops, emailVerified: me.emailVerified})}, ${await reach(s)}`};
};
if (old) await check('conta criada antes da 067 entra com a senha', async () => (await signIn(old)).text);
if (made) await check('conta criada depois, e-mail confirmado', async () => (await signIn(made)).text);
if (pending) await check('conta criada depois, e-mail NÃO confirmado', async () => (await signIn(pending)).text);
await check('só o link: alcança pedidos de outra loja?', async () => {
  const s = await openLink(state.links[2].token);
  return reach(s);
});
await check('conta nova a partir de um link', async () => {
  const link = state.links.find(l => l.phone.endsWith('00012') && l.shop === shops[0]);
  await makeAccount(await openLink(link.token), {shop: link.shop, phone: link.phone, email: 'depois-da-volta@exemplo.test'});
});
await check('troca de e-mail mantém a marca de confirmado?', async () => {
  if (!made) return 'sem conta confirmada neste passo';
  const {s} = await signIn(made);
  await s('PUT', '/api/v1/account/credentials', {email: 'trocado@exemplo.test', password: PASSWORD, currentPassword: PASSWORD}, {expect: [204]});
  return `e-mail novo marcado como confirmado: ${sql(`SELECT email_verified_at IS NOT NULL FROM customer_account WHERE email = 'trocado@exemplo.test'`) || 'coluna ausente'}`;
});
await check('link novo e pedido de cliente novo', async () => {
  const {json} = await owner('POST', '/api/v1/shop/links', {phone: '+5581900000050', name: 'Depois'}, {expect: [200, 201]});
  await placeOrder(await openLink(new URL(json.url).hash.split('=').pop().replace('#', '')), 'ensaio-sonda-pedido-0002');
});
await check('apagar pela loja um cliente sem pedido em andamento', async () => {
  await owner('POST', '/api/v1/shop/links', {phone: '+5581900000051', name: 'Sem pedido'}, {expect: [200, 201]});
  const l = list((await owner('GET', '/api/v1/shop/links', null, {expect: [200]})).json).find(l => l.phone.endsWith('00051'));
  await owner('POST', `/api/v1/shop/links/${l.id}/erase`, {}, {expect: [200, 204]});
});
// The current program refuses this one while the e-mail is not confirmed; the previous ones do not ask.
await check('excluir uma conta antiga, sem e-mail confirmado', async () => {
  const a = state.accounts[1], {s} = await signIn(a);
  const r = await s('DELETE', '/api/v1/account', {password: PASSWORD, currentPassword: PASSWORD});
  return `HTTP ${r.status}`;
});
console.log(out.join('\n'));
