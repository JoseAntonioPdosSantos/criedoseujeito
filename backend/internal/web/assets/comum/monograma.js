// The animated monogram: <cs-monograma></cs-monograma>, with monograma.css. Five pieces come together
// into the C and J, stay, and come apart again. The drawing is only made once the element is on screen,
// and the movement stops while it is not. Styles are all in the sheet: the pages allow none inline.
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

  function drawing(n) {
    const id = name => `mg${n}-${name}`, paint = name => `url(#${id(name)})`;
    const pieces = Object.entries(PIECES).map(([name, [material, d]]) => `<g class="piece ${name}">
      <path d="${d}" fill="${paint('depth')}" transform="translate(8 9)" stroke="#4b1830" stroke-width="2"/>
      <path d="${d}" fill="${paint(material)}" stroke="${paint('rim')}" stroke-width="1.7"/></g>`).join('');
    return `<svg viewBox="0 0 760 506" aria-hidden="true" focusable="false"><defs>
      ${gradient(id('ivory'), 'x1="0" y1="0" x2="1" y2="1"', [[0, '#fff7e9'], [.38, '#e9cdbd'], [.73, '#c49a82'], [1, '#f2d4be']])}
      ${gradient(id('copper'), 'x1="0" y1=".2" x2=".9" y2=".8"', [[0, '#ffe2bd'], [.2, '#dc9a63'], [.47, '#aa542e'], [.65, '#f4b781'], [1, '#8d4026']])}
      ${gradient(id('plum'), 'x1="0" y1="0" x2=".85" y2="1"', [[0, '#9c436e'], [.33, '#35113c'], [.53, '#1d091e'], [.82, '#711950'], [1, '#bf5780']])}
      ${gradient(id('depth'), 'x1="0" y1="0" x2="1" y2="1"', [[0, '#a55034'], [.4, '#391028'], [1, '#100311']])}
      ${gradient(id('rim'), 'x1="0" y1="0" x2="1" y2=".9"', [[0, '#ffe1b3'], [.35, '#a85d45'], [.6, '#703047'], [1, '#f4ab87']])}
      <radialGradient id="${id('floor')}"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs><ellipse class="floor" cx="383" cy="461" rx="240" ry="36" fill="${paint('floor')}"/>
      <g transform="translate(71 -11)">${pieces}</g></svg>`;
  }

  customElements.define('cs-monograma', class extends HTMLElement {
    connectedCallback() {
      this.watch = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !this.firstChild) this.innerHTML = drawing(++count);
        this.classList.toggle('paused', !entry.isIntersecting);
      });
      this.watch.observe(this);
    }
    disconnectedCallback() { this.watch.disconnect(); }
  });
})();
