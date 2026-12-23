import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';
import {openMenu, closeMenu} from './menu-helper.mjs';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text());
  });
});
test.afterEach(() => expect(problems).toEqual([]));

const stamp = Date.now().toString(36);
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
const stepOf = (page, name) => page.locator('.pstep').filter({has: page.locator('.pstep-title strong', {hasText: new RegExp(`^${name}$`)})});
const noSideScroll = async page => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

test('a shop edits its copy of a model in the visual editor and creates a product from scratch', async ({page}) => {
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Editora ${stamp}`);
  await page.getByLabel('E-mail').fill(`editora-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  await page.goto('/painel/modelos');
  const caseiro = page.locator('.model', {hasText: 'Bolo Caseiro'});
  await caseiro.getByRole('link', {name: 'Editar'}).click();
  await expect(page.getByRole('heading', {name: 'Bolo Caseiro'})).toBeVisible();
  await expect(page.locator('#dirty')).toHaveText('Tudo salvo');
  await noSideScroll(page);
  expect(await serious(page)).toEqual([]);

  // The home cake asks for neither filling nor decoration: the preview says what the customer sees.
  const preview = page.locator('.preview');
  await expect(preview).toContainText('Sabor');
  await expect(preview).not.toContainText('Recheio');

  // Product data and the price.
  await page.getByRole('tab', {name: 'Preços'}).click();
  await page.getByLabel('Preço base (R$)').fill('35');
  await expect(page.locator('#dirty')).toHaveText('Alterações não salvas');
  await page.getByRole('tab', {name: 'Etapas e opções'}).click();

  // A new option in the "Sabor" step, with its price.
  const sabor = stepOf(page, 'Sabor');
  await sabor.getByRole('button', {name: 'Editar'}).click();
  await sabor.getByRole('button', {name: 'Adicionar opção'}).click();
  const novo = sabor.locator('.opt').last();
  await novo.getByLabel('Opção', {exact: true}).fill('Banana');
  await novo.getByLabel('Valor (R$)').fill('5');
  await expect(preview).toContainText('Banana');

  // Turning the last option of a step off hides the whole step from the customer.
  const cobertura = stepOf(page, 'Cobertura');
  await cobertura.getByRole('button', {name: 'Editar'}).click();
  for (const check of await cobertura.locator('.opt').getByRole('checkbox', {name: 'Ativa'}).all()) await check.uncheck();
  await expect(cobertura).toContainText('sem opções ativas');
  await expect(preview.locator('li.off', {hasText: 'Cobertura'})).toContainText('não aparece para o cliente');

  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await expect(page.locator('#dirty')).toHaveText('Tudo salvo');

  // Switched on without prices, the server says what is missing.
  await page.getByRole('tab', {name: 'Produto'}).click();
  await page.getByLabel('À venda (ligado)').check();
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#readiness')).toContainText('Preparando para publicar');
  await page.getByLabel('À venda (ligado)').uncheck();
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#readiness .sc')).toBeVisible(); // an off product is prepared too

  // It is all still there after a reload.
  await page.reload();
  await page.getByRole('tab', {name: 'Etapas e opções'}).click();
  await stepOf(page, 'Sabor').getByRole('button', {name: 'Editar'}).click();
  await expect(stepOf(page, 'Sabor').locator('.opt').last().getByLabel('Opção', {exact: true})).toHaveValue('Banana');
  await page.getByRole('tab', {name: 'Preços'}).click();
  await expect(page.getByLabel('Preço base (R$)')).toHaveValue('35,00');
  await noSideScroll(page);

  // A product from scratch: group, step, options, a rule between options.
  await page.goto('/painel/modelos');
  await page.getByLabel('Nome do produto').fill('Torta de limão');
  await page.getByRole('button', {name: 'Criar e editar'}).click();
  await expect(page.getByRole('heading', {name: 'Torta de limão'})).toBeVisible();
  await page.getByRole('button', {name: 'Adicionar etapa em Montagem'}).click();
  const etapa = page.locator('.pstep').first();
  await etapa.getByLabel('Pergunta ao cliente').fill('Tamanho da forma');
  await etapa.getByLabel('Como o cliente responde').selectOption('size');
  await etapa.getByRole('button', {name: 'Adicionar opção'}).click();
  await etapa.locator('.opt').getByLabel('Opção', {exact: true}).fill('Forma de 20 cm');
  await etapa.locator('.opt').getByLabel('Peso (g)').fill('900');
  await etapa.locator('.opt').getByLabel('Valor (R$)').fill('60');
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await expect(page.locator('.preview')).toContainText('Tamanho da forma');
  expect(await serious(page)).toEqual([]);

  // Removing a model and adding it back from the library.
  await page.goto('/painel/modelos');
  const baby = page.locator('.model', {hasText: 'Bolo Baby'});
  await baby.getByRole('button', {name: 'Remover'}).click();
  await baby.getByRole('button', {name: 'Confirmar: remover'}).click();
  await expect(page.locator('.model', {hasText: 'Bolo Baby'}).locator('.badge')).toHaveText('Disponível');
  await page.locator('.model', {hasText: 'Bolo Baby'}).getByRole('button', {name: 'Adicionar à minha loja'}).click();
  await expect(page.locator('.model', {hasText: 'Bolo Baby'}).locator('.badge')).toHaveText('Em dia');
  await expect(page.locator('.model', {hasText: 'Torta de limão'}).locator('.badge')).toHaveText('Criado por você');
  await noSideScroll(page);
  expect(await serious(page)).toEqual([]);

  // The editor also fits the smallest phones, with a step open.
  await page.setViewportSize({width: 320, height: 700});
  await page.locator('.model', {hasText: 'Torta de limão'}).getByRole('link', {name: 'Editar'}).click();
  await page.locator('.pstep').first().getByRole('button', {name: 'Editar'}).click();
  await expect(page.getByLabel('Pergunta ao cliente')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('a shop that sold the old fixed kinds finds them as products and edits the savouries', async ({page}) => {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('padaria@exemplo.test');
  await page.getByLabel('Senha').fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await openMenu(page);
  await expect(page.getByRole('link', {name: 'Pedidos', exact: true})).toBeVisible();
  await closeMenu(page);
  await page.goto('/painel/catalogo');
  for (const name of ['Bolo simples', 'Cento de salgados', 'Outros produtos']) {
    await expect(page.getByRole('link', {name: `Gerenciar ${name}`})).toBeVisible();
  }
  // Switching a product off and on is saved by itself: a reload shows it, and configuring asks nothing.
  const salgados = () => page.locator('.kind', {hasText: 'Cento de salgados'}).getByRole('checkbox');
  await salgados().uncheck();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  await page.reload();
  await expect(salgados()).not.toBeChecked();
  await salgados().check();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  await page.getByRole('link', {name: 'Gerenciar Cento de salgados'}).click();
  await expect(page.getByRole('heading', {name: 'Cento de salgados', level: 1})).toBeVisible();
  await page.getByRole('tab', {name: 'Preços'}).click();
  await expect(page.getByLabel('Vendido por lote (ex.: cento de salgados)')).toBeChecked();
  await expect(page.getByLabel('Unidades que o preço base paga')).toHaveValue('100');
  await page.getByRole('tab', {name: 'Etapas e opções'}).click();
  await page.locator('.pstep').first().getByRole('button', {name: 'Editar'}).click();
  await expect(page.getByLabel('Como o cliente responde')).toHaveValue('split');
  await expect(page.getByLabel('Mínimo de cada opção')).toHaveValue('25');
  await expect(page.getByLabel('Observação (opcional)').first()).toBeVisible();
  await page.getByLabel('Mínimo de cada opção').fill('50');
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#message')).toContainText('Rascunho salvo');
  await page.reload();
  await page.locator('.pstep').first().getByRole('button', {name: 'Editar'}).click();
  await expect(page.getByLabel('Mínimo de cada opção')).toHaveValue('50');
  // Nothing is drawn as the word "null" when a card has nothing to show.
  expect(await page.evaluate(() => document.body.innerText.split('\n').filter(l => l.trim() === 'null').length)).toBe(0);
});
