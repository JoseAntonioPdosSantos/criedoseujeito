// The person's space, the kitchen's page, campaigns, quote requests and party plans (decisions 0068 to 0072), and
// supplies, demand and integrations (0073 to 0075). All off
// by default: the first test shows the suite's own programs answer nothing of it; the other runs a second set with it
// on and walks every new screen on a phone and on a wide screen.
import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync, spawn} from 'node:child_process';
import {mkdirSync, openSync} from 'node:fs';
import {resolve} from 'node:path';

const password = 'senha-de-teste-e2e';
const ON = 'http://127.0.0.1:8100';
const sizes = [['telefone', {width: 390, height: 844}], ['tela larga', {width: 1280, height: 800}]];
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-tA', '-c', command]).toString().trim();

let programs = [];
test.beforeAll(async () => {
  const work = resolve('.server');
  mkdirSync(`${work}/run-espaco`, {recursive: true});
  const env = {...process.env, MC_FEATURE_PERSONAL: 'on', MC_FEATURE_GIFTS: 'on', MC_FEATURE_HEALTH: 'on', MC_FEATURE_PROTECT: 'on',
    MC_FEATURE_GROWTH: 'on', MC_FEATURE_RFQ: 'on', MC_FEATURE_EVENTS: 'on', MC_FEATURE_DISCOVER: 'on',
    MC_FEATURE_SUPPLY: 'on', MC_FEATURE_SUPPLY_GROUP: 'on', MC_FEATURE_INTELLIGENCE: 'on', MC_FEATURE_CONNECT: 'on', MC_CONNECT_SANDBOX: 'on',
    MC_ADDR: '127.0.0.1:8100', MC_PUBLIC_URL: ON, MC_RUN_DIR: `${work}/run-espaco`};
  programs = ['usuario', 'loja', 'painel', 'admin', 'proxy'].map(name => {
    const log = openSync(`${work}/${name}-espaco.log`, 'w');
    return spawn(`${work}/bin/${name}`, [], {env, stdio: ['ignore', log, log]});
  });
  await expect.poll(async () => (await fetch(`${ON}/readyz`).catch(() => null))?.status, {timeout: 20_000}).toBe(204);
});
// Only what this spec started.
test.afterAll(() => { for (const p of programs) p.kill(); });

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/espaco-${what.replace(/ /g, '-')}.png`, fullPage: true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}

test('off by default: nothing answers', async ({request}) => {
  expect((await request.post('/api/v1/shop/auth/login', {data: {email: 'espaco@exemplo.test', password}})).ok()).toBeTruthy();
  for (const path of ['/painel/cozinha', '/painel/campanhas', '/painel/orcamentos', '/painel/insumos', '/painel/mercado', '/painel/integracoes',
    '/fornecedor', '/desenvolvedores']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('the new sections of the account and the new pages of the panel', async ({page, browser}) => {
  test.setTimeout(150_000);
  const api = page.context().request;
  expect((await api.post(`${ON}/api/v1/shop/auth/login`, {data: {email: 'espaco@exemplo.test', password}})).ok()).toBeTruthy();
  expect((await api.put(`${ON}/api/v1/shop/schedule`, {data: {capacity: [9, 9, 9, 9, 9, 9, 9], windows: ['09:00-12:00'], horizonDays: 30, holdHours: 48}})).ok()).toBeTruthy();
  expect((await api.post(`${ON}/api/v1/shop/links`, {data: {phone: '(81) 90000-7100', name: 'Dora'}})).ok()).toBeTruthy();
  // The account, as presentes.spec makes one: the hash of a shop's user is bound to its id.
  sql(`INSERT INTO customer_account (id, phone, name, email, password_hash, email_verified_at)
    SELECT id, '+5581900007100', 'Dora', 'dora-espaco@exemplo.test', password_hash, now() FROM app_user WHERE email = 'espaco@exemplo.test'`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '+5581900007100') WHERE phone = '+5581900007100'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '+5581900007100'`);

  const person = await browser.newContext({viewport: sizes[0][1], hasTouch: true});
  const me = await person.newPage();
  await me.goto(`${ON}/conta`);
  await me.locator('#login-email').fill('dora-espaco@exemplo.test');
  await me.locator('#login-password').fill(password);
  await me.getByRole('button', {name: 'Entrar', exact: true}).click();
  const nav = me.getByRole('navigation', {name: 'Meu Espaço'});
  await expect(nav).toBeVisible();

  await nav.getByRole('link', {name: 'Datas'}).click();
  await me.getByRole('button', {name: 'Autorizar: Guardar meu espaço'}).click();
  await me.getByLabel('Nome (ex.: aniversário da mãe)').fill('Aniversário da mãe');
  await me.getByLabel('Dia', {exact: true}).fill('12');
  await me.getByRole('button', {name: 'Salvar data'}).click();
  await expect(me.getByText('Data salva.')).toBeVisible();

  await nav.getByRole('link', {name: 'Novidades'}).click();
  await me.getByRole('button', {name: 'Quero receber: Doceria do Espaço'}).click();
  await expect(me.getByText('Pode escrever para você.')).toBeVisible();

  const quotes = me.locator('#view-orcamentos');
  const party = me.locator('#view-festas');
  await nav.getByRole('link', {name: 'Orçamentos'}).click();
  await quotes.getByLabel('Tipo de produto').fill('Bolo');
  await quotes.getByLabel('O que você quer').fill('Tema jardim, para um almoço em família');
  await quotes.getByLabel('Cidade', {exact: true}).fill('Olinda');
  await quotes.getByLabel('Estado (UF)').fill('PE');
  const day = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
  await quotes.getByLabel('Data', {exact: true}).fill(day);
  await quotes.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(me.getByText('Rascunho salvo.')).toBeVisible();
  await quotes.getByRole('button', {name: 'Publicar: Bolo'}).click();
  await expect(me.getByText('Publicado.', {exact: false}).first()).toBeVisible();

  await nav.getByRole('link', {name: 'Festas'}).click();
  await party.getByLabel('Nome', {exact: true}).fill('Festa da Dora');
  await party.getByLabel('Cidade', {exact: true}).fill('Olinda');
  await party.getByLabel('Data', {exact: true}).fill(day);
  await party.getByLabel('O que precisa, separado por vírgulas').fill('bolo, doces');
  await party.getByRole('button', {name: 'Criar plano'}).click();
  await expect(me.getByText('Itens sem valor definido: 2.', {exact: false})).toBeVisible();

  for (const [size, viewport] of sizes) {
    await me.setViewportSize(viewport);
    await checked(me, `festa ${size}`);
    for (const [name, link] of [['datas', 'Datas'], ['favoritos', 'Favoritos'], ['preferencias', 'Preferências'], ['novidades', 'Novidades'],
      ['orcamentos', 'Orçamentos'], ['festas', 'Festas'], ['alergias', 'Alergias']]) {
      await nav.getByRole('link', {name: link}).click();
      await expect(me.locator(`#view-${name}`)).toBeVisible();
      await expect(me.locator(`#view-${name}`).getByRole('button').first()).toBeVisible();
      await checked(me, `${name} ${size}`);
    }
  }
  await person.close();

  for (const [size, viewport] of sizes) {
    await page.setViewportSize(viewport);
    for (const [path, heading] of [['/painel/cozinha', 'Cozinha protegida'], ['/painel/campanhas', 'Oportunidades e campanhas'], ['/painel/orcamentos', 'Pedidos de orçamento']]) {
      await page.goto(ON + path);
      await expect(page.getByRole('heading', {level: 1, name: heading})).toBeVisible();
      await checked(page, `${path.split('/').pop()} ${size}`);
    }
  }
  await page.getByRole('button', {name: 'Participar'}).click();
  await expect(page.getByText('Participando', {exact: true})).toBeVisible();
});

test('supplies, demand of the city, integrations, the supplier and the developer pages', async ({page, browser}) => {
  test.setTimeout(150_000);
  const api = page.context().request;
  expect((await api.post(`${ON}/api/v1/shop/auth/login`, {data: {email: 'espaco@exemplo.test', password}})).ok()).toBeTruthy();
  const email = `forno-${Date.now()}@exemplo.test`;
  const made = execFileSync(resolve('.server/bin/ferramentas'), ['supplier', 'add', '-email', email, '-name', 'Moinho de Teste', '-city', 'Olinda', '-uf', 'PE']).toString();
  const secret = made.trim().split(' ').pop();
  const valid = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);

  const supplier = await browser.newContext({viewport: sizes[0][1], hasTouch: true});
  const portal = await supplier.newPage();
  await portal.goto(`${ON}/fornecedor`);
  await checked(portal, 'fornecedor entrada');
  await portal.getByLabel('E-mail').fill(email);
  await portal.getByLabel('Senha').fill(secret);
  await portal.getByRole('button', {name: 'Entrar'}).click();
  await portal.getByLabel('Insumo', {exact: true}).fill('Farinha de trigo');
  await portal.locator('#pack-offer').fill('5');
  await portal.locator('#price-offer').fill('30,00');
  await portal.locator('#valid-offer').fill(valid);
  await portal.getByRole('button', {name: 'Publicar'}).click();
  await expect(portal.getByText('Feito.')).toBeVisible();

  await page.goto(`${ON}/painel/insumos`);
  await page.getByRole('heading', {name: 'Pedir cotação'}).scrollIntoViewIfNeeded();
  const ask = page.locator('form', {has: page.getByRole('button', {name: 'Enviar pedido de cotação'})});
  await ask.getByLabel('Insumo').fill('Farinha de trigo');
  await ask.getByLabel('Quantidade').fill('12');
  await ask.getByLabel('Cidade').fill('Olinda');
  await ask.getByLabel('Estado (UF)').fill('PE');
  await ask.getByLabel('Para quando').fill(valid);
  await ask.getByRole('button', {name: 'Enviar pedido de cotação'}).click();
  await expect(page.getByText('Aberto', {exact: true}).first()).toBeVisible();

  await portal.goto(`${ON}/fornecedor`);
  await expect(portal.getByText('Doceria do Espaço')).toHaveCount(0);
  await portal.getByText('Cotar este pedido').first().click();
  const quote = portal.locator('details[open] form');
  await quote.getByLabel('Quanto vem na embalagem').fill('5');
  await quote.getByLabel('Preço da embalagem (R$)').fill('31,00');
  await quote.getByLabel('Vale até').fill(valid);
  await quote.getByRole('button', {name: 'Enviar cotação'}).click();
  await expect(portal.getByText('Feito.')).toBeVisible();
  for (const [size, viewport] of sizes) {
    await portal.setViewportSize(viewport);
    await checked(portal, `fornecedor ${size}`);
  }
  await supplier.close();

  for (const [size, viewport] of sizes) {
    await page.setViewportSize(viewport);
    for (const [path, heading] of [['/painel/insumos', 'Insumos e compras'], ['/painel/mercado?cidade=Olinda&uf=PE', 'Demanda da cidade'],
      ['/painel/integracoes', 'Integrações'], ['/desenvolvedores', 'Para desenvolvedores'], ['/desenvolvedores/aplicativos', 'Seus aplicativos']]) {
      await page.goto(ON + path);
      await expect(page.getByRole('heading', {level: 1, name: heading})).toBeVisible();
      await checked(page, `${path.split('/').pop().split('?')[0]} ${size}`);
    }
  }
  await page.goto(`${ON}/painel/mercado?cidade=Olinda&uf=PE`);
  await expect(page.getByText('Amostra insuficiente no período.').first()).toBeVisible();
  await page.goto(`${ON}/desenvolvedores`);
  await expect(page.getByText('Ambiente de teste.')).toBeVisible();
  await page.goto(`${ON}/painel`);
  await page.setViewportSize(sizes[1][1]);
  for (const name of ['Insumos e compras', 'Demanda da cidade', 'Integrações']) {
    await expect(page.getByRole('link', {name}).first()).toBeAttached();
  }
});
