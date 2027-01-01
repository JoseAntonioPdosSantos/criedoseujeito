// The proof of the phone by a message sent to the platform (decision 0060), on a phone 320px wide: the administrator
// pairs the platform's number, a visitor enters a shop without typing a number, and a session opened by a link is
// confirmed. The WhatsApp is simulated.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {ON, password, startSimulated, scan, writes, sql} from './wasim-helper.mjs';

let stop = () => {};
test.beforeAll(async () => { test.setTimeout(120_000); stop = await startSimulated(); });
test.afterAll(() => stop());

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/prova-${what.replace(/ /g, '-')}.png`, fullPage: true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}
const message = async box => (await box.locator('.prova-message').textContent()).trim();

test('the platform number is paired, a visitor enters by writing to it and a link session is confirmed', async ({browser}) => {
  test.setTimeout(150_000);
  const problems = [];
  const open = async () => {
    const page = await (await browser.newContext({baseURL: ON, viewport: {width: 320, height: 700}, hasTouch: true})).newPage();
    page.on('pageerror', e => problems.push(e.message));
    return page;
  };
  const admin = await open();
  await admin.goto('/admin');
  await admin.locator('#email').fill('chefe@exemplo.test');
  await admin.locator('#password').fill(password);
  await admin.getByRole('button', {name: 'Entrar', exact: true}).click();
  await expect(admin.locator('#panel')).toBeVisible();
  await admin.goto('/admin#configuracoes');
  await admin.getByRole('button', {name: 'Parear número'}).click();
  await expect(admin.getByRole('img', {name: /Código para ler/})).toBeVisible();
  await checked(admin, 'admin pairing 320');
  await scan();
  await expect(admin.locator('#wa-body')).toContainText('Conectado · +5511900000000');

  const visitor = await open();
  await visitor.goto('/conta1');
  await visitor.getByRole('button', {name: /^Personalizar/}).first().click();
  await expect(visitor.getByRole('heading', {name: 'Para pedir, confirme o seu WhatsApp'})).toBeVisible();
  await expect(visitor.locator('#phone-form')).toBeHidden();
  await visitor.getByRole('button', {name: 'Mostrar o código'}).click();
  const box = visitor.locator('#direct-proof');
  await expect(box.getByRole('link', {name: 'Abrir o WhatsApp e enviar'})).toHaveAttribute('href', /^https:\/\/wa\.me\/5511900000000\?text=Meu%20c/);
  await checked(visitor, 'shop code 320');
  expect(await writes('+5581900007777', await message(box))).toContain('responda SIM');
  await expect(box.locator('.prova-status')).toHaveText('Mensagem recebida. Agora responda SIM no WhatsApp.');
  await expect(visitor).toHaveURL(/\/conta1$/);
  expect(await writes('+5581900007777', 'SIM')).toContain('Pronto');
  await expect(visitor).toHaveURL(/\/conta1\/a/, {timeout: 15_000});
  await visitor.goto('/conta');
  await expect(visitor.getByRole('navigation', {name: 'Meu Espaço'})).toBeVisible();
  await expect(visitor.locator('#confirm-box')).toBeHidden();

  // A link session: a new one of the same person, which sees one shop until it writes.
  const linked = await open();
  await linked.goto('/painel');
  const link = await linked.evaluate(async () => {
    const call = async (path, body) => (await fetch('/api/v1/shop' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)})).json();
    await call('/auth/login', {email: 'conta2@exemplo.test', password: 'senha-de-teste-e2e'});
    const made = new URL((await call('/links', {phone: '(81) 90000-7777', name: 'Vera'})).url);
    return made.pathname + made.hash;
  });
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '+5581900007777') WHERE phone = '+5581900007777'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '+5581900007777' ON CONFLICT DO NOTHING`);
  await linked.context().clearCookies();
  await linked.goto(link);
  await expect(linked.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
  await linked.goto('/conta');
  await expect(linked.locator('#confirm-box')).toBeVisible();
  await linked.getByRole('button', {name: 'Confirmar pelo WhatsApp'}).click();
  const confirm = linked.locator('#confirm-proof');
  await expect(confirm.locator('.prova-code')).toBeVisible();
  await checked(linked, 'confirm code 320');
  // Somebody else's number releases nothing.
  expect(await writes('+5581911110000', await message(confirm))).toContain('não vale');
  await writes('+5581900007777', await message(confirm));
  await writes('+5581900007777', 'sim');
  await expect(linked.locator('#confirm-box')).toBeHidden({timeout: 15_000});

  // Without the platform's number the shop's code is offered again.
  await admin.getByRole('button', {name: 'Desconectar'}).click();
  await admin.getByRole('button', {name: 'Tocar de novo para desconectar'}).click();
  await expect(admin.getByRole('button', {name: 'Parear número'})).toBeVisible();
  const later = await open();
  await later.goto('/conta1');
  await later.getByRole('button', {name: /^Personalizar/}).first().click();
  await expect(later.locator('#phone')).toBeVisible();
  await expect(later.locator('#direct')).toBeHidden();
  expect(problems).toEqual([]);
});
