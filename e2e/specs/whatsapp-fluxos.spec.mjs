import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

// Aba WhatsApp: o fluxo de cada conexão. A API é simulada aqui (os fluxos reais, o isolamento e a resposta por conexão
// estão nos testes do servidor); o que se confere é a tela: o que mostra, o que pede confirmação e o que só muda
// depois de o servidor responder.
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
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Fluxos ${stamp}`);
  await page.getByLabel('E-mail').fill(`fluxos-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
}

function fake(page) {
  const state = {
    items: [
      {id: 'c1', label: 'Comercial', state: 'connected', phone: '+5581911110001', flowId: 'f1', flowName: 'Vendas', createdAt: '2026-12-18T10:00:00Z'},
      {id: 'c2', label: 'Balcão', state: 'connected', phone: '+5581911110002', flowId: null, createdAt: '2026-12-18T11:00:00Z'},
      {id: 'c3', label: 'Nova', state: 'pairing', qr: 'data:image/png;base64,iVBORw0KGgo=', createdAt: '2026-12-18T12:00:00Z'},
    ],
    flows: [
      {id: 'f1', name: 'Vendas', enabled: true, connections: 1},
      {id: 'f2', name: 'Pós-venda', enabled: false, connections: 0},
    ],
    puts: [], fail: false, gets: 0,
  };
  page.route('**/api/v1/shop/flows', route => route.fulfill({json: {default: {enabled: true, connections: 1}, flows: state.flows, max: 20}}));
  page.route('**/api/v1/shop/whatsapp**', async route => {
    const req = route.request(), path = new URL(req.url()).pathname;
    if (req.method() === 'GET') { state.gets++; return route.fulfill({json: {items: state.items, max: 10}}); }
    if (req.method() === 'PUT' && path.endsWith('/flow')) {
      const id = path.split('/').at(-2), body = JSON.parse(req.postData());
      state.puts.push({id, body});
      if (state.fail) return route.fulfill({status: 409, contentType: 'application/json', body: '{"title":"Já existe um fluxo com este nome","code":"X"}'});
      const flow = state.flows.find(f => f.id === body.flowId);
      state.items = state.items.map(c => c.id === id ? {...c, flowId: body.flowId, flowName: flow?.name} : c);
      return route.fulfill({json: {connectionId: id, flowId: body.flowId, reset: true}});
    }
    return route.fulfill({status: 204});
  });
  return state;
}

test('cada conexão mostra o seu fluxo; trocar pede confirmação e só vale depois da resposta do servidor', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  const api = fake(page);
  await page.goto('/painel#whatsapp');
  const rows = page.locator('#wa-list li');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('Fluxo: Vendas');
  await expect(rows.nth(1)).toContainText('Fluxo: Padrão da empresa');
  // Ainda sem número pareado: não há o que escolher, e a tela diz por quê.
  await expect(rows.nth(2)).toContainText('O fluxo poderá ser escolhido depois do pareamento.');
  await expect(rows.nth(2).getByRole('button', {name: /Alterar fluxo/})).toHaveCount(0);
  await expect(rows.nth(2)).toContainText('Aguardando leitura do QR Code');
  await expect(page.getByText('Escolha o fluxo de atendimento de cada conexão. Por padrão, as conexões usam o fluxo da empresa.')).toBeVisible();
  await expect(page.getByText('Integração não oficial do WhatsApp.')).toBeVisible();

  const open = rows.nth(1).getByRole('button', {name: 'Alterar fluxo de Balcão'});
  await open.click();
  const dialog = page.getByRole('dialog', {name: 'Alterar fluxo'});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Conexão: Balcão')).toBeVisible();
  const choices = dialog.getByRole('radio');
  await expect(choices).toHaveCount(3);
  await expect(dialog.getByRole('radio', {name: /Padrão da empresa/})).toBeChecked();
  await expect(dialog.getByRole('radio', {name: /Vendas/})).not.toBeChecked();
  await expect(dialog.getByText(/Desabilitado: as conexões deste fluxo não respondem automaticamente/)).toBeVisible();
  await expect(dialog.getByRole('button', {name: 'Aplicar fluxo'})).toBeDisabled(); // nada mudou
  expect(await serious(page)).toEqual([]);

  // Escolher mostra o efeito antes de aplicar.
  await dialog.getByRole('radio', {name: /Vendas/}).check();
  await expect(dialog).toContainText('Esta conexão passará a usar o fluxo “Vendas”.');
  await expect(dialog).toContainText('A conversa em andamento nesta conexão será reiniciada. As outras conexões não mudam.');
  expect(api.puts).toEqual([]); // ainda nada foi enviado

  // O servidor recusou: a tela não muda, o erro fica no diálogo e dá para tentar de novo.
  api.fail = true;
  await dialog.getByRole('button', {name: 'Aplicar fluxo'}).click();
  await expect(dialog.getByRole('alert')).toContainText('Já existe um fluxo com este nome');
  await expect(dialog).toBeVisible();
  await expect(rows.nth(1)).toContainText('Fluxo: Padrão da empresa');
  expect(api.puts).toEqual([{id: 'c2', body: {flowId: 'f1'}}]);

  api.fail = false;
  await dialog.getByRole('button', {name: 'Aplicar fluxo'}).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#message')).toHaveText('Fluxo da conexão atualizado.');
  await expect(rows.nth(1)).toContainText('Fluxo: Vendas');
  await expect(rows.nth(1).getByRole('button', {name: 'Alterar fluxo de Balcão'})).toBeFocused();
  expect(api.puts.at(-1)).toEqual({id: 'c2', body: {flowId: 'f1'}});

  // Voltar ao padrão envia null; cancelar e Escape não enviam nada e devolvem o foco.
  await rows.nth(1).getByRole('button', {name: 'Alterar fluxo de Balcão'}).click();
  await dialog.getByRole('radio', {name: /Padrão da empresa/}).check();
  await expect(dialog).toContainText('voltará a usar o fluxo padrão da empresa');
  await dialog.getByRole('button', {name: 'Aplicar fluxo'}).click();
  await expect(rows.nth(1)).toContainText('Fluxo: Padrão da empresa');
  expect(api.puts.at(-1)).toEqual({id: 'c2', body: {flowId: null}});
  const sent = api.puts.length;
  await rows.nth(0).getByRole('button', {name: 'Alterar fluxo de Comercial'}).click();
  await dialog.getByRole('radio', {name: /Pós-venda/}).check();
  await dialog.getByRole('button', {name: 'Cancelar'}).click();
  await expect(dialog).toBeHidden();
  await rows.nth(0).getByRole('button', {name: 'Alterar fluxo de Comercial'}).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(rows.nth(0).getByRole('button', {name: 'Alterar fluxo de Comercial'})).toBeFocused();
  expect(api.puts.length).toBe(sent);
});

test('a atualização periódica não derruba o diálogo, o foco nem redesenha o que não mudou', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  const api = fake(page);
  await page.goto('/painel#whatsapp');
  const rows = page.locator('#wa-list li');
  await expect(rows).toHaveCount(3);
  await rows.nth(0).evaluate(li => { li.dataset.mark = 'mesmo-no'; });
  const before = api.gets;
  await rows.nth(1).getByRole('button', {name: 'Alterar fluxo de Balcão'}).focus();
  await expect.poll(() => api.gets, {timeout: 9000}).toBeGreaterThan(before + 1);
  await expect(rows.nth(0)).toHaveAttribute('data-mark', 'mesmo-no'); // a lista igual não foi refeita
  await expect(rows.nth(1).getByRole('button', {name: 'Alterar fluxo de Balcão'})).toBeFocused();

  // Com o diálogo aberto, uma mudança na lista não fecha nem desmarca a escolha.
  await rows.nth(1).getByRole('button', {name: 'Alterar fluxo de Balcão'}).click();
  const dialog = page.getByRole('dialog', {name: 'Alterar fluxo'});
  await dialog.getByRole('radio', {name: /Vendas/}).check();
  api.items = api.items.map(c => c.id === 'c3' ? {...c, state: 'connected', phone: '+5581911110003'} : c);
  await expect(rows.nth(2)).toContainText('Conectada', {timeout: 9000});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('radio', {name: /Vendas/})).toBeChecked();
  // E a que acabou de parear agora pode escolher fluxo.
  await page.keyboard.press('Escape');
  await expect(rows.nth(2).getByRole('button', {name: 'Alterar fluxo de Nova'})).toBeVisible();
});

test('celular: o diálogo cabe, é acessível e a lista não rola para o lado', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await shop(page);
  fake(page);
  await page.goto('/painel#whatsapp');
  await expect(page.locator('#wa-list li')).toHaveCount(3);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await page.getByRole('button', {name: 'Alterar fluxo de Comercial'}).click();
  const dialog = page.getByRole('dialog', {name: 'Alterar fluxo'});
  await expect(dialog.getByRole('radio')).toHaveCount(3);
  const box = await dialog.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390 + 1);
  for (const b of await dialog.getByRole('button').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  for (const r of await dialog.locator('label.flow-choice').all()) expect((await r.boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect(await serious(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/whatsapp-fluxo-390.png`});
  await page.keyboard.press('Escape');
});
