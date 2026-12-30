import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// A chave de importação (decisão 0037): a administração emite, vê o estado e revoga; o segredo aparece uma vez.
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

test('a administração emite, vê e revoga a chave de importação de uma loja', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
  await page.goto('/admin#empresas');

  const stamp = Date.now().toString(36);
  const name = `Doces da Lu ${stamp}`;
  await page.getByRole('button', {name: 'Cadastrar empresa'}).click();
  const create = page.locator('#create-form');
  await create.getByLabel('Nome da loja').fill(name);
  await create.getByLabel('E-mail').fill(`lu-${stamp}@exemplo.test`);
  await create.getByRole('button', {name: 'Cadastrar'}).click();
  await expect(page.locator('#created')).toContainText('Guarde a senha agora');
  await page.getByRole('button', {name: 'Fechar janela'}).click();
  // A busca recarrega a lista um pouco depois de digitar: só depois dela a loja pode ser aberta.
  const searched = page.waitForResponse(res => res.url().includes(`q=lu-${stamp}`));
  await page.locator('#q').fill(`lu-${stamp}`);
  await searched;
  await expect(page.locator('#shops > .shop')).toHaveCount(1);
  const row = page.locator('#shops > .shop', {hasText: name});
  await row.getByRole('button', {name: 'Cobrança e vendas'}).click();

  const box = row.locator('.import-key');
  await expect(box).toContainText('Nenhuma chave emitida');
  await box.getByRole('button', {name: 'Emitir chave'}).click();
  const secret = box.getByLabel('Chave de importação');
  await expect(secret).toBeVisible();
  expect(await secret.inputValue()).toMatch(/^cdsj_imp_[A-Za-z0-9_-]{30,}$/);
  await expect(box).toContainText('não será mostrada de novo');
  await expect(box).toContainText('Chave ativa até');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);

  // Revogar apaga o segredo da tela e o estado volta a "nenhuma chave ativa".
  await box.getByRole('button', {name: 'Revogar'}).click();
  await expect(page.locator('#message')).toContainText('revogada');
  await expect(box.getByLabel('Chave de importação')).toBeHidden();
  await expect(box.getByRole('button', {name: 'Revogar'})).toHaveCount(0);
  await expect(box.getByRole('button', {name: 'Emitir chave'})).toBeVisible();
});
