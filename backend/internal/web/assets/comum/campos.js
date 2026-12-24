'use strict';
// Fields that look the same on every screen: masks for CNPJ, CPF and phone (any <input data-mask>), and, on a field
// where a password is chosen (data-strength), how strong it is and what is still missing. The server decides what is
// accepted; these are the same rules (backend/internal/identity/strength.go).
(() => {
  // pattern: "#" takes the next character kept; anything else is written when more characters follow.
  const fill = (pattern, chars) => {
    let out = '', i = 0;
    for (const p of pattern) {
      if (i >= chars.length) break;
      out += p === '#' ? chars[i++] : p;
    }
    return out;
  };
  const digits = v => v.replace(/\D/g, '');
  const cpf = v => fill('###.###.###-##', digits(v).slice(0, 11));
  const cnpj = v => fill('##.###.###/####-##', v.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 14));
  const formats = {
    cpf, cnpj,
    documento: v => /[a-z]/i.test(v) || digits(v).length > 11 ? cnpj(v) : cpf(v),
    telefone: v => {
      const t = v.trim();
      if (t.startsWith('+') && !t.startsWith('+55')) return v; // another country writes its own way
      let n = digits(t);
      if (n.length > 11 && n.startsWith('55')) n = n.slice(2);
      n = n.slice(0, 11);
      return n.length < 3 ? (n && `(${n}`) : fill(n[2] === '9' ? '(##) # ####-####' : '(##) ####-####', n);
    },
  };
  const format = (kind, value) => value ? formats[kind](value) : '';

  // Formatting while typing keeps the cursor after the same letter or digit it was after.
  const kept = /[0-9a-z]/i;
  document.addEventListener('input', e => {
    const input = e.target, kind = input.dataset?.mask;
    if (!kind) return;
    const before = input.value, after = format(kind, before);
    if (after === before) return;
    const at = input.selectionStart ?? before.length;
    let count = [...before.slice(0, at)].filter(c => kept.test(c)).length, place = 0;
    while (place < after.length && count) if (kept.test(after[place++])) count--;
    input.value = after;
    if (document.activeElement === input) input.setSelectionRange(at === before.length ? after.length : place, at === before.length ? after.length : place);
  }, true);

  const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  function predictable(p) {
    const r = [...p.toLowerCase()], plain = c => /[0-9a-z]/.test(c), code = c => c.codePointAt(0);
    for (let i = 2; i < r.length; i++) {
      const [a, b, c] = [r[i - 2], r[i - 1], r[i]];
      if (a === b && b === c) return true;
      if (plain(a) && plain(b) && plain(c)) {
        const x = code(b) - code(a), y = code(c) - code(b);
        if (x === y && Math.abs(x) === 1) return true;
      }
    }
    for (let i = 3; i < r.length; i++) if (ROWS.some(row => row.includes(r.slice(i - 3, i + 1).join('')))) return true;
    return false;
  }
  const RULES = [
    ['6 caracteres ou mais', p => [...p].length >= 6],
    ['Uma letra', p => /\p{L}/u.test(p)],
    ['Um número', p => /\p{Nd}/u.test(p)],
    ['Um caractere especial, como ! @ # -', p => /[^\p{L}\p{Nd}\s]/u.test(p)],
    ['Sem sequências ou repetições (123, abc, aaa)', p => !!p && !predictable(p)],
  ];
  const problem = p => RULES.every(([, ok]) => ok(p)) ? '' : 'Use pelo menos 6 caracteres, com letras, números e um caractere especial, sem sequências nem repetições.';

  function meter(input) {
    const node = (tag, className, text) => Object.assign(document.createElement(tag), {className, textContent: text || ''});
    const box = node('div', 'strength'), bar = node('span', 'strength-bar'), fillBar = node('span'), label = node('p', 'strength-label'), list = node('ul', 'strength-rules');
    bar.setAttribute('aria-hidden', 'true');
    bar.append(fillBar);
    label.setAttribute('aria-live', 'polite');
    const items = RULES.map(([text]) => {
      const item = node('li'), mark = node('span', '', '○'), state = node('span', 'sr', ' (falta)');
      mark.setAttribute('aria-hidden', 'true');
      item.append(mark, ' ' + text, state);
      return item;
    });
    list.append(...items);
    box.append(bar, label, list);
    const draw = () => {
      const p = input.value;
      let met = 0;
      RULES.forEach(([, ok], i) => {
        const done = ok(p);
        met += done;
        items[i].classList.toggle('done', done);
        items[i].firstChild.textContent = done ? '✓' : '○';
        items[i].lastChild.textContent = done ? ' (atendido)' : ' (falta)';
      });
      const all = met === RULES.length;
      const [level, name] = !p ? ['', ''] : !all ? (met < 3 ? ['weak', 'fraca'] : ['almost', 'quase lá']) : [...p].length < 10 ? ['good', 'boa'] : ['strong', 'forte'];
      box.dataset.level = level;
      fillBar.style.width = !p ? '0%' : all ? (level === 'strong' ? '100%' : '80%') : `${met * 12}%`;
      const text = name ? `Força da senha: ${name}` : '';
      if (label.textContent !== text) label.textContent = text;
    };
    input.addEventListener('input', draw);
    const after = input.closest('.secret') || input.closest('label') || input;
    after.after(box);
    draw();
  }
  for (const input of document.querySelectorAll('input[data-strength]')) meter(input);

  window.Campos = {format, password: {problem, meter}};
})();
