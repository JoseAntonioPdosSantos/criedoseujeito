// A biblioteca de modelos agrupada por segmento (decisão 0048).
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOTS = process.env.SHOTS_SEGMENTOS;
const name = `Ramo ${Date.now().toString(36)}`;

test('a administração vê os modelos por segmento, cria e renomeia um', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/admin');
  await page.locator('#login-form').getByLabel('E-mail').fill('chefe@exemplo.test');
  await page.locator('#login-form').getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
  await page.goto('/admin#biblioteca');
  const library = page.locator('#library');
  const confectionery = library.getByRole('region', {name: 'Confeitaria e padaria'});
  await expect(confectionery.getByText('Bolo Confeitado', {exact: true})).toBeVisible();

  await page.getByRole('button', {name: 'Novo segmento'}).click();
  await page.getByLabel('Nome do segmento').fill(name);
  await page.getByRole('button', {name: 'Salvar segmento'}).click();
  const created = library.getByRole('region', {name});
  await expect(created.getByText('0 modelos')).toBeVisible();
  await created.getByRole('button', {name: 'Renomear segmento'}).click();
  await page.getByLabel('Nome do segmento').fill(`${name} novo`);
  await page.getByRole('button', {name: 'Salvar segmento'}).click();
  await expect(library.getByRole('region', {name: `${name} novo`})).toBeVisible();

  // O formulário do modelo diz em que segmento ele está.
  await confectionery.getByRole('button', {name: 'Editar'}).first().click();
  await expect(page.locator('#template-form').getByLabel('Segmento')).toHaveValue('confeitaria');
  const serious = (await new AxeBuilder({page}).include('#library').analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  if (SHOTS) await library.screenshot({path: `${SHOTS}/segmentos.png`});
});
