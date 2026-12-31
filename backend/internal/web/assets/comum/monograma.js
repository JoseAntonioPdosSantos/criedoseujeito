// The animated monogram: <cs-monograma></cs-monograma>, with monograma.css. Five pieces come together
// into the C and J and stay. It plays once, when first seen; a small button pauses it, and plays it again
// only when asked. Elements already inside it with .reveal-title or .reveal-subtitle appear with the drawing.
// With the mark attribute the drawing is cut close to the letters, to be used as a logo.
// Styles are all in the sheet: the pages allow none inline.
(() => {
  'use strict';
  const PIECES = {
    ctop: ['ivory', 'M354 111H291C181 111 99 197 99 300L186 277C186 218 230 184 293 184H354Z'],
    cbottom: ['plum', 'M99 300C99 389 176 441 248 418C286 406 313 380 324 348C255 381 186 344 186 277Z'],
    jbase: ['ivory', 'M453 316C453 414 380 470 300 470C259 470 226 454 206 431C284 450 348 409 368 357Q420 349 453 316Z'],
    jstem: ['plum', 'M371 181H453V316Q420 349 368 357Q371 338 371 316Z'],
    leaf: ['copper', 'M371 164V142C371 94 409 63 452 63H476V86C476 130 441 164 398 164Z'],
  };
  const gradient = (id, at, stops) => `<linearGradient id="${id}" ${at}>${stops.map(([offset, color]) =>
    `<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  // Each element gets its own ids, so two on one page do not borrow each other's paint.
  let count = 0;

  function drawing(n, box) {
    const id = name => `mg${n}-${name}`, paint = name => `url(#${id(name)})`;
    const pieces = Object.entries(PIECES).map(([name, [material, d]]) => `<g class="piece ${name}">
      <path d="${d}" fill="${paint('depth')}" transform="translate(8 9)" stroke="#4b1830" stroke-width="2"/>
      <path d="${d}" fill="${paint(material)}" stroke="${paint('rim')}" stroke-width="1.7"/></g>`).join('');
    return `<svg viewBox="${box}" role="img" aria-label="Símbolo C e J formado por peças em cobre, marfim e ameixa" focusable="false"><defs>
      ${gradient(id('ivory'), 'x1="0" y1="0" x2="1" y2="1"', [[0, '#fff7e9'], [.38, '#e9cdbd'], [.73, '#c49a82'], [1, '#f2d4be']])}
      ${gradient(id('copper'), 'x1="0" y1=".2" x2=".9" y2=".8"', [[0, '#ffe2bd'], [.2, '#dc9a63'], [.47, '#aa542e'], [.65, '#f4b781'], [1, '#8d4026']])}
      ${gradient(id('plum'), 'x1="0" y1="0" x2=".85" y2="1"', [[0, '#9c436e'], [.33, '#35113c'], [.53, '#1d091e'], [.82, '#711950'], [1, '#bf5780']])}
      ${gradient(id('depth'), 'x1="0" y1="0" x2="1" y2="1"', [[0, '#a55034'], [.4, '#391028'], [1, '#100311']])}
      ${gradient(id('rim'), 'x1="0" y1="0" x2="1" y2=".9"', [[0, '#ffe1b3'], [.35, '#a85d45'], [.6, '#703047'], [1, '#f4ab87']])}
      <radialGradient id="${id('floor')}"><stop stop-color="#000" stop-opacity=".88"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <filter id="${id('soft')}"><feGaussianBlur stdDeviation="8"/></filter>
      </defs><ellipse class="floor" cx="383" cy="461" rx="223" ry="28" fill="${paint('floor')}" filter="${paint('soft')}"/>
      <g transform="translate(71 -11)">${pieces}</g></svg>`;
  }

  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const STATES = {
    playing: ['Pausar animação', icon('<path d="M9 5v14M15 5v14"/>')],
    paused: ['Continuar animação', icon('<path class="solid" d="m8 5 12 7-12 7Z"/>')],
    finished: ['Reproduzir animação novamente', icon('<path d="M3 11a9 9 0 1 1 2.8 6.5M3 4v7h7"/>')],
  };

  customElements.define('cs-monograma', class extends HTMLElement {
    connectedCallback() {
      if (this.control) return; // moved, not new: never draw or play again
      const art = document.createElement('div');
      art.className = 'mg-art';
      art.innerHTML = drawing(++count, this.hasAttribute('mark') ? '160 44 400 448' : '0 0 760 506');
      this.prepend(art);
      this.control = document.createElement('button');
      this.control.type = 'button';
      this.control.className = 'mg-control';
      this.control.onclick = () => this.press();
      this.append(this.control);
      this.show('playing');
      // With once="a key", it plays one time per browsing session; after that it is shown already assembled.
      // What is kept is only that it was seen.
      const key = this.getAttribute('once');
      try {
        if (key && sessionStorage.getItem(key)) {
          this.classList.add('seen', 'done');
          this.show('finished');
          return;
        }
      } catch { /* no storage: it just plays */ }
      // It starts when first seen (on a phone it is below the form), and only that once.
      this.watch = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        this.watch.disconnect();
        this.classList.add('seen');
        try { if (key) sessionStorage.setItem(key, '1'); } catch { /* no storage */ }
        this.follow();
      }, {threshold: 0.35});
      // As a logo it is small and at the top: what counts is the block it opens, words included.
      this.watch.observe(this.hasAttribute('mark') ? this : art);
    }
    disconnectedCallback() { this.watch?.disconnect(); }
    show(state) {
      const [label, picture] = STATES[state];
      this.state = state;
      this.control.ariaLabel = this.control.title = label;
      this.control.ariaPressed = String(state === 'paused');
      this.control.innerHTML = picture;
    }
    // When the last piece and text arrive, the button offers to play it again.
    follow() {
      const running = this.getAnimations({subtree: true}).filter(a => a instanceof CSSAnimation);
      Promise.all(running.map(a => a.finished)).then(() => {
        this.classList.remove('paused');
        this.classList.add('done');
        this.show('finished');
      }, () => {}); // cancelled: it was started over
    }
    // For a page with its own buttons, which command this and other animations together.
    pause(value) {
      if (!this.control || this.state === 'finished') return;
      this.classList.toggle('paused', value);
      this.show(value ? 'paused' : 'playing');
    }
    replay() {
      if (!this.control) return;
      this.classList.add('done');
      void this.offsetWidth;
      this.classList.add('seen');
      this.classList.remove('done', 'paused');
      this.show('playing');
      this.follow();
    }
    press() {
      if (this.state === 'finished') {
        this.classList.remove('done'); // the animations are made again, from the start
        this.show('playing');
        this.follow();
        return;
      }
      const pause = this.state === 'playing';
      this.classList.toggle('paused', pause);
      this.show(pause ? 'paused' : 'playing');
    }
  });
})();
