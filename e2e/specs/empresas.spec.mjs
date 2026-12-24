// Várias lojas de uma conta, equipe, rede de franquias e a administração disso (decisão 0043).
import {mkdirSync, readFileSync} from 'node:fs';
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {signUp} from './cadastro-helper.mjs';

const PASSWORD = 'uma-senha-bem-longa-7';
const ADMIN_PASSWORD = 'senha-de-teste-e2e';
const WIDTHS = [320, 360, 390, 768, 1024, 1280, 1440, 1920];
const SHOTS = process.env.SHOTS_DEPOIS;

const stamp = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
let problems;
const watch = page => {
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
  return page;
};
test.beforeEach(({page}) => { problems = []; watch(page); });
test.afterEach(() => expect(problems).toEqual([]));

const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))
  .map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
async function shot(page, name) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, {recursive: true});
  await page.screenshot({path: `${SHOTS}/${name}.png`, fullPage: true});
}
// A página inteira em cada largura pedida: sem rolagem para os lados e sem falha grave de acessibilidade.
async function fits(page, name) {
  for (const width of WIDTHS) {
    await page.setViewportSize({width, height: 844});
    expect(await sideways(page), `${name} em ${width}px`).toBeLessThanOrEqual(0);
    if (width === 390 || width === 1440) {
      expect(await serious(page), `${name} em ${width}px`).toEqual([]);
      await shot(page, `${name}-${width}`);
    }
  }
}
const person = async browser => watch(await (await browser.newContext({viewport: {width: 1280, height: 900}})).newPage());
const json = {'Content-Type': 'application/json'};
async function post(page, path, data, status) {
  const res = await page.request.post(`/api/v1${path}`, {headers: json, data});
  if (status) expect(res.status(), `${path} ${await res.text()}`).toBe(status);
  return res;
}
async function admin(browser) {
  const page = await person(browser);
  await post(page, '/admin/auth/login', {email: 'chefe@exemplo.test', password: ADMIN_PASSWORD}, 200);
  return page;
}
async function newOwner(page, name) {
  const id = stamp();
  const who = {shop: `${name} ${id}`, email: `org-${id}@exemplo.test`, password: PASSWORD};
  await signUp(page, who, {publish: false});
  return who;
}
const contexts = async page => (await page.request.get('/api/v1/shop/me/contexts')).json();
// Libera lojas para uma conta, como a administração faz.
async function allow(boss, email, max) {
  const found = await (await boss.request.get(`/api/v1/admin/trust/people?q=${encodeURIComponent(email)}`)).json();
  const res = await boss.request.put(`/api/v1/admin/trust/people/${found[0].id}/limit`, {headers: json, data: {max, reason: 'conferido no teste'}});
  expect(res.status()).toBe(204);
}
async function secondShop(page, name, unit) {
  const mine = await contexts(page);
  const res = await post(page, '/shop/stores', {key: `e2e-${stamp()}`, companyId: mine.companies[0].id, kind: 'PF', cnpj: '', shopName: name, unit, slug: ''}, 201);
  return (await res.json()).id;
}
const switcher = page => page.locator('#mn-shop');
const sheet = page => page.getByRole('dialog', {name: 'Suas lojas'});
const legal = page => page.getByLabel('Nome completo ou razão social');
const save = page => page.getByRole('button', {name: 'Salvar dados da empresa'});

test('loja nova: limite, pedido à plataforma, liberação e criação em duas etapas', async ({page, browser}) => {
  const who = await newOwner(page, 'Primeira');
  await page.goto('/painel/empresas/nova-loja');
  await expect(page.getByRole('heading', {name: 'Você chegou ao número de lojas liberado'})).toBeVisible();
  await expect(page.locator('#shop-form')).toBeHidden();
  await fits(page, 'nova-loja-limite');
  await page.getByLabel('Por que você precisa de mais lojas?').fill('Vou abrir uma unidade em outro bairro.');
  await page.getByRole('button', {name: 'Solicitar mais lojas'}).click();
  await expect(page.locator('#limit-status')).toContainText('em análise');

  const boss = await admin(browser);
  await boss.goto('/admin/confianca');
  await boss.getByRole('tab', {name: 'Pessoas e empresas'}).click();
  const request = boss.locator('#limit-requests > li').filter({hasText: 'outro bairro'});
  await expect(request).not.toContainText(who.email);
  await request.getByLabel('Motivo (a pessoa lê)').fill('Pedido conferido.');
  await request.getByRole('button', {name: 'Liberar mais uma'}).click();
  await expect(request).toHaveCount(0);
  await boss.getByLabel('Buscar').last().fill(who.shop);
  await boss.getByRole('button', {name: 'Buscar', exact: true}).click();
  await boss.locator('#people-list > li').first().getByRole('button', {name: /Abrir o mapa/}).click();
  await expect(boss.locator('#person-detail')).toContainText('1 de 2 liberadas');
  await fits(boss, 'admin-pessoas');

  await page.reload();
  await expect(page.locator('#current-company')).not.toBeEmpty();
  await page.getByLabel('Nome da loja').fill('Segunda Casa');
  await page.getByLabel('Identificação da unidade').fill('Norte');
  await expect(page.getByLabel('Endereço da loja na internet')).toHaveValue('segunda-casa');
  await page.getByRole('button', {name: 'Revisar'}).click();
  await expect(page.locator('#review')).toContainText('Segunda Casa');
  await fits(page, 'nova-loja-revisao');
  await page.getByRole('button', {name: 'Criar loja'}).click();
  await expect(page.getByRole('heading', {name: 'Loja criada. Configure para publicar.'})).toBeVisible();
  await page.getByRole('button', {name: 'Ir para a nova loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar\?loja=/);
  await page.setViewportSize({width: 390, height: 844});
  await expect(switcher(page)).toContainText('Segunda Casa');
  await expect(switcher(page)).toContainText('Norte');
});

test('trocar de loja: duas ativações, mesma página, alterações não salvas e falha na troca', async ({page, browser}) => {
  const who = await newOwner(page, 'Matriz');
  const boss = await admin(browser);
  await allow(boss, who.email, 3);
  const second = await secondShop(page, 'Filial Sul', 'Sul');
  const first = (await contexts(page)).shops.find(s => s.id !== second).id;

  await page.setViewportSize({width: 390, height: 844});
  await page.goto(`/painel/empresa?loja=${first}`);
  await expect(switcher(page)).toContainText(who.shop);
  await shot(page, 'seletor-fechado-390');
  await switcher(page).click(); // 1
  await expect(sheet(page)).toBeVisible();
  expect(await serious(page)).toEqual([]);
  await shot(page, 'seletor-aberto-390');
  // Escape fecha e devolve o foco a quem abriu.
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toBeHidden();
  await expect(switcher(page)).toBeFocused();
  await switcher(page).click();
  await sheet(page).getByRole('button', {name: /Filial Sul/}).click(); // 2
  await expect(page).toHaveURL(new RegExp(`/painel/empresa\\?loja=${second}$`));
  await expect(switcher(page)).toContainText('Filial Sul');

  // Com algo digitado, a troca pergunta.
  await legal(page).fill('Não salvo');
  await switcher(page).click();
  await sheet(page).getByRole('button', {name: new RegExp(who.shop)}).click();
  await expect(sheet(page)).toContainText('alterações não salvas');
  await shot(page, 'seletor-alteracoes-390');
  await sheet(page).getByRole('button', {name: 'Continuar editando'}).click();
  await expect(sheet(page)).toBeHidden();
  await expect(legal(page)).toHaveValue('Não salvo');

  // Se a outra loja não abre, a pessoa continua onde está.
  await page.route('**/api/v1/shop/me', async route => {
    if (route.request().headers()['x-shop'] !== first) return route.fallback();
    await new Promise(resolve => setTimeout(resolve, 400));
    return route.fulfill({status: 500, contentType: 'application/json', body: '{"title":"Erro"}'});
  });
  await switcher(page).click();
  await sheet(page).getByRole('button', {name: new RegExp(who.shop)}).click();
  await sheet(page).getByRole('button', {name: 'Descartar e trocar'}).click();
  await expect(sheet(page)).toContainText('Você continua na loja atual');
  await expect(page).toHaveURL(new RegExp(`loja=${second}$`));
  await page.unroute('**/api/v1/shop/me');
  await page.keyboard.press('Escape');

  // Voltar e avançar: cada página continua na loja do seu endereço, e o que se salva vai para ela.
  await legal(page).fill('Da filial');
  await save(page).click();
  await expect(page.locator('#message')).toContainText('salvos');
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`loja=${first}$`));
  await expect(switcher(page)).toContainText(who.shop);
  await expect(legal(page)).not.toHaveValue('Da filial');
  await page.goForward();
  await expect(switcher(page)).toContainText('Filial Sul');
  await expect(legal(page)).toHaveValue('Da filial');

  await fits(page, 'empresa-com-seletor');
});

test('nomes longos cabem no seletor e nas listas, do celular ao computador', async ({page, browser}) => {
  const who = await newOwner(page, 'Confeitaria');
  const boss = await admin(browser);
  await allow(boss, who.email, 8);
  const long = 'Doçuras e Delícias da Vovó Maria Aparecida do Bairro';
  for (let i = 1; i <= 6; i++) await secondShop(page, long, `Unidade do Shopping Center Norte ${i}`);
  await page.setViewportSize({width: 320, height: 700});
  await page.goto(`/painel/empresas?aba=lojas`);
  // Com muitas lojas há busca, no seletor e em Minhas empresas.
  await page.getByLabel('Buscar loja', {exact: true}).last().fill('norte 3');
  await expect(page.locator('#panel .linhas li:visible')).toHaveCount(1);
  await page.getByLabel('Buscar loja', {exact: true}).last().fill('');
  await fits(page, 'nomes-longos');
  await page.setViewportSize({width: 320, height: 700});
  await switcher(page).click();
  await sheet(page).getByRole('searchbox').fill('norte 5');
  await expect(sheet(page).locator('.mn-shop-item:visible')).toHaveCount(1 + 1); // a encontrada e a atual
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);
  await shot(page, 'seletor-muitas-lojas-320');
});

test('duas abas em lojas diferentes não se misturam, mesmo com respostas atrasadas', async ({page, browser, context}) => {
  const who = await newOwner(page, 'Abas');
  const boss = await admin(browser);
  await allow(boss, who.email, 2);
  const second = await secondShop(page, 'Aba Dois', '');
  const first = (await contexts(page)).shops.find(s => s.id !== second).id;

  const other = watch(await context.newPage());
  await page.goto(`/painel/empresa?loja=${first}`);
  await other.goto(`/painel/empresa?loja=${second}`);
  await expect(save(page)).toBeVisible();
  // A resposta da primeira aba demora; a segunda salva no meio.
  await page.route('**/api/v1/shop/company', async route => {
    if (route.request().method() !== 'PUT') return route.fallback();
    const response = await route.fetch();
    await new Promise(resolve => setTimeout(resolve, 800));
    return route.fulfill({response});
  });
  await legal(page).fill('Dados da primeira');
  await save(page).click();
  await legal(other).fill('Dados da segunda');
  await save(other).click();
  await expect(other.locator('#message')).toContainText('salvos');
  await expect(page.locator('#message')).toContainText('salvos');
  await expect(legal(page)).toHaveValue('Dados da primeira');
  await page.reload();
  await expect(legal(page)).toHaveValue('Dados da primeira');
  await other.reload();
  await expect(legal(other)).toHaveValue('Dados da segunda');

  // Um link do painel leva a loja da aba, e a outra aba não muda.
  await page.goto(`/painel/pedidos?loja=${first}`);
  await page.setViewportSize({width: 1280, height: 900});
  await page.getByRole('link', {name: 'Minha empresa'}).click();
  await expect(page).toHaveURL(new RegExp(`loja=${first}$`));
  await expect(legal(page)).toHaveValue('Dados da primeira');

  // Uma loja que não é desta conta nunca abre, nem pelo endereço.
  await page.goto('/painel/pedidos?loja=00000000-0000-0000-0000-000000000000');
  await expect(page.getByRole('alertdialog', {name: 'Você não tem mais acesso a esta loja'})).toBeVisible();
  await shot(page, 'sem-acesso-1280');
});

test('minhas empresas, equipe por convite e perda de acesso', async ({page, browser}) => {
  const who = await newOwner(page, 'Equipe');
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/painel/empresas');
  await expect(page.getByRole('tab', {name: 'Visão geral'})).toHaveAttribute('aria-selected', 'true');
  await fits(page, 'empresas-visao');
  await page.setViewportSize({width: 1280, height: 900});
  for (const tab of ['Lojas', 'Dados', 'Assinaturas']) {
    await page.getByRole('tab', {name: tab}).click();
    await expect(page.locator('#panel')).not.toContainText('Carregando');
  }
  await expect(page.locator('#panel')).toContainText('Nada é cobrado');
  await page.getByRole('tab', {name: 'Equipe'}).click();
  const email = `equipe-${stamp()}@exemplo.test`;
  const form = page.locator('#panel form').filter({hasText: 'Convidar para a equipe'});
  await form.getByLabel('E-mail').fill(email);
  await form.getByRole('button', {name: 'Convidar'}).click();
  await expect(form).toContainText(`Convite enviado para ${email}`);
  await fits(page, 'empresas-equipe');

  const mail = readFileSync(`${process.env.MC_MAIL_DIR}/${email}.txt`, 'utf8');
  const link = mail.match(/\/painel\/convite#[A-Za-z0-9_-]+/)[0];
  const guest = await person(browser);
  await guest.goto(link);
  await expect(guest.locator('#invite')).toContainText(`para a equipe da loja ${who.shop}`);
  expect(guest.url()).not.toContain('#'); // o código não fica no endereço
  await fits(guest, 'convite');
  await guest.getByLabel('Seu nome completo').fill('Pessoa da Equipe');
  await guest.getByLabel('Crie uma senha').fill(PASSWORD);
  await guest.getByRole('checkbox').check();
  await guest.getByRole('button', {name: 'Criar conta e aceitar'}).click();
  await guest.getByRole('button', {name: 'Abrir a loja'}).click();
  await expect(guest).toHaveURL(/\/painel\/pedidos/);

  await page.reload();
  const row = page.locator('#panel .pessoas li').filter({hasText: email});
  await row.getByRole('button', {name: 'Remover acesso'}).click();
  await row.getByRole('button', {name: 'Confirmar'}).click();
  await expect(row).toHaveCount(0);
  await guest.getByRole('button', {name: 'Atualizar'}).click();
  await expect(guest).toHaveURL(/\/painel$/);
});

test('rede de franquias: pedido, validação, convite, aceite e nenhum acesso entre franqueados', async ({page, browser}) => {
  const brand = await newOwner(page, 'Marca');
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/painel/rede');
  await page.getByText('Cadastrar a minha marca como rede de franquias').click();
  const network = `Rede ${stamp()}`;
  await page.getByLabel('Nome da rede').fill(network);
  await page.getByLabel('Como comprovar que a marca é sua').fill('Registro fictício 98765 no órgão de marcas.');
  await page.getByRole('button', {name: 'Enviar para análise'}).click();
  await expect(page.locator('#owned')).toContainText('Em análise pela plataforma');

  const boss = await admin(browser);
  await boss.goto('/admin/confianca');
  await boss.getByRole('tab', {name: 'Pessoas e empresas'}).click();
  const row = boss.locator('#network-list > li').filter({hasText: network});
  await row.getByLabel('Motivo (a pessoa lê)').fill('Marca conferida.');
  await row.getByRole('button', {name: 'Validar rede'}).click();
  await expect(row).toContainText('Validada');

  const franchisee = await person(browser);
  const other = await newOwner(franchisee, 'Franqueado');
  await page.reload();
  const form = page.locator('#owned form').filter({hasText: 'Convidar um franqueado'});
  await form.getByLabel('E-mail').fill(other.email);
  await form.getByRole('button', {name: 'Convidar'}).click();
  await expect(form).toContainText('Convite enviado');

  const link = readFileSync(`${process.env.MC_MAIL_DIR}/${other.email}.txt`, 'utf8').match(/\/painel\/convite#[A-Za-z0-9_-]+/)[0];
  await franchisee.goto(link);
  await expect(franchisee.getByLabel('Qual loja sua entra na rede?')).toBeVisible();
  await franchisee.getByRole('button', {name: 'Aceitar convite'}).click();
  await franchisee.getByRole('button', {name: 'Ver a rede'}).click();
  await expect(franchisee.locator('#link-list')).toContainText(network);
  await fits(franchisee, 'rede-franqueado');

  await page.reload();
  await expect(page.locator('#owned')).toContainText(other.shop);
  await expect(page.locator('#owned')).not.toContainText(other.email);
  await fits(page, 'rede-marca');
  const theirs = (await contexts(franchisee)).shops[0].id;
  const denied = await page.request.get('/api/v1/shop/orders', {headers: {'X-Shop': theirs}});
  expect(denied.status()).toBe(403);
  expect(brand.shop).toBeTruthy();
});
