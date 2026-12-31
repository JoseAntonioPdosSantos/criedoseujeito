// The guide takes the shop straight to each product it sells.
import {test, expect} from '@playwright/test';
import {signUp} from './cadastro-helper.mjs';

test('the second step opens each product on sale, never the list again', async ({page}) => {
  const stamp = Date.now().toString(36);
  await signUp(page, {shop: `Passos ${stamp}`, email: `passos-${stamp}@exemplo.test`});

  // Step 2 never repeats step 1: it has one button for each product on sale.
  const second = page.locator('#panel-products');
  const open = () => page.locator('#steps').getByRole('button', {name: /Personalização/}).click();
  await open();
  await expect(page.locator('#panel-text')).toContainText('Crie um produto');
  await expect(second.getByRole('link')).toHaveCount(0);
  await page.getByRole('button', {name: 'Ir para o catálogo'}).click();
  await page.getByRole('link', {name: 'Criar do zero'}).click();
  await page.locator('#kind-bolo-tradicional input[type=checkbox]').check();
  await expect(page.locator('#kind-bolo-tradicional')).toContainText('a resolver');
  await page.locator('#kind-bolo-mini input[type=checkbox]').check();
  await expect(page.locator('#kind-bolo-mini')).toContainText('a resolver');

  await page.goto('/painel/comecar');
  await open();
  await expect(second.getByRole('link')).toHaveText(['Completar Bolo Tradicional', 'Completar Bolo Mini']);
  await second.getByRole('link', {name: 'Completar Bolo Mini'}).click();
  await expect(page).toHaveURL(/\/painel\/modelos\/editar\?id=bolo-mini$/);
  await page.getByRole('tab', {name: 'Produto'}).click();
  await expect(page.getByLabel('À venda (ligado)')).toBeChecked();
});
