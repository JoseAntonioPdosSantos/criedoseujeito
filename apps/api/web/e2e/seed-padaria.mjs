// A shop that sells more than the festive cake: publishes its catalogue and
// prints the path of a customer's link.
const base = 'http://127.0.0.1:8099/api/v1/shop';
let cookie = '';
async function call(method, path, body) {
  const res = await fetch(base + path, {method, headers: {'Content-Type': 'application/json', Cookie: cookie}, body: body && JSON.stringify(body)});
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  cookie ||= res.headers.get('set-cookie')?.split(';')[0] || '';
  return res.status === 204 ? null : res.json();
}
await call('POST', '/auth/login', {email: 'padaria@exemplo.test', password: 'senha-de-teste-e2e'});
let {draft} = await call('GET', '/catalog');
const d = draft.document;
const entry = (id, name, extra = {}) => ({id, name, active: true, priceCents: null, edible: true, allergensReviewed: true, contains: [], mayContain: [], ...extra});
for (const group of Object.values(d.options)) {
  for (const o of group) if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
}
d.products = {enabled: ['festive_cake', 'simple_cake', 'savory_pack', 'item']};
d.simpleCakes.flavors = [entry('fuba', 'Fubá', {contains: ['gluten', 'ovos']}), entry('cenoura', 'Cenoura', {contains: ['gluten', 'ovos']})];
d.simpleCakes.sizes = [entry('pequeno', 'Pequeno', {priceCents: 2500, slices: 8, edible: false}), entry('grande', 'Grande', {priceCents: 4500, slices: 16, edible: false})];
d.simpleCakes.toppings = [entry('chocolate', 'Chocolate', {priceCents: 600, contains: ['leite']})];
d.savory.priceCents = 12000;
d.savory.stepPerKind = 25;
d.savory.minPerKind = 25;
d.savory.minTotal = 50; // the shop sells half a pack too
d.savory.kinds = [entry('coxinha', 'Coxinha', {category: 'Fritos', contains: ['gluten']}), entry('risole', 'Risole', {category: 'Fritos', contains: ['gluten', 'leite']}),
  entry('empada', 'Empada', {category: 'Assados', contains: ['gluten', 'leite']}), entry('quibe', 'Quibe', {category: 'Fritos', contains: ['gluten']}),
  entry('quiche', 'Quiche', {category: 'Folhados', contains: ['gluten', 'leite', 'ovos']}), entry('mini-pizza', 'Mini pizza', {contains: ['gluten', 'leite']})];
d.shelf.items = [entry('pao', 'Pão de queijo', {priceCents: 300, min: 6, step: 6, max: 60, contains: ['leite']})];
({draft} = await call('PUT', '/catalog', {revision: draft.revision, document: d}));
await call('POST', '/catalog/publish', {revision: draft.revision});
await call('PUT', '/schedule', {capacity: [30, 30, 30, 30, 30, 30, 30], windows: ['09:00-12:00', '14:00-18:00'], horizonDays: 45, holdHours: 48});
const link = await call('POST', '/links', {phone: '(81) 90000-0002', name: 'Cliente Padaria'});
console.log(new URL(link.url).pathname + new URL(link.url).hash);
