import {test, expect} from '@playwright/test';
import {readFileSync, rmSync} from 'node:fs';
import AxeBuilder from '@axe-core/playwright';

const password = 'senha-de-teste-e2e';
const fill = async (page, email, secret) => {
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', {exact: true}).fill(secret);
};
const enter = page => page.locator('#login-form').getByRole('button', {name: /Entrar|Entrando/});
const axe = async page => (await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze()).violations;

test('the sign-in takes the screen, says what is wrong under each field and keeps what was typed', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.goto('/painel');
  await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
  await expect(page.locator('.shell')).toBeHidden(); // nothing of the panel around it
  await expect(page.getByRole('link', {name: 'Crie sua loja'})).toHaveAttribute('href', '/cadastro');
  await expect(page.getByRole('link', {name: 'Termos de Uso'})).toHaveAttribute('href', '/termos');
  await expect(page.getByRole('link', {name: 'Privacidade'})).toHaveAttribute('href', '/privacidade');
  expect(await axe(page)).toEqual([]);

  await enter(page).click();
  await expect(page.locator('#login-email-error')).toHaveText('Informe seu e-mail.');
  await expect(page.locator('#login-password-error')).toHaveText('Informe sua senha.');
  await expect(page.getByLabel('E-mail')).toBeFocused();
  await page.getByLabel('E-mail').fill('mm');
  await enter(page).click();
  await expect(page.locator('#login-email-error')).toHaveText('Informe um e-mail válido.');

  const secret = page.getByLabel('Senha', {exact: true});
  await secret.fill(' com espaços ');
  await secret.focus();
  await page.getByRole('button', {name: 'Mostrar senha'}).click();
  await expect(secret).toHaveAttribute('type', 'text');
  await expect(secret).toHaveValue(' com espaços ');
  await expect(secret).toBeFocused();

  await fill(page, 'tela@exemplo.test', 'senha-errada-mesmo');
  await enter(page).click();
  await expect(page.locator('#login-status')).toHaveText('E-mail ou senha incorretos.');
  await expect(page.getByLabel('E-mail')).toHaveValue('tela@exemplo.test');
  expect(await page.evaluate(() => JSON.stringify({...sessionStorage, ...localStorage}))).not.toContain('tela@');
  expect(problems).toEqual([]);
});

test('each failure has its words, and one sending at a time', async ({page}) => {
  await page.goto('/painel');
  await fill(page, 'tela@exemplo.test', password);
  for (const [status, message] of [[429, 'Muitas tentativas. Aguarde alguns minutos.'], [500, 'Não foi possível entrar. Tente novamente.']]) {
    await page.route('**/auth/login', route => route.fulfill({status, contentType: 'application/json', body: '{}'}));
    await enter(page).click();
    await expect(page.locator('#login-status')).toHaveText(message);
    await page.unroute('**/auth/login');
  }
  await page.route('**/auth/login', route => route.abort());
  await enter(page).click();
  await expect(page.locator('#login-status')).toHaveText('Não foi possível conectar. Tente novamente.');
  await page.unroute('**/auth/login');

  let sent = 0, release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/auth/login', async route => { sent++; await held; await route.continue(); });
  await enter(page).click();
  await expect(enter(page)).toHaveText('Entrando…');
  await expect(enter(page)).toBeDisabled();
  await page.locator('#login-form').evaluate(form => form.requestSubmit());
  release();
  await expect(page.locator('#panel')).toBeVisible();
  expect(sent).toBe(1);
});

test('a session that ends is told apart from a first visit, and leaving is not', async ({page, context}) => {
  await page.goto('/painel');
  await fill(page, 'tela@exemplo.test', password);
  await enter(page).click();
  await expect(page.locator('#panel')).toBeVisible();
  await page.reload();
  await expect(page.locator('#panel')).toBeVisible();
  await context.clearCookies();
  await page.goto('/painel/pedidos'); // a protected address sends to the sign-in
  await expect(page.locator('#login')).toBeVisible();
  await expect(page.locator('#login-status')).toHaveText('Entre novamente para continuar.');
  // Leaving on purpose is not a session that ended.
  await fill(page, 'tela@exemplo.test', password);
  await enter(page).click();
  await expect(page.locator('#panel')).toBeVisible();
  await page.goto('/painel/pedidos');
  await page.getByRole('button', {name: 'Abrir menu'}).click();
  await page.locator('#nav-logout').click();
  await expect(page.locator('#login')).toBeVisible();
  await expect(page.locator('#login-status')).toBeEmpty();
});

test('the brand assembles once a session, and only the button replays it', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('/painel');
  const brand = page.locator('#login cs-monograma');
  const running = () => brand.evaluate(el => el.getAnimations({subtree: true}).filter(a => a instanceof CSSAnimation && a.playState === 'running').length);
  await expect.poll(running).toBeGreaterThan(0);
  // Both halves of the title have their own entrance.
  expect(await brand.locator('.reveal-title span').evaluateAll(spans => spans.map(s => getComputedStyle(s).animationName))).toEqual(['mg-title', 'mg-title-copper']);
  await expect(brand).toHaveJSProperty('state', 'finished', {timeout: 6000});
  await page.getByRole('button', {name: 'Mostrar senha'}).click();
  await page.setViewportSize({width: 390, height: 844});
  expect(await running()).toBe(0);
  await page.reload();
  await expect(brand).toHaveJSProperty('state', 'finished');
  expect(await running()).toBe(0);
  await page.getByRole('link', {name: 'Esqueci minha senha'}).click();
  await expect(page.locator('cs-monograma')).toHaveJSProperty('state', 'finished');
  await page.locator('.mg-control').click();
  await expect.poll(() => page.locator('cs-monograma').evaluate(el => el.getAnimations({subtree: true}).length)).toBeGreaterThan(0);

  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.reload();
  await expect(page.locator('.mg-control')).toBeHidden();
  await expect(page.getByText('transformar.')).toBeVisible();
});

test('the sign-in and the recovery fit a small phone', async ({page}) => {
  await page.setViewportSize({width: 320, height: 568});
  for (const path of ['/painel', '/painel/recuperar', '/painel/redefinir', '/painel/redefinir#qualquer']) {
    await page.goto(path);
    await expect(page.getByRole('heading', {level: 1}).filter({visible: true})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
    expect(await axe(page), path).toEqual([]);
  }
});

test('a forgotten password is replaced through the link sent by e-mail', async ({page}) => {
  const file = `${process.env.MC_MAIL_DIR}/esqueci@exemplo.test.txt`;
  rmSync(file, {force: true});
  await page.goto('/painel/recuperar');
  await page.getByRole('button', {name: 'Enviar link'}).click();
  await expect(page.locator('#recover-email-error')).toHaveText('Informe seu e-mail.');
  await page.getByLabel('E-mail').fill('esqueci@exemplo.test');
  await page.getByRole('button', {name: 'Enviar link'}).click();
  await expect(page.getByRole('heading', {name: 'Confira seu e-mail'})).toBeFocused();
  await expect(page.locator('#sent .result-copy')).toHaveText('Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.');
  await expect(page.getByRole('link', {name: 'Voltar ao login'})).toHaveAttribute('href', '/login');
  await page.getByRole('button', {name: 'Usar outro e-mail'}).click();
  await expect(page.getByLabel('E-mail')).toBeFocused();
  await expect(page.getByLabel('E-mail')).toHaveValue('');

  let link;
  await expect.poll(() => {
    try { link = readFileSync(file, 'utf8').match(/\/painel\/redefinir#\S+/)?.[0]; } catch { /* not yet */ }
    return !!link;
  }).toBeTruthy();
  await page.goto(link);
  expect(page.url()).not.toContain('#'); // the token leaves the address bar
  await page.reload(); // and reloading does not lose a good link
  await expect(page.getByRole('heading', {name: 'Crie uma nova senha'})).toBeVisible();
  const save = page.getByRole('button', {name: 'Salvar nova senha'});
  const chosen = page.getByLabel('Nova senha', {exact: true}), again = page.getByLabel('Confirme a nova senha');
  await chosen.fill('curta');
  await save.click();
  await expect(page.locator('#new-password-error')).toHaveText('Use pelo menos 6 caracteres, com letras, números e um caractere especial, sem sequências nem repetições.');
  await expect(page.locator('#confirm-password-error')).toHaveText('Confirme a nova senha.');
  await page.getByRole('button', {name: 'Mostrar nova senha'}).click();
  await expect(chosen).toHaveAttribute('type', 'text');
  await expect(again).toHaveAttribute('type', 'password');
  await chosen.fill('outra-senha-bem-longa-7');
  await again.fill('outra-senha-diferente-7');
  await save.click();
  await expect(page.locator('#confirm-password-error')).toHaveText('As senhas não coincidem.');
  await again.fill('outra-senha-bem-longa-7');
  await page.route('**/auth/reset', route => route.fulfill({status: 500, contentType: 'application/json', body: '{}'}));
  await save.click();
  await expect(page.locator('#reset-status')).toHaveText('Não foi possível alterar a senha. Tente novamente.');
  await page.unroute('**/auth/reset');
  await save.click();
  await expect(page.getByRole('heading', {name: 'Senha alterada'})).toBeFocused();
  expect(await axe(page)).toEqual([]);

  await page.goto('/painel');
  await page.goto(link); // used once: said as soon as it opens
  await expect(page.getByRole('heading', {name: 'Link inválido'})).toBeVisible();
  expect(await axe(page)).toEqual([]);
  await page.getByRole('link', {name: 'Solicitar novo link'}).click();
  await expect(page.getByRole('heading', {name: 'Recupere sua senha'})).toBeVisible();

  await page.goto('/painel');
  await fill(page, 'esqueci@exemplo.test', 'outra-senha-bem-longa-7');
  await enter(page).click();
  await expect(page.locator('#panel')).toBeVisible();
});

test('the sign-in has its own address, which leads to the panel', async ({page}) => {
  await page.goto('/cadastro');
  await page.getByRole('link', {name: 'Entrar'}).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
  await fill(page, 'tela@exemplo.test', password);
  await enter(page).click();
  // O painel acrescenta a aba em que abre ao endereço.
  await expect(page).toHaveURL(/\/painel(#visao-geral)?$/);
  await expect(page.locator('#panel')).toBeVisible();
  await page.goto('/login'); // already signed in
  await expect(page).toHaveURL(/\/painel(#visao-geral)?$/);
  await expect(page.locator('#panel')).toBeVisible();
});
