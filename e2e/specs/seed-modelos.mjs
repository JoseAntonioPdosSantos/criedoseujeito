// A shop whose products have presets (decision 0031): a cake with a 3D drawing and a pie built
// with the engine, each with presets made only of the product's own options. Prints a customer link.
const base = 'http://127.0.0.1:8099/api/v1/shop';
let cookie = '';
async function call(method, path, body) {
  const res = await fetch(base + path, {method, headers: {'Content-Type': 'application/json', Cookie: cookie}, body: body && JSON.stringify(body)});
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  cookie ||= res.headers.get('set-cookie')?.split(';')[0] || '';
  return res.status === 204 ? null : res.json();
}
await call('POST', '/auth/login', {email: 'modelos@exemplo.test', password: 'senha-de-teste-e2e'});
let {draft} = await call('GET', '/catalog');
const d = draft.document;
for (const o of d.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
  if (o.edible) Object.assign(o, {allergensReviewed: true, contains: o.contains?.length ? o.contains : ['leite'], mayContain: []});
}
const choice = (id, position, name, extra = {}) => ({id, name, active: true, position, charge: 'fixed', priceCents: 0, edible: true, allergensReviewed: true, contains: [], mayContain: [], ...extra});
d.productTypes.push({
  id: 'torta', name: 'Torta de limão', summary: 'Torta gelada, feita no dia.', active: true, position: 50, baseCents: 3500, basePerKgCents: null,
  quantity: {min: 1, max: 3, step: 1}, leadDays: 1, groups: [{id: 'g1', name: 'Torta', position: 1}], rules: [],
  attributes: [
    {id: 'massa', groupId: 'g1', name: 'Massa', active: true, position: 1, interaction: 'single', required: true, min: 0, max: 0, options: [
      choice('tradicional', 1, 'Tradicional', {contains: ['gluten', 'ovos']}), choice('chocolate', 2, 'Chocolate', {priceCents: 400, contains: ['gluten', 'leite']})]},
    {id: 'recado', groupId: 'g1', name: 'Recado', active: true, position: 2, interaction: 'text', required: false, min: 0, max: 0, options: []},
  ],
  presets: [
    {id: 'classica', name: 'Torta clássica', summary: 'Massa tradicional, como a da vovó.', active: true, position: 0, selection: {quantity: 1, answers: [{attr: 'massa', options: [{id: 'tradicional'}]}]}},
    {id: 'chocolate', name: 'Torta de chocolate', active: true, featured: true, position: 1, selection: {quantity: 1, answers: [{attr: 'massa', options: [{id: 'chocolate'}]}]}},
  ],
});
// The cake with a drawing: two presets built from its own first and last options.
const cake = d.productTypes.find(t => t.active && t.id !== 'torta' && t.attributes.some(a => a.visual === 'sponge' || a.visual === 'frosting'));
if (!cake) throw new Error('no drawn product in the catalogue');
// Every required question without a condition, answered with its first (or last) option; at the first tier when it repeats.
const pick = last => cake.attributes.filter(a => a.active && a.required && ['single', 'size', 'multi', 'layers'].includes(a.interaction) && !a.visibleWhen?.length)
  .map(a => { const o = a.options.filter(x => x.active && x.charge !== 'per_unit'); return {attr: a.id, tier: 0, options: [{id: (last ? o[o.length - 1] : o[0]).id}]}; });
cake.presets = [
  {id: 'primeiro', name: 'Modelo de entrada', summary: 'Um bom começo para o seu bolo.', active: true, position: 0, selection: {quantity: 1, answers: pick(false)}},
  {id: 'ultimo', name: 'Modelo caprichado', active: true, position: 1, featured: true, selection: {quantity: 1, answers: pick(true)}},
];
({draft} = await call('PUT', '/catalog', {revision: draft.revision, document: d}));
await call('POST', '/catalog/publish', {revision: draft.revision});
await call('PUT', '/schedule', {capacity: [30, 30, 30, 30, 30, 30, 30], windows: ['09:00-12:00', '14:00-18:00'], horizonDays: 45, holdHours: 48});
const link = await call('POST', '/links', {phone: '(81) 90000-0003', name: 'Cliente Modelos'});
console.log(new URL(link.url).pathname + new URL(link.url).hash);
