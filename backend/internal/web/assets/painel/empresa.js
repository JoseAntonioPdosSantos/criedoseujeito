'use strict';
const $ = id => document.getElementById(id);
const form = $('company-form');
const FIELDS = ['legalName', 'responsibleName', 'document', 'contactEmail', 'contactPhone', 'addressZip', 'addressStreet',
  'addressNumber', 'addressComplement', 'addressDistrict', 'city', 'addressState'];

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
  if (text) $('message').scrollIntoView({block: 'nearest'});
}
async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401) location.href = '/painel';
  if (!res.ok) {
    const e = new Error(data.errors?.[0]?.message || data.title);
    e.field = data.errors?.[0]?.field;
    throw e;
  }
  return data;
}
function fill(c) {
  for (const f of FIELDS) form[f].value = c[f] || '';
  for (const f of ['document', 'contactPhone']) form[f].value = Campos.format(form[f].dataset.mask, form[f].value);
  form.addressPublic.checked = !!c.addressPublic;
}
function mark(field) {
  for (const input of form.elements) input.removeAttribute?.('aria-invalid');
  if (field && form[field]) { form[field].setAttribute('aria-invalid', 'true'); form[field].focus(); }
}

form.onsubmit = async event => {
  event.preventDefault();
  mark(null);
  const body = {addressPublic: form.addressPublic.checked};
  for (const f of FIELDS) body[f] = form[f].value;
  try {
    fill(await api('PUT', '/company', body));
    say('Dados da empresa salvos.');
  } catch (e) {
    say(e.message, true);
    mark(e.field);
  }
};

api('GET', '/company').then(fill).catch(e => say(e.message, true));

// Name and address of the shop. Free until the shop is out in the world; after that, once in a while.
const idForm = $('identity-form');
let shopId = null;
const note = (text, error) => {
  $('identity-note').textContent = text;
  $('identity-note').classList.toggle('error', !!error);
};
const asking = on => { $('identity-confirm').hidden = !on; $('identity-save').hidden = on; };
const preview = () => {
  const host = new URL(shopId.address).host;
  $('identity-preview').textContent = `Sua página: ${host}/${idForm.slug.value.trim() || shopId.slug}`;
};
function fillIdentity(i) {
  shopId = i;
  idForm.name.value = i.name;
  idForm.slug.value = i.slug;
  const wait = i.nextChangeAt && new Date(i.nextChangeAt).toLocaleDateString('pt-BR');
  $('identity-rule').textContent = wait ? `Você mudou há pouco. Poderá mudar de novo a partir de ${wait}.`
    : i.committed ? 'Sua loja já foi divulgada: dá para mudar uma vez a cada 30 dias, e o endereço antigo leva ao novo.'
      : 'Pode mudar à vontade até publicar a loja, enviar o primeiro link ou receber o primeiro pedido.';
  for (const e of [idForm.name, idForm.slug, $('identity-save')]) e.disabled = !!wait;
  $('identity-old').hidden = !i.oldSlugs.length;
  $('identity-old').textContent = `Endereços antigos que ainda funcionam: ${i.oldSlugs.map(s => '/' + s).join(', ')}`;
  asking(false);
  preview();
}
async function saveIdentity() {
  for (const e of [idForm.name, idForm.slug]) e.removeAttribute('aria-invalid');
  try {
    fillIdentity(await api('PUT', '/identity', {name: idForm.name.value, slug: idForm.slug.value.trim()}));
    note('Nome e endereço salvos.');
    window.Contexto?.reload?.();
  } catch (e) {
    asking(false);
    note(e.message, true);
    const input = idForm[e.field];
    if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); }
  }
}
idForm.oninput = () => { asking(false); note(''); };
idForm.slug.addEventListener('input', preview);
idForm.onsubmit = event => {
  event.preventDefault();
  const changed = idForm.name.value.trim() !== shopId.name || idForm.slug.value.trim() !== shopId.slug;
  if (!changed) return note('Nada mudou.');
  if (!shopId.committed) return saveIdentity();
  $('identity-ask').textContent = 'Depois desta mudança, a próxima só daqui a 30 dias. Confira o nome e o endereço antes de confirmar.';
  asking(true);
  $('identity-yes').focus();
};
$('identity-yes').onclick = saveIdentity;
$('identity-no').onclick = () => { asking(false); idForm.name.focus(); };
api('GET', '/identity').then(fillIdentity).catch(e => { note(e.message, true); });
