import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// O menu do painel é um só: grupos, itens e ícones iguais em todas as páginas, barra lateral no
// computador e gaveta no celular.
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const GROUPS = [
  ['Operação', ['Primeiros passos', 'Pedidos', 'Pronta entrega', 'Agenda']],
  ['Produtos & gestão', ['Catálogo e preços', 'Modelos de produto', 'Custos e rentabilidade', 'Ver como cliente']],
  ['Configurações', ['Aparência e marca', 'Minha empresa', 'WhatsApp']],
];
const PAGES = [
  ['/painel/comecar', 'Primeiros passos'], ['/painel/pedidos', 'Pedidos'], ['/painel/hoje', 'Pronta entrega'],
  ['/painel/agenda', 'Agenda'], ['/painel/catalogo', 'Catálogo e preços'], ['/painel/modelos-predefinidos', 'Catálogo e preços'],
  ['/painel/modelos', 'Modelos de produto'], ['/painel/custos', 'Custos e rentabilidade'], ['/painel/simulador', 'Ver como cliente'],
  ['/painel/aparencia', 'Aparência e marca'], ['/painel/empresa', 'Minha empresa'], ['/painel', 'WhatsApp'],
];

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

async function shop(page) {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Menu ${stamp}`);
  await page.getByLabel('E-mail').fill(`menu-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);
}

test('computador: grupos na ordem, ícones, item ativo em cada página e subrotas', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  for (const [path, active] of PAGES) {
    await page.goto(path);
    const nav = page.getByRole('navigation', {name: 'Painel'});
    await expect(nav.getByRole('group')).toHaveCount(GROUPS.length);
    for (const [i, [title, labels]] of GROUPS.entries()) {
      const group = nav.getByRole('group').nth(i);
      await expect(group.locator('.mn-title')).toHaveText(title);
      await expect(group.getByRole('link')).toHaveText(labels);
      await expect(group.locator('a svg')).toHaveCount(labels.length); // um ícone por item
    }
    // Um único item ativo, o da página; os outros não.
    await expect(nav.locator('[aria-current=page]')).toHaveCount(1);
    await expect(nav.locator('[aria-current=page]')).toHaveText(active);
    await expect(nav.getByRole('button', {name: 'Sair'})).toBeVisible();
    // No computador não há botão de menu: a barra lateral está sempre aberta.
    await expect(page.locator('#mn-toggle')).toBeHidden();
    await expect(nav.getByRole('link', {name: 'Pedidos'})).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
  }
  await page.goto('/painel/pedidos');
  expect(await serious(page)).toEqual([]);
  // O item ativo se destaca pela cor, não só por ela: tem aria-current e peso de fonte.
  const weights = await page.locator('.mn-item').evaluateAll(a => a.map(n => [n.getAttribute('aria-current'), getComputedStyle(n).fontWeight]));
  expect(weights.find(w => w[0] === 'page')[1]).toBe('600');
});

test('celular: gaveta abre e fecha por botão, toque fora e Escape, com foco e sem rolagem do fundo', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await shop(page);
  await page.goto('/painel/pedidos');
  const toggle = page.getByRole('button', {name: 'Abrir menu'});
  const panel = page.locator('#menu');
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden(); // fechada: fora do alcance de teclado e leitor de tela
  await expect(page.getByRole('link', {name: 'Agenda'})).toHaveCount(0);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  const box = await toggle.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44);

  // Abre: mesmos grupos e itens, foco no item atual, fundo travado.
  await toggle.click();
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('button', {name: 'Fechar menu'})).toBeVisible();
  for (const [title, labels] of GROUPS) {
    await expect(panel.getByText(title, {exact: true})).toBeVisible();
    for (const l of labels) await expect(panel.getByRole('link', {name: l})).toBeVisible();
  }
  await expect(panel.locator('[aria-current=page]')).toHaveText('Pedidos');
  await expect(page.locator('.mn-item[aria-current=page]')).toBeFocused();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  await expect(page.locator('main')).toHaveJSProperty('inert', true);
  expect(await serious(page)).toEqual([]);

  // O foco não sai da gaveta com a tecla Tab.
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement.closest('#menu'))).toBe(true);
  }
  // Escape fecha e devolve o foco ao botão.
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', {name: 'Abrir menu'})).toBeFocused();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  await expect(page.locator('main')).toHaveJSProperty('inert', false);

  // Toque fora e botão ×.
  await toggle.click();
  await expect(panel).toBeVisible();
  await page.mouse.click(385, 400);
  await expect(panel).toBeHidden();
  await toggle.click();
  await panel.getByRole('button', {name: 'Fechar menu'}).click();
  await expect(panel).toBeHidden();

  // Escolher um item leva à página e a gaveta chega fechada, com o item novo ativo.
  await toggle.click();
  await panel.getByRole('link', {name: 'Agenda'}).click();
  await expect(page).toHaveURL(/\/painel\/agenda$/);
  await expect(page.locator('#menu')).toBeHidden();
  await page.getByRole('button', {name: 'Abrir menu'}).click();
  await expect(page.locator('#menu [aria-current=page]')).toHaveText('Agenda');
  await expect(page.getByRole('button', {name: 'Sair'})).toBeVisible();
});

test('larguras: nada passa para o lado; 1024 já tem barra lateral e 1023 ainda tem gaveta', async ({page}) => {
  await shop(page);
  for (const width of [320, 360, 390, 414, 768, 1023, 1024, 1280, 1440]) {
    await page.setViewportSize({width, height: 800});
    for (const path of ['/painel/comecar', '/painel/catalogo', '/painel/empresa']) {
      await page.goto(path);
      expect(await sideways(page), `${path} em ${width}px`).toBeLessThanOrEqual(0);
    }
    const wide = width >= 1024;
    await expect(page.locator('#mn-toggle')).toBeVisible({visible: !wide});
    await expect(page.locator('#menu')).toBeVisible({visible: wide});
  }
  // Ao alargar a janela com a gaveta aberta, ela vira barra lateral sem deixar a página travada.
  await page.setViewportSize({width: 390, height: 800});
  await page.goto('/painel/comecar');
  await page.getByRole('button', {name: 'Abrir menu'}).click();
  await page.setViewportSize({width: 1280, height: 800});
  await expect(page.locator('#menu')).toBeVisible();
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
});

test('a tela de entrada não mostra menu', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/painel');
  await expect(page.getByRole('heading', {name: 'Entrar'})).toBeVisible();
  await expect(page.locator('#mn-toggle')).toBeHidden();
  await expect(page.locator('#menu')).toBeHidden();
  await page.setViewportSize({width: 1280, height: 800});
  await expect(page.locator('#menu')).toBeHidden();
});
