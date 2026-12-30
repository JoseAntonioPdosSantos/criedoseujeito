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

// Com encomendas em andamento a tela oferece esperar ou excluir assumindo o risco. As regras são testadas no
// servidor; aqui a situação é simulada para conferir a tela e o que ela envia.
test('com encomendas pendentes, a dona escolhe esperar ou assume o risco', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await signUp(page, {shop: `Pendente ${stamp}`, email: `pendente-${stamp}@exemplo.test`});
  const state = {name: 'Doces', mode: 'ACTIVE', owner: true, pendingOrders: 2, policy: {graceDays: 30, pendingDays: 60, allowForce: true}};
  let sent;
  await page.route('**/api/v1/shop/lifecycle', route => {
    if (route.request().method() !== 'POST') return route.fulfill({json: state});
    sent = route.request().postDataJSON();
    return route.fulfill({json: {...state, mode: sent.orders === 'wait' ? 'DELETION_PENDING' : 'DELETION_SCHEDULED', since: new Date().toISOString(), eraseOn: '2027-03-01T12:00:00Z'}});
  });
  await page.goto('/painel/situacao');
  await expect(page.locator('#delete-pending')).toContainText('não será excluída agora');
  await page.getByLabel('Escreva o nome da loja').fill('Doces');
  await page.getByLabel('Sua senha').fill('uma-senha-bem-longa-7');
  const submit = page.getByRole('button', {name: 'Excluir a loja'});
  await submit.click();
  await expect(page.locator('#delete-message')).toHaveText('Escolha o que fazer com as encomendas em andamento.');
  await page.getByRole('radio', {name: 'Excluir mesmo com encomendas em andamento'}).check();
  await submit.click();
  await expect(page.locator('#delete-message')).toHaveText('Confirme que você assume o risco.');
  expect(sent).toBeUndefined();
  expect(await serious(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.locator('#delete-card').scrollIntoViewIfNeeded();
  await shot(page, 'pendencias-390');

  await page.getByRole('radio', {name: 'Excluir quando elas forem resolvidas'}).check();
  await expect(page.locator('#risk')).toBeHidden();
  await submit.click();
  await expect(page.locator('.faixa-loja')).toContainText('não será excluída enquanto houver 2 encomendas');
  expect(sent).toMatchObject({action: 'delete', orders: 'wait', acceptRisk: false});
  // Quem espera ainda pode decidir excluir assim mesmo.
  await expect(page.getByRole('radio', {name: 'Excluir quando elas forem resolvidas'})).toBeHidden();
  await page.getByRole('radio', {name: 'Excluir mesmo com encomendas em andamento'}).check();
  await page.getByLabel(/assumo o risco/).check();
  await page.getByLabel('Escreva o nome da loja').fill('Doces');
  await page.getByLabel('Sua senha').fill('uma-senha-bem-longa-7');
  await submit.click();
  await expect(page.locator('#now-title')).toHaveText('Exclusão agendada');
  expect(sent).toMatchObject({orders: 'force', acceptRisk: true});
});

test('a administração define os prazos de exclusão', async ({page}) => {
  await page.goto('/admin');
  await page.locator('#login-form').getByLabel('E-mail').fill('chefe@exemplo.test');
  await page.locator('#login-form').getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
  await page.goto('/admin#exclusao');
  const form = page.locator('#deletion-form');
  const grace = form.getByLabel(/Prazo para desistir/), pending = form.getByLabel(/Prazo máximo/);
  await expect(grace).toHaveValue('30');
  await expect(pending).toHaveValue('60');
  await pending.fill('45');
  await form.getByRole('button', {name: 'Salvar prazos'}).click();
  await expect(page.locator('#deletion-note')).toHaveText('Prazos salvos.');
  await page.reload();
  await expect(pending).toHaveValue('45');
  expect(await serious(page)).toEqual([]);
  await form.scrollIntoViewIfNeeded();
  await shot(page, 'admin-prazos');
  await pending.fill('60');
  await form.getByRole('button', {name: 'Salvar prazos'}).click();
  await expect(page.locator('#deletion-note')).toHaveText('Prazos salvos.');
});
