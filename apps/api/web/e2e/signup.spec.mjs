import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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

async function signUp(page, shop, email) {
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(shop);
  await page.getByLabel('Seu nome (opcional)').fill('Ana');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
}

test('a new shop signs up alone and is guided to its first steps', async ({page}) => {
  await page.goto('/cadastro');
  await expect(page.getByRole('heading', {name: 'Crie a sua loja de encomendas'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);
  // What is missing is said, and the focus goes there.
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page.getByRole('alert')).toHaveText('Informe o nome da sua loja.');
  await expect(page.getByLabel('Nome da sua loja')).toBeFocused();

  await signUp(page, `Doces da Ana ${stamp}`, `ana-${stamp}@exemplo.test`);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await expect(page.getByRole('heading', {name: `Primeiros passos, Doces da Ana ${stamp}`})).toBeVisible();
  await expect(page.locator('#progress-text')).toHaveText('0 de 5 passos concluídos');
  await expect(page.locator('.step')).toHaveCount(6);
  await expect(page.locator('.step.next')).toContainText('Escolha o que você vende');
  await expect(page.locator('.step.next .primary')).toHaveText('Escolher produtos');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);

  // The first step leads to the catalogue, already open for this new shop.
  await page.getByRole('link', {name: 'Escolher produtos'}).click();
  await expect(page).toHaveURL(/\/painel\/catalogo/);
  await expect(page.getByRole('heading', {name: 'Seus produtos'})).toBeVisible();
  // The guide stays one tap away.
  await page.getByRole('link', {name: 'Primeiros passos'}).click();
  await expect(page.locator('#progress-text')).toBeVisible();
});

test('a signup never takes an account that exists', async ({page}) => {
  await signUp(page, 'Qualquer loja', 'padaria@exemplo.test');
  await expect(page.getByRole('alert')).toHaveText('Este e-mail já tem cadastro. Entre pelo painel.');
  await expect(page).toHaveURL(/\/cadastro$/);
  // Without a session the guide sends the person to the login.
  await page.goto('/painel/comecar');
  await expect(page).toHaveURL(/\/painel$/);
});

test('the platform lists who came in, creates a shop and suspends one', async ({page}) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', {name: 'Entrar'})).toBeVisible();
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('padaria@exemplo.test');
  await login.getByLabel('Senha').fill('senha-de-teste-e2e');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#message')).toHaveText('E-mail ou senha incorretos'); // a shop owner is not an admin
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Empresas'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);

  // Creating one shows the first password once.
  const name = `Bolos da Bia ${stamp}`;
  const create = page.locator('#create-form');
  await create.getByLabel('Nome da loja').fill(name);
  await create.getByLabel('E-mail').fill(`bia-${stamp}@exemplo.test`);
  await create.getByRole('button', {name: 'Cadastrar'}).click();
  await expect(page.locator('#created')).toContainText('Guarde a senha agora');
  const password = await page.locator('#created .secret').textContent();
  expect(password.length).toBeGreaterThanOrEqual(10);
  await page.getByRole('searchbox').fill(`bia-${stamp}`);
  const row = page.locator('.shop', {hasText: name});
  await expect(row).toContainText('Cadastrada por você');
  await expect(row).toContainText('Ativa');

  // Billing: a new shop is on trial; a payment moves it to "em dia".
  await expect(row).toContainText('Em teste');
  await row.getByRole('button', {name: 'Cobrança e vendas'}).click();
  await row.getByLabel('Valor mensal (R$)').fill('49');
  await row.getByRole('button', {name: 'Salvar assinatura'}).click();
  await expect(page.locator('#message')).toContainText('Assinatura');
  // The details stay open after the list reloads.
  await row.getByLabel('Meses pagos').fill('2');
  await row.getByLabel('Anotação').fill('Pix');
  await row.getByRole('button', {name: 'Lançar pagamento'}).click();
  await expect(page.locator('#message')).toContainText('Pagamento lançado');
  await expect(row).toContainText('Em dia');
  await expect(row).toContainText('R$');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); // details open
  await page.locator('#billing').selectOption('EM_DEBITO');
  await expect(row).toHaveCount(0);
  await page.locator('#billing').selectOption('');
  await expect(page.locator('#money')).toContainText('Em dia');
  expect(await serious(page)).toEqual([]);

  // The new owner enters the panel with it, and a suspended shop is shut out.
  const owner = await page.context().newPage();
  await owner.goto('/painel');
  await owner.getByLabel('E-mail').fill(`bia-${stamp}@exemplo.test`);
  await owner.getByLabel('Senha').fill(password);
  await owner.getByRole('button', {name: 'Entrar'}).click();
  await expect(owner.locator('#panel')).toBeVisible();

  await row.getByRole('button', {name: 'Suspender'}).click();
  await row.getByRole('button', {name: 'Confirmar: suspender'}).click();
  await expect(row).toContainText('Suspensa');
  await expect(row.getByRole('button', {name: 'Reativar'})).toBeVisible();
  await owner.reload();
  await expect(owner.locator('#login')).toBeVisible();
  await row.getByRole('button', {name: 'Reativar'}).click();
  await expect(row).toContainText('Ativa');
  // Search and filter narrow the list.
  await page.locator('#status').selectOption('SUSPENSA');
  await expect(page.locator('.shop', {hasText: name})).toHaveCount(0);
  await page.getByRole('button', {name: 'Sair'}).click();
  await expect(page.getByRole('heading', {name: 'Entrar'})).toBeVisible();
  await owner.close();
});
