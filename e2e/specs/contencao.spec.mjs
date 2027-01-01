// The containment switches (decision 0061): with the space off the account says so in plain words, the server
// refuses what is of every shop and the shop of the link goes on.
import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const links = JSON.parse(readFileSync(new URL('../.server/links-conta.json', import.meta.url), 'utf8'));
const ferramentas = fileURLToPath(new URL('../.server/bin/ferramentas', import.meta.url));
const space = state => execFileSync(ferramentas, ['switch', 'space', state]);

test('with the space off the account says so, refuses what is of every shop and the shop goes on', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  await page.goto(links.one);
  await expect(page.locator('#shop')).toHaveText('Doceria 1');
  const notice = page.locator('#space-off');
  const section = name => page.getByRole('navigation', {name: 'Meu Espaço'}).getByRole('link', {name}).click();
  space('off');
  try {
    await page.getByRole('link', {name: 'Minha conta'}).click();
    await section('Minhas lojas');
    await expect(notice).toBeVisible();
    await expect(page.locator('#confirm-box')).toBeHidden();
    await expect(page.locator('.shop')).toHaveCount(1);
    const refused = await page.request.post('/api/v1/account/code', {headers: {'Content-Type': 'application/json'}, data: {}});
    expect(refused.status()).toBe(503);
    expect(await refused.text()).toContain('FEATURE_UNAVAILABLE');
    await page.getByRole('button', {name: 'Abrir loja Doceria 1'}).click();
    await expect(page.locator('#shop')).toHaveText('Doceria 1');
  } finally {
    space('env');
  }
  await page.getByRole('link', {name: 'Minha conta'}).click();
  await section('Minhas lojas');
  await expect(notice).toBeHidden();
  await expect(page.locator('#confirm-box')).toBeVisible();
});
