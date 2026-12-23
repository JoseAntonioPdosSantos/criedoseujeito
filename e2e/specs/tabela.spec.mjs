// A shop that prices its traditional cake by flavour and size, on a phone.
import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';
import {openMenu} from './menu-helper.mjs';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text());
  });
});
test.afterEach(() => expect(problems).toEqual([]));

// The allergens are settled in the pendências drawer, on purpose and with a confirmation.
async function reviewAllergens(page) {
  const review = page.locator('#ri-review');
  if (!(await review.textContent()).includes('Revisar')) return;
  await review.click();
  const drawer = page.getByRole('dialog');
  if (await drawer.locator('#mark-all').count()) {
    await drawer.locator('#mark-all').click();
    await drawer.locator('#confirm-all').click();
    await drawer.locator('#save').click();
    await expect(page.locator('.pr-toast')).toContainText('resolvida');
  }
  await page.keyboard.press('Escape');
}

const stamp = Date.now().toString(36);
const fits = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('the price list by flavour and size is filled in the editor and published', async ({page}) => {
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Bolos da Tabela ${stamp}`);
  await page.getByLabel('E-mail').fill(`tabela-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await page.goto('/painel/modelos/editar?id=bolo-tradicional');
  await page.getByRole('tab', {name: 'Produto'}).click();
  await page.getByLabel('À venda (ligado)').check();
  await page.getByRole('tab', {name: 'Etapas e opções'}).click();
  const step = name => page.locator('.pstep').filter({has: page.locator('.pstep-title strong', {hasText: new RegExp(`^${name}$`)})});
  const save = async () => {
    await page.getByRole('button', {name: 'Salvar rascunho'}).click();
    await expect(page.locator('#message')).toContainText('Rascunho salvo');
  };

  // The model comes ready: each flavour has a value per size, P, M, G or by the kilo.
  await step('Recheio').getByRole('button', {name: 'Editar'}).click();
  const filling = step('Recheio');
  await filling.getByRole('button', {name: 'O preço muda conforme o tamanho'}).click();
  await expect(filling.locator('.opt .price-table').first()).toBeVisible();
  await filling.getByRole('button', {name: 'Voltar a um valor só (apaga a tabela)'}).click();
  await filling.getByRole('button', {name: 'Confirmar: apagar a tabela'}).click();
  await expect(filling.locator('.price-table')).toHaveCount(0);

  await step('Sabor da massa').getByRole('button', {name: 'Editar'}).click();
  const flavour = step('Sabor da massa');
  await expect(flavour.getByText('Faltam 4 valor(es) na tabela.')).toHaveCount(5);
  const bulk = flavour.locator('details.bulk');
  await bulk.getByText('Preencher a tabela em lote').click();
  await bulk.getByLabel('Pequeno (R$)').fill('35');
  await bulk.getByLabel('Médio (R$)').fill('60');
  await bulk.getByLabel('Grande (R$)').fill('80');
  await bulk.getByLabel('Por quilo (R$/kg)').fill('40');
  await bulk.getByRole('button', {name: 'Aplicar à tabela'}).click();
  await expect(flavour.getByText('Tabela preenchida.')).toHaveCount(5);
  // One flavour is not made in the small size, another costs more in it.
  await flavour.getByLabel('Baunilha, Pequeno: como vende').selectOption('off');
  await expect(flavour.getByLabel('Baunilha, Pequeno: valor em reais')).toBeHidden();
  await flavour.getByLabel('Chocolate, Pequeno: valor em reais').fill('42,50');

  await save();
  await reviewAllergens(page);
  await page.reload();
  await step('Sabor da massa').getByRole('button', {name: 'Editar'}).click();
  await expect(flavour.getByLabel('Baunilha, Pequeno: como vende')).toHaveValue('off');
  await expect(flavour.getByLabel('Chocolate, Pequeno: valor em reais')).toHaveValue('42,50');
  await expect(flavour.getByLabel('Cenoura, Por quilo: valor em reais')).toHaveValue('40,00');

  for (const width of [390, 320]) {
    await page.setViewportSize({width, height: 800});
    expect(await fits(page), `${width}px`).toBeLessThanOrEqual(0);
  }
  const {violations} = await new AxeBuilder({page}).include('.price-table').analyze();
  expect(violations.map(v => v.id)).toEqual([]);
  if (process.env.SHOTS) {
    await page.setViewportSize({width: 390, height: 844});
    await flavour.locator('.opt').nth(0).screenshot({path: `${process.env.SHOTS}/tabela.png`});
  }

  await page.goto('/painel/catalogo');
  await expect(page.locator('#kind-bolo-tradicional')).not.toContainText('a resolver');
  await page.getByRole('button', {name: 'Salvar e publicar'}).click();
  await expect(page.locator('#message')).toHaveText('Publicado.');
  // With nothing new there is nothing to save or publish, also after reloading.
  for (let i = 0; i < 2; i++) {
    await expect(page.locator('#save')).toBeDisabled();
    await expect(page.locator('#publish')).toBeDisabled();
    await page.reload();
    await expect(page.locator('#state')).toContainText('Tudo publicado');
  }
});

// The same shop, on the customer's side.
async function customer(page) {
  const link = await page.evaluate(async () => {
    const send = async (method, path, body) => {
      const res = await fetch(`/api/v1/shop${path}`, {method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
      return res.status === 204 ? null : res.json();
    };
    await send('PUT', '/schedule', {capacity: [30, 30, 30, 30, 30, 30, 30], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
    const url = new URL((await send('POST', '/links', {phone: '(81) 90000-0003', name: 'Cliente Tabela'})).url);
    return url.pathname + url.hash;
  });
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(link);
  await expect(page.getByRole('heading', {name: 'Tamanho'})).toBeVisible();
}

test('the customer picks the way of ordering first and only meets what is made', async ({page}) => {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill(`tabela-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();
  await customer(page);
  await page.locator('#step-0').click();

  // The way first, then only the sizes of that way.
  await expect(page.getByRole('radio', {name: /Pequeno/})).toHaveCount(0);
  await page.getByRole('radio', {name: 'Por tamanho'}).check();
  await expect(page.getByRole('radio', {name: '3 kg'})).toHaveCount(0);
  await page.getByRole('radio', {name: /Pequeno/}).check();

  // Baunilha is not made small.
  await page.locator('#step-1').click();
  await expect(page.getByRole('radio', {name: /^Baunilha/}).first()).toBeDisabled();
  await expect(page.getByText('não é feito no tamanho Pequeno')).toBeVisible();
  await page.getByRole('radio', {name: /^Chocolate/}).first().check();
  await expect(page.locator('#price')).toContainText('42,50');

  // By the kilo the weight counts: 3 kg at 40.
  await page.locator('#step-0').click();
  await page.getByRole('radio', {name: 'Por quilo'}).check();
  await page.getByRole('radio', {name: '3 kg'}).check();
  await expect(page.locator('#price')).toContainText('120,00');
  expect(await fits(page)).toBeLessThanOrEqual(0);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/cliente.png`, fullPage: true});
});

test('many weights keep the − and + next to a size sold by the unit', async ({page}) => {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill(`tabela-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();
  await page.goto('/painel/modelos/editar?id=bolo-tradicional');
  const step = name => page.locator('.pstep').filter({has: page.locator('.pstep-title strong', {hasText: new RegExp(`^${name}$`)})});

  const size = step('Tamanho');
  await size.getByRole('button', {name: 'Editar'}).click();
  await size.getByText('Gerar pesos de quanto em quanto').click();
  await size.getByLabel('Menor (kg)').fill('1');
  await size.getByLabel('Maior (kg)').fill('10');
  await size.getByLabel('De quanto em quanto (kg)').fill('1');
  await size.getByRole('button', {name: 'Gerar tamanhos'}).click();
  // Only the weights are generated again: the sizes sold by the unit stay.
  await expect(size.getByLabel('Opção', {exact: true})).toHaveCount(13);
  await expect(size.getByLabel('Opção', {exact: true}).first()).toHaveValue('Pequeno');
  await size.getByRole('button', {name: 'Adicionar opção'}).click();
  await size.getByLabel('Opção', {exact: true}).last().fill('Aro 20');

  const flavour = step('Sabor da massa');
  await flavour.getByRole('button', {name: 'Editar'}).click();
  const bulk = flavour.locator('details.bulk');
  await bulk.getByText('Preencher a tabela em lote').click();
  await bulk.getByLabel('Aro 20 (R$)').fill('55');
  await bulk.getByRole('button', {name: 'Aplicar à tabela'}).click();
  await reviewAllergens(page);
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await page.goto('/painel/catalogo');
  await page.getByRole('button', {name: 'Salvar e publicar'}).click();
  await expect(page.locator('#message')).toHaveText('Publicado.');

  await customer(page);
  await page.getByRole('radio', {name: 'Por quilo'}).check();
  await page.getByRole('button', {name: '1 kg a mais'}).click();
  await page.getByRole('button', {name: '1 kg a mais'}).click();
  await expect(page.locator('#weight')).toHaveText('2 kg');
  await page.getByRole('radio', {name: 'Por tamanho'}).check();
  await expect(page.locator('#weight')).toHaveCount(0);
  await page.getByRole('radio', {name: 'Aro 20'}).check();
  await page.locator('#step-1').click();
  await page.getByRole('radio', {name: /^Cenoura/}).first().check();
  await expect(page.locator('#price')).toContainText('55,00');

  // A size without a weight also goes all the way to an order.
  await page.locator('#step-2').click();
  await page.locator('.day:not(:has(input:disabled))').first().click();
  await page.getByRole('radio', {name: /09:00/}).check();
  await page.locator('#step-3').click();
  await expect(page.locator('#panel')).toContainText('Aro 20');
  await expect(page.locator('#panel')).not.toContainText('Cerca de');
  await page.locator('#accept').check();
  await page.locator('#next').click();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  await page.goto('/painel');
  await openMenu(page);
  await page.getByRole('link', {name: 'Pedidos', exact: true}).click();
  await expect(page.locator('#panel')).toContainText('Aro 20');
});
