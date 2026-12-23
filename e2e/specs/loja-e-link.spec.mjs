import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

// Gerar link de pedido (janela no computador, folha no celular) e Loja virtual (formulário com prévia local).
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

async function shop(page, name = 'Loja') {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`${name} ${stamp}`);
  await page.getByLabel('E-mail').fill(`loja-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
}

test('link de pedido: abre em janela, o erro mantém o que foi digitado, o resultado fica na janela e fechar esquece tudo', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page);
  await page.goto('/painel#whatsapp');
  const cta = page.getByRole('button', {name: 'Gerar link de pedido'}).first();
  await cta.click();
  const dialog = page.getByRole('dialog', {name: 'Gerar link de pedido'});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('WhatsApp do cliente')).toBeFocused();
  expect((await dialog.boundingBox()).width).toBeGreaterThanOrEqual(440);
  expect((await dialog.boundingBox()).width).toBeLessThanOrEqual(520);
  expect(await serious(page)).toEqual([]);

  // Falha do servidor: a mensagem fica na janela, os campos continuam e dá para tentar de novo.
  let fail = true, posts = 0;
  await page.route('**/api/v1/shop/links', async route => {
    posts++;
    if (fail) return route.fulfill({status: 400, contentType: 'application/json', body: '{"title":"Informe um WhatsApp com DDD","code":"VALIDATION_ERROR"}'});
    return route.continue();
  });
  await dialog.getByLabel('WhatsApp do cliente').fill('(81) 91234-5678');
  await dialog.getByLabel('Nome do cliente (opcional)').fill('Maria');
  await dialog.getByRole('button', {name: 'Gerar link de pedido'}).click();
  await expect(dialog.getByRole('alert')).toContainText('Informe um WhatsApp com DDD');
  await expect(dialog.getByLabel('WhatsApp do cliente')).toHaveValue('(81) 91234-5678');
  await expect(dialog.getByLabel('Nome do cliente (opcional)')).toHaveValue('Maria');
  await expect(dialog.getByRole('button', {name: 'Gerar link de pedido'})).toBeEnabled();

  fail = false;
  await dialog.getByRole('button', {name: 'Gerar link de pedido'}).click();
  const result = dialog.locator('#link-result');
  await expect(result).toContainText('Link de pedido pronto');
  await expect(dialog.locator('#link-form')).toBeHidden();
  await expect(dialog.getByRole('button', {name: 'Copiar link'})).toBeFocused();
  const url = (await dialog.locator('#link-url').textContent()).trim();
  expect(url).toMatch(/^http.+\/.+/);
  await expect(dialog.getByRole('link', {name: 'Enviar pelo WhatsApp'})).toHaveAttribute('target', '_blank');
  await expect(dialog.getByRole('link', {name: 'Enviar pelo WhatsApp'})).toHaveAttribute('rel', /noopener/);
  await dialog.getByRole('button', {name: 'Copiar link'}).click();
  await expect(dialog.locator('#link-note')).toContainText('Link copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
  expect(await serious(page)).toEqual([]);

  // Criar outro volta ao formulário vazio, sem gerar nada sozinho.
  const before = posts;
  await dialog.getByRole('button', {name: 'Criar outro'}).click();
  await expect(dialog.getByLabel('WhatsApp do cliente')).toHaveValue('');
  await expect(dialog.getByLabel('WhatsApp do cliente')).toBeFocused();
  await expect(result).toBeHidden();
  expect(posts).toBe(before);

  // Fechar com Escape devolve o foco ao botão do alto e não deixa o link nem o telefone para trás.
  await dialog.getByLabel('WhatsApp do cliente').fill('(81) 99999-0000');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(cta).toBeFocused();
  await cta.click();
  await expect(dialog.getByLabel('WhatsApp do cliente')).toHaveValue('');
  await expect(result).toBeHidden();
  await expect(dialog.locator('#link-url')).toHaveText('');
  await page.keyboard.press('Escape');
});

test('loja virtual: endereço, formulário separado, prévia local, descartar e salvar', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await shop(page, 'Doce Tarde');
  let puts = 0;
  page.on('request', r => { if (r.method() === 'PUT' && r.url().endsWith('/api/v1/shop/settings')) puts++; });
  await page.goto('/painel#loja');
  await expect(page.getByRole('heading', {name: 'Sua loja virtual'})).toBeVisible();
  const open = page.getByRole('link', {name: 'Abrir loja'});
  await expect(open).toHaveAttribute('target', '_blank');
  await expect(open).toHaveAttribute('rel', /noopener/);
  expect(await open.getAttribute('href')).toBe(await page.locator('#storefront-link').getAttribute('href'));
  await expect(page.getByRole('button', {name: 'Copiar link da loja'})).toBeVisible();

  // A prévia acompanha o que se digita, sem enviar nada.
  const preview = page.getByRole('complementary', {name: 'Prévia do cabeçalho'});
  await expect(preview).toContainText('Rascunho');
  await expect(preview.locator('#sp-name')).toContainText('Doce Tarde');
  await expect(preview.locator('#sp-pickup')).toHaveText('Não informado');
  await expect(page.locator('#about-dirty')).toBeHidden();
  await expect(page.getByRole('button', {name: 'Descartar alterações'})).toBeHidden();
  await page.getByLabel('Localização').fill('Recife');
  await page.getByLabel('Descrição da empresa').fill('Bolos <b>feitos</b> com calma.');
  await page.getByLabel('Entrega e retirada').fill('Só retirada.');
  await expect(preview.locator('#sp-city')).toHaveText('Recife');
  await expect(preview.locator('#sp-about')).toHaveText('Bolos <b>feitos</b> com calma.'); // texto, nunca HTML
  await expect(preview.locator('#sp-pickup')).toHaveText('Só retirada.');
  await expect(page.locator('#about-dirty')).toBeVisible();
  expect(puts).toBe(0);

  // Descartar volta ao que estava salvo.
  await page.getByRole('button', {name: 'Descartar alterações'}).click();
  await expect(page.getByLabel('Localização')).toHaveValue('');
  await expect(preview.locator('#sp-pickup')).toHaveText('Não informado');
  await expect(page.locator('#about-dirty')).toBeHidden();

  // Salvar de verdade só ao pedir; depois não há mais alteração pendente.
  await page.getByLabel('Localização').fill('Recife');
  await page.getByLabel('Horário de atendimento').fill('Seg a sáb, 9h às 17h');
  await page.getByRole('button', {name: 'Salvar alterações'}).click();
  await expect(page.locator('#about-note')).toContainText('Apresentação salva');
  await expect(page.locator('#about-dirty')).toBeHidden();
  expect(puts).toBe(1);
  const saved = await (await page.request.get('/api/v1/shop/settings')).json();
  expect(saved.city).toBe('Recife');
  expect(saved.hours).toBe('Seg a sáb, 9h às 17h');
  await page.reload();
  await expect(page.getByLabel('Localização')).toHaveValue('Recife');
  expect(await serious(page)).toEqual([]);
});

test('celular: a janela do link vira folha de baixo, cabe na tela e a loja não rola para o lado', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await shop(page);
  await page.goto('/painel#loja');
  await expect(page.getByLabel('Localização')).toBeVisible();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  for (const name of ['Salvar alterações']) {
    const b = page.getByRole('button', {name});
    await b.scrollIntoViewIfNeeded();
    expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/loja-390.png`, fullPage: true});
  await page.getByRole('button', {name: 'Gerar link de pedido'}).first().click();
  const dialog = page.getByRole('dialog', {name: 'Gerar link de pedido'});
  const box = await dialog.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.width).toBeGreaterThanOrEqual(389); // a folha ocupa a largura toda
  expect(box.y + box.height).toBeGreaterThanOrEqual(799); // encostada embaixo
  for (const b of await dialog.getByRole('button').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect(await serious(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/link-folha-390.png`});
  await page.keyboard.press('Escape');
  expect(await sideways(page)).toBeLessThanOrEqual(0);
});
