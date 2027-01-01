// The person's own space (decision 0057): the sections, the orders of every shop, the @, the sessions, ordering
// again, and a cart that is never handed to another person on the same device.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync} from 'node:child_process';

const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);

// A link in each shop for a phone, made verified and tied to an account, as the shop's bot would.
async function person(page, phone, name, shops) {
  await page.goto('/painel');
  const links = await page.evaluate(async ({phone, name, shops}) => {
    const out = [];
    for (const n of shops) {
      const call = async (path, body) => {
        const res = await fetch('/api/v1/shop' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
        if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
        return res.status === 204 ? null : res.json();
      };
      await call('/auth/login', {email: `conta${n}@exemplo.test`, password: 'senha-de-teste-e2e'});
      const made = new URL((await call('/links', {phone, name})).url);
      out.push(made.pathname + made.hash);
      await call('/auth/logout', {});
    }
    return out;
  }, {phone, name, shops});
  const digits = '+55' + phone.replace(/\D/g, '');
  sql(`INSERT INTO customer_account (phone, name) VALUES ('${digits}', '${name}') ON CONFLICT (phone) DO NOTHING`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '${digits}') WHERE phone = '${digits}'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '${digits}' ON CONFLICT DO NOTHING`);
  await page.context().clearCookies();
  return links;
}

const radio = (page, name) => page.getByRole('radio', {name});
const step = (page, name) => page.locator('#steps').getByRole('button', {name});

async function checked(page, what) {
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/espaco-${what.replace(/ /g, '-')}.png`, fullPage: true});
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow: ${what}`).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', ')), what).toEqual([]);
}

test('orders of two shops, the @, the sessions and ordering again, on a phone and on a computer', async ({page, browser}) => {
  test.setTimeout(150_000);
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  const [one, two] = await person(page, '(81) 90000-8888', 'Nina', [1, 2]);

  // A real order in the first shop.
  await page.goto(one);
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
  await radio(page, /^1 andar/).check();
  await page.locator('#weight-more').click();
  await page.locator('#weight-more').click();
  await radio(page, 'Redondo').check();
  for (const [kind, name] of [['radio', /Chocolate/], ['checkbox', /Brigadeiro/], ['radio', /Chantilly/], ['radio', /Liso/]]) {
    await step(page, /Montagem/).click();
    await page.getByRole(kind, {name}).check();
  }
  await step(page, /Data/).click();
  await page.locator('.day input:enabled').first().check();
  await radio(page, '09:00 às 12:00').check();
  await step(page, /Revisão/).click();
  await page.getByLabel('Frase no bolo (opcional)').fill('Viva a Nina');
  await page.getByRole('checkbox', {name: /Li o resumo/}).check();
  await page.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  const protocol = await page.locator('.protocol').textContent();
  await page.goto(two); // another shop's link: until the code, the account now shows that shop only

  await page.setViewportSize({width: 320, height: 700});
  await page.goto('/conta');
  const nav = page.getByRole('navigation', {name: 'Meu Espaço'});
  const section = name => nav.getByRole('link', {name}).click();
  await expect(page.locator('#recent-empty')).toBeVisible();
  await expect(page.locator('#recent .order-row')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(protocol);
  await checked(page, 'before the code 320');
  // There is no WhatsApp here: the sending is stood in for, and a known code is written where the server keeps them.
  sql(`INSERT INTO phone_code (tenant_id, phone, code_hash, expires_at)
    SELECT id, '+5581900008888', sha256(convert_to(id || '|account|+5581900008888|123456', 'UTF8')), now() + interval '5 minutes'
    FROM tenant WHERE slug = 'conta2'`);
  await page.route('**/api/v1/account/code', route => route.fulfill({json: {shop: 'conta2', name: 'Doceria 2'}}));
  await page.getByRole('button', {name: 'Enviar código de confirmação'}).click();
  await page.getByLabel('Código de confirmação').fill('123456');
  await page.getByRole('button', {name: 'Confirmar'}).click();
  await expect(page.locator('#confirm-box')).toBeHidden();
  await expect(page.locator('#recent .order-row')).toHaveCount(1);
  await expect(page.locator('#recent')).toContainText('Doceria 1');
  await expect(page.locator('#recent')).toContainText('Valor estimado');
  await checked(page, 'overview 320');

  await section('Pedidos');
  await expect(page.getByRole('heading', {name: 'Meus pedidos'})).toBeFocused();
  await expect(page.locator('#orders .order-row')).toHaveCount(1);
  await page.getByRole('combobox', {name: 'Loja'}).selectOption({label: 'Doceria 2'});
  await expect(page.locator('#orders-empty')).toHaveText('Nenhum pedido com este filtro.');
  await page.getByRole('combobox', {name: 'Loja'}).selectOption({label: 'Todas as lojas'});
  await checked(page, 'orders 320');

  // The detail, by the keyboard. Entered by the link, what was written stays hidden.
  await page.getByRole('link', {name: new RegExp(`Doceria 1.*${protocol}`)}).press('Enter');
  await expect(page.getByRole('heading', {name: `Pedido ${protocol}`})).toBeVisible();
  await expect(page.locator('#order')).toContainText('Pagamento não registrado na plataforma');
  await expect(page.locator('#order')).toContainText('só aparecem para quem entra com e-mail e senha');
  await expect(page.locator('#order')).not.toContainText('Viva a Nina');
  await expect(page.locator('#order')).not.toContainText(/pago/i);
  await checked(page, 'detail 320');

  for (const [name, view] of [['Minhas lojas', 'lojas'], ['Perfil', 'perfil'], ['Segurança', 'seguranca'], ['Privacidade', 'privacidade']]) {
    await section(name);
    await expect(page.locator(`#view-${view}`)).toBeVisible();
    await checked(page, `${view} 320`);
  }

  // The @: refused when not usable or reserved, kept when free, and Enter saves it.
  await section('Perfil');
  const handle = page.getByRole('textbox', {name: 'Seu @'});
  const sure = page.getByRole('checkbox', {name: /não poderei mudar nem remover/});
  await expect(sure).not.toBeChecked();
  await handle.fill('@Nina.Doces');
  await handle.press('Enter');
  await expect(page.locator('#handle-message')).toHaveText('Marque que você entende que o @ é para sempre.');
  await sure.check();
  await handle.fill('suporte');
  await handle.press('Enter');
  await expect(page.locator('#handle-message')).toHaveText('Este @ não está disponível. Escolha outro.');
  await handle.fill('@Nina.Doces');
  await handle.press('Enter');
  await expect(page.locator('#handle-message')).toHaveText('@ criado.');
  await expect(page.locator('#me-phone')).toContainText('@nina.doces');
  await expect(handle).not.toBeEditable();
  await expect(page.getByRole('button', {name: 'Criar meu @'})).toBeHidden();
  await checked(page, 'profile with handle 320');

  // Another device gets in; this one ends it.
  const other = await (await browser.newContext({viewport: {width: 390, height: 844}})).newPage();
  other.on('pageerror', e => problems.push(e.message));
  await other.goto(one.split('?')[0]);
  await section('Segurança');
  await expect(page.locator('#sessions li')).toHaveCount(2);
  await page.getByRole('button', {name: 'Encerrar as outras sessões'}).click();
  await expect(page.locator('#sessions li')).toHaveCount(1);
  await other.goto('/conta');
  await expect(other.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();

  // On a computer, and ordering again: the builder, with today's prices, and nothing sent.
  await page.setViewportSize({width: 1280, height: 850});
  await page.goto('/conta#pedidos');
  await checked(page, 'orders 1280');
  await page.locator('#orders .order-row a').click();
  await page.getByRole('button', {name: 'Pedir de novo'}).click();
  await expect(page).toHaveURL(/\/conta1\/a$/);
  await expect(page.locator('.again-note')).toContainText(`Pedido ${protocol} carregado`);
  await expect(page.locator('.day input:checked')).toHaveCount(0);

  // Someone else on this same tab does not find what was being put together.
  const begun = () => page.evaluate(() => Object.keys(sessionStorage).filter(k => k.startsWith('cake.v8:conta1:') || k === 'extras.v2:conta1').length);
  expect(await begun()).toBeGreaterThan(0);
  const helper = await (await browser.newContext()).newPage();
  const [otto] = await person(helper, '(81) 90000-6666', 'Otto', [1]);
  await page.context().clearCookies();
  await page.goto(otto);
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
  await expect(radio(page, /^1 andar/)).not.toBeChecked();
  await expect(page.locator('.again-note')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('a session that ended goes back to the sign-in without saying anything about the account', async ({page}) => {
  await person(page, '(81) 90000-5555', 'Lia', [1]).then(([link]) => page.goto(link));
  await page.goto('/conta');
  await expect(page.getByRole('navigation', {name: 'Meu Espaço'})).toBeVisible();
  await page.context().clearCookies();
  await page.getByRole('navigation', {name: 'Meu Espaço'}).getByRole('link', {name: 'Pedidos'}).click();
  await expect(page.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();
  await expect(page.locator('#login-message')).toHaveText('A sua sessão terminou. Entre de novo.');
});
