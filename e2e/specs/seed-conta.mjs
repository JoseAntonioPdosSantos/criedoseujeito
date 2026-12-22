// Two shops with a menu in force, and a customer link in each for the same
// phone. Prints both paths; run.sh then makes them verified links.
const base = 'http://127.0.0.1:8099/api/v1/shop';

async function shop(n) {
  let cookie = '';
  const call = async (method, path, body) => {
    const res = await fetch(base + path, {method, headers: {'Content-Type': 'application/json', Cookie: cookie}, body: body && JSON.stringify(body)});
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
    cookie ||= res.headers.get('set-cookie')?.split(';')[0] || '';
    return res.status === 204 ? null : res.json();
  };
  await call('POST', '/auth/login', {email: `conta${n}@exemplo.test`, password: 'senha-de-teste-e2e'});
  let {draft} = await call('GET', '/catalog');
  for (const o of draft.document.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
  }
  ({draft} = await call('PUT', '/catalog', {revision: draft.revision, document: draft.document}));
  if (n === 1) {
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
    const res = await fetch(`${base}/products/${draft.document.productTypes[0].id}/photo`, {method: 'PUT', headers: {Cookie: cookie}, body: png});
    if (!res.ok) throw new Error(`photo: ${res.status} ${await res.text()}`);
  }
  await call('POST', '/catalog/publish', {revision: draft.revision});
  // The shop gives its WhatsApp for the public page, and a photo for its first product.
  await call('PUT', '/settings', {displayName: `Doceria ${n}`, city: 'Recife', whatsapp: '(81) 91234-5678'});
  await call('PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
  const link = new URL((await call('POST', '/links', {phone: '(81) 90000-9999', name: 'Dona Rita'})).url);
  return link.pathname + link.hash;
}

console.log(JSON.stringify({one: await shop(1), two: await shop(2)}));
