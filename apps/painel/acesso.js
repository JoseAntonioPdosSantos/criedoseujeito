// What the screens of access share: the brand panel, the fields that say what is wrong and the eye of the password.
(() => {
  'use strict';
  for (const panel of document.querySelectorAll('[data-marca]')) {
    // Only fixed text of ours goes in here.
    panel.innerHTML = `<img class="logo" src="/assets/brand/logo-reversa.svg" alt="Crie do Seu Jeito" width="1796" height="764">
      <cs-monograma class="hero" once="cs.marca.v1">
        <div class="stage-copy">
          <h2 class="reveal-title"><span class="title-first">Construir é</span> <span class="title-second">transformar.</span></h2>
          <p class="reveal-subtitle">Uma identidade que ganha forma<br> a partir de escolhas.</p>
        </div>
      </cs-monograma>`;
    panel.querySelector('cs-monograma').style.setProperty('--motion', '2.8s');
  }

  for (const button of document.querySelectorAll('.auth .reveal')) {
    const input = document.getElementById(button.getAttribute('aria-controls'));
    button.onpointerdown = event => event.preventDefault(); // the field keeps the focus
    button.onclick = () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.setAttribute('aria-pressed', String(show));
      button.setAttribute('aria-label', `${show ? 'Ocultar' : 'Mostrar'} ${button.dataset.nome || 'senha'}`);
    };
  }

  const EMAIL = /^[a-z0-9!#$%&'*+/=?^_{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
  const Acesso = {
    email: v => !v.trim() ? 'Informe seu e-mail.' : !EMAIL.test(v.trim()) ? 'Informe um e-mail válido.' : '',
    // Puts each message under its field and the focus on the first wrong one. Says whether all is well.
    check(rules) {
      let first;
      for (const [id, rule] of Object.entries(rules)) {
        const input = document.getElementById(id), message = rule(input.value);
        Acesso.wrong(id, message);
        if (message) first ||= input;
      }
      first?.focus();
      return !first;
    },
    wrong(id, message) {
      document.getElementById(id + '-error').textContent = message;
      document.getElementById(id).setAttribute('aria-invalid', String(!!message));
    },
    say(id, message, error = true) {
      const box = document.getElementById(id);
      box.textContent = message;
      box.classList.toggle('error', error && !!message);
    },
    // Runs one sending at a time, with the button saying so.
    async busy(form, label, send) {
      const button = form.querySelector('.wide'), text = button.textContent;
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = label;
      button.setAttribute('aria-busy', 'true');
      try { await send(); } finally {
        button.disabled = false;
        button.textContent = text;
        button.removeAttribute('aria-busy');
      }
    },
    // The answer of the API, or null when it was not reached.
    async post(path, body) {
      try {
        const res = await fetch('/api/v1/shop' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
        const data = await res.json().catch(() => ({}));
        return {status: res.status, data};
      } catch {
        return null;
      }
    },
  };
  // A field that was wrong stops complaining while it is being fixed.
  addEventListener('input', event => {
    if (event.target.closest('.auth') && event.target.getAttribute('aria-invalid') === 'true') Acesso.wrong(event.target.id, '');
  });
  window.Acesso = Acesso;
})();
