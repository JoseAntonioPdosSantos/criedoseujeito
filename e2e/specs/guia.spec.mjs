// The shop's guide and its curation (decision 0059). Off by default: the first test shows that with the suite's own
// programs nothing of it appears. The others run a second set of the same programs with it on. What is published
// here is synthetic, marked [TESTE], in a database that is dropped at the end.
import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync, spawn, spawnSync} from 'node:child_process';
import {mkdirSync, openSync} from 'node:fs';
import {resolve} from 'node:path';
import {openMenu, closeMenu} from './menu-helper.mjs';

const password = 'senha-de-teste-e2e';
const ON = 'http://127.0.0.1:8096';

let programs = [];
test.beforeAll(async () => {
  const work = resolve('.server');
  mkdirSync(`${work}/run-guide`, {recursive: true});
  const env = {...process.env, MC_FEATURE_GUIDE: 'on', MC_ADDR: '127.0.0.1:8096', MC_PUBLIC_URL: ON, MC_RUN_DIR: `${work}/run-guide`};
  programs = ['usuario', 'loja', 'painel', 'admin', 'proxy'].map(name => {
    const log = openSync(`${work}/${name}-guide.log`, 'w');
    return spawn(`${work}/bin/${name}`, [], {env, stdio: ['ignore', log, log]});
  });
  for (const who of ['autora', 'tecnica', 'publicadora']) {
    execFileSync(`${work}/bin/ferramentas`, ['create-admin', '-email', `${who}@exemplo.test`], {env: {...process.env, MC_ADMIN_PASSWORD: password}});
  }
  await expect.poll(async () => (await fetch(`${ON}/readyz`).catch(() => null))?.status, {timeout: 20_000}).toBe(204);
});
// Only what this spec started.
test.afterAll(() => { for (const p of programs) p.kill(); });

async function shopLogin(page) {
  await page.goto('/painel');
  const status = await page.evaluate(async password => (await fetch('/api/v1/shop/auth/login', {method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email: 'guia@exemplo.test', password})})).status, password);
  expect(status).toBe(200);
}

async function adminAs(page, who) {
  await page.context().clearCookies();
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill(`${who}@exemplo.test`);
  await login.getByLabel('Senha', {exact: true}).fill(password);
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();
  await page.goto('/admin/guia');
  await expect(page.getByRole('heading', {name: 'Curadoria do Guia'})).toBeVisible();
}

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/guia-${what.replace(/ /g, '-')}.png`, fullPage: true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}

test('off by default: no menu entry, no page, no card and no route', async ({page}) => {
  await shopLogin(page);
  const asked = [];
  page.on('request', r => { if (/guia|guide/.test(new URL(r.url()).pathname)) asked.push(r.url()); });
  for (const path of ['/painel/pedidos', '/painel/catalogo', '/painel/custos']) {
    await page.goto(path);
    await openMenu(page);
    await expect(page.getByRole('link', {name: 'Meu plano'})).toBeVisible();
    await expect(page.getByRole('link', {name: 'Guia da Loja'})).toHaveCount(0);
    await expect(page.getByText('Desenvolvimento do negócio')).toHaveCount(0);
    await closeMenu(page);
    await expect(page.locator('.guia-context')).toHaveCount(0);
  }
  expect(asked).toEqual([]);
  // A page that is off is an address with nothing behind it: whoever is signed in ends at the first screen.
  await page.goto('/painel/guia');
  await expect(page).toHaveURL(/\/painel(#.*)?$/);
  await page.goto('/painel');
  expect(await page.evaluate(async () => (await fetch('/api/v1/shop/guide')).status)).toBe(404);
  await page.context().clearCookies();
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill(password);
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();
  await expect(page.getByRole('link', {name: 'Curadoria do Guia'})).toHaveCount(0);
  await page.goto('/admin/guia');
  await expect(page).toHaveURL(/\/admin(#.*)?$/);
});

test.describe('with the guide on', () => {
  test.use({baseURL: ON});
  test.describe.configure({mode: 'serial'});

  test('three people write, review and publish', async ({page}) => {
    await page.setViewportSize({width: 320, height: 800});
    await adminAs(page, 'chefe');
    for (const [who, role] of [['autora', 'Autor'], ['tecnica', 'Revisor técnico'], ['publicadora', 'Publicador']]) {
      const row = page.locator('#people li').filter({hasText: `${who}@exemplo.test`});
      await row.getByLabel(role, {exact: true}).check();
      await row.getByRole('button', {name: `Salvar funções de ${who}@exemplo.test`}).click();
      await expect(page.locator('#message')).toHaveText('Funções atualizadas.');
    }
    // Nobody grants a part to themselves: the administrator's own row has no way to, and the server refuses it.
    const own = page.locator('#people li').filter({hasText: 'chefe@exemplo.test'});
    await expect(own.getByRole('button')).toHaveCount(0);
    await expect(own.getByRole('checkbox').first()).toBeDisabled();
    const mine = await page.evaluate(async () => {
      const home = await (await fetch('/api/v1/admin/guide')).json();
      return (await fetch(`/api/v1/admin/guide/people/${home.me.id}/roles`, {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: '{"roles":["PUBLISHER"]}'})).status;
    });
    expect(mine).toBe(409);

    // The monitor is off unless asked for, and reads only what it is given; what it queues publishes nothing.
    const monitor = on => spawnSync(resolve('.server/bin/ferramentas'), ['guide-monitor', '-fixtures', resolve('fixtures/monitor')],
      {env: {...process.env, MC_FEATURE_GUIDE_MONITOR: on}, encoding: 'utf8'});
    expect(monitor('').status).not.toBe(0);
    expect(monitor('on').stdout).toContain('1 novo(s)');
    expect(monitor('on').stdout).toContain('0 novo(s)');
    await page.reload();
    await expect(page.locator('#radar')).toContainText('[TESTE] Documento observado');
    await expect(page.locator('#radar')).toContainText('Aguarda revisão');
    await expect(page.locator('#radar-sources')).toContainText('Não monitorada');
    await checked(page, 'curadoria');

    await adminAs(page, 'autora');
    // The author reads the dossier and decides nothing of it.
    await page.locator('#radar').getByText('Dossiê').click();
    await expect(page.locator('#radar')).toContainText('sem modelo de IA');
    await expect(page.locator('#radar').getByRole('button', {name: /^Confirmar/})).toHaveCount(0);
    await page.getByText('Cadastrar fonte').first().click();
    const source = page.locator('#source-form');
    await source.getByLabel('Órgão').fill('[TESTE] Órgão');
    await source.getByLabel('Título do documento').fill('[TESTE] Documento');
    await source.getByLabel('Endereço oficial').fill('https://exemplo.com/norma');
    await source.getByLabel('Natureza').selectOption('ORIENTACAO_OFICIAL');
    await source.getByRole('button', {name: 'Cadastrar fonte'}).click();
    await expect(page.locator('#message')).toContainText('portal oficial');
    await source.getByLabel('Endereço oficial').fill('https://www.gov.br/teste-sintetico');
    await source.getByRole('button', {name: 'Cadastrar fonte'}).click();
    await expect(page.locator('#message')).toHaveText('Fonte cadastrada, a verificar.');

    await page.getByRole('button', {name: 'Novo rascunho'}).click();
    const form = page.locator('#draft');
    await form.getByLabel('Identificador do tópico').fill('teste-alergenicos');
    await form.getByLabel('Título', {exact: true}).fill('[TESTE] Confira as opções');
    await form.getByLabel('Pergunta prática').fill('Você conferiu o que cada opção leva?');
    await form.getByLabel('Resposta curta').fill('<img src=x onerror=alert(1)>');
    await form.getByLabel('Contexto').fill('Contexto sintético.');
    await form.getByLabel('O que fazer agora').fill('Abra a revisão.');
    await form.getByLabel('Por que isso importa').fill('Motivo sintético.');
    await form.getByLabel('Ressalvas, exceções e a quem se aplica').fill('Conteúdo sintético, só para teste.');
    await form.getByLabel('Ação no sistema').selectOption('REVIEW_ALLERGENS');
    await form.getByLabel('Publicação', {exact: true}).check();
    await form.getByLabel('Ingredientes e opções').check();
    await form.getByLabel('Prepara alimentos').check();
    await form.getByLabel('Natureza').selectOption('OFFICIAL');
    await form.getByLabel('Texto', {exact: true}).fill('Afirmação sintética.');
    await form.getByLabel('Fonte').selectOption({label: '[TESTE] Órgão — [TESTE] Documento'});
    await form.getByLabel('Revisar até').fill('2099-01-01');
    await form.getByRole('button', {name: 'Criar rascunho'}).click();
    await expect(page.locator('#message')).toContainText('sem HTML');
    await form.getByLabel('Resposta curta').fill('Resposta sintética.');
    await form.getByRole('button', {name: 'Criar rascunho'}).click();
    await expect(page.locator('#message')).toHaveText('Rascunho criado.');
    await page.locator('#draft').getByRole('button', {name: 'Enviar para revisão'}).click();
    await expect(page.locator('#versions')).toContainText('Em revisão');
    // The author has no button to approve or publish what they wrote.
    await expect(page.locator('#versions').getByRole('button', {name: /Aprovar|Publicar/})).toHaveCount(0);
    await checked(page, 'rascunho');

    await adminAs(page, 'tecnica');
    await page.locator('#radar').getByText('Dossiê').click();
    await checked(page, 'radar dossie');
    await page.getByRole('button', {name: 'Confirmar: [TESTE] Documento observado, versão 1'}).click();
    await expect(page.locator('#radar')).toContainText('Confirmado');
    const row = page.locator('#sources li').filter({hasText: '[TESTE] Documento'});
    await row.getByText('Conferir').click();
    await row.getByLabel('Verificação').selectOption('VERIFIED');
    await row.getByLabel('O que foi conferido').fill('Conferência sintética de teste');
    await row.getByRole('button', {name: 'Registrar'}).click();
    await expect(page.locator('#message')).toHaveText('Conferência registrada.');
    await page.getByRole('button', {name: 'Abrir teste-alergenicos'}).click();
    await page.getByRole('button', {name: 'Aprovar (revisão técnica)'}).click();
    await expect(page.locator('#versions')).toContainText('Aprovada');

    await adminAs(page, 'publicadora');
    await page.getByRole('button', {name: 'Abrir teste-alergenicos'}).click();
    await page.getByRole('button', {name: 'Publicar', exact: true}).click();
    await expect(page.locator('#versions')).toContainText('Publicada');
  });

  for (const width of [320, 1280]) {
    test(`the shop finds the guide in the panel at ${width}px`, async ({page}) => {
      await page.setViewportSize({width, height: 800});
      await shopLogin(page);
      await page.goto('/painel/pedidos');
      await openMenu(page);
      const groups = page.getByRole('navigation', {name: 'Painel'}).locator('.mn-title');
      await expect(groups).toHaveText(['Operação', 'Produtos & gestão', 'Desenvolvimento do negócio', 'Configurações']);
      await page.getByRole('link', {name: 'Guia da Loja'}).click();
      await expect(page.getByRole('heading', {name: 'Guia da Loja', level: 1})).toBeVisible();
      await expect(page.getByRole('heading', {name: 'O que fazer agora'})).toBeVisible();
      await expect(page.locator('.guia ul.cards').first().locator('li')).not.toHaveCount(0);
      expect(await page.locator('.guia ul.cards').first().locator('> li').count()).toBeLessThanOrEqual(3);
      await expect(page.getByText('não comprova atendimento às normas')).toBeVisible();
      await openMenu(page);
      await expect(page.getByRole('link', {name: 'Guia da Loja'})).toHaveAttribute('aria-current', 'page');
      await closeMenu(page);
      await checked(page, `visao geral ${width}`);

      await page.getByRole('link', {name: 'Sua operação', exact: true}).click();
      await page.getByLabel('O que a loja faz').selectOption('ALIMENTO_PREPARADO');
      await page.getByLabel('Estado').selectOption('MS');
      await page.getByLabel('Cidade').fill('Campo Grande');
      await page.getByRole('button', {name: 'Salvar'}).click();
      await expect(page.locator('#message')).toContainText('Guardado.');
      await checked(page, `operacao ${width}`);

      await page.getByRole('navigation', {name: 'Seções do Guia'}).getByRole('link', {name: 'Biblioteca'}).click();
      await page.getByLabel('Buscar').fill('nada disso');
      await expect(page.getByText('Nada encontrado com esses filtros.')).toBeVisible();
      await page.getByLabel('Buscar').fill('opcao');
      await expect(page.getByRole('link', {name: '[TESTE] Confira as opções'})).toBeVisible();
      await checked(page, `biblioteca ${width}`);
      await page.getByRole('link', {name: '[TESTE] Confira as opções'}).click();
      await expect(page.getByRole('heading', {name: '[TESTE] Confira as opções'})).toBeVisible();
      await expect(page.getByText('Orientação oficial', {exact: true})).toBeVisible();
      await expect(page.getByRole('link', {name: /Ver fonte oficial/})).toHaveAttribute('href', 'https://www.gov.br/teste-sintetico');
      await expect(page.getByRole('link', {name: /Ver fonte oficial/})).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(page.getByRole('link', {name: '← Biblioteca'})).not.toHaveCSS('color', 'rgb(0, 0, 238)');
      await checked(page, `topico ${width}`);
    });
  }

  test('cards beside the real tasks, reading reviews nothing, and the withdrawal', async ({page}) => {
    await page.setViewportSize({width: 320, height: 800});
    await shopLogin(page);
    await page.goto('/painel/catalogo');
    const aside = page.getByRole('complementary', {name: 'Guia da Loja'});
    await expect(aside.getByRole('heading', {name: '[TESTE] Confira as opções'})).toBeVisible();
    await expect(aside.getByRole('heading', {name: 'Revise os alergênicos do seu catálogo'})).toBeVisible();
    await checked(page, 'no catalogo');
    const review = page.locator('button[aria-label^="Conferir alergênicos de"]');
    await expect(review).toHaveText(/Conferir alergênicos \(\d+\)/);
    const pending = await review.textContent();
    await aside.getByRole('link', {name: 'Abrir revisão de alergênicos'}).first().click();
    await expect(review).toBeFocused();

    await page.goto('/painel/custos#insumos');
    await expect(page.locator('#panel-insumos')).toBeVisible();

    await page.goto('/painel/guia#topico/teste-alergenicos');
    await page.getByRole('button', {name: 'Li esta orientação'}).click();
    await expect(page.locator('#message')).toContainText('não revisa o seu catálogo');
    await page.goto('/painel/catalogo');
    await expect(review).toHaveText(pending);
    const card = aside.locator('li').filter({hasText: 'Revise os alergênicos'});
    await card.getByRole('button', {name: /^Depois/}).click();
    await expect(card).toHaveCount(0);

    // Nothing of it on the public pages.
    const guideAsked = [];
    page.on('request', r => { if (new URL(r.url()).pathname.includes('/guide')) guideAsked.push(r.url()); });
    for (const path of ['/mosaico', '/guia', '/conta']) {
      await page.goto(path);
      await page.waitForTimeout(1500); // these pages never go idle; give late requests their turn
      await expect(page.getByText(/Guia da Loja|\[TESTE\]/)).toHaveCount(0);
    }
    expect(guideAsked).toEqual([]);

    await adminAs(page, 'publicadora');
    await page.getByRole('button', {name: 'Abrir teste-alergenicos'}).click();
    await page.getByLabel('Nota, motivo ou o que mudou').fill('Retirada de teste');
    await page.getByRole('button', {name: 'Retirar'}).click();
    await expect(page.locator('#versions')).toContainText('Retirada');
    await page.context().clearCookies();
    await shopLogin(page);
    await page.goto('/painel/guia#topico/teste-alergenicos');
    await expect(page.getByText('Esta orientação está indisponível no momento.')).toBeVisible();
    await expect(page.getByRole('heading', {name: '[TESTE] Confira as opções'})).toHaveCount(0);
    await checked(page, 'retirada');
  });
});
