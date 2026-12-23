import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

// Uma empresa pode ter de zero a várias conexões de WhatsApp. O pareamento de verdade precisa do
// WhatsApp na internet; aqui a tela é testada contra respostas simuladas da API, e o estado vazio
// contra o servidor real.
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

async function shop(page) {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Zap ${stamp}`);
  await page.getByLabel('E-mail').fill(`zap-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
}

test('sem conexões: a empresa vê o estado vazio e pode adicionar a primeira', async ({page}) => {
  await shop(page);
  await page.goto('/painel#whatsapp');
  await expect(page.getByRole('heading', {name: 'Conexões de WhatsApp'})).toBeVisible();
  await expect(page.locator('#wa-empty')).toBeVisible();
  await expect(page.locator('#wa-list li')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Adicionar conexão'})).toBeEnabled();
  expect((await (await page.request.get('/api/v1/shop/whatsapp')).json())).toEqual({items: [], max: 10});
  expect(await serious(page)).toEqual([]);
});

test('várias conexões: lista, renomeia, remove com confirmação e respeita o limite', async ({page}) => {
  await shop(page);
  let items = [
    {id: 'a1', label: 'Balcão', createdAt: '2026-12-18T10:00:00Z', state: 'connected', phone: '+5581911110001'},
    {id: 'a2', label: '', createdAt: '2026-12-18T11:00:00Z', state: 'pairing', qr: 'data:image/png;base64,iVBORw0KGgo='},
    {id: 'a3', label: 'Entregas', createdAt: '2026-12-18T12:00:00Z', state: 'disconnected', error: 'Este número já está conectado. Cada número só pode atender uma vez.'},
  ];
  let max = 10;
  const calls = [];
  await page.route('**/api/v1/shop/whatsapp**', async route => {
    const req = route.request(), path = new URL(req.url()).pathname, id = path.split('/').pop();
    calls.push(`${req.method()} ${path}`);
    if (req.method() === 'GET') return route.fulfill({json: {items, max}});
    if (req.method() === 'POST') {
      const label = JSON.parse(req.postData()).label;
      const c = {id: 'n' + items.length, label, createdAt: new Date().toISOString(), state: 'pairing', qr: 'data:image/png;base64,iVBORw0KGgo='};
      items = [...items, c];
      return route.fulfill({status: 201, json: c});
    }
    if (req.method() === 'PATCH') {
      const label = JSON.parse(req.postData()).label;
      items = items.map(c => c.id === id ? {...c, label} : c);
      return route.fulfill({json: items.find(c => c.id === id)});
    }
    items = items.filter(c => c.id !== id);
    return route.fulfill({status: 204});
  });
  await page.goto('/painel#whatsapp');
  const rows = page.locator('#wa-list li');
  await expect(rows).toHaveCount(3);
  await expect(page.locator('#wa-empty')).toBeHidden();
  await expect(rows.nth(0)).toContainText('Balcão');
  await expect(rows.nth(0)).toContainText('+5581911110001');
  await expect(rows.nth(0)).toContainText('Conectada');
  await expect(rows.nth(1)).toContainText('Nova conexão');
  await expect(rows.nth(1).getByRole('img', {name: /Código QR para conectar/})).toBeVisible();
  await expect(rows.nth(1)).toContainText('Aguardando leitura do QR Code');
  await expect(rows.nth(2).getByRole('alert')).toContainText('Este número já está conectado');
  expect(await serious(page)).toEqual([]);

  // Adicionar com nome.
  await page.getByLabel('Nome da nova conexão').fill('Vendas');
  await page.getByRole('button', {name: 'Adicionar conexão'}).click();
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(3)).toContainText('Vendas');
  await expect(page.locator('#wa-note')).toContainText('escaneie o QR code');

  // Renomear: o nome digitado não some com a atualização automática da lista.
  await rows.nth(0).getByRole('button', {name: 'Renomear Balcão'}).click();
  const input = page.getByLabel('Novo nome de Balcão');
  await expect(input).toBeFocused();
  await input.fill('Balcão da loja');
  await page.waitForTimeout(3500);
  await expect(input).toHaveValue('Balcão da loja');
  await page.getByRole('button', {name: 'Salvar nome'}).click();
  await expect(rows.nth(0)).toContainText('Balcão da loja');
  expect(calls).toContain('PATCH /api/v1/shop/whatsapp/connections/a1');

  // Remover pede confirmação, só dessa conexão.
  await rows.nth(2).getByRole('button', {name: 'Remover Entregas'}).click();
  await expect(rows).toHaveCount(4);
  await rows.nth(2).getByRole('button', {name: 'Confirmar: remover Entregas'}).click();
  await expect(rows).toHaveCount(3);
  await expect(page.locator('#wa-list')).not.toContainText('Entregas');
  expect(calls).toContain('DELETE /api/v1/shop/whatsapp/connections/a3');

  // No limite o botão fecha e a tela explica.
  max = 3;
  await page.reload();
  await expect(page.getByRole('button', {name: 'Adicionar conexão'})).toBeDisabled();
  await expect(page.locator('#wa-note')).toContainText('Limite de 3 conexões');
});

test('no celular a lista cabe e os botões têm tamanho de toque', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await shop(page);
  await page.route('**/api/v1/shop/whatsapp**', route => route.fulfill({json: {max: 10, items: [
    {id: 'a1', label: 'Balcão com um nome bem comprido da loja', createdAt: '2026-12-18T10:00:00Z', state: 'connected', phone: '+5581911110001'}]}}));
  await page.goto('/painel#whatsapp');
  await expect(page.locator('#wa-list li')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const box = await page.getByRole('button', {name: /^Remover/}).boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(40);
  expect(await serious(page)).toEqual([]);
});
