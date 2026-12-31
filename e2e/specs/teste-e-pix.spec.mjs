// The test link of a private shop, the Pix receipt and what a smaller plan asks first (decision 0055).
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {signUp} from './cadastro-helper.mjs';

const stamp = Date.now().toString(36);
const accessible = async page => expect((await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

async function admin(browser) {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill(process.env.MC_SHOP_PASSWORD);
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
  return page;
}

test('the owner sends a test link, who opens it only looks, and cancelling ends it', async ({page, browser}) => {
  test.setTimeout(120_000);
  page.setDefaultTimeout(15_000);
  await page.setViewportSize({width: 390, height: 844});
  await signUp(page, {shop: `Teste ${stamp}`, email: `teste-${stamp}@exemplo.test`}, {publish: false});
  await page.goto('/painel/simulador');
  await page.getByRole('button', {name: 'Link de teste', exact: true}).click();
  await page.getByRole('button', {name: 'Criar link de teste'}).click();
  await expect(page.locator('#test-url')).toHaveValue(/#teste=/);
  const url = await page.locator('#test-url').inputValue();
  await accessible(page);
  expect(await sideways(page)).toBeLessThanOrEqual(0);

  const friend = await (await browser.newContext({viewport: {width: 320, height: 640}})).newPage();
  await friend.goto(url);
  await expect(friend.locator('#notice')).toContainText('Link de teste');
  await expect(friend).not.toHaveURL(/teste=/); // the secret leaves the address
  await expect(friend.locator('#my-orders')).toBeHidden();
  await accessible(friend);
  expect(await sideways(friend)).toBeLessThanOrEqual(0);

  await page.getByRole('button', {name: 'Cancelar link'}).click();
  await expect(page.locator('#test-status')).toContainText('cancelado');
  await friend.reload();
  await expect(friend.locator('#missing')).toBeVisible();
  await friend.context().close();
});

test('a paid plan is taken with a Pix receipt and the access comes at once', async ({page, browser}) => {
  test.setTimeout(150_000);
  page.setDefaultTimeout(15_000);
  const staff = await admin(browser);
  const current = (await (await staff.request.get('/api/v1/admin/commercial')).json()).settings;
  const save = data => staff.request.put('/api/v1/admin/commercial/settings', {data});
  await staff.request.post('/api/v1/admin/plans/pro/publish');
  await staff.request.post('/api/v1/admin/plans/pro/active', {data: {active: true}});
  expect((await save({...current, paidContracting: true, pixKey: 'pix@exemplo.test', pixHolder: 'Plataforma de Teste'})).ok()).toBeTruthy();
  try {
    await page.setViewportSize({width: 320, height: 640});
    await signUp(page, {shop: `Pix ${stamp}`, email: `pix-${stamp}@exemplo.test`}, {publish: false});
    await page.goto('/painel/plano');
    await page.getByText('Ver a tabela de comparação').click();
    await expect(page.locator('#compare-table')).toContainText('Conexões de WhatsApp');
    expect(await sideways(page)).toBeLessThanOrEqual(0);

    await page.getByRole('button', {name: 'Escolher Pro mensal'}).click();
    await page.getByLabel('Li e aceito as condições').check();
    await page.getByRole('button', {name: 'Confirmar'}).click();
    const pending = page.locator('#pending');
    await expect(pending).toContainText('pix@exemplo.test');
    await accessible(page);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await pending.locator('input[type=file]').setInputFiles({name: 'pix.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\nteste')});
    await pending.getByRole('button', {name: 'Enviar comprovante'}).click();
    await expect(pending).toContainText('já está liberado');
    await expect(page.locator('#plan-name')).toHaveText('Pro');

    await staff.goto('/admin#contratos');
    const row = staff.locator('#receipts-list > li', {hasText: `Pix ${stamp}`});
    await expect(row).toContainText('A conferir');
    const download = staff.waitForEvent('download');
    await row.getByRole('link', {name: 'Baixar comprovante'}).click();
    expect((await download).suggestedFilename()).toMatch(/^comprovante-.*\.pdf$/);
    await accessible(staff);
    await row.getByRole('button', {name: 'Confirmar Pix'}).click();
    await expect(staff.locator('#message')).toContainText('confirmado');
    await expect(row).toHaveCount(0);

    // A smaller plan says first what to adjust, with the way to do it. The rule itself is the server's, tested there.
    await page.route('**/api/v1/shop/contract/quote', route => route.fulfill({json: {kind: 'PLAN', planName: 'Essential',
      todo: ['reduzir os produtos ativos de 5 para 3', 'reduzir as conexões de WhatsApp de 2 para 1']}}));
    await page.reload();
    await page.getByRole('button', {name: 'Cancelar assinatura paga'}).click();
    const adjust = page.locator('#adjust');
    await expect(adjust).toContainText('Antes de passar para o plano Essential');
    await expect(adjust.getByRole('link', {name: 'Resolver'})).toHaveCount(2);
    await accessible(page);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
  } finally {
    await save(current);
    await staff.context().close();
  }
});
