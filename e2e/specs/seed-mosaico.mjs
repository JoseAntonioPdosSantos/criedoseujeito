// A shop with a large menu for the Mosaic page: 27 products under three headings,
// three highlights, a name too long to fit, products without a base price and one off.
const base = 'http://127.0.0.1:8099/api/v1/shop';
let cookie = '';
const call = async (method, path, body) => {
  const res = await fetch(base + path, {method, headers: {'Content-Type': 'application/json', Cookie: cookie}, body: body && JSON.stringify(body)});
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  cookie ||= res.headers.get('set-cookie')?.split(';')[0] || '';
  return res.status === 204 ? null : res.json();
};
await call('POST', '/auth/login', {email: 'mosaico@exemplo.test', password: 'senha-de-teste-e2e'});
let {draft} = await call('GET', '/catalog');
const doc = draft.document;
for (const o of doc.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
  if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
}
const pattern = JSON.stringify(doc.productTypes[0]);
const heading = i => (i < 10 ? 'Bolos' : i < 19 ? 'Salgados' : i < 26 ? 'Doces' : '');
doc.productTypes = Array.from({length: 27}, (_, i) => {
  const t = JSON.parse(pattern);
  Object.assign(t, {id: `item-${String(i).padStart(2, '0')}`, name: `Produto ${String(i).padStart(2, '0')}`, position: i, active: i !== 8,
    category: heading(i), featured: [1, 3, 12].includes(i), summary: i % 2 ? 'Feito na hora, com ingredientes selecionados.' : ''});
  if (i % 3 !== 0) t.baseCents = 1500 + i * 100; else delete t.baseCents;
  return t;
});
doc.productTypes[5].name = 'Bolo artesanal de cenoura com cobertura cremosa de chocolate belga e frutas';
({draft} = await call('PUT', '/catalog', {revision: draft.revision, document: doc}));
await call('POST', '/catalog/publish', {revision: draft.revision});
await call('PUT', '/settings', {displayName: 'Mosaico & Cia', city: 'Recife', whatsapp: '(81) 91234-5678'});
await call('PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
// The spec of the owner's view starts with this session, so it spends no login.
import {writeFileSync} from 'node:fs';
writeFileSync(new URL('../.server/mosaico-session.txt', import.meta.url), cookie);
console.log('ok');
