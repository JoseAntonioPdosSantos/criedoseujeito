import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {openMenu, closeMenu} from './menu-helper.mjs';

const link = readFileSync(new URL('../.server/link-padaria.txt', import.meta.url), 'utf8').trim();
let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text());
  });
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
});
test.afterEach(() => expect(problems).toEqual([]));

const menu = async page => {
  await page.goto(link);
  await expect(page.getByRole('heading', {name: 'Faça seu pedido'})).toBeVisible();
};
const plus = (page, name) => page.getByRole('button', {name: `Aumentar ${name}`});
const minus = (page, name) => page.getByRole('button', {name: `Diminuir ${name}`});

test('a shop with several products opens on its menu, not on the cake', async ({page}) => {
  await menu(page);
  for (const name of ['Bolo Confeitado', 'Bolo simples', 'Cento de salgados', 'Outros produtos']) {
    await expect(page.getByRole('button', {name: new RegExp(name)})).toBeVisible();
  }
  await expect(page.locator('#app')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact))).toEqual([]);
});

test('a simple cake: flavour, size and an optional topping, priced by the server', async ({page}) => {
  await menu(page);
  await page.locator('#product-bolo-simples').click();
  await expect(page.locator('#line-total')).toHaveText('Falta Sabor e Tamanho');
  await expect(page.locator('#add-line')).toBeDisabled();
  await page.getByRole('radio', {name: /Fubá/}).check();
  await page.getByRole('radio', {name: /Grande/}).check();
  await expect(page.locator('#line-total')).toContainText('45,00');
  await page.getByRole('radio', {name: /Chocolate/}).check();
  await expect(page.locator('#line-total')).toContainText('51,00');
  await expect(page.locator('#line-allergens')).toContainText('CONTÉM GLÚTEN, LEITE E OVOS');
  await page.getByRole('radio', {name: 'Sem esta escolha'}).check();
  await expect(page.locator('#line-total')).toContainText('45,00');
  await plus(page, 'quantidade').click();
  await expect(page.locator('#line-total')).toContainText('90,00');
  await page.locator('#add-line').click();
  await expect(page.getByText('1 item no pedido')).toBeVisible();
});

test('savouries are sold from the least total the shop sets, and only done when all of it is divided', async ({page}) => {
  await menu(page);
  await page.locator('#product-cento-de-salgados').click();
  // The shop sells from 50: that is where the customer starts, and the + goes 25 at a time.
  await expect(page.locator('.meter-text')).toHaveText('0 de 50 escolhidos');
  await expect(page.getByRole('button', {name: 'Diminuir quantidade'})).toBeDisabled();
  await expect(plus(page, 'quantidade')).toHaveText('+25');
  await plus(page, 'Coxinha').click();
  await expect(page.locator('.meter-text')).toHaveText('25 de 50 escolhidos');
  await expect(page.locator('#add-line')).toBeDisabled();
  await plus(page, 'Coxinha').click();
  await expect(page.locator('.meter-text')).toHaveText('Pronto: 50 escolhidos');
  await expect(plus(page, 'Quibe')).toBeDisabled(); // 50 are all used
  await expect(page.locator('#line-total')).toContainText('60,00'); // half the pack, half the price
  await expect(page.locator('#add-line')).toBeEnabled();
  // 75 and then 100: the price follows the quantity.
  await plus(page, 'quantidade').click();
  await expect(page.locator('.meter-text')).toHaveText('50 de 75 escolhidos');
  await expect(page.locator('#add-line')).toBeDisabled();
  await plus(page, 'Risole').click();
  await expect(page.locator('#line-total')).toContainText('90,00');
  await plus(page, 'quantidade').click();
  await plus(page, 'Empada').click();
  await expect(page.locator('.meter-text')).toHaveText('Pronto: 100 escolhidos');
  await expect(page.locator('#line-total')).toContainText('120,00');
  await minus(page, 'Empada').click();
  await expect(page.locator('#add-line')).toBeDisabled();
  // Going back down to 50 drops what no longer fits and never below the minimum.
  await minus(page, 'quantidade').click();
  await minus(page, 'quantidade').click();
  await expect(page.locator('.meter-text')).toHaveText('Pronto: 50 escolhidos'); // the Risole that no longer fits is gone
  await expect(page.getByRole('button', {name: 'Diminuir quantidade'})).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('savouries are found by group and by name, and each click adds the least', async ({page}) => {
  await menu(page);
  await page.locator('#product-cento-de-salgados').click();
  await expect(plus(page, 'Coxinha')).toHaveText('+25'); // the least is the size of every click
  await expect(minus(page, 'Coxinha')).toHaveText('−25');
  const row = name => page.locator('.kind-row', {hasText: name});
  const chip = name => page.getByRole('button', {name});
  for (const name of ['Todos (6)', 'Fritos (3)', 'Assados (1)', 'Folhados (1)', 'Outros (1)']) await expect(chip(name)).toBeVisible();
  await chip('Fritos (3)').click();
  await expect(chip('Fritos (3)')).toHaveAttribute('aria-pressed', 'true');
  await expect(row('Coxinha')).toBeVisible();
  await expect(row('Empada')).toBeHidden();
  await chip('Todos (6)').click();
  await page.getByRole('searchbox', {name: 'Buscar'}).fill('quíche');
  await expect(row('Quiche')).toBeVisible();
  await expect(row('Coxinha')).toBeHidden();
  await page.getByRole('searchbox', {name: 'Buscar'}).fill('zzz');
  await expect(page.getByText('Nada encontrado.')).toBeVisible();
  await page.getByRole('searchbox', {name: 'Buscar'}).fill('');
  // What was chosen can be shown on its own.
  await expect(chip(/Escolhidos/)).toHaveCount(0);
  await plus(page, 'Coxinha').click();
  await expect(page.locator('.meter-text')).toHaveText('25 de 50 escolhidos');
  await chip('Escolhidos (1)').click();
  await expect(row('Coxinha')).toBeVisible();
  await expect(row('Risole')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('one order with a pack, a simple cake and shelf items is sent once', async ({page}) => {
  await menu(page);
  await page.locator('#product-cento-de-salgados').click();
  await plus(page, 'quantidade').click();
  await plus(page, 'quantidade').click(); // 50 -> 100
  for (const name of ['Coxinha', 'Coxinha', 'Risole', 'Empada']) await plus(page, name).click();
  await page.locator('#add-line').click();
  await page.locator('#product-bolo-simples').click();
  await page.getByRole('radio', {name: /Cenoura/}).check();
  await page.getByRole('radio', {name: /Pequeno/}).check();
  await page.locator('#add-line').click();
  await page.locator('#product-outros-produtos').click();
  await plus(page, 'Pão de queijo').click();
  await expect(page.locator('#line-total')).toContainText('18,00');
  await page.locator('#add-line').click();
  await expect(page.getByText('3 itens no pedido')).toBeVisible();

  await page.locator('#to-cart').click();
  await expect(page.getByRole('heading', {name: 'Revise e envie o pedido'})).toBeVisible();
  await expect(page.locator('.cart-total')).toContainText('163,00'); // 120 + 25 + 18
  await expect(page.locator('.cart-lines')).toContainText('100 × Cento de salgados');
  // The cart survives a reload.
  await page.reload();
  await page.locator('#to-cart').click();
  await expect(page.locator('.cart-total')).toContainText('163,00');

  await expect(page.locator('#send')).toBeEnabled();
  await page.locator('#send').click();
  await expect(page.locator('#trouble')).toContainText('a data e o horário');
  await page.locator('.day:not(:has(input:disabled))').first().click();
  await page.getByRole('radio', {name: /09:00/}).check();
  await page.getByLabel('Seu nome').fill('Ana');
  await page.locator('#accept').check();
  await page.locator('#send').click();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  await expect(page.locator('.protocol')).toHaveText(/^[A-Z0-9]{6}$/);

  // The shop sees every line and the allergens of the whole order.
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('padaria@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await openMenu(page);
  await page.getByRole('link', {name: 'Pedidos', exact: true}).click();
  const order = page.locator('fieldset.order').first();
  await expect(order).toContainText('Cento de salgados: Salgados');
  await expect(order).toContainText('50 Coxinha, 25 Risole, 25 Empada');
  await expect(order).toContainText('Bolo simples');
  await expect(order).toContainText('Contém: glúten, leite, ovos');
});

test('the cake builder is one product among others and keeps the rest of the order', async ({page}) => {
  await menu(page);
  await page.locator('#product-outros-produtos').click();
  await plus(page, 'Pão de queijo').click();
  await page.locator('#add-line').click();
  await page.locator('#product-bolo-confeitado').click();
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
  await page.locator('#to-menu').click();
  await expect(page.getByRole('heading', {name: 'Faça seu pedido'})).toBeVisible();
  await expect(page.getByText('1 item no pedido')).toBeVisible();
});

// On a phone the sections fold into one button.
async function section(page, name) {
  const toggle = page.locator('#catnav-toggle');
  if (await toggle.isVisible() && (await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  await page.locator('#tabs .nav-item', {hasText: name}).click();
}

test('the catalogue opens on the shop\'s products and keeps at least one on', async ({page}) => {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('balcao@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await openMenu(page);
  await expect(page.getByRole('link', {name: 'Pedidos', exact: true})).toBeVisible();
  await closeMenu(page);
  // The catalogue opens on the products, before any product's own sections.
  await page.goto('/painel/catalogo');
  await expect(page.getByRole('heading', {name: 'Meus produtos'})).toBeVisible();
  await expect(page.locator('#catnav')).toBeHidden();
  await expect(page.locator('#back')).toBeHidden();
  // More products come from the library of models, edited in their own page.
  await expect(page.getByRole('link', {name: 'Modelos de produto', exact: true}).last()).toHaveAttribute('href', '/painel/modelos');
  // Entrega is shared, so it has a card of its own.
  await page.getByRole('button', {name: 'Configurar entrega'}).click();
  await expect(page.locator('#tabs')).toContainText('Entrega');
  await page.locator('#back').click();
  // The only product stays on.
  await page.getByRole('checkbox', {name: /Bolo Confeitado/}).click();
  await expect(page.locator('#message')).toContainText('Mantenha pelo menos um produto ligado.');
  await expect(page.getByRole('checkbox', {name: /Bolo Confeitado/})).toBeChecked();
  await expect(page.getByRole('link', {name: 'Gerenciar Bolo Confeitado'})).toBeVisible();
});
