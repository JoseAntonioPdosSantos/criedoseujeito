import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {signUp} from './cadastro-helper.mjs';

// Aba Atendimento automatizado: escolher o fluxo em edição, criar, duplicar, renomear, remover e não perder alterações.
// Aqui a API é a de verdade (a loja é criada no teste); só o que depende de uma conexão pareada é simulado.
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
  await signUp(page, {shop: `Atende ${stamp}`, email: `atende-${stamp}@exemplo.test`});
}
const flows = async page => (await (await page.request.get('/api/v1/shop/flows')).json());

test('criar, editar, duplicar, renomear e remover fluxos, sem perder alterações sem avisar', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  await page.goto('/painel#atendimento');
  const select = page.getByLabel('Fluxo em edição');
  const dialog = page.getByRole('dialog');
  await expect(select).toHaveValue('');
  await expect(select.locator('option:checked')).toContainText('Padrão da empresa');
  await expect(page.locator('#flow-meta')).toContainText('não pode ser renomeado nem removido');
  await expect(page.getByRole('button', {name: 'Renomear fluxo'})).toBeHidden();
  await expect(page.getByRole('button', {name: 'Remover fluxo'})).toBeHidden();

  // Novo fluxo: nasce como cópia do padrão e ainda não é usado por ninguém.
  await page.getByRole('button', {name: 'Novo fluxo'}).click();
  await expect(dialog.getByLabel('Começar com uma cópia de')).toHaveValue('default');
  await dialog.getByLabel('Nome do fluxo').fill('Vendas');
  await dialog.getByRole('button', {name: 'Criar fluxo'}).click();
  await expect(dialog).toBeHidden();
  await expect(select.locator('option:checked')).toContainText('Vendas');
  await expect(page.locator('#message')).toContainText('Fluxo “Vendas” criado');
  await expect(page.locator('#flow-meta')).toContainText('Nenhuma conexão usa este fluxo ainda');
  const created = (await flows(page)).flows;
  expect(created.map(f => f.name)).toEqual(['Vendas']);
  const vendas = created[0].id;

  // Nome repetido: o erro fica no diálogo, que continua aberto.
  await page.getByRole('button', {name: 'Duplicar fluxo'}).click();
  await expect(dialog.getByLabel('Nome do fluxo')).toHaveValue('Cópia de Vendas');
  await expect(dialog.getByLabel('Começar com uma cópia de')).toHaveValue(vendas);
  await dialog.getByLabel('Nome do fluxo').fill('vendas');
  await dialog.getByRole('button', {name: 'Criar fluxo'}).click();
  await expect(dialog.getByRole('alert')).toContainText('Já existe um fluxo com este nome');
  await dialog.getByLabel('Nome do fluxo').fill('Pós-venda');
  await dialog.getByRole('button', {name: 'Criar fluxo'}).click();
  await expect(select.locator('option:checked')).toContainText('Pós-venda');

  // Alteração não salva: aparece o aviso e trocar de fluxo pergunta antes.
  await page.getByLabel('Rodapé').fill('Rodapé do pós-venda');
  await expect(page.locator('#flow-dirty')).toBeVisible();
  await select.selectOption(vendas);
  const discard = page.getByRole('alertdialog');
  await expect(discard.getByRole('heading', {name: 'Descartar alterações?'})).toBeVisible();
  await expect(discard.getByRole('button', {name: 'Continuar editando'})).toBeFocused(); // começa no lado seguro
  await discard.getByRole('button', {name: 'Continuar editando'}).click();
  await expect(select.locator('option:checked')).toContainText('Pós-venda'); // nada mudou
  await expect(page.getByLabel('Rodapé')).toHaveValue('Rodapé do pós-venda');
  await select.selectOption(vendas);
  await page.keyboard.press('Escape'); // Escape também é "continuar editando"
  await expect(select.locator('option:checked')).toContainText('Pós-venda');
  await expect(page.getByLabel('Rodapé')).toHaveValue('Rodapé do pós-venda');

  // Salvar vale só para este fluxo; o padrão e o outro fluxo não mudam.
  await page.getByRole('button', {name: 'Salvar menu'}).click();
  await expect(page.locator('#message')).toHaveText('Fluxo “Pós-venda” salvo.');
  await expect(page.locator('#flow-dirty')).toBeHidden();
  const after = (await flows(page)).flows;
  const pos = after.find(f => f.name === 'Pós-venda');
  expect((await (await page.request.get(`/api/v1/shop/flows/${pos.id}`)).json()).menu.footer).toBe('Rodapé do pós-venda');
  expect((await (await page.request.get(`/api/v1/shop/flows/${vendas}`)).json()).menu.footer).not.toBe('Rodapé do pós-venda');
  expect((await (await page.request.get('/api/v1/shop/menu')).json()).menu.footer).not.toBe('Rodapé do pós-venda');

  // Renomear mantém o que ainda não foi salvo na tela.
  await page.getByLabel('Rodapé').fill('Ainda sem salvar');
  await page.getByRole('button', {name: 'Renomear fluxo'}).click();
  await dialog.getByLabel('Nome do fluxo').fill('Suporte');
  await dialog.getByRole('button', {name: 'Renomear'}).click();
  await expect(select.locator('option:checked')).toContainText('Suporte');
  await expect(page.getByLabel('Rodapé')).toHaveValue('Ainda sem salvar');
  await expect(page.locator('#flow-dirty')).toBeVisible();
  expect((await (await page.request.get(`/api/v1/shop/flows/${pos.id}`)).json()).menu.footer).toBe('Rodapé do pós-venda');

  // Descartar de fato volta ao salvo. O navegador entrega o aviso de fechamento de um diálogo só no quadro
  // seguinte: uma pergunta aberta antes disso não pode ser respondida por ele.
  await page.getByRole('button', {name: 'Renomear fluxo'}).click();
  await page.evaluate(() => {
    document.getElementById('fa-cancel').click();
    const flows = document.getElementById('flow-select');
    flows.value = '';
    flows.dispatchEvent(new Event('change'));
  });
  await discard.getByRole('button', {name: 'Descartar alterações'}).click();
  await expect(select.locator('option:checked')).toContainText('Padrão da empresa');
  await expect(page.locator('#flow-dirty')).toBeHidden();
  await select.selectOption(pos.id);
  await expect(page.getByLabel('Rodapé')).toHaveValue('Rodapé do pós-venda');

  // Remover pede confirmação e não mexe no padrão.
  await page.getByRole('button', {name: 'Remover fluxo'}).click();
  const alert = page.getByRole('alertdialog');
  await expect(alert).toContainText('Remover o fluxo “Suporte”?');
  await expect(alert.getByRole('button', {name: 'Cancelar'})).toBeFocused();
  await alert.getByRole('button', {name: 'Cancelar'}).click();
  expect((await flows(page)).flows).toHaveLength(2);
  await page.getByRole('button', {name: 'Remover fluxo'}).click();
  await alert.getByRole('button', {name: 'Remover fluxo'}).click();
  await expect(page.locator('#message')).toHaveText('Fluxo “Suporte” removido.');
  await expect(select.locator('option:checked')).toContainText('Padrão da empresa');
  expect((await flows(page)).flows.map(f => f.name)).toEqual(['Vendas']);

  // O padrão segue salvando pelo mesmo caminho de sempre.
  await page.getByLabel('Rodapé').fill('Rodapé padrão');
  await page.getByRole('button', {name: 'Salvar menu'}).click();
  await expect(page.locator('#message')).toHaveText('Menu salvo.');
  expect((await (await page.request.get('/api/v1/shop/menu')).json()).menu.footer).toBe('Rodapé padrão');
  expect(await serious(page)).toEqual([]);
});

test('remover um fluxo em uso é bloqueado e diz quais conexões o usam', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  const made = await page.request.post('/api/v1/shop/flows', {data: {name: 'Em uso', copyFrom: 'default'}});
  const id = (await made.json()).id;
  await page.route(`**/api/v1/shop/flows/${id}`, async route => {
    if (route.request().method() !== 'GET') return route.continue();
    const res = await route.fetch(), body = await res.json();
    await route.fulfill({response: res, json: {...body, connections: [{id: 'c1', label: 'Balcão'}, {id: 'c2', label: ''}]}});
  });
  await page.goto('/painel#atendimento');
  await page.getByLabel('Fluxo em edição').selectOption(id);
  await expect(page.locator('#flow-meta')).toContainText('Usado por: Balcão, Sem nome.');
  await page.getByRole('button', {name: 'Remover fluxo'}).click();
  const alert = page.getByRole('alertdialog');
  await expect(alert).toContainText('em uso por: Balcão, Sem nome');
  await expect(alert.getByRole('button', {name: 'Remover fluxo'})).toBeDisabled();
  await page.keyboard.press('Escape');
  expect((await (await page.request.get('/api/v1/shop/flows')).json()).flows).toHaveLength(1);
});

test('a equipe de atendimento só lê: nada de editar nem de criar, remover ou salvar', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  const vendas = (await (await page.request.post('/api/v1/shop/flows', {data: {name: 'Vendas', copyFrom: 'default'}})).json()).id;
  const writes = [];
  page.on('request', r => { if (r.url().includes('/api/v1/shop/') && r.method() !== 'GET') writes.push(`${r.method()} ${new URL(r.url()).pathname}`); });
  await page.route('**/api/v1/shop/me', async route => {
    const real = await (await route.fetch()).json();
    await route.fulfill({json: {...real, role: 'ATTENDANT'}});
  });
  await page.goto('/painel#atendimento');
  await expect(page.locator('#flow-ro')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Novo fluxo'})).toBeHidden();
  await expect(page.getByRole('button', {name: 'Salvar menu'})).toBeHidden();
  await expect(page.locator('#flow-fields')).toHaveAttribute('disabled', '');
  await expect(page.getByLabel('Rodapé')).toBeDisabled();
  // Dá para olhar cada fluxo.
  const select = page.getByLabel('Fluxo em edição');
  await expect(select).toBeEnabled();
  await select.selectOption(vendas);
  await expect(select.locator('option:checked')).toContainText('Vendas');
  expect(writes).toEqual([]);
});

test('celular: o seletor, as ações e os diálogos cabem e têm tamanho de toque', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await shop(page);
  const vendas = (await (await page.request.post('/api/v1/shop/flows', {data: {name: 'Vendas', copyFrom: 'default'}})).json()).id;
  await page.goto('/painel#atendimento');
  await expect(page.getByLabel('Fluxo em edição')).toBeVisible();
  await page.getByLabel('Fluxo em edição').selectOption(vendas);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  for (const name of ['Novo fluxo', 'Duplicar fluxo', 'Renomear fluxo', 'Remover fluxo']) {
    const b = page.getByRole('button', {name});
    await b.scrollIntoViewIfNeeded();
    expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/atendimento-390.png`});
  await page.getByRole('button', {name: 'Novo fluxo'}).click();
  const dialog = page.getByRole('dialog');
  const box = await dialog.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(391);
  for (const b of await dialog.getByRole('button').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect(await serious(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/atendimento-dialogo-390.png`});
  await page.keyboard.press('Escape');
  expect(await sideways(page)).toBeLessThanOrEqual(0);
});
