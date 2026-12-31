// The brand panel that the shop's sign-in and the platform's share.
import {test, expect} from '@playwright/test';

const SIZES = [[1920, 1080], [1440, 900], [1366, 768], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 800]];
const SCREENS = [
  {path: '/painel', words: ['Construir é transformar.', 'Uma identidade que ganha forma a partir de escolhas.']},
  {path: '/admin', words: ['Administração da plataforma']},
];

const open = async (page, path) => {
  await page.goto(path);
  await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
};
// The animations that are running in one part of the panel.
const running = (page, selector) => page.locator(selector).evaluate(el =>
  el.getAnimations({subtree: true}).filter(a => a.playState === 'running').length);
// Where everything of the panel is, seen from the panel's corner.
const layout = page => page.locator('.marca-painel').evaluate(panel => {
  const origin = panel.getBoundingClientRect();
  const box = selector => {
    const r = selector ? panel.querySelector(selector).getBoundingClientRect() : origin;
    return [r.x - origin.x, r.y - origin.y, r.width, r.height].map(Math.round);
  };
  const stage = panel.querySelector('.stage');
  return {
    panel: [origin.x, origin.width, origin.height].map(Math.round),
    symbol: box('.mg-art'), name: box('.mp-name'), words: box('.mp-copy'), controls: box('.motion-controls'),
    stage: ['--scale', 'left', 'top'].map(p => p === 'top' ? getComputedStyle(stage).top : stage.style.getPropertyValue(p)),
  };
});

test('the two sign-ins show the same panel and differ only in the words', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (/Content Security Policy/.test(m.text())) problems.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('/assets/')) problems.push(`${r.status()} ${r.url()}`); });
  for (const [width, height] of SIZES) {
    await page.setViewportSize({width, height});
    const seen = [];
    for (const {path, words} of SCREENS) {
      await open(page, path);
      const copy = page.locator('.marca-painel .mp-copy');
      expect((await copy.locator('h2, p').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim())).toEqual(words);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} ${width}`).toBeLessThanOrEqual(0);
      await expect.poll(async () => +(await layout(page)).stage[0]).toBeGreaterThan(0);
      const now = await layout(page);
      const [, symbolY, , symbolH] = now.symbol, [, wordsY, , wordsH] = now.words;
      expect(symbolY + symbolH, `${path} ${width}: symbol over the words`).toBeLessThan(wordsY);
      expect(wordsY + wordsH, `${path} ${width}: words over the buttons`).toBeLessThanOrEqual(now.controls[1]);
      // Wide screens put the panel on the left; narrow ones put it after the form.
      const [form, panel] = [await page.locator('form#login-form').boundingBox(), await page.locator('.marca-painel').boundingBox()];
      if (width > 900) expect(panel.x + panel.width).toBeLessThanOrEqual(form.x);
      else expect(panel.y).toBeGreaterThan(form.y + form.height);
      seen.push(now);
    }
    // The height of a narrow page follows its form; the composition inside the panel does not change.
    expect(seen[1], `${width}x${height}`).toEqual(seen[0]);
  }
  expect(problems).toEqual([]);
});

for (const {path} of SCREENS) {
  test(`one pair of buttons pauses and starts over both animations: ${path}`, async ({page}) => {
    await page.setViewportSize({width: 1440, height: 900});
    await open(page, path);
    await expect.poll(() => running(page, '.marca-painel .stage')).toBeGreaterThan(0);
    await expect.poll(() => running(page, '.marca-painel cs-monograma')).toBeGreaterThan(0);
    await expect(page.locator('.mg-control')).toBeHidden();
    // The sculpture's rules do not reach the symbol: its pieces keep their own time.
    expect(await page.locator('.marca-painel cs-monograma g.piece').evaluateAll(pieces => [...new Set(pieces.map(p => {
      const style = getComputedStyle(p);
      return `${style.animationName} ${style.animationDuration} ${style.animationIterationCount}`;
    }))])).toEqual(['mg-assemble 2.8s 1']);

    await page.getByRole('button', {name: 'Pausar animação'}).click();
    await expect.poll(async () => await running(page, '.marca-painel .stage') + await running(page, '.marca-painel cs-monograma')).toBe(0);
    await page.getByRole('button', {name: 'Continuar animação'}).click();
    await expect.poll(() => running(page, '.marca-painel .stage')).toBeGreaterThan(0);

    // The symbol plays once and stays; the sculpture goes on floating.
    const mark = page.locator('.marca-painel cs-monograma');
    await expect(mark).toHaveJSProperty('state', 'finished', {timeout: 8000});
    expect(await running(page, '.marca-painel cs-monograma')).toBe(0);
    await page.getByRole('button', {name: 'Reiniciar animação'}).click();
    await expect(mark).toHaveJSProperty('state', 'playing');
    await expect.poll(() => running(page, '.marca-painel cs-monograma')).toBeGreaterThan(0);
  });
}

test('who asks for less movement sees both sign-ins assembled and still', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  for (const {path} of SCREENS) {
    await open(page, path);
    await expect(page.locator('.marca-painel .motion-controls')).toBeHidden();
    await expect(page.locator('.marca-painel .mp-copy h2')).toBeVisible();
    expect(await running(page, '.marca-painel'), path).toBe(0);
  }
});

test('the signup shows the same panel, with its own steps under the words', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  // Asking who is signed in answers 401 to a visitor: the browser logs that one by itself.
  page.on('console', m => { if (m.type() === 'error' && !/status of 401/.test(m.text())) problems.push(m.text()); });
  for (const [width, height] of SIZES) {
    await page.setViewportSize({width, height});
    await open(page, '/painel');
    await expect.poll(async () => +(await layout(page)).stage[0]).toBeGreaterThan(0);
    const signIn = await layout(page);
    await page.goto('/cadastro');
    const panel = page.locator('.marca-painel');
    expect((await panel.locator('.mp-copy').locator('h2, p').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim())).toEqual(SCREENS[0].words);
    expect((await panel.locator('.how li').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim()))
      .toEqual(['1 Crie sua loja', '2 Configure seus produtos', '3 Compartilhe seu link']);
    await expect.poll(async () => +(await layout(page)).stage[0]).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBeLessThanOrEqual(0);
    const now = await layout(page), steps = await panel.locator('.how').boundingBox(), at = await panel.boundingBox();
    const [, wordsY, , wordsH] = now.words, [, buttonsY, , buttonsH] = now.controls;
    expect(wordsY + wordsH, `${width}: words over the buttons`).toBeLessThanOrEqual(buttonsY);
    expect(buttonsY + buttonsH, `${width}: buttons over the steps`).toBeLessThanOrEqual(steps.y - at.y);
    // On a wide screen it is the sign-in's panel to the pixel: symbol, sculpture and place.
    if (width > 900) expect([now.panel, now.symbol, now.name, now.stage]).toEqual([signIn.panel, signIn.symbol, signIn.name, signIn.stage]);
  }
  expect(problems).toEqual([]);
});

test('the signup keeps its panel in view, its own timing and one pair of buttons', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 700});
  await page.goto('/cadastro');
  const mark = page.locator('.marca-painel cs-monograma');
  expect(await mark.locator('g.piece').first().evaluate(p => getComputedStyle(p).animationDuration)).toBe('4.8s');
  await page.getByRole('button', {name: 'Pausar animação'}).click();
  await expect.poll(async () => await running(page, '.marca-painel .stage') + await running(page, '.marca-painel cs-monograma')).toBe(0);
  await page.getByRole('button', {name: 'Continuar animação'}).click();
  await expect.poll(() => running(page, '.marca-painel cs-monograma')).toBeGreaterThan(0);
  // The second step is longer than the screen.
  await page.getByText('Pessoa física').click();
  await page.getByLabel('Nome da loja').fill('Loja da Rolagem');
  await page.getByRole('button', {name: 'Continuar'}).click();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  expect((await page.locator('.marca-painel').boundingBox()).y).toBe(0);
});

test('the recovery keeps its own panel', async ({page}) => {
  await page.goto('/painel/recuperar');
  await expect(page.locator('aside.showcase cs-monograma')).toHaveCount(1);
  await expect(page.locator('.marca-painel')).toHaveCount(0);
});
