import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {signUp} from './cadastro-helper.mjs';

// Custos e rentabilidade, entrega 2: o cadastro de insumos. Os valores abaixo são fixtures de teste.
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

async function shop(page) {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await signUp(page, {shop: `Custos ${stamp}`, email: `custos-${stamp}@exemplo.test`});
}

async function add(page, {name, kind, unit, qty, price, yieldPct, source}) {
  await page.getByRole('button', {name: 'Novo insumo'}).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByLabel('Nome').fill(name);
  if (kind) await sheet.getByLabel('O que mede').selectOption(kind);
  if (unit) await sheet.getByLabel('Unidade de compra').selectOption(unit);
  await sheet.getByLabel('Quanto vem na embalagem').fill(qty);
  await sheet.getByLabel('Preço da embalagem').fill(price);
  if (yieldPct) await sheet.getByLabel('Rendimento (%)').fill(yieldPct);
  if (source) await sheet.getByLabel('Origem do custo (opcional)').fill(source);
  await sheet.getByRole('button', {name: 'Salvar'}).click();
  await expect(sheet).toBeHidden();
}
const row = (page, name) => page.locator('.cost-row', {hasText: name});

test('cadastro de insumos: custo certo, busca, edição com histórico, inativar e reativar', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  await page.goto('/painel/custos#insumos');
  await expect(page.getByRole('heading', {name: 'Custos e rentabilidade', level: 1})).toBeVisible();
  await expect(page.locator('#menu [aria-current=page]')).toHaveText('Custos e rentabilidade');

  // As seis abas existem, e nenhuma está desligada.
  await expect(page.getByRole('tab')).toHaveCount(5);
  await expect(page.getByRole('tab', {name: 'Insumos'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[role=tab][aria-disabled=true]')).toHaveCount(0);

  // Vazio.
  await expect(page.locator('.cost-empty')).toContainText('Nenhum insumo cadastrado ainda');
  expect(await serious(page)).toEqual([]);

  // Novo insumo: a prévia usa a mesma conta do servidor.
  await page.getByRole('button', {name: 'Novo insumo'}).click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('heading', {name: 'Novo insumo'})).toBeVisible();
  await expect(sheet.getByLabel('Nome')).toBeFocused();
  await expect(sheet.getByLabel('Unidade de compra')).toHaveValue('kg');
  await sheet.getByLabel('Nome').fill('Farinha de trigo');
  await sheet.getByLabel('Quanto vem na embalagem').fill('1');
  await sheet.getByLabel('Preço da embalagem').fill('6,50');
  await expect(page.locator('#preview')).toContainText('R$ 6,50 / kg');
  await expect(page.locator('#preview')).toContainText('R$ 0,0065 por g');
  await sheet.getByLabel('Rendimento (%)').fill('80');
  await expect(page.locator('#preview')).toContainText('R$ 8,13 / kg'); // 8,125 arredonda para cima
  expect(await serious(page)).toEqual([]);
  // Tipos e unidades: litro só para volume; peso nunca vira volume.
  await sheet.getByLabel('O que mede').selectOption('volume');
  await expect(sheet.getByLabel('Unidade de compra').locator('option')).toHaveText(['L (litro)', 'ml (mililitro)']);
  await sheet.getByLabel('O que mede').selectOption('mass');
  await sheet.getByRole('button', {name: 'Salvar'}).click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('#message')).toContainText('Insumo cadastrado');
  const flour = row(page, 'Farinha de trigo');
  await expect(flour).toContainText('1 kg por R$ 6,50');
  await expect(flour).toContainText('R$ 8,13 / kg');
  await expect(flour).toContainText('R$ 0,0081 por g');
  await expect(flour).toContainText('80%');
  await expect(page.getByRole('button', {name: 'Novo insumo'})).toBeFocused(); // o foco volta a quem abriu

  await add(page, {name: 'Leite integral', kind: 'volume', unit: 'L', qty: '1', price: '5,00'});
  await add(page, {name: 'Ovos', kind: 'unit', qty: '30', price: '18,00', source: 'Feira'});
  await expect(row(page, 'Leite integral')).toContainText('R$ 5,00 / L');
  await expect(row(page, 'Ovos')).toContainText('R$ 0,60 / un');
  await expect(row(page, 'Ovos')).toContainText('Feira');

  // Busca (sem diferenciar maiúsculas) e filtro de tipo.
  await page.getByLabel('Buscar insumo').fill('LEI');
  await expect(page.locator('.cost-row')).toHaveCount(1);
  await page.getByLabel('Buscar insumo').fill('');
  await page.getByLabel('Tipo').selectOption('unit');
  await expect(page.locator('.cost-row')).toHaveCount(1);
  await page.getByLabel('Buscar insumo').fill('zzz');
  await expect(page.locator('.cost-empty')).toContainText('Nenhum insumo encontrado');
  await page.getByLabel('Buscar insumo').fill('');
  await page.getByLabel('Tipo').selectOption('');
  await expect(page.locator('.cost-row')).toHaveCount(3);

  // Validação do servidor aparece no formulário, no campo certo.
  await page.getByRole('button', {name: 'Novo insumo'}).click();
  await sheet.getByLabel('Nome').fill('farinha DE trigo');
  await sheet.getByLabel('Quanto vem na embalagem').fill('2');
  await sheet.getByLabel('Preço da embalagem').fill('3,00');
  await sheet.getByRole('button', {name: 'Salvar'}).click();
  await expect(sheet.getByRole('alert')).toContainText('Já existe um insumo ativo');
  await expect(sheet.getByLabel('Nome')).toHaveAttribute('aria-invalid', 'true');
  await sheet.getByLabel('Nome').fill('Farinha integral');
  await sheet.getByLabel('Quanto vem na embalagem').fill('0');
  await sheet.getByRole('button', {name: 'Salvar'}).click();
  await expect(sheet.getByRole('alert')).toContainText('maior que zero');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();

  // Editar o preço: o histórico guarda o antes e o depois.
  await flour.getByRole('button', {name: 'Editar Farinha de trigo'}).click();
  await expect(sheet.getByLabel('Preço da embalagem')).toHaveValue('6,50');
  await sheet.getByLabel('Preço da embalagem').fill('8,00');
  await sheet.getByRole('button', {name: 'Salvar'}).click();
  await expect(sheet).toBeHidden();
  await expect(flour).toContainText('R$ 10,00 / kg');
  await flour.getByRole('button', {name: 'Editar Farinha de trigo'}).click();
  const history = page.locator('#history li');
  await expect(history).toHaveCount(2);
  await expect(history.first()).toContainText('Custo alterado');
  await expect(history.first()).toContainText('R$ 6,50 → R$ 8,00');
  await expect(history.last()).toContainText('Cadastrado');
  await page.getByRole('button', {name: 'Cancelar'}).click();

  // Inativar tira da lista padrão sem apagar; reativar volta.
  await flour.getByRole('button', {name: 'Editar Farinha de trigo'}).click();
  await page.getByRole('button', {name: 'Inativar'}).click();
  await expect(page.locator('#message')).toContainText('Insumo inativado');
  await expect(row(page, 'Farinha de trigo')).toHaveCount(0);
  await page.getByLabel('Situação').selectOption('inactive');
  await expect(row(page, 'Farinha de trigo')).toContainText('Inativo');
  await row(page, 'Farinha de trigo').getByRole('button', {name: /Editar/}).click();
  await expect(sheet.getByLabel('Nome')).toBeDisabled(); // inativo não se edita, só se reativa
  await page.getByRole('button', {name: 'Reativar'}).click();
  await expect(page.locator('#message')).toContainText('Insumo reativado');
  await page.getByLabel('Situação').selectOption('active');
  await expect(row(page, 'Farinha de trigo')).toBeVisible();
});

test('outra pessoa alterou o insumo: o conflito é explicado e a versão atual pode ser vista', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  await page.goto('/painel/custos#insumos');
  await add(page, {name: 'Chocolate', kind: 'mass', qty: '1', price: '40,00'});
  await row(page, 'Chocolate').getByRole('button', {name: /Editar/}).click();
  const sheet = page.getByRole('dialog');
  // Enquanto o formulário está aberto, o preço é mudado por outra aba.
  const list = await (await page.request.get('/api/v1/shop/costs/ingredients')).json();
  const i = list.items[0];
  const res = await page.request.put(`/api/v1/shop/costs/ingredients/${i.id}`, {data: {name: i.name, kind: i.kind, purchaseUnit: i.purchaseUnit, packQty: i.packQty, priceCents: 4500, yieldPercent: i.yieldPercent, revision: i.revision}});
  expect(res.status()).toBe(200);
  await sheet.getByLabel('Preço da embalagem').fill('42,00');
  await sheet.getByRole('button', {name: 'Salvar'}).click();
  await expect(sheet.getByRole('alert')).toContainText('alterado por outra pessoa');
  await sheet.getByRole('button', {name: 'Ver a versão atual'}).click();
  await expect(page.getByRole('dialog').getByLabel('Preço da embalagem')).toHaveValue('45,00');
});

test('muitos insumos: páginas de 25, anterior e próxima', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  for (let n = 1; n <= 30; n++) {
    const r = await page.request.post('/api/v1/shop/costs/ingredients', {data: {name: `Insumo ${String(n).padStart(2, '0')}`, kind: 'unit', purchaseUnit: 'un', packQty: '10', priceCents: 100 + n}});
    expect(r.status()).toBe(201);
  }
  await page.goto('/painel/custos#insumos');
  await expect(page.locator('.cost-row')).toHaveCount(25);
  await expect(page.locator('#range')).toHaveText('1–25 de 30');
  await expect(page.getByRole('button', {name: 'Anterior'})).toBeDisabled();
  await page.getByRole('button', {name: 'Próxima'}).click();
  await expect(page.locator('.cost-row')).toHaveCount(5);
  await expect(page.locator('#range')).toHaveText('26–30 de 30');
  await expect(page.getByRole('button', {name: 'Próxima'})).toBeDisabled();
  await page.getByRole('button', {name: 'Anterior'}).click();
  await expect(page.locator('.cost-row')).toHaveCount(25);
});

test('erro ao carregar: aviso e nova tentativa', async ({page}) => {
  await shop(page);
  let fail = true;
  await page.route('**/api/v1/shop/costs/ingredients?*', route => fail ? route.fulfill({status: 500, json: {title: 'Erro interno', code: 'INTERNAL'}}) : route.continue());
  await page.goto('/painel/custos#insumos');
  await expect(page.getByRole('alert')).toContainText('Não foi possível carregar os insumos');
  fail = false;
  await page.getByRole('button', {name: 'Tentar de novo'}).click();
  await expect(page.locator('.cost-empty')).toBeVisible();
});

test('celular: cartões, formulário em tela cheia, sem rolagem lateral', async ({page}) => {
  await page.setViewportSize({width: 360, height: 780});
  await shop(page);
  const r = await page.request.post('/api/v1/shop/costs/ingredients', {data: {name: 'Chocolate em barra meio amargo com um nome bem comprido para testar', kind: 'mass', purchaseUnit: 'kg', packQty: '2,5', priceCents: 12345, yieldPercent: '92,5', source: 'Fornecedor com nome longo de teste'}});
  expect(r.status()).toBe(201);
  await page.goto('/painel/custos#insumos');
  await expect(page.locator('.cost-row')).toHaveCount(1);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await expect(page.locator('.cost-row .fact dt').first()).toBeVisible(); // no celular cada dado tem seu rótulo
  const edit = await page.getByRole('button', {name: /^Editar/}).boundingBox();
  expect(edit.height).toBeGreaterThanOrEqual(44);
  // As abas rolam na horizontal sem alargar a página, e a ativa está visível.
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await expect(page.getByRole('tab', {name: 'Insumos'})).toBeInViewport();
  expect(await serious(page)).toEqual([]);

  await page.getByRole('button', {name: /^Editar/}).click();
  const sheet = page.getByRole('dialog');
  await expect(sheet).toBeVisible();
  const box = await sheet.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(359);
  expect(box.height).toBeGreaterThanOrEqual(779);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  // O botão Salvar fica à vista, sem rolar o formulário inteiro.
  await expect(sheet.getByRole('button', {name: 'Salvar'})).toBeInViewport();
  expect(await serious(page)).toEqual([]);
  await sheet.getByRole('button', {name: 'Fechar'}).click();

  for (const width of [320, 390, 414, 768, 1024, 1440]) {
    await page.setViewportSize({width, height: 800});
    expect(await sideways(page), `${width}px`).toBeLessThanOrEqual(0);
  }
});

// Entrega 3A: fichas técnicas e receitas.
// Loja nova já traz os modelos da biblioteca, desligados: liga o bolo confeitado para ter o que ficar em ficha.
async function withProduct(page) {
  const v = await (await page.request.get('/api/v1/shop/catalog')).json();
  v.draft.document.productTypes.find(t => t.id === 'bolo-confeitado').active = true;
  const put = await page.request.put('/api/v1/shop/catalog', {data: {revision: v.draft.revision, document: v.draft.document}});
  expect(put.ok(), await put.text()).toBeTruthy();
}
const flourBody = {name: 'Farinha de trigo', kind: 'mass', purchaseUnit: 'kg', packQty: '1', priceCents: 650, yieldPercent: '100'};

test('fichas técnicas: receita com fator de correção, ficha de um componente e pendências', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  expect((await page.request.post('/api/v1/shop/costs/ingredients', {data: flourBody})).status()).toBe(201);
  await withProduct(page);
  await page.goto('/painel/custos#fichas');
  await expect(page.getByRole('tab', {name: 'Fichas técnicas'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', {name: 'Fichas técnicas', level: 2})).toBeVisible();
  await expect(page.locator('.f-summary')).toContainText('pendências de custo');
  await expect(page.locator('.f-summary')).toContainText('nunca como zero');
  await expect(page.locator('#fichas-area')).not.toContainText('null');
  expect(await serious(page)).toEqual([]);

  // Receita sem nome: o servidor explica.
  await page.getByRole('button', {name: 'Nova receita'}).click();
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByRole('heading', {name: 'Nova receita'})).toBeVisible();
  await dlg.getByRole('button', {name: 'Salvar ficha'}).click();
  await expect(dlg.locator('#fsheet-note')).toContainText('nome');

  // Composição: 300 g de farinha com correção de 110% rendendo 1 kg: R$ 2,145 → prévia R$ 2,15.
  await dlg.getByLabel('Nome da receita').fill('Massa de teste');
  await dlg.getByLabel('Item da linha 1').selectOption({label: 'Farinha de trigo'});
  await dlg.getByLabel('Quantidade da linha 1').fill('300');
  await dlg.getByLabel('Unidade da linha 1').selectOption('g');
  await dlg.getByLabel('Fator de correção da linha 1, em porcentagem').fill('110');
  await expect(dlg.locator('#fs-preview')).toContainText('R$ 2,15');
  await expect(dlg.locator('#fl-cost-0')).toHaveText('R$ 2,15');
  expect(await serious(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/fichas-editor.png`});
  await dlg.getByRole('button', {name: 'Salvar ficha'}).click();
  await expect(dlg).toBeHidden();
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/fichas-lista.png`, fullPage: true});
  const rec = page.locator('.f-target', {hasText: 'Massa de teste'});
  await expect(rec).toContainText('Completa');
  await expect(rec).toContainText('R$ 2,15');

  // A receita aparece como opção em outra ficha; e o custo manual não soma com a composição.
  const firstProduct = page.locator('.f-product').first();
  await firstProduct.locator('> summary').click();
  await firstProduct.getByRole('button', {name: /^Criar ficha de .+: /}).first().click();
  await expect(dlg.getByRole('heading', {name: /^Ficha:/})).toBeVisible();
  await expect(dlg.getByLabel('Item da linha 1').locator('option', {hasText: 'Massa de teste'})).toHaveCount(1);
  await dlg.getByLabel('Informar o custo direto').check();
  await expect(dlg.getByLabel('Custo total da ficha')).toBeVisible();
  await dlg.getByLabel('Custo total da ficha').fill('4,50');
  await expect(dlg.locator('#fs-preview')).toContainText('R$ 4,50');
  await dlg.getByRole('button', {name: 'Salvar ficha'}).click();
  await expect(dlg).toBeHidden();
  await expect(firstProduct.locator('.f-target', {hasText: 'Completa'}).first()).toContainText('R$ 4,50');

  // Editar mostra o histórico; inativar tira a receita das opções.
  await rec.getByRole('button', {name: 'Editar receita Massa de teste'}).click();
  await expect(dlg.getByRole('heading', {name: 'Editar receita'})).toBeVisible();
  await expect(dlg.locator('#fs-history li').first()).toContainText('Criada');
  // Duplicar abre um rascunho não salvo: fechar não cria nada.
  await dlg.getByRole('button', {name: 'Duplicar'}).click();
  await expect(dlg.getByLabel('Nome da receita')).toHaveValue('Massa de teste (cópia)');
  await dlg.getByRole('button', {name: 'Cancelar'}).click();
  await expect(page.locator('.f-target', {hasText: 'Massa de teste'})).toHaveCount(1);
  await rec.getByRole('button', {name: 'Editar receita Massa de teste'}).click();
  await dlg.getByRole('button', {name: 'Inativar'}).click();
  await expect(dlg).toBeHidden();
  await expect(page.locator('.f-target', {hasText: 'Massa de teste'})).toHaveCount(0);
  await expect(page.locator('#message')).toContainText('inativada');
});

test('fichas técnicas: celular, sem rolagem lateral, editor em tela cheia', async ({page}) => {
  await page.setViewportSize({width: 360, height: 740});
  await shop(page);
  expect((await page.request.post('/api/v1/shop/costs/ingredients', {data: flourBody})).status()).toBe(201);
  await withProduct(page);
  await page.goto('/painel/custos#fichas');
  await expect(page.locator('.f-product').first()).toBeVisible();
  await page.locator('.f-product').first().locator('> summary').click();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await page.getByRole('button', {name: 'Nova receita'}).click();
  const dlg = page.getByRole('dialog');
  await dlg.getByLabel('Nome da receita').fill('Calda');
  await dlg.getByRole('button', {name: 'Adicionar insumo ou receita'}).click();
  await expect(dlg.getByLabel('Item da linha 2')).toBeVisible();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  const box = await dlg.boundingBox();
  expect(box.width).toBeLessThanOrEqual(360);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/fichas-celular.png`});
  expect(await serious(page)).toEqual([]);
});

// Entrega 3B: consumo por atributo, custo do modelo de referência e trava de insumo em uso.
const DOCE = {"id":"doce","name":"Doce","summary":"","active":true,"position":0,"baseCents":null,"basePerKgCents":null,"quantity":{"min":1,"max":5,"step":1},"groups":[{"id":"g","name":"G","position":0}],"attributes":[{"id":"tam","groupId":"g","name":"Tamanho","active":true,"position":0,"interaction":"size","required":true,"min":0,"max":0,"options":[{"id":"p","name":"1 kg","active":true,"position":0,"charge":"fixed","priceCents":0,"weightG":1000,"byWeight":true,"edible":false,"allergensReviewed":true,"contains":[],"mayContain":[]}]},{"id":"massa","groupId":"g","name":"Massa","active":true,"position":1,"interaction":"single","required":true,"min":0,"max":0,"options":[{"id":"m1","name":"Baunilha","active":true,"position":0,"charge":"per_kg","priceCents":100,"edible":false,"allergensReviewed":true,"contains":[],"mayContain":[]}]},{"id":"recheio","groupId":"g","name":"Recheio","active":true,"position":2,"interaction":"multi","required":false,"min":0,"max":2,"options":[{"id":"r1","name":"Doce","active":true,"position":0,"charge":"per_kg","priceCents":100,"edible":false,"allergensReviewed":true,"contains":[],"mayContain":[]},{"id":"r2","name":"Fruta","active":true,"position":0,"charge":"per_kg","priceCents":100,"edible":false,"allergensReviewed":true,"contains":[],"mayContain":[]}]}],"rules":[],"presets":[{"id":"classico","name":"Clássico","active":true,"position":0,"selection":{"quantity":1,"tiers":0,"answers":[{"attr":"tam","options":[{"id":"p"}]},{"attr":"massa","options":[{"id":"m1"}]},{"attr":"recheio","options":[{"id":"r1"},{"id":"r2"}]}]}}]};

async function withDoce(page) {
  const v = await (await page.request.get('/api/v1/shop/catalog')).json();
  v.draft.document.productTypes.push(DOCE);
  const put = await page.request.put('/api/v1/shop/catalog', {data: {revision: v.draft.revision, document: v.draft.document}});
  expect(put.ok(), await put.text()).toBeTruthy();
  // O doce não tem custo de base nem vai em caixa: a loja declara, senão o custo fica pendente.
  const declared = await page.request.put('/api/v1/shop/costs/products', {data: {productId: 'doce', base: 'not_applicable', packaging: 'not_applicable', revision: 0}});
  expect(declared.ok(), await declared.text()).toBeTruthy();
}
const manual = (page, attr, option, cents) => page.request.post('/api/v1/shop/costs/sheets', {data: {kind: 'target', target: {productId: 'doce', attrId: attr, optionId: option}, outputQty: '1', outputUnit: 'kg', manualCostCents: cents}});

test('consumo por atributo: pendências, divisão por cotas e custo do modelo de referência', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  await withDoce(page);
  for (const [a, o, c] of [['massa', 'm1', 1000], ['recheio', 'r1', 2000], ['recheio', 'r2', 4000]]) expect((await manual(page, a, o, c)).status()).toBe(201);
  await page.goto('/painel/custos#fichas');
  const product = page.locator('.f-product', {hasText: 'Doce'});
  await product.locator('> summary').click();

  // Vendido por peso e sem consumo: nada de custo inventado, e o que falta aparece.
  await expect(product.locator('.f-ref-cost')).toContainText('Custo indisponível');
  await expect(product.locator('.f-pend summary')).toHaveText('2 pendências de custo');
  await expect(product.locator('.f-attr', {hasText: 'Massa'})).toContainText('Defina o consumo');
  await expect(product.locator('.f-attr', {hasText: 'Tamanho'}).getByRole('button')).toHaveCount(0); // o tamanho não tem consumo

  await product.getByRole('button', {name: 'Consumo de Massa'}).click();
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByRole('heading', {name: 'Consumo: Massa'})).toBeVisible();
  await dlg.getByLabel('Quanto da ficha entra no produto').selectOption('kg');
  await dlg.getByLabel('Quantidade', {exact: true}).fill('400');
  await dlg.locator('#cs-unit').selectOption('g');
  expect(await serious(page)).toEqual([]);
  await dlg.getByRole('button', {name: 'Salvar consumo'}).click();
  await expect(dlg).toBeHidden();
  await expect(product.locator('.f-attr', {hasText: 'Massa'})).toContainText('400 g por kg do produto');

  // Recheio: 600 g por produto, em cotas de 60% e 40%.
  await product.getByRole('button', {name: 'Consumo de Recheio'}).click();
  await dlg.getByLabel('Quanto da ficha entra no produto').selectOption('product');
  await dlg.getByLabel('Quantidade', {exact: true}).fill('600');
  await dlg.getByLabel('Dividir por cotas').check();
  await expect(dlg.getByLabel('Cota de Doce, em porcentagem')).toBeVisible();
  await dlg.getByLabel('Cota de Doce, em porcentagem').fill('60');
  await dlg.getByLabel('Cota de Fruta, em porcentagem').fill('40');
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/consumo-editor.png`});
  await dlg.getByRole('button', {name: 'Salvar consumo'}).click();
  await expect(dlg).toBeHidden();

  // 400 g de massa a R$ 10/kg + 360 g a R$ 20/kg + 240 g a R$ 40/kg = R$ 20,80, completo, sem pendências.
  await expect(product.locator('.f-ref-cost')).toContainText('Completa');
  await expect(product.locator('.f-ref-cost')).toContainText('R$ 20,80');
  await expect(product.locator('.f-pend')).toHaveCount(0);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/consumo-lista.png`, fullPage: true});

  // Quantidade fixa por opção: cada uma tem a sua, e o servidor recusa quantidade ilegível.
  await product.getByRole('button', {name: 'Consumo de Recheio'}).click();
  await dlg.getByLabel('Quantidade fixa para cada opção').check();
  await dlg.getByLabel('Quantidade fixa de Doce', {exact: true}).fill('abc');
  await dlg.getByLabel('Quantidade fixa de Fruta', {exact: true}).fill('100');
  await dlg.getByRole('button', {name: 'Salvar consumo'}).click();
  await expect(dlg.locator('#csheet-note')).toBeVisible();
  await dlg.getByLabel('Quantidade fixa de Doce', {exact: true}).fill('50');
  await dlg.getByRole('button', {name: 'Salvar consumo'}).click();
  await expect(dlg).toBeHidden();
  // 4,00 + 50 g a R$ 20/kg + 100 g a R$ 40/kg = R$ 9,00
  await expect(product.locator('.f-ref-cost')).toContainText('R$ 9,00');
});

test('insumo em uso: inativar pede confirmação e mostra as fichas afetadas', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  const f = await (await page.request.post('/api/v1/shop/costs/ingredients', {data: flourBody})).json();
  const r = await page.request.post('/api/v1/shop/costs/sheets', {data: {kind: 'recipe', name: 'Massa base', outputQty: '1', outputUnit: 'kg', lines: [{ref: 'ingredient', refId: f.id, qty: '500', unit: 'g'}]}});
  expect(r.status()).toBe(201);
  await page.goto('/painel/custos#insumos');
  await row(page, 'Farinha de trigo').getByRole('button', {name: 'Editar Farinha de trigo'}).click();
  const dlg = page.getByRole('dialog');
  await dlg.getByRole('button', {name: 'Inativar'}).click();
  await expect(dlg.locator('#sheet-note')).toContainText('é usado em fichas ativas');
  await expect(dlg.locator('#sheet-note .uses li')).toHaveText(['Massa base']);
  expect(await serious(page)).toEqual([]);
  await dlg.getByRole('button', {name: 'Inativar mesmo assim'}).click();
  await expect(dlg).toBeHidden();
  await expect(page.locator('#message')).toContainText('inativado');
});

test('consumo no celular: editor cabe na tela e a lista não rola para o lado', async ({page}) => {
  await page.setViewportSize({width: 360, height: 740});
  await shop(page);
  await withDoce(page);
  await page.goto('/painel/custos#fichas');
  const product = page.locator('.f-product', {hasText: 'Doce'});
  await product.locator('> summary').click();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await product.getByRole('button', {name: 'Consumo de Recheio'}).click();
  const dlg = page.getByRole('dialog');
  await dlg.getByLabel('Quanto da ficha entra no produto').selectOption('product');
  await dlg.getByLabel('Dividir por cotas').check();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect((await dlg.boundingBox()).width).toBeLessThanOrEqual(360);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/consumo-celular.png`});
  expect(await serious(page)).toEqual([]);
});

// Entrega 4: precificação (simulador) e política da loja.
const consume = (page, attr, body) => page.request.put('/api/v1/shop/costs/consumption', {data: {productId: 'doce', attrId: attr, revision: 0, ...body}});

test('precificação: sem custo completo não há margem; com custo, CMV, resultado e preços sugeridos', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  await withDoce(page);
  for (const [a, o, c] of [['massa', 'm1', 1000], ['recheio', 'r1', 2000], ['recheio', 'r2', 4000]]) expect((await manual(page, a, o, c)).status()).toBe(201);
  await page.goto('/painel/custos#preco');
  await expect(page.getByRole('tab', {name: 'Precificação'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-preco')).toContainText('não muda o preço do cardápio');
  const result = page.locator('#sim-result');

  // Sem consumo definido o custo é parcial: nenhuma margem, e o motivo aparece.
  await expect(result).toContainText('O custo está incompleto');
  await expect(result.locator('.sim-stats')).toHaveCount(0);
  await expect(result).toContainText('defina quanto deste atributo vai em cada produto');
  expect(await serious(page)).toEqual([]);

  // Completa o custo (R$ 20,80) e simula a R$ 80,00 com a política digitada, sem salvar.
  expect((await consume(page, 'massa', {basis: 'kg', strategy: 'equal', amount: '400', unit: 'g'})).ok()).toBeTruthy();
  expect((await consume(page, 'recheio', {basis: 'product', strategy: 'proportional', amount: '600', unit: 'g', options: [{optionId: 'r1', share: '60'}, {optionId: 'r2', share: '40'}]})).ok()).toBeTruthy();
  await page.reload();
  await page.getByLabel('Taxas e perdas (%)').fill('5');
  await page.getByLabel('Rateio de custos fixos por venda').fill('15,00');
  await page.getByLabel('Meta de CMV (%)').fill('30');
  await page.getByLabel('Meta de margem (%)').fill('20');
  await page.getByLabel('Preço simulado').fill('80,00');
  await expect(result.locator('.sim-stats').first()).toContainText('26,00%');          // CMV 20,80 / 80,00
  await expect(result.locator('.sim-stats').first()).toContainText('R$ 55,20');        // 80 - 20,80 - 4,00
  await expect(result.locator('.sim-stats').first()).toContainText('R$ 40,20');        // menos o rateio de 15,00
  await expect(result.locator('.sim-sugs')).toContainText('R$ 69,34');         // 20,80 / 0,30, para cima
  await expect(result.locator('.sim-sugs')).toContainText('R$ 47,74');         // (20,80 + 15) / 0,75, para cima
  await expect(result.locator('.sim-alerts')).toHaveCount(0);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/preco.png`, fullPage: true});

  // Preço abaixo do custo: prejuízo dito em palavras. Usar o preço sugerido o põe na simulação.
  await page.getByLabel('Preço simulado').fill('15,00');
  await expect(result.locator('.sim-alerts')).toContainText('prejuízo');
  expect(await serious(page)).toEqual([]);
  await result.getByRole('button', {name: 'Simular com este preço'}).first().click();
  await expect(page.getByLabel('Preço simulado')).toHaveValue('69,34');
  await expect(result.locator('.sim-stats').first()).toContainText('30,00%');

  // Simular não grava nada; salvar grava e volta preenchido.
  const before = await (await page.request.get('/api/v1/shop/costs/policy')).json();
  expect(before.saved).toBe(false);
  await page.getByRole('button', {name: 'Salvar como política da loja'}).click();
  await expect(page.locator('#message')).toContainText('Política da loja salva');
  await page.reload();
  await expect(page.getByLabel('Taxas e perdas (%)')).toHaveValue('5');
  await expect(page.getByLabel('Meta de margem (%)')).toHaveValue('20');
  await expect(page.getByLabel('Rateio de custos fixos por venda')).toHaveValue('15,00');

  // Valor inválido na política é explicado.
  await page.getByLabel('Taxas e perdas (%)').fill('95');
  await expect(result).toContainText('0% a 90%');
});

test('precificação no celular: sem rolagem lateral', async ({page}) => {
  await page.setViewportSize({width: 360, height: 740});
  await shop(page);
  await withDoce(page);
  await page.goto('/painel/custos#preco');
  await expect(page.locator('#sim-product')).toBeVisible();
  await page.getByLabel('Preço simulado').fill('50,00');
  await expect(page.locator('#sim-result')).not.toBeEmpty();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/preco-celular.png`, fullPage: true});
  expect(await serious(page)).toEqual([]);
});

// Entrega 5: visão geral. O cálculo é conferido nos testes do servidor (com pedidos de verdade); aqui se confere a tela.
const OVERVIEW = {from: '2026-12-01', to: '2026-12-30',
  policy: {saved: true, variableBps: 500, fixedCents: 1500, targetCmvBps: 3000, targetMarginBps: 2000, revision: 1},
  orders: {confirmed: 4, complete: 2, partial: 1, unavailable: 0, withoutRecord: 1}, revenueCents: 41400, deliveryRevenueCents: 2000, upcomingRevenueCents: 0, receivedCents: null,
  totals: {orders: 2, priceCents: 24000, costCents: 6240, cmvBps: 2600, variableCents: 1200, contributionCents: 16560, contributionBps: 6900, fixedCents: 3000, resultCents: 13560, resultBps: 5650},
  products: [
    {productId: 'bolo', name: 'Bolo de aniversário', units: 3, lines: 3, linesKnown: 2, priceCents: 24000, costCents: 6240, cmvBps: 2600, contributionCents: 16560, contributionBps: 6900},
    {productId: 'doce', name: 'Docinhos', units: 2, lines: 1, linesKnown: 0, priceCents: null, costCents: null, cmvBps: null, contributionCents: null, contributionBps: null}],
  alerts: ['O CMV do período está acima da meta da loja.'], truncated: false};

test('visão geral: é a primeira aba, vazia diz isso, e o período pede o intervalo certo ao servidor', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  const asked = [];
  page.on('request', r => { if (r.url().includes('/costs/overview')) asked.push(new URL(r.url()).searchParams); });
  await page.goto('/painel/custos');
  await expect(page.getByRole('tab', {name: 'Visão geral'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#ov-result')).toContainText('Nenhum pedido confirmado neste período');
  await expect(page.locator('#ov-range')).toContainText('Pedidos confirmados com entrega de');
  await page.locator('#ov-period').selectOption('7');
  await expect.poll(() => asked.length).toBeGreaterThan(1);
  const [a, b] = [asked.at(-2), asked.at(-1)];
  expect(a.get('to')).toBe(b.get('to'));
  expect((new Date(b.get('to')) - new Date(b.get('from'))) / 86400000).toBe(6);
  expect((new Date(a.get('to')) - new Date(a.get('from'))) / 86400000).toBe(29);
  expect(await serious(page)).toEqual([]);
});

test('visão geral com pedidos: resultado, cobertura, alertas e produtos; celular sem rolagem lateral', async ({page}) => {
  await shop(page);
  await page.route('**/api/v1/shop/costs/overview*', route => route.fulfill({json: OVERVIEW}));
  for (const [w, h] of [[1280, 900], [360, 740]]) {
    await page.setViewportSize({width: w, height: h});
    await page.goto('/painel/custos');
    const r = page.locator('#ov-result');
    await expect(r).toContainText('R$ 240,00');                      // vendido com custo completo
    await expect(r.locator('.sim-stats').first()).toContainText('26,00%');   // CMV
    await expect(r.locator('.sim-stats').first()).toContainText('R$ 135,60'); // resultado
    await expect(r).toContainText('2 de 4');
    await expect(r).toContainText('1 confirmado antes de o custo ser registrado');
    await expect(r).toContainText('custo desconhecido nunca vira zero');
    await expect(r.locator('.sim-alerts')).toContainText('acima da meta');
    await expect(r).toContainText('CMV até 30,00% · margem de 20,00% ou mais');
    await expect(r.locator('tbody tr').first()).toContainText('Bolo de aniversário');
    await expect(r.locator('tbody tr').nth(1)).toContainText('Custo desconhecido em todas as vendas');
    expect(await sideways(page), `${w}px`).toBeLessThanOrEqual(0);
    if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/visao-geral-${w}.png`, fullPage: true});
    expect(await serious(page)).toEqual([]);
  }
  await page.getByRole('button', {name: 'Ver pendências nas fichas técnicas'}).click();
  await expect(page.getByRole('tab', {name: 'Fichas técnicas'})).toHaveAttribute('aria-selected', 'true');
});

// Entrega 6: CMV real por fechamento manual.
const FECHO = {id: '', from: '2026-12-01', to: '2026-12-19', openingCents: 680000, purchasesCents: 540000, closingCents: 596000, note: '', revision: 0,
  period: {confirmed: 40, complete: 40, withoutRecord: 0, revenueCents: 1621200, completeRevenueCents: 1621200},
  result: {realCostCents: 624000, revenueCents: 1621200, realBps: 3849, theoreticalCostCents: 597200, theoreticalBps: 3684, diffCents: 26800, diffBps: 165, comparable: true},
  targetCmvBps: 3000, aboveTarget: true};

test('cmv real: fechamento é digitado, calculado pelo servidor, salvo, editado e protegido contra sobreposição', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  await page.goto('/painel/custos#cmv');
  await expect(page.getByRole('tab', {name: 'CMV real'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#cl-list')).toContainText('Nenhum fechamento salvo ainda');
  // The day of the shop's zone, which near midnight is not the day of the machine.
  const today = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Sao_Paulo'}).format(new Date());
  await expect(page.getByLabel('Fim do período')).toHaveValue(today);
  await expect(page.getByLabel('Início do período')).toHaveValue(today.slice(0, 8) + '01');

  // Sem pedidos confirmados: o custo real aparece, o teórico não é inventado e a comparação diz por quê.
  await page.getByLabel('Estoque no início (R$)').fill('6800');
  await page.getByLabel('Compras no período (R$)').fill('5400');
  await page.getByLabel('Estoque no fim (R$)').fill('5960');
  const r = page.locator('#cl-result');
  await expect(r).toContainText('R$ 6.240,00');
  await expect(r).toContainText('Sem vendas');
  await expect(r).toContainText('Desconhecido');
  await expect(r).toContainText('Não há pedidos confirmados neste período');
  expect(await serious(page)).toEqual([]);

  // Estoque final maior que o disponível: dito em palavras, nada é salvo.
  await page.getByLabel('Estoque no fim (R$)').fill('20000');
  await expect(r).toContainText('O estoque final não pode ser maior');
  await page.getByLabel('Estoque no fim (R$)').fill('5960');
  await expect(r).toContainText('R$ 6.240,00');

  await page.getByLabel('Observação (opcional)').fill('mês de dezembro');
  await page.getByRole('button', {name: 'Salvar fechamento'}).click();
  await expect(page.locator('#message')).toContainText('Fechamento salvo');
  const item = page.locator('#cl-list li').first();
  await expect(item).toContainText('mês de dezembro');
  await expect(item).toContainText('custo real R$ 6.240,00');
  // O próximo fechamento começa no dia seguinte, com o estoque final do anterior como inicial.
  await expect(page.getByLabel('Estoque no início (R$)')).toHaveValue('5.960,00');

  // Editar: corrige as compras e a revisão sobe.
  await page.getByRole('button', {name: /Editar o fechamento de/}).click();
  await expect(page.getByRole('heading', {name: /Editar fechamento de/})).toBeVisible();
  await page.getByLabel('Compras no período (R$)').fill('5500');
  await page.getByLabel('Por que está revisando este fechamento').fill('nota de compra esquecida');
  await expect(r).toContainText('R$ 6.340,00');
  await page.getByRole('button', {name: 'Salvar alterações'}).click();
  await expect(page.locator('#message')).toContainText('Fechamento atualizado');
  await expect(page.locator('#cl-list li').first()).toContainText('custo real R$ 6.340,00');

  // Sobreposição: um período que cruza o salvo é recusado com a explicação.
  await page.getByLabel('Início do período').fill(today.slice(0, 8) + '01');
  await page.getByLabel('Fim do período').fill(today);
  await page.getByLabel('Estoque no fim (R$)').fill('0');
  await page.getByRole('button', {name: 'Salvar fechamento'}).click();
  await expect(page.locator('#message')).toContainText('se sobrepõe ao fechamento');
  await expect(page.locator('#cl-list li')).toHaveCount(1);
  expect(await serious(page)).toEqual([]);
});

test('cmv real: comparação com o custo teórico, no computador e no celular', async ({page}) => {
  await shop(page);
  await page.route('**/api/v1/shop/costs/closings/preview', route => route.fulfill({json: FECHO}));
  for (const [w, h] of [[1280, 900], [360, 740]]) {
    await page.setViewportSize({width: w, height: h});
    await page.goto('/painel/custos#cmv');
    const r = page.locator('#cl-result');
    await expect(r).toContainText('R$ 6.240,00');   // 6.800 + 5.400 - 5.960
    await expect(r).toContainText('R$ 16.212,00');  // vendido
    await expect(r).toContainText('38,49%');        // CMV real
    await expect(r).toContainText('R$ 5.972,00');   // custo teórico
    await expect(r).toContainText('36,84%');        // CMV teórico
    await expect(r).toContainText('R$ 268,00');     // diferença
    await expect(r).toContainText('+1,65 p.p.');
    await expect(r).toContainText('O custo real passou do teórico');
    await expect(r.locator('.sim-alerts')).toContainText('acima da meta');
    expect(await sideways(page), `${w}px`).toBeLessThanOrEqual(0);
    if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/cmv-${w}.png`, fullPage: true});
    expect(await serious(page)).toEqual([]);
  }
  // Pedidos sem custo completo: sem diferença inventada.
  await page.route('**/api/v1/shop/costs/closings/preview', route => route.fulfill({json: {...FECHO, period: {...FECHO.period, complete: 30},
    result: {...FECHO.result, comparable: false, diffCents: null, diffBps: null, notComparableReason: 'Nem todos os pedidos do período têm custo completo; o CMV teórico seria de outras vendas.'}, aboveTarget: false}}));
  await page.reload();
  await expect(page.locator('#cl-result')).toContainText('Sem comparação');
  await expect(page.locator('#cl-result')).toContainText('Nem todos os pedidos do período têm custo completo');
});

// Decisões 0076 a 0078: valor combinado, cenários, importação e declarações, no celular e no computador.
test('custos: importar planilha, declarar a embalagem e o que não se sabe não vira zero', async ({page}) => {
  await page.setViewportSize({width: 360, height: 780});
  await shop(page);
  await withDoce(page);
  await page.goto('/painel/custos#insumos');
  await page.getByText('Importar ou exportar custos').click();
  await page.getByLabel('Arquivo CSV').setInputFiles({name: 'custos.csv', mimeType: 'text/csv',
    buffer: Buffer.from('nome;tipo;unidade;quantidade;preco\nFarinha;peso;kg;1;6,00\nChocolate;peso;kg;1;40,00\n')});
  await expect(page.locator('#imp-result')).toContainText('cadastrar Farinha');
  await expect(page.locator('.cost-row')).toHaveCount(0); // a prévia não grava
  await page.getByRole('button', {name: 'Gravar 2 linhas'}).click();
  await expect(page.locator('.cost-row')).toHaveCount(2);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);

  await page.getByRole('tab', {name: 'Fichas técnicas'}).click();
  const product = page.locator('.f-product', {hasText: 'Doce'});
  await product.locator('> summary').click();
  await expect(product.getByLabel('Embalagem de Doce')).toHaveValue('not_applicable');
  await product.getByLabel('Embalagem de Doce').selectOption('required');
  await expect(page.locator('#message')).toContainText('Salvo');
  await expect(product.locator('.f-pend summary')).toContainText('pendências de custo');
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);

  await page.getByRole('tab', {name: 'Precificação'}).click();
  await page.getByText('Despesas fixas do mês e rateio').click();
  await page.getByLabel('Início', {exact: true}).fill('2027-01-01');
  await page.getByLabel('Fim', {exact: true}).fill('2027-01-31');
  await page.getByLabel('Volume previsto').fill('100');
  await page.getByLabel('Despesas, uma por linha').fill('Aluguel; 1.500,00');
  await page.getByRole('button', {name: 'Salvar plano'}).click();
  await expect(page.locator('#fp-result')).toContainText('R$ 15,00 por unidade');
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);
});
