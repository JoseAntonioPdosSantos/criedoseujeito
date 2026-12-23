'use strict';
const $ = id => document.getElementById(id);
const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const STATUS = {open: 'Aberto', full: 'Lotado', closed: 'Fechado'};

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
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false)); // a missing child is nothing, never the word "null"
  return node;
}

// What is on the screen. The server says what is allowed and checks it again.
let agenda, products = [];

const button = (text, onclick, label) => {
  const b = el('button', {type: 'button', textContent: text, onclick});
  if (label) b.setAttribute('aria-label', label);
  return b;
};
const chip = (text, checked, onchange) => el('label', {className: 'chip'}, el('input', {type: 'checkbox', checked, onchange: e => onchange(e.target.checked)}), text);
const number = (value, max, set, label) => {
  const input = el('input', {type: 'number', min: 0, max, inputMode: 'numeric', value, oninput: e => set(Math.max(0, Math.floor(Number(e.target.value) || 0)))});
  if (label) input.setAttribute('aria-label', label);
  return input;
};

function drawDays() {
  $('days').replaceChildren(...WEEKDAYS.map((name, i) => {
    const c = chip(SHORT[i], agenda.days[i], v => {
      agenda.days[i] = v;
      // A day just turned on starts with what the line makes on its other days.
      if (v) for (const line of agenda.lines) if (!line.capacity[i]) line.capacity[i] = Math.max(0, ...line.capacity);
      drawLines();
    });
    c.querySelector('input').setAttribute('aria-label', name);
    return c;
  }));
}

function drawWindows() {
  $('windows').replaceChildren(...agenda.windows.map((w, i) => {
    const [from, to] = w.split('-');
    const time = (value, label, at) => {
      const input = el('input', {type: 'time', value, onchange: e => { const p = agenda.windows[i].split('-'); p[at] = e.target.value; agenda.windows[i] = p.join('-'); }});
      input.setAttribute('aria-label', `Horário ${i + 1}, ${label}`);
      return input;
    };
    return el('div', {className: 'inline window'}, time(from, 'das', 0), 'às', time(to, 'até', 1),
      button('×', () => { agenda.windows.splice(i, 1); drawWindows(); }, `Remover o horário ${i + 1}`));
  }));
}

function drawLines() {
  $('limited').checked = agenda.limited;
  $('limit-hint').textContent = agenda.limited
    ? 'Cada produção lota sozinha. Conte como o produto é vendido: bolos, unidades ou centos.'
    : 'Sem limite: nos dias em que você atende, entra qualquer quantidade. Cada pedido ainda espera você aceitar ou recusar.';
  $('add-line').hidden = !agenda.limited;
  $('lines').replaceChildren(...(agenda.limited ? agenda.lines : []).map((line, at) => {
    const name = el('input', {type: 'text', maxLength: 40, value: line.name, oninput: e => { line.name = e.target.value; }});
    const week = el('div', {className: 'week'}, ...SHORT.map((day, i) => {
      const input = number(line.capacity[i], 10000, v => { line.capacity[i] = v; }, `${line.name}, ${WEEKDAYS[i]}`);
      input.disabled = !agenda.days[i];
      return el('label', {}, day, input);
    }));
    const weekly = el('label', {className: 'inline'}, 'Máximo na semana (opcional)',
      number(line.weekly || '', 70000, v => { line.weekly = v; }, `${line.name}, limite da semana`));
    const picks = products.length < 2 || agenda.lines.length < 2 ? null : el('fieldset', {}, el('legend', {textContent: 'O que entra nesta produção'}),
      el('div', {className: 'chips'}, ...products.map(p => chip(p.name, line.products.includes(p.id), v => {
        for (const other of agenda.lines) other.products = other.products.filter(id => id !== p.id);
        if (v) line.products.push(p.id);
        drawLines();
      }))));
    return el('div', {className: 'line'},
      el('label', {}, 'Nome da produção', name), week, weekly,
      ...(picks ? [picks] : []),
      ...(at === 0 && agenda.lines.length > 1 ? [el('p', {className: 'hint', textContent: 'O produto que não for marcado em nenhuma entra aqui.'})] : []),
      ...(at > 0 ? [button('Remover produção', () => { agenda.lines.splice(at, 1); drawLines(); })] : []));
  }));
}

const brDate = d => d.split('-').reverse().join('/');
function drawBlocked() {
  $('blocked').replaceChildren(...agenda.blocked.map(d => button(`${brDate(d)} ×`, () => {
    agenda.blocked = agenda.blocked.filter(x => x !== d);
    drawBlocked();
  }, `Reabrir ${brDate(d)}`)));
}

function drawPreview(days) {
  $('preview-box').hidden = !days?.length;
  $('preview').replaceChildren(...(days || []).map(d => {
    const [y, m, day] = d.day.split('-').map(Number);
    return el('li', {className: d.status},
      el('strong', {textContent: `${SHORT[new Date(y, m - 1, day).getDay()]} ${d.day.slice(8)}/${d.day.slice(5, 7)}`}),
      el('span', {textContent: STATUS[d.status]}),
      ...d.lines.map(l => el('small', {className: l.full ? 'full' : '', textContent: `${l.name} ${l.used}/${l.of}`})));
  }));
}

async function loadAgenda() {
  const out = await api('GET', '/schedule');
  agenda = out.settings;
  agenda.lines = (agenda.lines || []).map(l => ({...l, products: l.products || []}));
  products = out.products || [];
  $('closed').hidden = out.open;
  drawDays(); drawWindows(); drawLines(); drawBlocked(); drawPreview(out.preview);
  $('horizon').value = agenda.horizonDays;
  $('hold').value = agenda.holdHours;
}

const newLine = name => ({id: '', name, capacity: agenda.days.map(on => (on ? 6 : 0)), weekly: 0, products: []});
$('limited').onchange = e => {
  agenda.limited = e.target.checked;
  if (agenda.limited && !agenda.lines.length) agenda.lines.push(newLine('Produção'));
  drawLines();
};
$('add-line').onclick = () => { agenda.lines.push(newLine('')); drawLines(); $('lines').lastElementChild.querySelector('input').focus(); };
$('add-window').onclick = () => { agenda.windows.push('14:00-18:00'); drawWindows(); };
$('add-blocked').onclick = () => {
  const d = $('new-blocked').value;
  if (!d) { say('Escolha a data a fechar.', true); return; }
  agenda.blocked = [...new Set([...agenda.blocked, d])].sort();
  $('new-blocked').value = '';
  drawBlocked();
  say('Data marcada. Salve a agenda para valer.');
};

$('save').onclick = guard(async () => {
  await api('PUT', '/schedule', {...agenda, horizonDays: Number($('horizon').value), holdHours: Number($('hold').value)});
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
