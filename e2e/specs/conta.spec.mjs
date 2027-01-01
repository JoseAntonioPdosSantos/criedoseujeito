// The customer's account (decision 0063), on a phone 320px wide: a link of the shop serves to order and to make the
// account; the e-mail is confirmed by its link; the @ is offered; a forgotten password is set by a link sent to the
// e-mail; and signed in, a link lowers nothing.
import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {knownCode, mailToken} from './account-helper.mjs';

const links = JSON.parse(readFileSync(new URL('../.server/links-conta.json', import.meta.url), 'utf8'));
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const EMAIL = 'rita@exemplo.test', FIRST = 'uma-senha-bem-longa-7', SECOND = 'outra-senha-bem-longa-7';

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/conta-${what.replace(/ /g, '-')}.png`, fullPage: true});
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}

test('account from the link of a shop, confirmation, the @, a forgotten password and a link while signed in', async ({browser}) => {
  test.setTimeout(180_000);
  const problems = [];
  const open = async () => {
    const page = await (await browser.newContext({viewport: {width: 320, height: 700}, hasTouch: true})).newPage();
    page.on('pageerror', e => problems.push(e.message));
    await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
    return page;
  };
  const page = await open();
  const section = (on, name) => on.getByRole('navigation', {name: 'Meu Espaço'}).getByRole('link', {name}).click();
  const signIn = async (on, password) => {
    await on.locator('#login-email').fill(EMAIL);
    await on.locator('#login-password').fill(password);
    await on.getByRole('button', {name: 'Entrar', exact: true}).click();
  };

  // The link goes straight to the shop; "Minha conta" by the link shows nothing of an account.
  await page.goto(links.one);
  await expect(page.locator('#shop')).toHaveText('Doceria 1');
  await page.getByRole('link', {name: 'Minha conta'}).click();
  await expect(page.getByRole('heading', {name: 'Você entrou pelo link da loja'})).toBeVisible();
  await expect(page.getByRole('navigation', {name: 'Meu Espaço'})).toBeHidden();
  await expect(page.locator('body')).not.toContainText(/Doceria 2|Dona Rita/);
  await expect(page.getByRole('link', {name: /Voltar à loja/})).toHaveAttribute('href', '/conta1/a');
  await checked(page, 'visitor');

  // Making the account asks for the code sent to the phone. There is no WhatsApp here, so the sending is stood in
  // for and a known code is written where the server keeps them.
  await page.locator('#create-email').fill(EMAIL);
  await page.locator('#create-password').fill(FIRST);
  await page.getByRole('button', {name: 'Criar conta'}).click();
  await expect(page.locator('#create-message')).toContainText('código');
  await page.route('**/api/v1/account/code', route => route.fulfill({json: {shop: 'conta1', name: 'Doceria 1'}}));
  await page.getByRole('button', {name: 'Enviar código'}).click();
  await expect(page.locator('#code-message')).toContainText('Código enviado');
  knownCode('conta1', '+5581900009999');
  await page.locator('#create-code').fill('123456');
  await page.getByRole('button', {name: 'Criar conta'}).click();

  // Right after the password, the @: optional, with free suggestions and the warning that it is for good.
  await expect(page.getByRole('heading', {name: 'Quer escolher o seu @?'})).toBeVisible();
  const suggestion = page.getByRole('group', {name: 'Sugestões livres'}).getByRole('button');
  await expect(suggestion.first()).toHaveText('@dona.rita');
  await expect(page.getByRole('button', {name: 'Agora não'})).toBeVisible();
  await checked(page, 'suggestions');
  await suggestion.first().click();
  await page.getByRole('button', {name: 'Criar meu @'}).click();
  await expect(page.locator('#welcome-message')).toContainText('para sempre');
  await page.getByRole('checkbox', {name: /não poderei mudar/}).check();
  await page.getByRole('button', {name: 'Criar meu @'}).click();

  // Until the e-mail is confirmed: only the shop of the link.
  await expect(page.locator('#unverified')).toBeVisible();
  await expect(page.locator('#me-phone')).toContainText('@dona.rita');
  await section(page, 'Minhas lojas');
  await expect(page.locator('.shop')).toHaveCount(1);
  await expect(page.locator('.shop')).toContainText('Doceria 1');
  await checked(page, 'unverified');

  // The link of the e-mail confirms by a button, not by being opened.
  const mail = await open();
  await mail.goto(`/conta#confirmar=${await mailToken(EMAIL, 'confirmar')}`);
  await expect(mail).toHaveURL(/\/conta$/);
  await checked(mail, 'confirm');
  await mail.getByRole('button', {name: 'Confirmar meu e-mail'}).click();
  await expect(mail.locator('#verify-message')).toHaveText('E-mail confirmado.');

  await page.reload();
  await section(page, 'Minhas lojas');
  await expect(page.locator('#unverified')).toBeHidden();
  await expect(page.locator('.shop')).toHaveCount(2);
  await section(page, 'Perfil');
  await page.setInputFiles('#photo-input', {name: 'eu.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64')});
  await expect(page.locator('#avatar img')).toBeVisible();
  await page.setInputFiles('#photo-input', {name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('olá')});
  await expect(page.locator('#photo-message')).toContainText('Não foi possível usar esta foto');
  // A photo is reduced on the device before it goes: a large one would not finish on a slow connection.
  const sent = await page.evaluate(async () => {
    const canvas = Object.assign(document.createElement('canvas'), {width: 4000, height: 3000});
    canvas.getContext('2d').fillRect(0, 0, 4000, 3000);
    const big = await new Promise(done => canvas.toBlob(done, 'image/png'));
    const small = await createImageBitmap(await Foto.reduzir(new File([big], 'grande.png', {type: 'image/png'})));
    return [small.width, small.height];
  });
  expect(sent).toEqual([1600, 1200]);
  for (const name of ['Segurança', 'Privacidade', 'Visão geral']) {
    await section(page, name);
    await checked(page, name);
  }

  // Forgotten password: only by the link sent to the e-mail, and the same words for an address nobody has.
  const other = await open();
  await other.goto('/conta');
  await expect(other.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();
  await checked(other, 'sign in');
  await other.getByRole('button', {name: 'Esqueci a senha'}).click();
  await checked(other, 'forgot');
  await other.locator('#forgot-email').fill('ninguem@exemplo.test');
  await other.getByRole('button', {name: 'Enviar o link'}).click();
  await expect(other.locator('#forgot-message')).toContainText('Se houver uma conta');
  const same = await other.locator('#forgot-message').textContent();
  await other.locator('#forgot-email').fill(EMAIL);
  await other.getByRole('button', {name: 'Enviar o link'}).click();
  await expect(other.locator('#forgot-message')).toHaveText(same);
  const token = await mailToken(EMAIL, 'redefinir');
  // Opened on a page already there; the token leaves the address at once.
  await other.goto(`/conta#redefinir=${token}`);
  await expect(other).toHaveURL(/\/conta$/);
  await expect(other.getByRole('heading', {name: 'Criar uma nova senha'})).toBeVisible();
  await checked(other, 'reset');
  await other.locator('#reset-password').fill(SECOND);
  await other.getByRole('button', {name: 'Salvar a nova senha'}).click();
  await expect(other.locator('#login-message')).toContainText('Senha trocada');
  await signIn(other, FIRST);
  await expect(other.locator('#login-message')).toContainText('E-mail ou senha incorretos');
  await signIn(other, SECOND);
  await expect(other.getByRole('navigation', {name: 'Meu Espaço'})).toBeVisible();
  // The sessions of before ended.
  await page.reload();
  await expect(page.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();

  // The link of a shop without signing in, for who has a password: order, or sign in.
  const linked = await open();
  await linked.goto(links.one);
  await expect(linked.locator('#shop')).toHaveText('Doceria 1');
  await linked.goto('/conta');
  await expect(linked.locator('#visitor-has')).toBeVisible();
  await expect(linked.locator('#create-form')).toBeHidden();
  await checked(linked, 'visitor with password');

  // Signed in, a link of a shop neither lowers nor replaces the session.
  await other.goto(links.two);
  await expect(other.locator('#shop')).toHaveText('Doceria 2');
  await other.goto('/conta#lojas');
  await expect(other.locator('.shop')).toHaveCount(2);
  await other.getByRole('button', {name: 'Abrir loja Doceria 2'}).click();
  await expect(other).toHaveURL(/\/conta2\/a$/);

  // Someone else, on another device, with no link: sign in, and the shop they came from opens by itself.
  const stranger = await open();
  await stranger.goto('/conta1/a');
  await expect(stranger.locator('#shop')).toHaveText('Link indisponível');
  await stranger.getByRole('link', {name: /Já tenho conta/}).click();
  await expect(stranger).toHaveURL(/\/conta\?loja=conta1$/);
  await signIn(stranger, SECOND);
  await expect(stranger).toHaveURL(/\/conta1\/a$/);
  await stranger.goto('/conta#seguranca');
  await stranger.getByRole('button', {name: 'Sair da conta'}).click();
  await expect(stranger.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();
  expect(problems).toEqual([]);
});

// The shop asked for in the address is only ever a shop of this site: "?loja=/other.example" would make the
// "Voltar à loja" link "//other.example/a" after signing in.
test('the shop named in the address cannot lead out of the site', async ({page}) => {
  let signedIn = false;
  await page.route('**/api/v1/account/**', route => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1/account', '');
    // Signed out for the page that keeps the time zone, which would otherwise reload.
    if (path === '/timezone') return route.fulfill({status: 401, json: {}});
    if (path === '/login') { signedIn = true; return route.fulfill({json: {}}); }
    if (path === '/me') return signedIn
      ? route.fulfill({json: {via: 'PASSWORD', emailVerified: false, email: 'x@exemplo.test', name: 'Ana', phone: '•••• 0000', handle: '', space: true}})
      : route.fulfill({status: 401, json: {code: 'UNAUTHENTICATED'}});
    if (path.startsWith('/shops/')) return route.fulfill({status: 403, json: {code: 'EMAIL_UNCONFIRMED'}});
    return route.fulfill({json: {shops: [], orders: [], next: '', sessions: []}});
  });
  for (const [asked, shown] of [['/other.example', null], ['conta1', '/conta1/a']]) {
    signedIn = false;
    await page.goto(`/conta?loja=${encodeURIComponent(asked)}&entrar=1`);
    await page.locator('#login-email').fill('x@exemplo.test');
    await page.locator('#login-password').fill('uma-senha-bem-longa-7');
    await page.getByRole('button', {name: 'Entrar', exact: true}).click();
    await expect(page.locator('#unverified')).toBeVisible();
    if (shown) await expect(page.locator('#unverified-shop')).toHaveAttribute('href', shown);
    else await expect(page.locator('#unverified-shop')).toBeHidden();
  }
});
