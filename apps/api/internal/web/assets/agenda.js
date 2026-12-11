'use strict';
const $ = id => document.getElementById(id);
const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function say(text, error) {
  $('message').textContent = text;
  $('message').classList.toggle('error', !!error);
}

async function api(method, path, body) {
  const res = await fetch('/api/v1/shop' + path, {method,
    headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  const data = res.status === 204 ? null : await res.json();
  if (res.status === 401) location.href = '/painel';
  if (!res.ok) throw new Error(data.errors?.[0]?.message || data.title);
  return data;
}
const guard = fn => async event => {
  event?.preventDefault();
  try { await fn(event); } catch (e) { say(e.message, true); }
};


// el builds an element.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

async function loadAgenda() {
  const {open, settings} = await api('GET', '/schedule');
  $('closed').hidden = open;
  $('weekdays').replaceChildren(...WEEKDAYS.map((name, i) =>
    el('label', {}, name, el('input', {id: 'day' + i, type: 'number', min: 0, max: 1000, value: settings.capacity[i]}))));
  $('windows').value = settings.windows.join('\n');
  $('blocked').value = settings.blocked.map(d => d.split('-').reverse().join('/')).join('\n');
  $('horizon').value = settings.horizonDays;
  $('hold').value = settings.holdHours;
}

const list = id => $(id).value.split('\n').map(t => t.trim()).filter(Boolean);

$('save').onclick = guard(async () => {
  await api('PUT', '/schedule', {
    capacity: WEEKDAYS.map((_, i) => Number($('day' + i).value)),
    windows: list('windows').map(w => w.replace(/\s*(-|–|às|as)\s*/i, '-')),
    blocked: list('blocked').map(d => d.split('/').reverse().join('-')),
    horizonDays: Number($('horizon').value),
    holdHours: Number($('hold').value),
  });
  await loadAgenda();
  say('Agenda salva.');
  $('message').scrollIntoView({block: 'center'});
});

guard(async () => {
  const me = await api('GET', '/me');
  await loadAgenda();
  if (me.role !== 'OWNER') $('save').hidden = true;
  $('panel').hidden = false;
})();
