// Congelar, desativar e excluir a loja (decisão 0047).
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {signUp} from './cadastro-helper.mjs';

const stamp = Date.now().toString(36);
const SHOTS = process.env.SHOTS_SITUACAO;
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}: ${v.nodes[0]?.target}`);
const shot = async (page, name) => { if (SHOTS) await page.screenshot({path: `${SHOTS}/${name}.png`}); };

test('a dona congela, desativa, reabre e pede a exclusão, com a faixa em todas as telas', async ({page, browser}) => {
  await page.setViewportSize({width: 1440, height: 900});
  const slug = `pausa-${stamp}`, name = `Pausa ${stamp}`;
  await signUp(page, {shop: name, email: `${slug}@exemplo.test`});
  const visitor = await (await browser.newContext()).newPage();
  const band = page.locator('.faixa-loja');

  await page.goto('/painel/situacao');
  await expect(page.locator('#now-title')).toHaveText('Loja aberta');
  await expect(band).toHaveCount(0);
  expect(await serious(page)).toEqual([]);

  await page.getByRole('button', {name: 'Congelar a loja'}).click();
  await expect(page.locator('#now-title')).toHaveText('Loja congelada');
  await expect(band).toContainText('não conseguem enviar encomendas novas');
  await page.goto('/painel/agenda');
  await expect(band).toContainText('Loja congelada');
  await expect(band.getByRole('link', {name: 'Gerenciar'})).toBeVisible();
  await shot(page, 'congelada-1440');
  await visitor.goto(`/${slug}`);
  await expect(visitor.locator('.faixa-loja')).toContainText('não está recebendo encomendas');

  await page.goto('/painel/situacao');
  await page.getByRole('button', {name: 'Desativar a loja'}).click();
  await expect(page.locator('#now-title')).toHaveText('Loja desativada');
  await visitor.reload();
  await expect(visitor.locator('#missing')).toBeVisible();
  await page.getByRole('button', {name: 'Reabrir a loja'}).click();
  await expect(page.locator('#now-title')).toHaveText('Loja aberta');
  await expect(band).toHaveCount(0);

  const form = page.locator('#delete-form');
  await form.getByLabel('Escreva o nome da loja').fill('outro nome');
  await form.getByLabel('Sua senha').fill('uma-senha-bem-longa-7');
  await page.getByRole('button', {name: 'Excluir a loja'}).click();
  await expect(page.locator('#delete-message')).toHaveText('Escreva o nome da loja exatamente como ele aparece.');
  await form.getByLabel('Escreva o nome da loja').fill(name);
  await page.getByRole('button', {name: 'Excluir a loja'}).click();
  await expect(page.locator('#now-title')).toHaveText('Exclusão agendada');
  await expect(band).toContainText('será apagada definitivamente');
  await page.setViewportSize({width: 390, height: 800});
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);
  await shot(page, 'exclusao-390');
  await page.getByRole('button', {name: 'Cancelar a exclusão'}).click();
  await expect(page.locator('#now-title')).toHaveText('Loja aberta');
  await expect(band).toHaveCount(0);
});
