import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';

// Os planos configuráveis no admin e o que a dona lê (decisão 0065), no celular. Com SHOTS_PLANOS, grava as telas.
const SHOTS = process.env.SHOTS_PLANOS;
const PASSWORD = 'senha-de-teste-e2e';
const SUGGESTED = ['sugestao-entrada', 'sugestao-loja', 'sugestao-operacao'];

const shot = async (page, name) => {
  if (!SHOTS) return;
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({path: `${SHOTS}/${name}.png`, fullPage: true});
};
const clean = async page => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'rolagem lateral').toBeLessThanOrEqual(0);
  const serious = (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
};
const call = (page, method, path, body) => page.evaluate(async ([method, path, body]) => {
  const res = await fetch('/api/v1/admin' + path, {method, headers: body ? {'Content-Type': 'application/json'} : {}, body: body && JSON.stringify(body)});
  return {status: res.status, body: res.status === 204 ? null : await res.json()};
}, [method, path, body]);

async function admin(page) {
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill(PASSWORD);
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
}

test('o admin configura os planos e a dona entende o que cada um resolve', async ({page, browser}) => {
  await page.setViewportSize({width: 390, height: 844});
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await admin(page);
  await page.goto('/admin#planos');
  const row = code => page.locator('#plans > li', {hasText: `${code} · versão`});
  await expect(row('sugestao-loja')).toContainText('recomendado');
  await expect(page.locator('#extras-form').getByLabel('Oferta ligada')).not.toBeChecked();
  await expect(page.locator('#economics-result')).toContainText('falta:');

  // Preço e limite mudam pela tela, e o histórico diz o que mudou.
  await row('sugestao-loja').getByRole('button', {name: 'Editar'}).click();
  const form = page.locator('#plan-form');
  await form.getByLabel('Usuários da loja').fill('4');
  await form.getByLabel('Valor mensal (R$)').fill('69,90');
  await form.getByRole('button', {name: 'Salvar'}).click();
  await expect(page.locator('#message')).toContainText('Plano salvo');
  await expect(row('sugestao-loja')).toContainText('Usuários: 4');
  await expect(page.locator('#plan-history')).toContainText('Nova versão · sugestao-loja');
  await page.locator('#plan-history summary', {hasText: 'Nova versão · sugestao-loja'}).first().click();
  await expect(page.locator('#plan-history')).toContainText('priceCents: 5990 → 6990');
  await clean(page);
  await shot(page, 'depois-admin-planos');

  // Publicados só neste banco de teste, para ver o que a dona veria.
  const shops = await call(page, 'GET', '/shops?q=aparelhos');
  const shop = shops.body.shops[0].id;
  const rules = (await call(page, 'GET', '/commercial')).body.settings;
  const today = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Sao_Paulo'});
  const subscribe = planCode => call(page, 'PUT', `/shops/${shop}/subscription`, {planCode, priceCents: 0, state: 'PAGA', periodEnd: today, graceDays: 7});
  try {
    for (const code of SUGGESTED) expect((await call(page, 'POST', `/plans/${code}/publish`)).status).toBeLessThan(300);
    expect((await call(page, 'PUT', '/commercial/settings', {...rules, freePlan: 'sugestao-entrada', paidContracting: true})).status).toBeLessThan(300);
    expect((await subscribe('sugestao-entrada')).status).toBeLessThan(300);

    const owner = await (await browser.newContext()).newPage();
    owner.on('pageerror', e => problems.push(e.message));
    await owner.setViewportSize({width: 390, height: 844});
    await owner.goto('/painel');
    await owner.getByLabel('E-mail').fill('aparelhos@exemplo.test');
    await owner.getByLabel('Senha', {exact: true}).fill(PASSWORD);
    await owner.getByRole('button', {name: 'Entrar'}).click();
    await expect(owner.locator('#login-form')).toBeHidden();
    await owner.goto('/painel/plano');
    await expect(owner.locator('#plan-name')).toHaveText('Entrada');
    await expect(owner.locator('#ceiling')).toContainText('continuam entrando');
    await expect(owner.locator('#ceiling')).toContainText('renova em');
    const store = owner.locator('#offer-list > li', {hasText: 'Recomendado'});
    await expect(store).toContainText('R$ 69,90 por mês');
    await expect(store).toContainText('Encomendas sem limite.');
    await expect(store).toContainText('Simulação de preço e metas.');
    await expect(owner.locator('#offer-list button.primary')).toHaveCount(1);
    for (const absent of ['Categorias', 'MCP', 'Suporte prioritário', 'Automações']) await expect(owner.locator('#offers')).not.toContainText(absent);
    await owner.getByText('Ver a tabela de comparação').click();
    await clean(owner);
    await shot(owner, 'depois-painel-meu-plano');

    // A troca mostra o antes e o depois e espera o aceite.
    await owner.getByRole('button', {name: 'Escolher Loja mensal'}).click();
    await expect(owner.locator('#confirm-summary')).toContainText('Encomendas por mês: hoje 20, depois sem limite.');
    await shot(owner, 'depois-painel-troca');
    await owner.locator('#confirm-cancel').click();

    await owner.goto('/painel/relatorio');
    await expect(owner.locator('#report')).toContainText('sem você digitar preço');
    await expect(owner.locator('#report')).toContainText('não mostramos número');
    await owner.getByLabel(/Quantos minutos/).fill('8');
    await owner.getByRole('button', {name: 'Calcular'}).click();
    await expect(owner.locator('#report')).toContainText('Tempo poupado estimado');
    await clean(owner);
    await shot(owner, 'depois-painel-relatorio');
    await owner.close();
  } finally {
    await subscribe('inicial');
    await call(page, 'PUT', '/commercial/settings', rules);
    for (const code of SUGGESTED) await call(page, 'POST', `/plans/${code}/active`, {active: false});
  }
  expect(problems).toEqual([]);
});
