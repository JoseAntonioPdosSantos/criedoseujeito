import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// O catálogo da empresa: um cartão por produto, os modelos prontos dentro dele (decisão 0031).
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
const noSideScroll = async page => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

const id = 'bolo-confeitado';
const view = async page => (await page.request.get('/api/v1/shop/catalog')).json();

// A shop with "Bolo Confeitado" and two ready-made models of it, kept in the draft.
async function shop(page) {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da loja').fill(`Agrupa ${stamp}`);
  await page.getByLabel('E-mail').fill(`agrupa-${stamp}@exemplo.test`);
  await page.getByLabel('Senha', {exact: true}).fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await page.goto('/painel/catalogo');
  await page.locator('.kind', {hasText: 'Bolo Confeitado'}).first().getByRole('checkbox').check();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
  const v = await view(page), doc = v.draft.document, t = doc.productTypes.find(x => x.id === id);
  const attr = t.attributes.find(a => a.active && a.interaction !== 'text' && a.options.some(o => o.active));
  const [first, second] = attr.options.filter(o => o.active);
  t.presets = [
    {id: 'floral', name: 'Floral', summary: 'Delicado, com flores.', active: true, position: 0, featured: true, selection: {quantity: 1, tiers: 0, answers: [{attr: attr.id, options: [{id: first.id}]}]}},
    {id: 'chocolate', name: 'Chocolate', summary: 'Para quem ama cacau.', active: true, position: 1, selection: {quantity: 1, tiers: 0, answers: [{attr: attr.id, options: [{id: (second || first).id}]}]}},
  ];
  const put = await page.request.put('/api/v1/shop/catalog', {data: {revision: v.draft.revision, document: doc}});
  expect(put.ok(), await put.text()).toBeTruthy();
}

test('um produto é um cartão só: os modelos prontos ficam dentro dele e os comandos ficam à parte', async ({page}) => {
  await page.setViewportSize({width: 1344, height: 900});
  await shop(page);
  await page.goto('/painel/catalogo');
  const cards = page.locator('#pane-produtos .kind[id^="kind-"]');
  const card = page.locator('#kind-' + id);
  await expect(card).toHaveCount(1);
  await expect(cards.filter({hasText: 'Floral'})).toHaveCount(0); // um modelo pronto nunca vira item da lista
  await expect(cards.filter({hasText: 'Chocolate'})).toHaveCount(0);
  await expect(card.getByRole('list', {name: /^Resumo de/})).toContainText('2 modelos prontos');
  await expect(card.getByRole('list', {name: /^Resumo de/})).toContainText(/grupos?\/etapas?/);
  await expect(card.getByRole('list', {name: /^Resumo de/})).toContainText('Rascunho');
  // Ação principal visível; as outras, a um clique, sem poluir.
  const manage = card.getByRole('link', {name: 'Gerenciar Bolo Confeitado'});
  await expect(manage).toHaveAttribute('href', `/painel/modelos/editar?id=${id}`);
  await expect(card.getByRole('button', {name: 'Duplicar Bolo Confeitado'})).toBeHidden();
  await card.locator('summary').click();
  await expect(card.getByRole('link', {name: 'Modelos prontos de Bolo Confeitado'})).toContainText('Modelos prontos (2)');
  await expect(card.getByRole('button', {name: 'Duplicar Bolo Confeitado'})).toBeVisible();
  // "Mais produtos" e "Entrega e regras gerais" fora da grade de produtos, com acesso preservado.
  await expect(page.locator('.kinds #kind-modelos, .kinds #kind-general')).toHaveCount(0);
  await expect(page.locator('.kind-commands #kind-modelos').getByRole('link', {name: 'Modelos de produto'})).toHaveAttribute('href', '/painel/modelos');
  await expect(page.locator('.kind-commands')).toContainText('Biblioteca de modelos de produto');
  await expect(page.getByRole('button', {name: 'Configurar entrega'})).toBeVisible();
  // A busca continua achando o produto, e só ele.
  await page.getByLabel('Buscar produto pelo nome').fill('confeitado');
  await expect(cards).toHaveCount(1);
  await noSideScroll(page);
  expect(await serious(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/catalogo-agrupado-desktop.png`});
});

test('no celular o cartão cabe e a ação principal é um toque', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await shop(page);
  await page.goto('/painel/catalogo');
  const card = page.locator('#kind-' + id);
  await expect(card).toBeVisible();
  // The list may be drawn again as the page settles: measure until the link is on the screen.
  const manage = card.getByRole('link', {name: 'Gerenciar Bolo Confeitado'});
  await expect.poll(async () => (await manage.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  await card.locator('summary').click();
  await noSideScroll(page);
  expect(await serious(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/catalogo-agrupado-mobile.png`});
});

test('Gerenciar abre a central do produto, com a aba Modelos prontos, e o retorno volta a ela', async ({page}) => {
  await page.setViewportSize({width: 1344, height: 900});
  await shop(page);
  await page.goto('/painel/catalogo');
  await page.getByRole('link', {name: 'Gerenciar Bolo Confeitado'}).click();
  await expect(page.locator('.page-crumb')).toContainText('Catálogo e preços / Meus produtos / Bolo Confeitado');
  await expect(page.getByRole('tablist').getByRole('tab')).toHaveText(['Produto', 'Etapas e opções', 'Preços', 'Regras', 'Modelos prontos']);
  await page.getByRole('tab', {name: 'Modelos prontos'}).click();
  await expect(page).toHaveURL(/aba=modelos/);
  const panel = page.locator('#presets-panel');
  await expect(panel).toContainText('Não são os "modelos de produto" da biblioteca');
  await expect(panel.locator('.pre-card')).toHaveCount(2);
  await expect(panel.locator('.pre-card').first()).toContainText('Floral');
  await expect(panel.locator('.pre-card').first()).toContainText('Destaque');
  await expect(panel.locator('.pre-card').first()).toContainText('Ligado');
  expect(await serious(page)).toEqual([]);
  // Para a página própria e de volta: a aba e o produto são lembrados.
  await panel.getByRole('link', {name: 'Gerenciar modelos prontos'}).click();
  await expect(page).toHaveURL(/modelos-predefinidos\?produto=bolo-confeitado/);
  await expect(page.locator('.page-crumb')).toContainText('Catálogo e preços / Bolo Confeitado / Modelos prontos');
  await expect(page.locator('#list .pre-card')).toHaveCount(2);
  await page.getByRole('link', {name: '← Voltar ao produto'}).click();
  await expect(page).toHaveURL(/editar\?id=bolo-confeitado&aba=modelos/);
  await expect(page.getByRole('tab', {name: 'Modelos prontos'})).toHaveAttribute('aria-selected', 'true');
  // Direto pela URL, e o botão Editar de um modelo abre o formulário dele.
  await page.goto(`/painel/modelos/editar?id=${id}&aba=modelos`);
  await page.locator('#pre-chocolate').getByRole('link', {name: 'Editar o modelo Chocolate'}).click();
  await expect(page.getByLabel('Nome do modelo')).toHaveValue('Chocolate');
});

test('gerenciar um modelo muda só o modelo: opções e preços do produto e o outro modelo ficam como estavam', async ({page}) => {
  await page.setViewportSize({width: 1344, height: 900});
  await shop(page);
  const before = (await view(page)).draft.document.productTypes.find(x => x.id === id);
  await page.goto(`/painel/modelos-predefinidos?produto=${id}#pre-floral`);
  await expect(page.getByLabel('Nome do modelo')).toHaveValue('Floral');
  await page.getByLabel('Nome do modelo').fill('Floral de verão');
  const saved = page.waitForResponse(r => r.url().endsWith('/catalog') && r.request().method() === 'PUT'); // concluir já salva o rascunho
  await page.getByRole('button', {name: 'Concluir modelo'}).click();
  expect((await saved).ok()).toBeTruthy();
  const after = (await view(page)).draft.document.productTypes.find(x => x.id === id);
  expect(after.presets.find(p => p.id === 'floral').name).toBe('Floral de verão');
  expect(after.presets.find(p => p.id === 'chocolate')).toEqual(before.presets.find(p => p.id === 'chocolate'));
  expect(after.attributes).toEqual(before.attributes); // opções, preços, alergênicos: do produto, intactos
  expect(after.baseCents).toEqual(before.baseCents);
  expect((await view(page)).published).toBeFalsy(); // nada é publicado sozinho
});
