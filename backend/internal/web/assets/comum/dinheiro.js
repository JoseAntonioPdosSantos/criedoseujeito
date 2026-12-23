// The one way money is typed: reais with a comma, kept in cents.
window.Dinheiro = (() => {
  // null: nothing typed. NaN: not a value. "12", "12,5", "12,50", "1.250,00",
  // "1.250" (a thousand and so) and "12.50" (from who is used to the dot).
  function parse(text) {
    let raw = String(text ?? '').replace(/R\$|\s/g, '');
    if (!raw) return null;
    if (raw.includes(',') || /^[1-9]\d{0,2}(\.\d{3})+$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.');
    return /^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(raw) ? Math.round(Number(raw) * 100) : NaN;
  }
  const format = cents => cents === null || cents === undefined || Number.isNaN(cents) ? ''
    : (cents / 100).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});

  // While writing: only digits and separators, one comma, two places after it.
  function clean(text) {
    const [whole, ...rest] = text.replace(/[^\d.,]/g, '').split(',');
    return rest.length ? `${whole},${rest.join('').replace(/\D/g, '').slice(0, 2)}` : whole;
  }

  /** Turns a text input into a money field. onChange receives the cents, or null. */
  function attach(input, onChange = () => {}) {
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.maxLength = 12;
    input.enterKeyHint = 'done';
    // Entering the field selects what is there, so typing replaces it instead of
    // being stuck to the end of the old value.
    let entering = false;
    input.addEventListener('focus', () => {
      entering = true;
      input.select();
      requestAnimationFrame(() => { if (document.activeElement === input && entering) input.select(); });
    });
    input.addEventListener('mouseup', e => { if (entering) { e.preventDefault(); entering = false; } });
    input.addEventListener('keydown', () => { entering = false; });
    input.addEventListener('input', () => {
      entering = false;
      const at = input.selectionStart ?? input.value.length;
      const value = clean(input.value);
      if (value !== input.value) {
        const caret = clean(input.value.slice(0, at)).length;
        input.value = value;
        input.setSelectionRange(caret, caret);
      }
      const cents = parse(value);
      input.setCustomValidity(Number.isNaN(cents) ? 'Digite o valor como 85,00' : '');
      if (!Number.isNaN(cents)) onChange(cents);
    });
    input.addEventListener('blur', () => {
      entering = false;
      const cents = parse(input.value);
      if (Number.isNaN(cents)) input.reportValidity();
      else input.value = format(cents);
    });
    return input;
  }

  /** A new money field showing `cents`. */
  function input(cents, onChange, props = {}) {
    const field = Object.assign(document.createElement('input'), {placeholder: '0,00'}, props);
    field.value = format(cents);
    return attach(field, onChange);
  }

  return {parse, format, attach, input};
})();
