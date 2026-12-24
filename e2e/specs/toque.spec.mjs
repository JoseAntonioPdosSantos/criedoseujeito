// A tick box answers only to itself and its words, not to the rest of its line.
import {test, expect} from '@playwright/test';

test('clicking the empty end of the line does not tick the box', async ({page}) => {
  const stamp = Date.now().toString(36);
  await page.setViewportSize({width: 1100, height: 800});
  await page.goto('/cadastro');
  const terms = page.locator('#terms'), label = page.locator('label.check');
  // The sentence of acceptance fills its line, so the empty space is beside the links under it.
  const links = await page.locator('.docs').boundingBox(), last = await page.locator('.docs a').last().boundingBox();
  expect(last.x + last.width).toBeLessThan(links.x + links.width);
  await page.mouse.click((last.x + last.width + links.x + links.width) / 2, last.y + last.height / 2);
  await expect(terms).not.toBeChecked();

  await page.getByLabel('Nome da loja').fill(`Toque ${stamp}`);
  await page.getByLabel('E-mail').fill(`toque-${stamp}@exemplo.test`);
  await page.getByLabel('Senha', {exact: true}).fill('uma-senha-bem-longa');
  await label.click();
  await expect(terms).toBeChecked();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  // The same in the panel, in the product editor.
  await page.goto('/painel/modelos/editar?id=bolo-tradicional');
  await page.getByRole('tab', {name: 'Produto'}).click();
  const on = page.getByLabel('À venda (ligado)');
  const words = page.locator('label', {has: on});
  const area = await words.boundingBox(), row = await words.evaluate(e => e.parentElement.getBoundingClientRect().width);
  expect(area.width).toBeLessThan(row / 2);
  await page.mouse.click(area.x + area.width + 40, area.y + area.height / 2);
  await expect(on).not.toBeChecked();
  await words.click();
  await expect(on).toBeChecked();
});
