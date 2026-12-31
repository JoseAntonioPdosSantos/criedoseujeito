import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOTS = process.env.SHOTS_PAINEL;
const PASSWORD = 'senha-de-teste-e2e';
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const accessible = async (page, include) => {
  const axe = new AxeBuilder({page});
  if (include) axe.include(include);
  const serious = (await axe.analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
};
const shot = async (page, name) => { if (SHOTS) await page.screenshot({path: `${SHOTS}/${name}.png`, fullPage: true}); };

async function admin(page) {
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill(PASSWORD);
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
}
async function owner(page) {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('contrato@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill(PASSWORD);
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#login-form')).toBeHidden();
  await page.goto('/painel/plano');
  await expect(page.locator('#contract-facts')).toBeVisible();
}
async function confirm(page, button) {
  await page.getByRole('button', {name: button}).first().click();
  const dialog = page.locator('#confirm');
  await expect(dialog).toBeVisible();
  // Sem marcar o aceite, nada acontece.
  await dialog.getByRole('button', {name: 'Confirmar'}).click();
  await expect(dialog.locator('#confirm-error')).toContainText('aceite');
  await dialog.getByText('Ler as condições').click();
  await expect(dialog.locator('#confirm-document')).toContainText('minuta');
  await accessible(page, '#confirm');
  await dialog.getByLabel('Li e aceito as condições').check();
  await dialog.getByRole('button', {name: 'Confirmar'}).click();
  await expect(dialog).toBeHidden();
}

test.describe.configure({mode: 'serial'});

test('o administrador publica os planos e libera a contratação', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await admin(page);
  await page.goto('/admin#planos');
  for (const code of ['essential', 'pro', 'business']) {
    const row = page.locator('#plans > li', {hasText: `${code} · versão`});
    await expect(row).toContainText('Em preparação');
    await row.getByRole('button', {name: 'Publicar'}).click();
    await expect(row).toContainText('Em comercialização');
  }
  await page.locator('#plans > li', {hasText: 'pro · versão'}).getByRole('button', {name: 'Preços'}).click();
  const prices = page.getByRole('dialog', {name: 'Ofertas e preços'});
  await expect(prices).toContainText('Anual');
  await accessible(page, 'dialog[open]');
  await shot(page, 'contratos-precos');
  await page.keyboard.press('Escape');

  await page.goto('/admin#contratos');
  await page.getByRole('tab', {name: 'Regras comerciais'}).click();
  const rules = page.locator('#commercial-form');
  await expect(rules).toContainText('MINUTA');
  await expect(rules.getByLabel('A loja pode contratar plano pago pelo painel')).not.toBeChecked();
  await rules.getByLabel('A loja pode contratar plano pago pelo painel').check();
  await rules.getByLabel('Código do plano gratuito de retorno').fill('essential');
  await rules.getByRole('button', {name: 'Salvar regras'}).click();
  await expect(page.locator('#message')).toContainText('salvas');
  expect(problems).toEqual([]);
});

test('a dona aceita, contrata o anual e o pagamento confirmado muda o plano', async ({page, browser}) => {
  await page.setViewportSize({width: 390, height: 844});
  await owner(page);
  await expect(page.locator('#pending')).toContainText('Aceite das condições');
  await confirm(page, 'Ler e aceitar');
  await expect(page.locator('#message')).toContainText('Aceite registrado');
  await expect(page.locator('#acceptances')).toContainText('contrato@exemplo.test');

  await expect(page.locator('#offer-list')).toContainText('Economia de 20%');
  await confirm(page, 'Escolher Pro anual');
  await expect(page.locator('#pending')).toContainText('Cobrança em aberto');
  await expect(page.locator('#pending')).toContainText('R$ 142,90');
  await expect(page.locator('#plan-name')).not.toHaveText('Pro'); // ainda não pago
  await shot(page, 'meu-plano-aguardando');

  const staff = await (await browser.newContext()).newPage();
  await staff.setViewportSize({width: 1024, height: 768});
  await admin(staff);
  await staff.goto('/admin#contratos');
  await staff.getByRole('tab', {name: 'Contratos', exact: true}).click();
  const filter = staff.locator('#contract-filter');
  await filter.getByLabel('Loja ou empresa').fill('Contrato');
  await filter.getByRole('button', {name: 'Filtrar'}).click();
  const row = staff.locator('#contracts-list > li', {hasText: 'Loja do Contrato'});
  await expect(row).toContainText('com aceite');
  await row.getByRole('button', {name: 'Ver contrato'}).click();
  const detail = staff.getByRole('dialog', {name: 'Contrato'});
  await detail.getByRole('button', {name: 'Registrar pagamento'}).click();
  await expect(detail).toContainText('Paga');
  await expect(detail).toContainText('Pro v1');
  await accessible(staff, 'dialog[open]');
  await shot(staff, 'contratos-detalhe');
  await staff.close();

  await page.reload();
  await expect(page.locator('#plan-name')).toHaveText('Pro');
  await expect(page.locator('#contract-facts')).toContainText('Preço protegido até');

  // Cancelar vale no fim do período, e dá para desistir.
  await confirm(page, 'Cancelar assinatura paga');
  await expect(page.locator('#pending')).toContainText('Fim da assinatura paga');
  await expect(page.locator('#plan-name')).toHaveText('Pro');
  await page.getByRole('button', {name: 'Desistir'}).click();
  await expect(page.locator('#message')).toContainText('Nada mudou');
  await expect(page.locator('#notices')).not.toContainText('Recebemos o seu pedido');
});

test('o reajuste é simulado antes e só então programado', async ({page, browser}) => {
  await page.setViewportSize({width: 768, height: 1024});
  await admin(page);
  await page.goto('/admin#contratos');
  await page.getByRole('tab', {name: 'Renovações e reajustes'}).click();
  const form = page.locator('#adjust-form');
  await expect(form.getByLabel('Plano atual')).toContainText('Pro');
  await form.getByLabel('Plano atual').selectOption('pro');
  await form.getByLabel('Percentual ou valor').fill('10');
  await form.getByRole('button', {name: 'Simular'}).click();
  await expect(page.locator('#adjust-summary')).toContainText('1 contrato(s) entram');
  await expect(page.locator('#adjust-effects')).toContainText('Loja do Contrato');
  await expect(page.locator('#adjust-effects')).toContainText('protegido até');
  await accessible(page);
  await shot(page, 'contratos-reajuste');
  await form.getByLabel('Motivo').fill('reajuste de teste');
  await form.getByRole('button', {name: 'Simular'}).click();
  await page.getByRole('button', {name: 'Confirmar e programar'}).click();
  await expect(page.locator('#message')).toContainText('programada');

  // A loja vê a proposta e pode recusá-la: nada muda.
  const shop = await (await browser.newContext()).newPage();
  await shop.setViewportSize({width: 390, height: 844});
  await owner(shop);
  await shop.getByRole('button', {name: 'Recusar proposta'}).click();
  await expect(shop.locator('#message')).toContainText('continuam as mesmas');
  await expect(shop.locator('#plan-price')).toHaveText('R$ 142,90 por ano');
  await shop.close();

  await page.getByRole('tab', {name: 'Grupos e benefícios'}).click();
  await page.locator('#group-form').getByLabel('Nome do grupo').fill('Pioneiras');
  await page.getByRole('button', {name: 'Criar grupo'}).click();
  await expect(page.locator('#groups-list')).toContainText('Pioneiras');
});

for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 640]]) {
  test(`contratos e meu plano sem rolagem lateral em ${width}px`, async ({page, browser}) => {
    await page.setViewportSize({width, height});
    await admin(page);
    await page.goto('/admin#contratos');
    for (const [name, ready] of [['Visão geral', '#commercial-facts li'], ['Contratos', '#contracts-list li'], ['Renovações e reajustes', '#adjust-form'],
      ['Grupos e benefícios', '#groups-list li'], ['Regras comerciais', '#commercial-form']]) {
      await page.getByRole('tab', {name, exact: true}).click();
      await expect(page.locator(ready).first()).toBeVisible();
      expect(await sideways(page), name).toBeLessThanOrEqual(0);
      await accessible(page);
      await shot(page, `contratos-${width}-${name.split(' ')[0]}`);
    }
    const shop = await (await browser.newContext()).newPage();
    await shop.setViewportSize({width, height});
    await owner(shop);
    await expect(shop.locator('#offer-list li').first()).toBeVisible();
    expect(await sideways(shop)).toBeLessThanOrEqual(0);
    await accessible(shop);
    await shot(shop, `meu-plano-${width}`);
    await shop.close();
  });
}
