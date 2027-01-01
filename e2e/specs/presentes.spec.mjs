// Gifts and declared allergies (decision 0058). They are off by default: the first test shows that with the suite's
// own programs nothing of them appears. The others run a second set of the same programs with them on.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync, spawn} from 'node:child_process';
import {mkdirSync, openSync} from 'node:fs';
import {resolve} from 'node:path';

const password = 'senha-de-teste-e2e';
const ON = 'http://127.0.0.1:8097';
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);

let programs = [];
test.beforeAll(async () => {
  const work = resolve('.server');
  mkdirSync(`${work}/run-gifts`, {recursive: true});
  const env = {...process.env, MC_FEATURE_GIFTS: 'on', MC_FEATURE_HEALTH: 'on', MC_ADDR: '127.0.0.1:8097', MC_PUBLIC_URL: ON, MC_RUN_DIR: `${work}/run-gifts`};
  programs = ['usuario', 'loja', 'painel', 'admin', 'proxy'].map(name => {
    const log = openSync(`${work}/${name}-gifts.log`, 'w');
    return spawn(`${work}/bin/${name}`, [], {env, stdio: ['ignore', log, log]});
  });
  await expect.poll(async () => (await fetch(`${ON}/readyz`).catch(() => null))?.status, {timeout: 20_000}).toBe(204);
});
// Only what this spec started.
test.afterAll(() => { for (const p of programs) p.kill(); });

async function api(page, path, body, method = 'POST') {
  return page.evaluate(async ({path, body, method}) => {
    const res = await fetch('/api/v1/shop' + path, {method, headers: {'Content-Type': 'application/json'}, body: body && JSON.stringify(body)});
    if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
    return res.status === 204 ? null : res.json();
  }, {path, body, method});
}

// The shop's menu reviewed, with peanut in one filling, and its agenda open.
async function prepareShop(page) {
  await page.goto('/painel');
  await api(page, '/auth/login', {email: 'presente@exemplo.test', password});
  const {draft} = await api(page, '/catalog', undefined, 'GET');
  for (const type of draft.document.productTypes) {
    for (const attribute of type.attributes) {
      for (const option of attribute.options) {
        option.allergensReviewed = true;
        option.contains = option.id === 'ninho' ? ['amendoim'] : [];
        option.mayContain = [];
      }
    }
  }
  const saved = await api(page, '/catalog', {revision: draft.revision, document: draft.document}, 'PUT');
  if (saved.unpublished) await api(page, '/catalog/publish', {revision: saved.draft.revision});
  await api(page, '/schedule', {capacity: [9, 9, 9, 9, 9, 9, 9], windows: ['09:00-12:00'], horizonDays: 30, holdHours: 48}, 'PUT');
}

// A person with a verified link in the shop and an account with a password. The hash is the one of a shop's user,
// which is bound to its id, so the account takes that id.
async function person(page, phone, name, email, staff) {
  await api(page, '/links', {phone, name});
  const digits = '+55' + phone.replace(/\D/g, '');
  sql(`INSERT INTO customer_account (id, phone, name, email, password_hash, email_verified_at)
    SELECT id, '${digits}', '${name}', '${email}', password_hash, now() FROM app_user WHERE email = '${staff}'`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '${digits}') WHERE phone = '${digits}'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '${digits}'`);
}

async function enter(page, email) {
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill(password);
  await page.getByRole('button', {name: 'Entrar', exact: true}).click();
  await expect(page.getByRole('navigation', {name: 'Meu Espaço'})).toBeVisible();
}

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/presente-${what.replace(/ /g, '-')}.png`, fullPage: true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}

test('off by default: no section, no question, no field and no route', async ({page}) => {
  await prepareShop(page);
  await person(page, '(81) 90000-7001', 'Olga', 'olga@exemplo.test', 'conta1@exemplo.test');
  await page.context().clearCookies();
  const asked = [];
  page.on('request', r => { if (/\/(gifts|health)\b/.test(new URL(r.url()).pathname) && !r.url().endsWith('/healthz')) asked.push(r.url()); });

  await page.goto('/conta#convite=qualquer');
  await enter(page, 'olga@exemplo.test');
  await expect(page.getByRole('link', {name: /Surpresas|Alergias/})).toHaveCount(0);
  await expect(page.getByText(/surpresa|alergia/i)).toHaveCount(0);
  await page.getByRole('navigation', {name: 'Meu Espaço'}).getByRole('link', {name: 'Minhas lojas'}).click();
  await page.getByRole('button', {name: 'Abrir loja Ateliê do Presente'}).click();
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
  await expect(page.getByText('Para quem é?')).toHaveCount(0);
  expect(asked).toEqual([]);
  for (const path of ['/api/v1/account/gifts', '/api/v1/account/health', '/api/v1/public/gifts']) {
    expect((await page.request.get(path)).status(), path).toBe(404);
  }
});

test.describe('switched on', () => {
  test.use({baseURL: ON});

  test('consent, allergies, invitation, a present and the shop confirming it', async ({page, browser}) => {
    test.setTimeout(180_000);
    const problems = [];
    page.on('pageerror', e => problems.push(e.message));
    await prepareShop(page);
    await person(page, '(81) 90000-7002', 'Ana', 'ana-presente@exemplo.test', 'conta2@exemplo.test');
    await person(page, '(81) 90000-7003', 'Bia', 'bia-presente@exemplo.test', 'mosaico@exemplo.test');
    const owner = await browser.newContext({baseURL: ON, viewport: {width: 390, height: 844}});
    const shop = await owner.newPage();
    await shop.goto('/painel');
    await api(shop, '/auth/login', {email: 'presente@exemplo.test', password});
    await page.context().clearCookies();
    await page.setViewportSize({width: 320, height: 700});

    // Ana: nothing is chosen for her; "not now" is as easy as yes.
    await page.goto('/conta');
    await enter(page, 'ana-presente@exemplo.test');
    await expect(page.getByRole('heading', {name: 'Uma surpresa do seu jeito'})).toBeVisible();
    await checked(page, 'invitation card 320');
    await page.getByRole('button', {name: 'Configurar surpresas'}).click();
    await expect(page.getByRole('heading', {name: 'Surpresas', exact: true})).toBeVisible();
    await expect(page.locator('#gift-body .consent-state')).toHaveText(['Não autorizado.']);
    await page.getByRole('button', {name: 'Autorizar: Receber surpresas'}).click();
    await expect(page.getByRole('button', {name: 'Retirar autorização: Receber surpresas'})).toBeVisible();

    const nav = page.getByRole('navigation', {name: 'Meu Espaço'});
    await nav.getByRole('link', {name: 'Alergias'}).click();
    await expect(page.locator('#health-form')).toHaveCount(0); // nothing is asked before the consent
    await page.getByRole('button', {name: /^Autorizar: Usar minhas alergias/}).click();
    await expect(page.locator('#health-form input:checked')).toHaveCount(0);
    await page.getByRole('checkbox', {name: 'Amendoim'}).check();
    await page.getByRole('button', {name: 'Salvar alergias'}).click();
    await expect(page.getByText('Salvo.')).toBeVisible();
    await checked(page, 'allergies 320');

    await nav.getByRole('link', {name: 'Surpresas'}).click();
    await page.getByRole('button', {name: 'Autorizar: Usar minhas alergias em presentes'}).click();
    await expect(page.getByRole('button', {name: 'Retirar autorização: Usar minhas alergias em presentes'})).toBeVisible();
    await page.getByLabel('Para quem é o convite (só você vê)').fill('Bia');
    await page.getByRole('button', {name: 'Criar convite'}).click();
    const link = await page.locator('#invite-link').inputValue();
    expect(link).toMatch(/\/conta#convite=[\w-]{43}$/);
    await checked(page, 'gifts 320');

    // Bia accepts, on another device.
    const other = await browser.newContext({baseURL: ON, viewport: {width: 320, height: 700}, timezoneId: 'America/Sao_Paulo'});
    const bia = await other.newPage();
    bia.on('pageerror', e => problems.push(e.message));
    await bia.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
    await bia.goto(link.slice(ON.length));
    await enter(bia, 'bia-presente@exemplo.test');
    expect(bia.url()).not.toContain('convite=');
    await bia.getByRole('button', {name: 'Aceitar convite'}).click();
    await expect(bia.getByText('Convite aceito.')).toBeVisible();
    await expect(bia.locator('#gift-body')).toContainText('Ana');
    expect(await bia.locator('#gift-body').textContent()).not.toMatch(/amendoim/i);

    // The same builder, for Ana: the filling with peanut is not there, and nothing says why.
    await bia.getByRole('navigation', {name: 'Meu Espaço'}).getByRole('link', {name: 'Minhas lojas'}).click();
    await bia.getByRole('button', {name: 'Abrir loja Ateliê do Presente'}).click();
    await expect(bia.getByRole('group', {name: 'Para quem é?'})).toBeVisible();
    await expect(bia.getByRole('radio', {name: 'Para mim', exact: true})).toBeChecked();
    await bia.getByRole('radio', {name: 'Para Ana'}).check();
    await expect(bia.getByRole('radio', {name: 'Para Ana'})).toBeChecked();
    await expect(bia.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
    const radio = name => bia.getByRole('radio', {name});
    const step = name => bia.locator('#steps').getByRole('button', {name});
    await radio(/^1 andar/).check();
    await bia.locator('#weight-more').click();
    await bia.locator('#weight-more').click();
    await radio('Redondo').check();
    await step(/Montagem/).click();
    await bia.getByRole('radio', {name: /Chocolate/}).check();
    await step(/Montagem/).click();
    await expect(bia.getByRole('checkbox', {name: /Brigadeiro/})).toBeVisible();
    await expect(bia.getByRole('checkbox', {name: /Ninho/})).toHaveCount(0);
    await bia.getByRole('checkbox', {name: /Brigadeiro/}).check();
    await checked(bia, 'builder for someone 320');
    for (const name of [/Chantilly/, /Liso/]) {
      await step(/Montagem/).click();
      await radio(name).check();
    }
    await step(/Data/).click();
    await bia.locator('.day input:enabled').first().check();
    await radio('09:00 às 12:00').check();
    await step(/Revisão/).click();
    expect(await bia.locator('body').textContent()).not.toMatch(/alérgic[ao] a|amendoim/i);
    await bia.getByRole('checkbox', {name: /Li o resumo/}).check();
    await bia.getByRole('button', {name: 'Enviar pedido'}).click();
    await expect(bia.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
    const protocol = await bia.locator('.protocol').textContent();

    // The shop is told it is a present and has to check it; it learns nothing about Ana.
    await shop.goto('/painel/pedidos');
    const order = shop.locator('fieldset.order', {hasText: protocol});
    await expect(order).toContainText('Este pedido é um presente.');
    expect(await order.textContent()).not.toMatch(/amendoim|Ana/);
    await order.getByRole('button', {name: 'Confirmar'}).click();
    await expect(shop.locator('#message')).toContainText('Marque que você conferiu');
    await order.getByRole('checkbox', {name: /Conferi a composição/}).check();
    await order.getByRole('button', {name: 'Confirmar'}).click();
    await expect(order).toContainText('Confirmado');

    // The shop changes its menu: the confirmed present is held until a person looks again.
    const {draft} = await api(shop, '/catalog', undefined, 'GET');
    draft.document.productTypes[0].summary = `Receita nova ${Date.now()}`;
    const changed = await api(shop, '/catalog', {revision: draft.revision, document: draft.document}, 'PUT');
    await api(shop, '/catalog/publish', {revision: changed.draft.revision});
    await shop.reload();
    await expect(order.locator('.gift-alert')).toContainText('Presente retido');
    await expect(order.getByRole('button', {name: 'Marcar como entregue'})).toHaveCount(0);
    expect(await order.textContent()).not.toMatch(/amendoim|Ana/);
    await checked(shop, 'held present 390');
    await order.getByRole('button', {name: 'Registrar nova conferência'}).click();
    await expect(shop.locator('#message')).toContainText('Marque que você conferiu');
    await order.getByRole('checkbox', {name: /Reconferi/}).check();
    await order.getByRole('button', {name: 'Registrar nova conferência'}).click();
    await expect(order.locator('.gift-alert')).toHaveCount(0);
    await expect(order.getByRole('button', {name: 'Marcar como entregue'})).toBeVisible();

    // Ana blocks Bia: the permission stops at once on Bia's side, and the order is held again.
    await page.reload();
    await page.getByRole('button', {name: 'Bloquear: Bia'}).click();
    await expect(page.getByText('Ninguém.', {exact: true})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Desbloquear: Bia'})).toBeVisible();
    await checked(page, 'blocked 320');
    await shop.reload();
    await expect(order.locator('.gift-alert')).toBeVisible();
    await bia.reload();
    await expect(bia.getByText('A personalização não está mais disponível.', {exact: false})).toBeVisible();
    await expect(bia.getByRole('radio', {name: 'Para Ana'})).toHaveCount(0);

    expect(problems).toEqual([]);
    await other.close();
    await owner.close();
  });
});
