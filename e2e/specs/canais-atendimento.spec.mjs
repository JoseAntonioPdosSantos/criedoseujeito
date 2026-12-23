import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

// "Canais e atendimento" (/painel): abas no hash, resumo com dados reais, a mesma página e os mesmos contratos de antes.
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const TABS = [['visao-geral', 'Visão geral'], ['loja', 'Loja virtual'], ['whatsapp', 'WhatsApp'], ['atendimento', 'Atendimento automatizado']];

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
  await page.getByLabel('Nome da sua loja').fill(`Canais ${stamp}`);
  await page.getByLabel('E-mail').fill(`canais-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
}
const visiblePanels = page => page.locator('[role=tabpanel]:not([hidden])');

test('computador: título, abas, resumo real e o item do menu', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  await page.goto('/painel');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Canais e atendimento');
  await expect(page.getByText('Gerencie sua loja virtual, conecte seus canais e personalize o atendimento dos clientes.')).toBeVisible();
  const nav = page.getByRole('navigation', {name: 'Painel'});
  await expect(nav.locator('[aria-current=page]')).toHaveText('Canais e atendimento');
  await expect(nav.getByRole('link', {name: 'WhatsApp', exact: true})).toHaveCount(0);

  const tabs = page.getByRole('tablist', {name: 'Seções de Canais e atendimento'});
  await expect(tabs.getByRole('tab')).toHaveText(TABS.map(t => t[1]));
  await expect(page.getByRole('tab', {name: 'Visão geral'})).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/\/painel#visao-geral$/);
  await expect(visiblePanels(page)).toHaveCount(1);

  // Só o que foi carregado de verdade: uma loja nova tem link, nenhuma conexão e o robô ligado, sem número para atender.
  await expect(page.locator('#rs-loja-v')).toHaveText('Link disponível');
  await expect(page.locator('#rs-wa-v')).toHaveText('Nenhuma conexão');
  await expect(page.locator('#rs-at-v')).toHaveText('Habilitado');
  await expect(page.locator('#rs-at-s')).toHaveText('Sem conexão disponível');
  expect(await serious(page)).toEqual([]);

  // Cada aba mostra a sua parte, com o que já existia: nada saiu do lugar, só foi organizado.
  const where = {loja: '#storefront', whatsapp: '#wa-form', atendimento: '#nodes'};
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/canais-desktop-visao-geral.png`});
  for (const [id, label] of TABS.slice(1)) {
    await page.getByRole('tab', {name: label}).click();
    if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/canais-desktop-${id}.png`});
    await expect(page).toHaveURL(new RegExp(`/painel#${id}$`));
    await expect(page.getByRole('tab', {name: label})).toHaveAttribute('aria-selected', 'true');
    await expect(visiblePanels(page)).toHaveCount(1);
    await expect(page.locator(where[id])).toBeVisible();
    expect(await serious(page)).toEqual([]);
  }
  await expect(page.locator('#about')).toBeHidden(); // outra aba
  await page.getByRole('tab', {name: 'Loja virtual'}).click();
  await expect(page.getByRole('heading', {name: 'Informações comerciais'})).toBeVisible();
  // O botão do alto, Gerar link de pedido, está em todas as abas e abre a janela com o telefone em foco.
  for (const [, label] of TABS) {
    await page.getByRole('tab', {name: label}).click();
    await expect(page.getByRole('button', {name: 'Gerar link de pedido', exact: true}).first()).toBeVisible();
  }
  await page.getByRole('button', {name: 'Gerar link de pedido'}).first().click();
  await expect(page.getByRole('dialog', {name: 'Gerar link de pedido'})).toBeVisible();
  await expect(page.locator('#link-form [name=phone]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', {name: 'Gerar link de pedido'}).first()).toBeFocused();
});

test('teclado, voltar do navegador, hash inválido, cartões e rascunho preservado', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  await page.goto('/painel#xyz'); // hash que não existe cai na visão geral, sem entrar no histórico
  await expect(page.getByRole('tab', {name: 'Visão geral'})).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/\/painel#visao-geral$/);

  const first = page.getByRole('tab', {name: 'Visão geral'});
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', {name: 'Loja virtual'})).toBeFocused();
  await expect(page.getByRole('tab', {name: 'Loja virtual'})).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', {name: 'Atendimento automatizado'})).toBeFocused();
  await page.keyboard.press('ArrowRight'); // volta ao começo
  await expect(page.getByRole('tab', {name: 'Visão geral'})).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('tab', {name: 'Atendimento automatizado'})).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab', {name: 'Visão geral'})).toBeFocused();
  // Só a aba ativa entra na ordem de Tab.
  await expect(page.locator('[role=tab][tabindex="0"]')).toHaveCount(1);

  // Um rascunho digitado não se perde ao trocar de aba.
  await page.getByRole('tab', {name: 'Atendimento automatizado'}).click();
  await page.locator('#footer').fill('Rascunho do rodapé');
  await page.getByRole('tab', {name: 'WhatsApp'}).click();
  await page.getByRole('tab', {name: 'Atendimento automatizado'}).click();
  await expect(page.locator('#footer')).toHaveValue('Rascunho do rodapé');

  // O voltar do navegador percorre as abas; um cartão da visão geral abre a aba dele.
  await page.goBack();
  await expect(page.getByRole('tab', {name: 'WhatsApp'})).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', {name: 'Visão geral'}).click();
  await page.getByRole('link', {name: /Loja virtual/}).click();
  await expect(page.getByRole('tab', {name: 'Loja virtual'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#storefront')).toBeVisible();
});

test('um erro de carregamento nunca vira "zero conexões"', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  await page.route('**/api/v1/shop/whatsapp', route => route.fulfill({status: 500, contentType: 'application/json', body: '{"title":"Erro interno"}'}));
  await page.goto('/painel');
  await expect(page.locator('#rs-wa-v')).toHaveText('Não foi possível carregar');
  await expect(page.locator('#rs-at-s')).toHaveText(''); // sem a lista não se afirma que está operacional
});

test('quem atende só vê o que pode: visão geral e atendimento, sem chamadas de dono', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await shop(page);
  // O papel vem da sessão; aqui o navegador recebe o de atendente para ver como a página se comporta.
  await page.route('**/api/v1/shop/me', async route => {
    const real = await (await route.fetch()).json();
    await route.fulfill({json: {...real, role: 'ATTENDANT'}});
  });
  const calls = [];
  page.on('request', r => { const u = new URL(r.url()).pathname; if (/\/api\/v1\/shop\/(settings|whatsapp)/.test(u)) calls.push(u); });
  await page.goto('/painel#loja'); // uma área que ele não tem
  await expect(page.getByRole('tab')).toHaveText(['Visão geral', 'Atendimento automatizado']);
  await expect(page.getByRole('tab', {name: 'Visão geral'})).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#message')).toContainText('Você não tem acesso a esta área');
  await expect(page.locator('#rs-loja')).toBeHidden();
  await expect(page.locator('#rs-wa')).toBeHidden();
  await expect(page.locator('#rs-at-v')).toHaveText('Habilitado');
  await expect(page.locator('#rs-at-s')).toHaveText('');
  await page.getByRole('tab', {name: 'Atendimento automatizado'}).click();
  await expect(page.locator('#nodes')).toBeVisible();
  await expect(page.locator('#save')).toBeHidden(); // não grava
  await expect(page.getByRole('button', {name: 'Gerar link de pedido'}).first()).toBeVisible(); // gera link, como antes
  expect(calls).toEqual([]);
});

for (const width of [320, 360, 390]) {
  test(`celular ${width}px: sem rolagem lateral, todas as abas alcançáveis e botão do alto de largura toda`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await shop(page);
    await page.goto('/painel');
    await expect(page.getByRole('tab', {name: 'Visão geral'})).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    const cta = page.getByRole('button', {name: 'Gerar link de pedido'}).first();
    const box = await cta.boundingBox();
    expect(box.width).toBeGreaterThan(width * 0.8);
    expect(box.height).toBeGreaterThanOrEqual(44);
    for (const [id, label] of TABS) {
      const tab = page.getByRole('tab', {name: label});
      await tab.scrollIntoViewIfNeeded();
      await tab.click(); // alcançável mesmo quando a barra rola
      if (process.env.SHOTS && width === 390) await page.screenshot({path: `${process.env.SHOTS}/canais-390-${id}.png`});
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      expect(await sideways(page)).toBeLessThanOrEqual(0);
      expect((await tab.boundingBox()).height).toBeGreaterThanOrEqual(44);
      expect(await serious(page)).toEqual([]);
    }
  });
}
