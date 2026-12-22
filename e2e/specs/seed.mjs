// Publishes the fictitious catalogue (with made-up allergens) and prints the
// path of a customer's link.
const base = 'http://127.0.0.1:8099/api/v1/shop';
let cookie = '';
async function call(method, path, body) {
  const res = await fetch(base + path, {method, headers: {'Content-Type': 'application/json', Cookie: cookie}, body: body && JSON.stringify(body)});
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  cookie ||= res.headers.get('set-cookie')?.split(';')[0] || '';
  return res.status === 204 ? null : res.json();
}
await call('POST', '/auth/login', {email: 'tela@exemplo.test', password: 'senha-de-teste-e2e'});
let {draft} = await call('GET', '/catalog');
for (const o of draft.document.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
  if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: ['castanhas']});
}
({draft} = await call('PUT', '/catalog', {revision: draft.revision, document: draft.document}));
await call('POST', '/catalog/publish', {revision: draft.revision});
await call('PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00', '14:00-18:00'], horizonDays: 45, holdHours: 48});
const link = await call('POST', '/links', {phone: '(81) 90000-0001', name: 'Cliente Teste'});
console.log(new URL(link.url).pathname + new URL(link.url).hash);
