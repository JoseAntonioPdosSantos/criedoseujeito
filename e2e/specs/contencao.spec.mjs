// The containment switches (decision 0061): with the space off the account says so in plain words, the server
// refuses what is of every shop and the shop of the link goes on.
import {test, expect} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createAccount, sql} from './account-helper.mjs';

const ferramentas = fileURLToPath(new URL('../.server/bin/ferramentas', import.meta.url));
const space = state => execFileSync(ferramentas, ['switch', 'space', state]);

test('with the space off the account says so, refuses what is of every shop and the shop goes on', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  // A person of this test alone: a link of the shop, made verified and tied to an account, then the e-mail and password.
  await page.goto('/painel');
  const link = await page.evaluate(async () => {
    const call = async (path, body) => (await fetch('/api/v1/shop' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)})).json();
    await call('/auth/login', {email: 'conta1@exemplo.test', password: 'senha-de-teste-e2e'});
    const made = new URL((await call('/links', {phone: '(81) 90000-3333', name: 'Caio'})).url);
    return made.pathname + made.hash;
  });
  sql(`INSERT INTO customer_account (phone, name) VALUES ('+5581900003333', 'Caio')`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '+5581900003333') WHERE phone = '+5581900003333'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '+5581900003333'`);
  await page.context().clearCookies();
  await page.goto(link);
  await expect(page.locator('#shop')).toHaveText('Doceria 1');
  await createAccount(page, {shop: 'conta1', phone: '+5581900003333', email: 'caio@exemplo.test'});
  const notice = page.locator('#space-off');
  const section = name => page.getByRole('navigation', {name: 'Meu Espaço'}).getByRole('link', {name}).click();
  space('off');
  try {
    await page.getByRole('link', {name: 'Minha conta'}).click();
    await section('Minhas lojas');
    await expect(notice).toBeVisible();
    await expect(page.locator('.shop')).toHaveCount(1);
    const refused = await page.request.put('/api/v1/account/handle', {headers: {'Content-Type': 'application/json'}, data: {handle: 'caio.doces', permanent: true}});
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
});
