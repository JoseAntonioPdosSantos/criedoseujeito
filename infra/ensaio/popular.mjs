// Synthetic data written through the programs' own API, for the migration and rollback rehearsal
// (reversao.sh). It works on the old programs and on the current ones.
//   node popular.mjs <antes|depois> <state.json>
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {client, sql, shops, PASSWORD, openLink, placeOrder, makeAccount, knownCode, mailToken} from './comum.mjs';

const [stage, stateFile] = process.argv.slice(2);
const state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {links: [], accounts: [], orders: {}};
const phone = n => `+55819000${String(n).padStart(5, '0')}`;

async function owner(slug) {
  const call = client();
  await call('POST', '/api/v1/shop/auth/login', {email: `${slug}@exemplo.test`, password: PASSWORD}, {expect: [200, 204]});
  return call;
}

async function stock(slug) {
  const call = await owner(slug);
  let {draft} = (await call('GET', '/api/v1/shop/catalog', null, {expect: [200]})).json;
  const doc = draft.document;
  for (const o of doc.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
  }
  doc.productTypes.push({id: 'docinho', name: 'Docinho de festa', summary: '', active: true, position: doc.productTypes.length,
    baseCents: 3000, basePerKgCents: null, quantity: {min: 1, max: 10, step: 1}, groups: [], attributes: [], rules: []});
  ({draft} = (await call('PUT', '/api/v1/shop/catalog', {revision: draft.revision, document: doc}, {expect: [200]})).json);
  await call('POST', '/api/v1/shop/catalog/publish', {revision: draft.revision}, {expect: [200, 204]});
  await call('PUT', '/api/v1/shop/settings', {displayName: `Loja ${slug}`, city: 'Recife', whatsapp: '(81) 91234-5678'}, {expect: [200, 204]});
  await call('PUT', '/api/v1/shop/schedule', {capacity: Array(7).fill(200), windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48}, {expect: [200]});
}

async function customer(slug, n, name, orders) {
  const call = await owner(slug);
  const url = new URL((await call('POST', '/api/v1/shop/links', {phone: phone(n), name}, {expect: [200, 201]})).json.url);
  const token = url.hash.replace(/^#/, '').split('=').pop();
  state.links.push({shop: slug, phone: phone(n), token, path: url.pathname + url.hash});
  // The link went to that number: in service the shop's bot sends it, here it is marked as received.
  sql(`INSERT INTO customer_account (phone, name) VALUES ('${phone(n)}', '${name}') ON CONFLICT DO NOTHING`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '${phone(n)}') WHERE phone = '${phone(n)}'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '${phone(n)}' ON CONFLICT (account_id, tenant_id) DO NOTHING`);
  const session = await openLink(token);
  for (let i = 0; i < orders; i++) {
    await placeOrder(session, `ensaio-${stage}-${slug}-${n}-${i}-chave`);
    state.orders[slug] = (state.orders[slug] || 0) + 1;
  }
  return session;
}

async function decide(slug) {
  const call = await owner(slug);
  const {orders} = (await call('GET', '/api/v1/shop/orders', null, {expect: [200]})).json;
  for (const [i, o] of orders.entries()) {
    if (o.status === 'ENVIADO' && i % 3 === 0) await call('POST', `/api/v1/shop/orders/${o.id}/decision`, {action: 'confirm'}, {expect: [200, 409, 422]});
  }
}

if (stage === 'antes') {
  for (const slug of shops) await stock(slug);
  for (let n = 1; n <= 12; n++) {
    const s = await customer(shops[0], n, `Pessoa ${n}`, 3);
    if (n <= 4) {
      // Accounts with a password made by the previous program, before migration 067 exists.
      const email = `pessoa${n}@exemplo.test`;
      await makeAccount(s, {shop: shops[0], phone: phone(n), email});
      state.accounts.push({email, phone: phone(n), shop: shops[0]});
    }
    if (n <= 6) await customer(shops[1], n, `Pessoa ${n}`, 2);
  }
  for (const slug of shops) await decide(slug);
} else {
  // What only the current program writes: an account made after 067, with its e-mail confirmed.
  const s = await customer(shops[0], 21, 'Pessoa nova', 1);
  await customer(shops[1], 21, 'Pessoa nova', 1);
  const email = 'nova@exemplo.test';
  knownCode(shops[0], phone(21));
  await s('PUT', '/api/v1/account/credentials', {email, password: PASSWORD, code: '123456', codeShop: shops[0]}, {expect: [204]});
  await s('POST', '/api/v1/account/email/confirm', {token: await mailToken(email, 'confirmar')}, {expect: [204]});
  state.accounts.push({email, phone: phone(21), shop: shops[0], nova: true});
  // An account made after 067 whose e-mail was never confirmed.
  const u = await customer(shops[0], 22, 'Sem confirmar', 1);
  await customer(shops[1], 22, 'Sem confirmar', 1);
  knownCode(shops[0], phone(22));
  await u('PUT', '/api/v1/account/credentials', {email: 'pendente@exemplo.test', password: PASSWORD, code: '123456', codeShop: shops[0]}, {expect: [204]});
  state.accounts.push({email: 'pendente@exemplo.test', phone: phone(22), shop: shops[0], unconfirmed: true});
  // Rows of functions that are off by default, written directly: the guide's profile of a shop that will be
  // removed, the emptied link of a joined account and a containment switch.
  sql(`INSERT INTO guide_profile (tenant_id, activity) SELECT id, 'ALIMENTO_PREPARADO' FROM tenant WHERE slug = '${shops[1]}' ON CONFLICT DO NOTHING`);
  sql(`INSERT INTO customer_link (tenant_id, phone, name, token_enc, expires_at, merged_into)
    SELECT tenant_id, '+5581900099999', '', token_enc, expires_at, id FROM customer_link
    WHERE phone = '${phone(1)}' AND tenant_id = (SELECT id FROM tenant WHERE slug = '${shops[0]}')`);
  sql(`INSERT INTO platform_switch (feature, off) VALUES ('space', true)`);
}
writeFileSync(stateFile, JSON.stringify(state, null, 1));
console.log(`${stage}: ${JSON.stringify(state.orders)} pedidos, ${state.accounts.length} contas`);
