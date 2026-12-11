import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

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
  for (const name of ['Bolo confeitado', 'Bolo simples', 'Cento de salgados', 'Outros produtos']) {
    await expect(page.getByRole('button', {name: new RegExp(name)})).toBeVisible();
  }
  await expect(page.locator('#app')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact))).toEqual([]);
});

test('a simple cake: flavour, size and an optional topping, priced by the server', async ({page}) => {
  await menu(page);
  await page.locator('#product-simple_cake').click();
  await expect(page.locator('#line-total')).toHaveText('Escolha o sabor');
  await expect(page.locator('#add-line')).toBeDisabled();
  await page.getByRole('radio', {name: /Fubá/}).check();
  await page.getByRole('radio', {name: /Grande/}).check();
  await expect(page.locator('#line-total')).toContainText('45,00');
  await page.getByRole('radio', {name: /Chocolate/}).check();
  await expect(page.locator('#line-total')).toContainText('51,00');
  await expect(page.locator('#line-allergens')).toContainText('CONTÉM GLÚTEN, LEITE E OVOS');
  await page.getByRole('radio', {name: 'Sem cobertura'}).check();
  await expect(page.locator('#line-total')).toContainText('45,00');
  await plus(page, 'bolos').click();
  await expect(page.locator('#line-total')).toContainText('90,00');
  await page.locator('#add-line').click();
  await expect(page.getByText('1 item no pedido')).toBeVisible();
});

test('savouries are sold from the least total the shop sets, and only done when all of it is divided', async ({page}) => {
  await menu(page);
  await page.locator('#product-savory_pack').click();
  // The shop sells from 50: that is where the customer starts, and the + goes 25 at a time.
  await expect(page.locator('.meter-text')).toHaveText('0 de 50 salgados escolhidos');
  await expect(page.getByRole('button', {name: 'Diminuir salgados'})).toBeDisabled();
  await expect(plus(page, 'salgados')).toHaveText('+25');
  await plus(page, 'Coxinha').click();
  await expect(page.locator('.meter-text')).toHaveText('25 de 50 salgados escolhidos');
  await expect(page.locator('#add-line')).toBeDisabled();
  await plus(page, 'Coxinha').click();
  await expect(page.locator('.meter-text')).toHaveText('Pronto: 50 salgados escolhidos');
  await expect(plus(page, 'Quibe')).toBeDisabled(); // 50 are all used
  await expect(page.locator('#line-total')).toContainText('60,00'); // half the pack, half the price
  await expect(page.locator('#add-line')).toBeEnabled();
  // 75 and then 100: the price follows the quantity.
  await plus(page, 'salgados').click();
  await expect(page.locator('.meter-text')).toHaveText('50 de 75 salgados escolhidos');
  await expect(page.locator('#add-line')).toBeDisabled();
  await plus(page, 'Risole').click();
  await expect(page.locator('#line-total')).toContainText('90,00');
  await plus(page, 'salgados').click();
  await plus(page, 'Empada').click();
  await expect(page.locator('.meter-text')).toHaveText('Pronto: 100 salgados escolhidos');
  await expect(page.locator('#line-total')).toContainText('120,00');
  await minus(page, 'Empada').click();
  await expect(page.locator('#add-line')).toBeDisabled();
  // Going back down to 50 drops what no longer fits and never below the minimum.
  await minus(page, 'salgados').click();
  await minus(page, 'salgados').click();
  await expect(page.locator('.meter-text')).toHaveText('Pronto: 50 salgados escolhidos'); // the Risole that no longer fits is gone
  await expect(page.getByRole('button', {name: 'Diminuir salgados'})).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('savouries are found by group and by name, and each click adds the least', async ({page}) => {
  await menu(page);
  await page.locator('#product-savory_pack').click();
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
  await page.getByRole('searchbox', {name: 'Buscar salgado'}).fill('quíche');
  await expect(row('Quiche')).toBeVisible();
  await expect(row('Coxinha')).toBeHidden();
  await page.getByRole('searchbox', {name: 'Buscar salgado'}).fill('zzz');
  await expect(page.getByText('Nenhum salgado encontrado.')).toBeVisible();
  await page.getByRole('searchbox', {name: 'Buscar salgado'}).fill('');
  // What was chosen can be shown on its own.
  await expect(chip(/Escolhidos/)).toHaveCount(0);
  await plus(page, 'Coxinha').click();
  await expect(page.locator('.meter-text')).toHaveText('25 de 50 salgados escolhidos');
  await chip('Escolhidos (1)').click();
  await expect(row('Coxinha')).toBeVisible();
  await expect(row('Risole')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('one order with a pack, a simple cake and shelf items is sent once', async ({page}) => {
  await menu(page);
  await page.locator('#product-savory_pack').click();
  await plus(page, 'salgados').click();
  await plus(page, 'salgados').click(); // 50 -> 100
  for (const name of ['Coxinha', 'Coxinha', 'Risole', 'Empada']) await plus(page, name).click();
  await page.locator('#add-line').click();
  await page.locator('#product-simple_cake').click();
  await page.getByRole('radio', {name: /Cenoura/}).check();
  await page.getByRole('radio', {name: /Pequeno/}).check();
  await page.locator('#add-line').click();
  await page.locator('#product-item').click();
  await plus(page, 'Pão de queijo').click();
  await expect(page.locator('#line-total')).toContainText('18,00');
  await page.locator('#add-line').click();
  await expect(page.getByText('3 itens no pedido')).toBeVisible();

  await page.locator('#to-cart').click();
  await expect(page.getByRole('heading', {name: 'Revise e envie o pedido'})).toBeVisible();
  await expect(page.locator('.cart-total')).toContainText('163,00'); // 120 + 25 + 18
  await expect(page.locator('.cart-lines')).toContainText('100 salgados');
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
  await page.getByLabel('Senha').fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await page.getByRole('link', {name: 'Pedidos', exact: true}).click();
  const order = page.locator('fieldset.order').first();
  await expect(order).toContainText('Cento de salgados: Salgados');
  await expect(order).toContainText('50 Coxinha, 25 Risole, 25 Empada');
  await expect(order).toContainText('Bolo simples');
  await expect(order).toContainText('Contém: glúten, leite, ovos');
});

test('the cake builder is one product among others and keeps the rest of the order', async ({page}) => {
  await menu(page);
  await page.locator('#product-item').click();
  await plus(page, 'Pão de queijo').click();
  await page.locator('#add-line').click();
  await page.locator('#product-festive_cake').click();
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

test('the shop turns products on and fills them in the panel', async ({page}) => {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('balcao@exemplo.test');
  await page.getByLabel('Senha').fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('link', {name: 'Pedidos', exact: true})).toBeVisible();
  // The catalogue opens on the products, before any product's own sections.
  await page.goto('/painel/catalogo');
  await expect(page.getByRole('heading', {name: 'Seus produtos'})).toBeVisible();
  await expect(page.getByText('Sua loja vende só bolo confeitado')).toBeVisible();
  await expect(page.locator('#catnav')).toBeHidden();
  await expect(page.locator('#back')).toBeHidden();
  await expect(page.getByRole('button', {name: 'Configurar Cento de salgados'})).toHaveCount(0);
  await page.getByRole('checkbox', {name: /Cento de salgados/}).check();
  await expect(page.getByText('Sua loja vende só bolo confeitado')).toBeHidden();
  await page.getByRole('button', {name: 'Configurar Cento de salgados'}).click();
  await expect(page.locator('#tabs')).toContainText('Tipos de salgado');
  await expect(page.locator('#tabs')).not.toContainText('Massas'); // only this product's sections
  await expect(page.locator('#back')).toBeVisible();
  await section(page, 'Tipos de salgado');
  await page.getByRole('button', {name: '+ Adicionar salgado'}).click();
  await page.getByLabel('Nome').fill('Coxinha');
  await page.getByLabel('Categoria').selectOption('Fritos');
  await expect(page.locator('#pane-savory-kinds .rows')).toContainText('Fritos');
  // A price left empty starts at R$ 0,00 instead of blocking the publication.
  await section(page, 'Pacote e preço');
  await expect(page.getByLabel('Preço de um pacote (R$)')).toHaveValue('0,00');
  // The least of each savoury is also the size of the customer's + button.
  const lot = page.getByLabel(/Quantidade mínima de cada salgado/);
  await lot.fill('5');
  await expect(page.getByText('O cliente soma 5 em 5 e cada salgado escolhido tem no mínimo 5.')).toBeVisible();
  await lot.fill('30');
  await expect(page.getByText(/não consegue fechar o pacote de 30 em 30/)).toBeVisible();
  await lot.fill('25');
  // The least total: empty sells whole packs only; 50 sells half a pack too.
  const least = page.getByLabel('Quantidade mínima do pedido (salgados)');
  await expect(page.getByText('Vazio: o cliente só pede pacotes fechados de 100.')).toBeVisible();
  await least.fill('60');
  await expect(page.getByText('A quantidade mínima deve ser múltipla de 25 e ir até 500.')).toBeVisible();
  await least.fill('50');
  await expect(page.getByText(/a partir de 50 \(50, 75, 100…\)/)).toBeVisible();
  await page.getByLabel('Preço de um pacote (R$)').fill('120,00');
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toHaveText('Rascunho salvo.');
  await page.reload();
  await section(page, 'Pacote e preço');
  await expect(page.getByLabel('Preço de um pacote (R$)')).toHaveValue('120,00');
  // Publishing asks for the allergens of what was added.
  await page.getByRole('button', {name: 'Salvar e publicar'}).click();
  await expect(page.locator('#problem-list')).toContainText('Salgado Coxinha: revise os alergênicos');
  await expect(page.locator('#problem-list')).not.toContainText('Cento de salgados: falta o preço');
  // The way back to the products, and the product that was turned on shows its state.
  await page.locator('#back').click();
  await expect(page.getByRole('heading', {name: 'Seus produtos'})).toBeVisible();
  await expect(page.locator('#kind-savory_pack')).toContainText('R$ 120,00 o pacote');
  await expect(page.locator('#kind-savory_pack')).toContainText('a resolver antes de publicar');
  // Entrega is shared, so it has a card of its own.
  await page.getByRole('button', {name: 'Configurar entrega'}).click();
  await expect(page.locator('#tabs')).toContainText('Entrega');
  await page.locator('#back').click();
  // At least one product stays on; one turned off has no way in.
  await page.getByRole('checkbox', {name: /Bolo confeitado/}).uncheck();
  await expect(page.getByRole('button', {name: 'Configurar Bolo confeitado'})).toHaveCount(0);
  await expect(page.locator('#kind-festive_cake')).toContainText('Desligado');
});
