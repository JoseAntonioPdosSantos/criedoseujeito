// From the first steps to the private preview and back.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {signUp} from './cadastro-helper.mjs';

test('the preview opened from the first steps says why it is empty and has the way back', async ({page}) => {
  page.setDefaultTimeout(15_000);
  await page.setViewportSize({width: 320, height: 640});
  const stamp = Date.now().toString(36);
  await signUp(page, {shop: `Volta ${stamp}`, email: `volta-${stamp}@exemplo.test`}, {publish: false});
  const open = async () => {
    await page.getByRole('button', {name: 'Visualizar loja'}).click();
    await expect(page).toHaveURL(/\/a$/);
    await expect(page.locator('.preview-note').first()).toContainText('Prévia');
  };
  await open();
  await expect(page.getByRole('link', {name: 'Ativar produtos no catálogo'})).toBeVisible();
  expect((await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.getByRole('link', {name: 'Voltar ao painel'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar/);
  // The browser's own button returns too.
  await open();
  await page.goBack();
  await expect(page).toHaveURL(/\/painel\/comecar/);
  await expect(page.getByRole('button', {name: 'Visualizar loja'})).toBeVisible();
});
