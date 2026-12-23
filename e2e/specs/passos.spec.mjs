// The guide takes the shop straight to each product it sells.
import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';

test('the second step opens each product on sale, never the list again', async ({page}) => {
  const stamp = Date.now().toString(36);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Passos ${stamp}`);
  await page.getByLabel('E-mail').fill(`passos-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  // Step 2 never repeats step 1: it has one button for each product on sale.
  const second = page.locator('.step').nth(1);
  await expect(second).toContainText('Primeiro ligue no passo 1');
  await expect(second.getByRole('link')).toHaveCount(0);
  await page.getByRole('link', {name: 'Escolher produtos'}).click();
  await page.locator('#kind-bolo-tradicional input[type=checkbox]').check();
  await expect(page.locator('#kind-bolo-tradicional')).toContainText('a resolver');
  await page.locator('#kind-bolo-mini input[type=checkbox]').check();
  await expect(page.locator('#kind-bolo-mini')).toContainText('a resolver');

  await page.goto('/painel/comecar');
  await expect(second.getByRole('link')).toHaveText(['Completar Bolo Tradicional', 'Completar Bolo Mini']);
  await second.getByRole('link', {name: 'Completar Bolo Mini'}).click();
  await expect(page).toHaveURL(/\/painel\/modelos\/editar\?id=bolo-mini$/);
  await page.getByRole('tab', {name: 'Produto'}).click();
  await expect(page.getByLabel('À venda (ligado)')).toBeChecked();
});
