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

async function signUp(page, name) {
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(name);
  await page.getByLabel('E-mail').fill(`${name.toLowerCase().replace(/\W+/g, '-')}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
}

test('the owner leaves from any page, fills the company data and chooses to show the address', async ({page}) => {
  const name = `Empresa ${stamp}`;
  await signUp(page, name);

  // "Sair" is in the menu of every page, not only at the bottom of one.
  for (const path of ['/painel/pedidos', '/painel/catalogo', '/painel/aparencia']) {
    await page.goto(path);
    await openMenu(page);
    await expect(page.getByRole('button', {name: 'Sair'})).toBeVisible();
    await closeMenu(page);
  }

  await openMenu(page);
  await page.getByRole('link', {name: 'Minha empresa'}).click();
  await expect(page).toHaveURL(/\/painel\/empresa$/);
  await expect(page.getByRole('heading', {name: 'Minha empresa'})).toBeVisible();
  expect(await serious(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

  // A wrong document is said, and the field is marked.
  await page.getByLabel('CPF ou CNPJ').fill('111.111.111-11');
  await page.getByRole('button', {name: 'Salvar dados da empresa'}).click();
  await expect(page.locator('#message')).toHaveText('informe um CPF ou CNPJ válido');
  await expect(page.getByLabel('CPF ou CNPJ')).toHaveAttribute('aria-invalid', 'true');

  await page.getByLabel('Nome completo ou razão social').fill('Doces da Ana Ltda');
  await page.getByLabel('Responsável').fill('Ana');
  await page.getByLabel('CPF ou CNPJ').fill('11.222.333/0001-81');
  await page.getByLabel('E-mail de contato').fill('contato@anadoces.test');
  await page.getByLabel('Telefone').fill('(67) 3321-1234');
  await page.getByLabel('CEP').fill('79002-000');
  await page.getByLabel('Rua ou avenida').fill('Rua 14 de Julho');
  await page.getByLabel('Número').fill('100');
  await page.getByLabel('Bairro').fill('Centro');
  await page.getByLabel('Cidade').fill('Campo Grande');
  await page.getByLabel('Estado (UF)').fill('ms');
  await page.getByRole('button', {name: 'Salvar dados da empresa'}).click();
  await expect(page.locator('#message')).toHaveText('Dados da empresa salvos.');
  await expect(page.getByLabel('Estado (UF)')).toHaveValue('MS');
  await expect(page.getByLabel('CPF ou CNPJ')).toHaveValue('11222333000181');

  // Reloading shows what was saved.
  await page.reload();
  await expect(page.getByLabel('Nome completo ou razão social')).toHaveValue('Doces da Ana Ltda');

  // Private by default: the shop page says nothing of the address until it is chosen.
  const slug = (await (await page.request.get('/api/v1/shop/settings')).json()).slug;
  const api = await page.request.get(`/api/v1/public/shops/${slug}`);
  expect(await api.text()).not.toContain('14 de Julho');
  await page.getByLabel('Mostrar o endereço na minha página').check();
  await page.getByRole('button', {name: 'Salvar dados da empresa'}).click();
  await expect(page.locator('#message')).toHaveText('Dados da empresa salvos.');
  expect(await (await page.request.get(`/api/v1/public/shops/${slug}`)).text()).toContain('Rua 14 de Julho, 100 - Centro, Campo Grande/MS');

  // Leaving ends the session: the panel asks for the password again, and the data is closed.
  await openMenu(page);
  await page.getByRole('button', {name: 'Sair'}).click();
  await expect(page).toHaveURL(/\/painel$/);
  await expect(page.getByRole('button', {name: 'Entrar'})).toBeVisible();
  expect((await page.request.get('/api/v1/shop/company')).status()).toBe(401);
  await page.goto('/painel/empresa');
  await expect(page).toHaveURL(/\/painel$/);
});

test('the company page fits a phone', async ({page}) => {
  await page.setViewportSize({width: 360, height: 780});
  await signUp(page, `Celular ${stamp}`);
  await page.goto('/painel/empresa');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(await serious(page)).toEqual([]);
  await openMenu(page);
  await expect(page.getByRole('button', {name: 'Sair'})).toBeVisible();
  await closeMenu(page);
});
