// O painel administrativo: cada área tem endereço, menu e tela própria, no computador e no celular.
import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';

const SHOTS = process.env.SHOTS_PAINEL;
const AREAS = [
  ['/admin', 'visao', 'Visão geral'], ['/admin', 'empresas', 'Empresas'], ['/admin', 'cobranca', 'Cobrança e vendas'],
  ['/admin/confianca', 'overview', 'Central de confiança e segurança'], ['/admin/confianca', 'cases', 'Casos e análises'], ['/admin/confianca', 'shops', 'Lojas e risco'],
  ['/admin/confianca', 'people', 'Pessoas, empresas e franquias'], ['/admin/confianca', 'simulator', 'Simulador de risco'], ['/admin/confianca', 'policy', 'Regras'], ['/admin/confianca', 'audit', 'Auditoria'],
  ['/admin', 'planos', 'Planos'], ['/admin', 'contratos', 'Contratos'], ['/admin', 'temas', 'Temas de identidade'], ['/admin', 'biblioteca', 'Biblioteca de modelos'],
  ['/admin', 'configuracoes', 'Configurações gerais'], ['/admin', 'exclusao', 'Política de exclusão'],
];

async function enter(page) {
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
}
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [width, height] of [[1440, 900], [390, 844], [320, 640], [360, 740], [768, 1024], [1024, 768], [1280, 800], [1920, 1080]]) {
  test(`todas as áreas abrem pelo endereço, sem rolagem lateral, em ${width}px`, async ({page}) => {
    const problems = [];
    page.on('pageerror', e => problems.push(e.message));
    page.on('console', m => { if (/Content Security Policy/.test(m.text())) problems.push(m.text()); });
    await page.setViewportSize({width, height});
    await enter(page);
    const pending = new Set();
    page.on('request', r => pending.add(r.url()));
    for (const e of ['requestfinished', 'requestfailed']) page.on(e, r => pending.delete(r.url()));
    for (const [path, key, title] of AREAS) {
      await page.goto(`${path}#${key}`);
      await expect(page.getByRole('heading', {level: 1, name: title}), key).toBeVisible();
      await expect(page.locator('h1:visible'), key).toHaveCount(1);
      await expect(page.locator('#adm-side [aria-current=page]'), key).toHaveCount(1);
      // O estado 'networkidle' não se repete quando só muda o # do endereço: conta-se o que está em andamento.
      await expect.poll(() => pending.size, {message: `${key}: requisições em andamento`}).toBe(0);
      expect(await sideways(page), key).toBeLessThanOrEqual(0);
      if (width === 1440 || width === 390) {
        const serious = (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
        expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`), key).toEqual([]);
        if (SHOTS) await page.screenshot({path: `${SHOTS}/${key}-${width}.png`, fullPage: true});
      }
    }
    expect(problems).toEqual([]);
  });
}

test('o menu do celular abre, fecha com Escape e ao escolher; voltar do navegador funciona', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await enter(page);
  const menu = page.getByRole('button', {name: 'Menu'});
  const side = page.locator('#adm-side');
  await expect(side).toBeHidden();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(side.locator('[aria-current=page]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(side).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await side.getByRole('link', {name: 'Planos'}).click();
  await expect(side).toBeHidden();
  await expect(page.getByRole('heading', {level: 1, name: 'Planos'})).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', {level: 1, name: 'Visão geral'})).toBeVisible();
  // Sair pela central volta à tela de acesso.
  await page.goto('/admin/confianca#audit');
  await menu.click();
  await page.getByRole('button', {name: 'Sair'}).click();
  await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
});

test('o editor de modelos tem seis partes e mostra o campo que o navegador recusar', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await enter(page);
  await page.goto('/admin#biblioteca');
  await page.locator('#templates .shop', {hasText: 'Bolo Confeitado'}).getByRole('button', {name: 'Editar'}).click();
  const form = page.locator('#template-form');
  const parts = {'Identidade': '[name=key]', 'O produto': '#template-editor [data-part=produto]', 'Grupos': '#template-editor [data-part=grupos]',
    'Etapas e opções': '#template-editor [data-part=etapas] >> nth=-1', 'Montagem e regras': '#template-editor [data-part=montagem] >> nth=0', 'Prévia e JSON': '#template-editor [data-part=previa]'};
  for (const [name, selector] of Object.entries(parts)) {
    await form.getByRole('tab', {name}).click();
    await expect(form.locator(selector).first(), name).toBeVisible();
    if (SHOTS) await page.screenshot({path: `${SHOTS}/editor-${Object.keys(parts).indexOf(name)}.png`});
  }
  await form.getByRole('tab', {name: 'Identidade'}).click();
  await form.locator('[name=name]').fill('');
  await form.getByRole('tab', {name: 'Prévia e JSON'}).click();
  await form.getByRole('button', {name: 'Salvar nova versão'}).click();
  await expect(form.getByRole('tab', {name: 'Identidade'})).toHaveAttribute('aria-selected', 'true');
});

test('cadastro, detalhes e edições abrem em janelas que prendem o foco, fecham com Escape e devolvem o foco', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await enter(page);
  const cases = [['empresas', 'Cadastrar empresa', 'Cadastrar uma empresa'], ['planos', 'Novo plano', 'Plano'], ['temas', 'Novo tema', 'Tema de identidade'], ['biblioteca', 'Novo segmento', 'Segmento de modelos']];
  for (const [area, button, title] of cases) {
    await page.goto(`/admin#${area}`);
    const trigger = page.locator(`section[data-view~="${area}"]`).getByRole('button', {name: button}).first();
    await trigger.click();
    const window = page.getByRole('dialog', {name: title});
    await expect(window, area).toBeVisible();
    expect(await sideways(page), area).toBeLessThanOrEqual(0);
    const serious = (await new AxeBuilder({page}).include('dialog[open]').analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
    expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`), area).toEqual([]);
    if (SHOTS) await page.screenshot({path: `${SHOTS}/janela-${area}.png`});
    await page.keyboard.press('Escape');
    await expect(window, area).toBeHidden();
    await expect(trigger, area).toBeFocused();
  }
  // Os detalhes de uma empresa, e mudar de área fecha a janela.
  await page.goto('/admin#cobranca');
  const row = page.locator('#shops > .shop').first();
  await row.getByRole('button', {name: 'Cobrança e vendas'}).click();
  await expect(row.getByRole('dialog')).toBeVisible();
  await expect(row.getByRole('button', {name: 'Salvar assinatura'})).toBeVisible();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  if (SHOTS) await page.screenshot({path: `${SHOTS}/janela-cobranca.png`});
  await page.goBack();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('a biblioteca filtra por nome e segmento sem perder os modelos', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await enter(page);
  await page.goto('/admin#biblioteca');
  const models = page.locator('#templates li.shop:visible');
  await expect(models.first()).toBeVisible();
  const total = await models.count();
  await page.getByLabel('Buscar modelo').fill('casamento');
  await expect(models).toHaveCount(1);
  await page.getByLabel('Buscar modelo').fill('');
  await expect(models).toHaveCount(total);
});

test('remover uma empresa pede motivo, nome e senha; de imediato, só suspensa e com aceite', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await enter(page);
  const stamp = Date.now().toString(36);
  const name = `Engano ${stamp}`;
  await page.goto('/admin#empresas');
  await page.getByRole('button', {name: 'Cadastrar empresa'}).click();
  const create = page.locator('#create-form');
  await create.getByLabel('Nome da loja').fill(name);
  await create.getByLabel('E-mail').fill(`engano-${stamp}@exemplo.test`);
  await create.getByRole('button', {name: 'Cadastrar'}).click();
  await page.getByRole('button', {name: 'Fechar janela'}).click();
  await page.locator('#q').fill(`engano-${stamp}`);
  await expect(page.locator('#shops > .shop')).toHaveCount(1);
  const row = page.locator('#shops > .shop', {hasText: name});

  await row.getByRole('button', {name: 'Remover'}).click();
  const window = page.getByRole('dialog', {name: `Remover ${name}`});
  await expect(window.getByLabel(/Imediatamente/)).toBeDisabled(); // ainda não suspensa
  await window.getByLabel('Motivo (fica na auditoria)').fill('criada por engano');
  await window.getByLabel(/Escreva o nome da loja/).fill(name);
  await window.getByLabel('Sua senha').fill('senha-errada-1x');
  await window.getByRole('button', {name: 'Agendar remoção'}).click();
  await expect(window.getByRole('alert')).toContainText('A senha não confere');
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  const serious = (await new AxeBuilder({page}).include('dialog[open]').analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  if (SHOTS) await page.screenshot({path: `${SHOTS}/janela-remover.png`});
  await window.getByLabel('Sua senha').fill('senha-de-teste-e2e');
  await window.getByRole('button', {name: 'Agendar remoção'}).click();
  await expect(page.locator('#message')).toContainText('remoção agendada');
  await expect(row).toContainText('Remoção a partir de');
  await row.getByRole('button', {name: 'Cancelar remoção'}).click();
  await expect(row).not.toContainText('Remoção a partir de');

  // Caso extremo: suspende e remove de imediato.
  await row.getByRole('button', {name: 'Suspender'}).click();
  await row.getByRole('button', {name: 'Confirmar: suspender'}).click();
  await expect(row).toContainText('Suspensa');
  await row.getByRole('button', {name: 'Remover'}).click();
  await window.getByLabel(/Imediatamente/).check();
  await window.getByLabel('Motivo (fica na auditoria)').fill('criada por engano');
  await window.getByLabel(/Escreva o nome da loja/).fill(name);
  await window.getByLabel('Sua senha').fill('senha-de-teste-e2e');
  await window.getByLabel(/Sei que os dados/).check();
  await window.getByRole('button', {name: 'Remover agora, sem volta'}).click();
  await expect(page.locator('#message')).toContainText('até um minuto');
});

test('cadastrar um plano a partir de um modelo, escolher o das lojas novas e voltar', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await enter(page);
  const code = `ess-${Date.now().toString(36)}`;
  await page.goto('/admin#planos');
  await page.getByRole('button', {name: 'Novo plano'}).click();
  const form = page.locator('#plan-form');
  await form.getByLabel('Começar a partir de').selectOption('essential');
  await expect(form.getByLabel('Pedidos por mês')).toHaveValue('30');
  await expect(form.getByLabel('Custo e margem por produto')).not.toBeChecked();
  await form.getByLabel(/^Código/).fill(code);
  await form.getByLabel('Nome', {exact: true}).fill(code);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  const serious = (await new AxeBuilder({page}).include('dialog[open]').analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(serious.map(v => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  if (SHOTS) await page.screenshot({path: `${SHOTS}/janela-plano.png`});
  await form.getByRole('button', {name: 'Salvar'}).click();
  const row = page.locator('#plans > li', {hasText: code});
  await expect(row).toContainText('Grátis');
  await expect(row).toContainText('Pedidos/mês: 30');
  await row.getByRole('button', {name: 'Usar nas lojas novas'}).click();
  await expect(row).toContainText('plano das lojas novas');
  await expect(row.getByRole('button', {name: 'Fechar a novos'})).toHaveCount(0);
  if (SHOTS) await page.screenshot({path: `${SHOTS}/planos.png`, fullPage: true});
  // Os outros testes esperam o plano inicial nas lojas novas.
  await page.locator('#plans > li', {hasText: 'inicial ·'}).getByRole('button', {name: 'Usar nas lojas novas'}).click();
  await expect(row).not.toContainText('plano das lojas novas');
});
