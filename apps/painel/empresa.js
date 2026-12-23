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
