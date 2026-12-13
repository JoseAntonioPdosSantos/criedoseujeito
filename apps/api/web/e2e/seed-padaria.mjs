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
for (const o of d.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
  if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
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
// A product the shop built with the configuration engine, with an answer that depends on another.
const choice = (id, position, name, extra = {}) => ({id, name, active: true, position, charge: 'fixed', priceCents: 0, edible: true, allergensReviewed: true, contains: [], mayContain: [], ...extra});
d.productTypes = [...d.productTypes, {
  id: 'torta', name: 'Torta de limão', summary: 'Torta gelada, feita no dia.', active: true, position: 1, baseCents: 3500, basePerKgCents: null,
  quantity: {min: 1, max: 3, step: 1}, leadDays: 1, groups: [{id: 'g1', name: 'Torta', position: 1}], rules: [],
  attributes: [
    {id: 'massa', groupId: 'g1', name: 'Massa', active: true, position: 1, interaction: 'single', required: true, min: 0, max: 0, options: [
      choice('tradicional', 1, 'Tradicional', {contains: ['gluten', 'ovos']}), choice('chocolate', 2, 'Chocolate', {priceCents: 400, contains: ['gluten', 'leite']})]},
    {id: 'calda', groupId: 'g1', name: 'Calda', active: true, position: 2, interaction: 'single', required: true, min: 0, max: 0,
      visibleWhen: [{attr: 'massa', in: ['chocolate']}], options: [choice('quente', 1, 'Quente'), choice('fria', 2, 'Fria')]},
    {id: 'velas', groupId: 'g1', name: 'Velas', active: true, position: 3, interaction: 'multi', required: false, min: 0, max: 0, options: [
      choice('vela', 1, 'Vela de aniversário', {charge: 'per_unit', priceCents: 200, maxQuantity: 3, edible: false})]},
    {id: 'recado', groupId: 'g1', name: 'Recado', active: true, position: 4, interaction: 'text', required: false, min: 0, max: 0, options: []},
  ],
}];
({draft} = await call('PUT', '/catalog', {revision: draft.revision, document: d}));
await call('POST', '/catalog/publish', {revision: draft.revision});
await call('PUT', '/schedule', {capacity: [30, 30, 30, 30, 30, 30, 30], windows: ['09:00-12:00', '14:00-18:00'], horizonDays: 45, holdHours: 48});
const link = await call('POST', '/links', {phone: '(81) 90000-0002', name: 'Cliente Padaria'});
console.log(new URL(link.url).pathname + new URL(link.url).hash);
