import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

async function shop(page, name, product = 'Bolo Baby') {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`${name} ${stamp}`);
  await page.getByLabel('E-mail').fill(`${name.toLowerCase()}-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await page.goto('/painel/catalogo');
  await page.locator('.kind', {hasText: product}).first().getByRole('checkbox').check();
  await expect(page.locator('#message')).toContainText('Salvo no rascunho');
}
const id = 'bolo-baby';
const open = async (page, extra = '') => { await page.goto(`/painel/modelos/editar?id=${id}${extra}`); await expect(page.locator('#readiness .sc')).toBeVisible(); };
const view = async page => (await page.request.get('/api/v1/shop/catalog')).json();
const mineOf = v => v.readiness.find(r => r.productId === id);
const blocking = async page => mineOf(await view(page)).issues.filter(i => i.severity === 'BLOCKING').length;
const dialog = page => page.getByRole('dialog');

test('status card, tabs and the list by group replace the red box', async ({page}) => {
  await shop(page, 'Cartao');
  const total = await blocking(page);
  await open(page);
  const card = page.locator('#readiness .sc');
  await expect(card).toContainText('Preparando para publicar');
  await expect(card).toContainText(`${total} pendências · 0 resolvidas`);
  await expect(card).toContainText('0% das pendências iniciais resolvidas');
  await expect(page.locator('#problems')).toHaveCount(0); // the red box is gone
  // The form starts right below the card and the tabs.
  const tabs = page.getByRole('tablist');
  await expect(tabs.getByRole('tab')).toHaveText(['Produto', 'Etapas e opções', 'Preços', 'Regras', 'Modelos prontos']);
  await expect(page.getByRole('tab', {name: 'Etapas e opções'})).toHaveAttribute('aria-selected', 'true');
  // By group: Precificação first, then the steps in the customer's order, with the real counts.
  const rows = page.locator('.gl-row');
  await expect(rows.first()).toContainText('Precificação');
  await expect(rows.first()).toContainText('Configuração do produto');
  const massa = rows.filter({hasText: 'Massa'});
  const v = await view(page);
  const massaCount = mineOf(v).issues.filter(i => i.severity === 'BLOCKING' && i.attrId === 'massa').length;
  await expect(massa).toContainText(`${massaCount} pendências`);
  await expect(rows.filter({hasText: 'Tamanho'})).toContainText('✓ Completo');
  expect((await card.boundingBox()).height).toBeLessThan(200);
});

test('› opens the drawer filtered by the group; Esc closes it and the focus goes back', async ({page}) => {
  await shop(page, 'Painel');
  await open(page);
  const massa = page.getByRole('button', {name: 'Revisar Massa'});
  await massa.click();
  const d = dialog(page);
  await expect(d).toBeVisible();
  await expect(d.getByRole('heading', {name: 'Massa'})).toBeVisible();
  await expect(d.locator('#close')).toBeFocused();
  await expect(d.locator('.dw-row')).toHaveCount(4);
  await expect(d.getByRole('button', {name: /^Alergênicos 4$/})).toBeVisible();
  await expect(d.getByRole('button', {name: /^Preços 0$/})).toBeVisible();
  await d.getByRole('button', {name: '‹ Todas as pendências'}).click();
  await expect(d.getByRole('heading', {name: 'Pendências de publicação'})).toBeVisible();
  await expect(d.locator('.dw-row').first()).toBeVisible();
  const all = await blocking(page);
  await expect(d.getByRole('button', {name: /^Todas$/})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(d).toBeHidden();
  await expect(massa).toBeFocused();
  // The overlay closes it too.
  await massa.click();
  await page.locator('.dw-overlay').click({position: {x: 5, y: 5}});
  await expect(d).toBeHidden();
});

test('allergens: real options of the item, a confirmation for "mark all", server record, ready state', async ({page}) => {
  await shop(page, 'Alergenos');
  // A real price, so that once the allergens are settled nothing at all is left to say (no issues, not even a warning).
  const v0 = await view(page), doc0 = v0.draft.document;
  doc0.productTypes.find(t => t.id === id).baseCents = 10000;
  expect((await page.request.put('/api/v1/shop/catalog', {data: {revision: v0.draft.revision, document: doc0}})).ok()).toBeTruthy();
  await open(page);
  await page.locator('#ri-review').click();
  const d = dialog(page);
  // The real allergens of one option, inline; nothing is "reviewed" blindly.
  await d.getByRole('button', {name: /^Ver alergênicos de/}).first().click();
  await expect(d.getByRole('combobox', {name: /^Glúten em /}).first()).toBeVisible();
  // "Mark all" asks first, with the warning.
  await d.locator('#mark-all').click();
  await expect(d.getByRole('alert')).toContainText('O cliente confia nesta informação');
  await d.getByRole('button', {name: 'Cancelar'}).click();
  await expect(d.locator('#mark-all')).toBeVisible();
  await d.locator('#mark-all').click();
  await d.locator('#confirm-all').click();
  await d.locator('#save').click();
  await expect(page.locator('.pr-toast')).toContainText('pendências resolvidas');
  await expect.poll(() => blocking(page)).toBe(0);
  // Ready: the card, the drawer and the server agree; the server recorded who and when.
  await expect(page.locator('#readiness .sc')).toContainText('Pronto para publicar');
  await expect(page.locator('#readiness .sc')).toContainText('100% das pendências iniciais resolvidas');
  const reviewed = (await view(page)).draft.document.productTypes.find(t => t.id === id).attributes.flatMap(a => a.options).find(o => o.allergensReviewedAt);
  expect(reviewed.allergensReviewedBy).toMatch(/@exemplo\.test$/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', {name: 'Ver verificações'})).toBeVisible();
  // Publicar follows the normal flow (the catalog page); it never publishes by itself.
  await page.locator('#publish-top').click();
  await expect(page).toHaveURL(/\/painel\/catalogo$/);
  expect((await view(page)).publishedVersion).toBe(0);
  await expect(page.locator('#readiness')).toBeVisible(); // the catalog page reads the reports: none may be null
  await expect(page.locator('#readiness')).toContainText('Tudo pronto para publicar');
  await expect(page.locator('#readiness')).not.toContainText('null'); // a missing child is nothing, never the word "null"
  expect(mineOf(await view(page)).issues.filter(i => i.severity === 'BLOCKING')).toEqual([]);
});

test('prices in bulk and the origin of the price, kept after a reload', async ({page}) => {
  await shop(page, 'Precos');
  // The server keeps the options without a value, so the panel has prices to settle.
  const v = await view(page);
  const doc = v.draft.document, t = doc.productTypes.find(x => x.id === id);
  t.attributes.forEach(a => a.options.forEach(o => { if (o.charge === 'by_size') o.charge = 'fixed'; if (o.charge !== 'on_request') o.priceCents = null; }));
  t.baseCents = null; t.basePerKgCents = null;
  expect((await page.request.put('/api/v1/shop/catalog', {data: {revision: v.draft.revision, document: doc}})).ok()).toBeTruthy();
  let keepEmpty = true; // the editor fills empty prices with R$ 0,00 when it opens: here the server must keep them empty
  await page.route('**/api/v1/shop/catalog', async route => {
    const req = route.request();
    if (req.method() !== 'PUT' || !keepEmpty) return route.continue();
    const body = JSON.parse(req.postData());
    body.document.productTypes.find(x => x.id === id).attributes.forEach(a => a.options.forEach(o => { if (o.charge !== 'on_request') o.priceCents = null; }));
    return route.continue({postData: JSON.stringify(body)});
  });
  await open(page);
  const card = page.locator('#readiness .sc');
  await expect(card).toContainText('Preparando para publicar');
  await page.locator('#ri-review').click();
  const d = dialog(page);
  // Filters carry the real counts.
  // Origin of the price: the real choices; saving it removes that pendency.
  await expect(d.locator('#origin')).toBeVisible();
  const before = await blocking(page);
  await d.locator('#origin').selectOption('base');
  await d.getByLabel('Preço base, em reais').fill('10');
  await d.locator('#save-origin').click();
  await expect.poll(() => blocking(page)).toBeLessThan(before);
  await expect(d.locator('#origin')).toHaveCount(0);
  keepEmpty = false;
  // Prices in bulk: select all, apply R$ 50, save: "Preços" goes to zero and it survives a reload.
  await d.getByRole('button', {name: /^Preços [1-9]/}).click();
  await d.locator('#allcheck').check();
  await d.locator('#bulk').fill('50');
  await d.locator('#apply').click();
  await d.locator('#save').click();
  await expect(d.getByRole('button', {name: /^Preços 0$/})).toBeVisible();
  const saved = (await view(page)).draft.document.productTypes.find(x => x.id === id);
  expect(saved.attributes.flatMap(a => a.options).filter(o => o.priceCents === 5000).length).toBeGreaterThan(5);
  await page.reload();
  await expect(page.locator('#readiness .sc')).toBeVisible();
  await page.locator('#ri-review').click();
  await expect(dialog(page).getByRole('button', {name: /^Preços 0$/})).toBeVisible();
});

test('"Abrir" takes the shop to the tab and the field, highlights it and gives the way back', async ({page}) => {
  await shop(page, 'Navega');
  const v = await view(page);
  const doc = v.draft.document;
  const attr = doc.productTypes.find(t => t.id === id).attributes.find(a => a.required && a.interaction !== 'text' && a.active);
  attr.options.forEach(o => { o.active = false; });
  expect((await page.request.put('/api/v1/shop/catalog', {data: {revision: v.draft.revision, document: doc}})).ok()).toBeTruthy();
  await open(page, '&aba=regras'); // opens on another tab: the navigator must take the shop to the right one
  await expect(page.getByRole('tab', {name: 'Regras'})).toHaveAttribute('aria-selected', 'true');
  await page.locator('#ri-review').click();
  const d = dialog(page);
  await d.getByRole('button', {name: new RegExp(`^Abrir no editor: ${attr.name}`)}).first().click();
  await expect(page).toHaveURL(/aba=etapas/);
  await expect(page.locator('.flash').first()).toBeVisible();
  await expect(page.locator(`#step-${attr.id}`)).toBeInViewport();
  await page.getByRole('button', {name: /Voltar às pendências/}).click();
  await expect(d).toBeVisible();
});

test('every field is in a tab; ?aba= opens the right one; arrows move between tabs', async ({page}) => {
  await shop(page, 'Abas');
  await open(page, '&aba=precos');
  await expect(page.getByRole('tab', {name: 'Preços'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByLabel('Preço base (R$)')).toBeVisible();
  await expect(page.getByLabel('Quantidade mínima')).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Montagem, prazo por peso e pesagem'})).toBeVisible();
  await page.getByRole('tab', {name: 'Preços'}).press('ArrowLeft');
  await expect(page.getByRole('tab', {name: 'Etapas e opções'})).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', {name: 'Etapas e opções'}).press('ArrowLeft');
  await expect(page.getByRole('tab', {name: 'Produto'})).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/aba=produto/);
  for (const label of ['Nome', 'Descrição curta', 'À venda (ligado)']) await expect(page.getByLabel(label).first()).toBeVisible();
  await expect(page.getByText('Desenho 3D que o cliente vê')).toBeVisible();
  await expect(page.getByText('Enviar foto do produto')).toBeVisible();
  await page.getByRole('tab', {name: 'Produto'}).press('ArrowRight');
  await page.getByRole('tab', {name: 'Etapas e opções'}).press('ArrowRight');
  await page.getByRole('tab', {name: 'Preços'}).press('ArrowRight');
  await expect(page.getByRole('tab', {name: 'Regras'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', {name: 'Regras entre opções'})).toBeVisible();
  await page.getByRole('tab', {name: 'Regras'}).press('ArrowRight');
  await expect(page.getByRole('tab', {name: 'Modelos prontos'})).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', {name: 'Modelos prontos'}).press('ArrowRight'); // wraps around
  await expect(page.getByRole('tab', {name: 'Produto'})).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', {name: 'Produto'}).press('End');
  await expect(page.getByRole('tab', {name: 'Modelos prontos'})).toHaveAttribute('aria-selected', 'true');
  // The old red box and the old "resolver em lote" are gone.
  await expect(page.getByRole('heading', {name: 'Resolver em lote'})).toHaveCount(0);
});

test('on a phone: no sideways scroll, a full-width drawer, accessible', async ({page}) => {
  await page.setViewportSize({width: 375, height: 800});
  await shop(page, 'Celular');
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.locator('#ri-review').click();
  const d = dialog(page);
  await expect(d).toBeVisible();
  const box = await d.boundingBox();
  expect(box.width).toBeLessThanOrEqual(376);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect((await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))).toEqual([]);
  await page.screenshot({path: `${process.env.SHOTS || '/tmp'}/central-mobile.png`});
  await page.keyboard.press('Escape');
  await expect(d).toBeHidden();
  expect((await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))).toEqual([]);
});

test('ticking "É um alimento" keeps the allergen block open and the options appear at once', async ({page}) => {
  await shop(page, 'Bloco');
  await open(page);
  await page.locator('.pstep').first().getByRole('button', {name: 'Editar'}).click();
  const block = page.locator('.opt details', {hasText: 'Alergênicos'}).first();
  await block.locator('summary').click();
  const edible = block.getByLabel('É um alimento (precisa declarar alergênicos)');
  if (await edible.isChecked()) await edible.uncheck();
  await expect(block).toHaveJSProperty('open', true);
  await edible.check();
  await expect(block).toHaveJSProperty('open', true);
  await expect(block.getByLabel('Já conferi os alergênicos desta opção')).toBeVisible();
  await block.getByLabel('Contém', {exact: true}).first().check();
  await expect(block.getByLabel('Já conferi os alergênicos desta opção')).not.toBeChecked();
  await block.getByLabel('Já conferi os alergênicos desta opção').check();
  await expect(block).toHaveJSProperty('open', true);
  await expect(block.locator('summary')).toContainText('conferidos');
});
