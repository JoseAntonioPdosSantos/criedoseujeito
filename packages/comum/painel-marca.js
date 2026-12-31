// The brand panel of the sign-ins and of the signup:
// <aside class="marca-painel" data-painel="establishment|administration|signup">. What the page already wrote
// inside it (the signup's steps) stays there.
// The symbol is <cs-monograma> (monograma.js) in the corner; the sculpture is drawn by painel-marca.css;
// one pair of buttons pauses and starts over both.
(() => {
  'use strict';
  // Only fixed text of ours goes into the page.
  const SHOP = `
      <h2 class="reveal-title"><span class="title-first">Construir é</span> <span class="title-second">transformar.</span></h2>
      <p class="reveal-subtitle">Uma identidade que ganha forma<br> a partir de escolhas.</p>`;
  // The sign-ins assemble the symbol once a session, in less time; the signup keeps the drawing's own time.
  const SCREENS = {
    establishment: {once: 'cs.marca.v1', motion: '2.8s', words: SHOP},
    signup: {words: SHOP},
    administration: {once: 'cs.marca.admin.v1', motion: '2.8s', words: `
      <h2 class="reveal-title"><span class="title-first">Administração da plataforma</span></h2>`},
  };
  const piece = (name, faces) => `<div class="piece ${name}">${faces.map(f => `<div class="face ${f}"></div>`).join('')}</div>`;
  const SCULPTURE = piece('back-copper', ['top', 'bend', 'front', 'edge'])
    + piece('main-plum', ['top', 'curve', 'inside', 'front', 'rim'])
    + piece('low-plum', ['top', 'inside', 'front'])
    + piece('front-copper', ['top', 'inside', 'face-side', 'rim']);

  for (const panel of document.querySelectorAll('[data-painel]')) {
    const screen = SCREENS[panel.dataset.painel];
    panel.insertAdjacentHTML('afterbegin', `<div class="artwork" aria-hidden="true"><div class="stage">${SCULPTURE}</div></div>
      <cs-monograma mark${screen.once ? ` once="${screen.once}"` : ''}>
        <p class="mp-name"><span>Crie do</span> <b>Seu Jeito</b></p>
        <div class="mp-copy">${screen.words}</div>
      </cs-monograma>
      <div class="motion-controls" role="group" aria-label="Controles da animação">
        <button type="button" data-motion="pause" aria-label="Pausar animação" title="Pausar animação">Ⅱ</button>
        <button type="button" data-motion="replay" aria-label="Reiniciar animação" title="Reiniciar animação">↺</button>
      </div>`);
    const artwork = panel.querySelector('.artwork'), stage = panel.querySelector('.stage');
    const mark = panel.querySelector('cs-monograma');
    if (screen.motion) mark.style.setProperty('--motion', screen.motion);

    // As in the approved model: the sculpture fits the panel and leaves it on the right. Its faces end at the
    // stage's right edge, so that edge is put on the panel's, never inside it.
    const resize = () => {
      const box = artwork.getBoundingClientRect(), scale = Math.min(box.width / 860, box.height / 956);
      stage.style.setProperty('--scale', scale.toFixed(4));
      stage.style.setProperty('left', `${(box.width - 360 * scale).toFixed(1)}px`);
    };
    resize();
    new ResizeObserver(resize).observe(artwork);

    const pause = panel.querySelector('[data-motion=pause]');
    const setPaused = value => {
      stage.classList.toggle('paused', value);
      mark.pause?.(value);
      pause.textContent = value ? '▶' : 'Ⅱ';
      pause.title = value ? 'Continuar animação' : 'Pausar animação';
      pause.setAttribute('aria-label', pause.title);
    };
    pause.onclick = () => setPaused(!stage.classList.contains('paused'));
    panel.querySelector('[data-motion=replay]').onclick = () => {
      setPaused(false);
      stage.classList.add('reset');
      void stage.offsetWidth;
      stage.classList.remove('reset');
      mark.replay?.();
    };
  }
})();
