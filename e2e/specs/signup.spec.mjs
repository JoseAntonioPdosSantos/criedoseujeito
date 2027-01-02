import {test, expect} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {openMenu} from './menu-helper.mjs';
import {fillSignup, publishShop} from './cadastro-helper.mjs';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text());
  });
});
test.afterEach(() => expect(problems).toEqual([]));

const stamp = Date.now().toString(36);
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));

async function signUp(page, shop, email) {
  await page.goto('/cadastro');
  await fillSignup(page, {shop, email});
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
}
// Leva o formulário à segunda etapa, onde estão a conta, o resumo dos termos e o botão de criar.
async function secondStep(page) {
  await page.getByRole('radio', {name: /Pessoa física/}).check();
  await page.getByLabel('Nome da loja').fill('Loja');
  await page.getByRole('button', {name: 'Continuar'}).click();
  // The step changes only after the server answers about the address.
  await expect(page.locator('#step-2')).toBeVisible();
}

test('a new shop signs up alone and is guided to its first steps', async ({page}) => {
  await page.goto('/cadastro');
  await expect(page.getByRole('heading', {name: 'Crie sua loja'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);
  // What is missing is said, and the focus goes there.
  await page.getByRole('button', {name: 'Continuar'}).click();
  await expect(page.getByRole('alert')).toHaveText('Escolha se o negócio é de pessoa física ou jurídica.');
  await page.getByRole('radio', {name: /Pessoa física/}).check();
  await page.getByRole('button', {name: 'Continuar'}).click();
  await expect(page.getByRole('alert')).toHaveText('Informe o nome da sua loja.');
  await expect(page.getByLabel('Nome da loja')).toBeFocused();
  // Nonsense is refused on the screen, as soon as the field is left.
  await page.getByLabel('Nome da loja').fill('     .');
  await page.getByLabel('Nome da loja').blur();
  await expect(page.getByRole('alert')).toContainText('precisa começar por letra ou número');
  await page.getByLabel('Nome da loja').fill('Doces da Ana');
  await expect(page.locator('#address-slug')).toHaveText(/^doces-da-ana/);
  await page.getByRole('button', {name: 'Continuar'}).click();
  await expect(page.getByLabel('Nome completo')).toBeFocused();
  await page.getByLabel('E-mail').fill('  mm');
  await page.getByLabel('E-mail').blur();
  await expect(page.getByRole('alert')).toContainText('Informe um e-mail válido');
  // Sending says what is wrong with the first field, even with the cursor on another one.
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page.getByLabel('Nome completo')).toBeFocused();
  await expect(page.getByRole('alert')).toContainText('Informe seu nome completo');
  // Going back keeps what was typed.
  await page.getByRole('button', {name: 'Voltar', exact: true}).click();
  await expect(page.getByLabel('Nome da loja')).toHaveValue('Doces da Ana');
  await page.getByRole('button', {name: 'Continuar'}).click();
  // The password can be shown, which neither sends the form nor changes it.
  await page.getByLabel('Senha', {exact: true}).fill('uma-senha-bem-longa-7');
  await page.getByRole('button', {name: 'Mostrar senha'}).click();
  await expect(page.getByLabel('Senha', {exact: true})).toHaveAttribute('type', 'text');
  await page.getByRole('button', {name: 'Ocultar senha'}).click();
  await expect(page.getByLabel('Senha', {exact: true})).toHaveValue('uma-senha-bem-longa-7');
  expect(await serious(page)).toEqual([]);

  await signUp(page, `Doces da Ana ${stamp}`, `ana-${stamp}@exemplo.test`);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await expect(page.getByRole('heading', {name: 'Sua loja começa aqui.'})).toBeVisible();
  await expect(page.locator('#progress-text')).toHaveText('0 de 6 etapas concluídas');
  await expect(page.locator('#steps li')).toHaveCount(6);
  await expect(page.locator('#steps [aria-current=step]')).toContainText('Identificação');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);

  // The catalogue step leads to the catalogue, already open for this new shop.
  await page.locator('#steps').getByRole('button', {name: /Catálogo/}).click();
  await page.getByRole('link', {name: 'Criar do zero'}).click();
  await expect(page).toHaveURL(/\/painel\/catalogo/);
  await expect(page.getByRole('heading', {name: 'Meus produtos'})).toBeVisible();
  // The guide stays one tap away.
  await openMenu(page);
  await page.getByRole('link', {name: 'Primeiros passos'}).click();
  await expect(page.locator('#progress-text')).toBeVisible();

  // The new shop already holds a copy of each library model, switched off.
  await openMenu(page);
  await page.getByRole('link', {name: 'Modelos de produto'}).click();
  await expect(page.getByRole('heading', {name: 'Modelos de produto'})).toBeVisible();
  await expect(page.locator('.model')).toHaveCount(7);
  await expect(page.locator('.model .badge', {hasText: 'Em dia'})).toHaveCount(7);
  await expect(page.locator('.model', {hasText: 'Bolo Caseiro'})).toContainText('Sua cópia: versão 1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);
});

test('a signup never takes an account that exists', async ({page}) => {
  await signUp(page, 'Qualquer loja', 'padaria@exemplo.test');
  await expect(page.getByRole('alert')).toHaveText('Este e-mail já tem cadastro. Entre pelo painel.');
  await expect(page).toHaveURL(/\/cadastro$/);
  // Without a session the guide sends the person to the login.
  await page.goto('/painel/comecar');
  await expect(page).toHaveURL(/\/painel$/);
});

test('the platform lists who came in, creates a shop and suspends one', async ({page}) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('padaria@exemplo.test');
  await login.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#login-message')).toHaveText('E-mail ou senha incorretos'); // a shop owner is not an admin
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Visão geral'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await serious(page)).toEqual([]);
  await page.goto('/admin#biblioteca');

  // The model library: seven models, editable, each save a new version.
  await expect(page.locator('#templates .shop')).toHaveCount(7);
  const caseiro = page.locator('#templates .shop', {hasText: 'Bolo Caseiro'});
  await expect(caseiro).toContainText('versão 1');
  await caseiro.getByRole('button', {name: 'Editar'}).click();
  const form = page.locator('#template-form');
  await expect(form.locator('[name=definition]')).toHaveValue(/"complementos"/);
  await form.locator('[name=summary]').fill(`Bolo simples ${stamp}`);
  await form.getByRole('button', {name: 'Salvar nova versão'}).click();
  await expect(page.locator('#message')).toContainText('versão 2');
  await expect(page.locator('#template-versions li')).toHaveCount(2);
  await form.getByRole('tab', {name: 'Etapas e opções'}).click();
  await expect(form.locator('.pstep').first()).toBeVisible(); // the visual editor shows the model's steps
  await form.getByRole('tab', {name: 'Prévia e JSON'}).click();
  await form.getByText('JSON do modelo (avançado)').click();
  await form.locator('[name=definition]').fill('{ quebrado');
  await form.getByRole('button', {name: 'Salvar nova versão'}).click();
  await expect(page.locator('#message')).toContainText('JSON válido');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await form.getByRole('button', {name: 'Voltar à biblioteca'}).click();

  // Creating one shows the first password once.
  await page.goto('/admin#empresas');
  const name = `Bolos da Bia ${stamp}`;
  await page.getByRole('button', {name: 'Cadastrar empresa'}).click();
  const create = page.locator('#create-form');
  await create.getByLabel('Nome da loja').fill(name);
  await create.getByLabel('E-mail').fill(`bia-${stamp}@exemplo.test`);
  await create.getByRole('button', {name: 'Cadastrar'}).click();
  await expect(page.locator('#created')).toContainText('Guarde a senha agora');
  const password = await page.locator('#created .secret').textContent();
  expect(password.length).toBeGreaterThanOrEqual(10);
  await page.getByRole('button', {name: 'Fechar janela'}).click();
  await expect(page.locator('#created')).toBeHidden(); // the password does not stay on screen
  await page.locator('#q').fill(`bia-${stamp}`);
  const row = page.locator('#shops > .shop', {hasText: name});
  await expect(row).toContainText('Cadastrada por você');
  await expect(row).toContainText('Ativa');

  // Billing: a shop on a free plan is settled; a price starts the trial, and a payment moves it to "em dia".
  await expect(row).toContainText('Em dia');
  await row.getByRole('button', {name: 'Cobrança e vendas'}).click();
  await row.getByLabel('Valor mensal (R$)').fill('49');
  await row.getByRole('button', {name: 'Salvar assinatura'}).click();
  await expect(page.locator('#message')).toContainText('Assinatura');
  await expect(row).toContainText('Em teste');
  // The details stay open after the list reloads.
  await row.getByLabel('Meses pagos').fill('2');
  await row.getByLabel('Anotação').fill('Pix');
  await row.getByRole('button', {name: 'Lançar pagamento'}).click();
  await expect(page.locator('#message')).toContainText('Pagamento lançado');
  await expect(row).toContainText('Em dia');
  await expect(row).toContainText('R$');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); // details open
  await row.getByRole('button', {name: 'Fechar janela'}).click();
  await page.locator('#billing').selectOption('EM_DEBITO');
  await expect(row).toHaveCount(0);
  await page.locator('#billing').selectOption('');
  await page.goto('/admin#cobranca');
  await expect(page.locator('#billing-status')).toContainText('Em dia');
  expect(await serious(page)).toEqual([]);

  // The new owner enters the panel with it, and a suspended shop is shut out.
  const owner = await page.context().newPage();
  await owner.goto('/painel');
  await owner.getByLabel('E-mail').fill(`bia-${stamp}@exemplo.test`);
  await owner.getByLabel('Senha', {exact: true}).fill(password);
  await owner.getByRole('button', {name: 'Entrar'}).click();
  await expect(owner.locator('#panel')).toBeVisible();

  await page.goto('/admin#empresas');
  await row.getByRole('button', {name: 'Suspender'}).click();
  await row.getByRole('button', {name: 'Confirmar: suspender'}).click();
  await expect(row).toContainText('Suspensa');
  await expect(row.getByRole('button', {name: 'Reativar'})).toBeVisible();
  await owner.reload();
  await expect(owner.locator('#login')).toBeVisible();
  await row.getByRole('button', {name: 'Reativar'}).click();
  await expect(row).toContainText('Ativa');
  // Search and filter narrow the list.
  await page.locator('#status').selectOption('SUSPENSA');
  await expect(page.locator('#shops > .shop', {hasText: name})).toHaveCount(0);
  await page.getByRole('button', {name: 'Menu'}).click();
  await page.getByRole('button', {name: 'Sair'}).click();
  await expect(page.getByRole('heading', {name: 'Acesse sua conta'})).toBeVisible();
  await owner.close();
});

test('a new shop starts with the default intro and the owner edits it in the panel', async ({page, browser}) => {
  await signUp(page, `Casa Lia ${stamp}`, `lia-${stamp}@exemplo.test`);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  const slug = `casa-lia-${stamp}`;
  // Private until published: a visitor does not find it.
  expect((await (await browser.newContext()).request.get(`/api/v1/public/shops/${slug}`)).status()).toBe(404);
  await publishShop(page);
  const visitor = await (await browser.newContext()).newPage();
  // The platform's default text is the shop's own copy from the start.
  await visitor.goto(`/${slug}`);
  await expect(visitor.locator('#lead')).toHaveText('Bolos, doces e encomendas feitos sob medida.');

  await page.goto('/painel#loja');
  await expect(page.getByRole('heading', {name: 'Informações comerciais'})).toBeVisible();
  await page.getByLabel('Localização').fill('Olinda');
  await page.getByLabel('Descrição da empresa').fill('Bolos de festa feitos com calma, para a sua mesa.');
  await page.getByRole('button', {name: 'Salvar alterações'}).click();
  await expect(page.locator('#about-note')).toContainText('Apresentação salva');
  expect(await serious(page)).toEqual([]);
  await visitor.reload();
  await expect(visitor.locator('#lead')).toHaveText('Bolos de festa feitos com calma, para a sua mesa.');
  await expect(visitor.locator('#eyebrow')).toHaveText('Olinda');

  // Emptied, the page shows no invented phrase.
  await page.getByLabel('Descrição da empresa').fill('');
  // The note from the first save is still on screen: wait for this save itself before looking at the shop.
  const emptied = page.waitForResponse(r => r.url().endsWith('/api/v1/shop/settings') && r.request().method() === 'PUT' && r.ok());
  await page.getByRole('button', {name: 'Salvar alterações'}).click();
  await emptied;
  await expect(page.locator('#about-note')).toContainText('Apresentação salva');
  await visitor.reload();
  // A new shop uses a template with a title of its own: the shop's name, never a phrase of ours.
  await expect(visitor.locator('#lead')).toHaveText(`Casa Lia ${stamp}`);
  await expect(visitor.locator('#intro-about')).toBeHidden();
  await visitor.context().close();
});

test('with the e-mail confirmation on, the screen asks for the code', async ({page}) => {
  await page.route('**/api/v1/public/signup', route => route.fulfill({status: 202, json: {email: 'ana@exemplo.test'}}));
  await signUp(page, 'Loja do Código', 'ana@exemplo.test');
  await expect(page.locator('#code-email')).toHaveText('ana@exemplo.test');
  await expect(page.locator('#code')).toBeFocused();
  expect(await serious(page)).toEqual([]);
  await page.getByRole('button', {name: 'Corrigir os dados'}).click();
  await expect(page.getByLabel('E-mail')).toBeFocused();
});

test('the signup screen links to the terms and the privacy policy', async ({page}) => {
  await page.goto('/cadastro');
  await secondStep(page);
  for (const [name, path] of [['Termos de Uso', '/termos'], ['Política de Privacidade', '/privacidade']]) {
    const [opened] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', {name}).click(),
    ]);
    await expect(opened.getByRole('heading', {level: 1, name})).toBeVisible();
    expect(new URL(opened.url()).pathname).toBe(path);
    await opened.close();
  }
  // Opening a document neither ticks the box nor leaves the form.
  await expect(page.locator('#terms')).not.toBeChecked();
});

test('the monogram plays once, can be paused and played again, and keeps still for whoever asks', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('/cadastro');
  const mark = page.locator('cs-monograma');
  // The panel's buttons command the symbol and the sculpture together.
  const controls = page.getByRole('group', {name: 'Controles da animação'});
  const title = page.getByRole('heading', {name: 'Construir é transformar.'});
  await expect(mark.locator('.piece')).toHaveCount(5);
  await controls.getByRole('button', {name: 'Pausar animação'}).click();
  const at = () => mark.evaluate(el => el.getAnimations({subtree: true}).filter(a => a instanceof CSSAnimation).map(a => a.currentTime).join());
  await page.waitForTimeout(100); // a pausa vale a partir do próximo quadro
  const still = await at();
  await page.waitForTimeout(300);
  expect(await at()).toBe(still);
  await controls.getByRole('button', {name: 'Continuar animação'}).click();
  await expect(mark).toHaveJSProperty('state', 'finished', {timeout: 10000});
  await expect(title).toHaveCSS('opacity', '1');
  // Using the form does not start it over.
  const state = () => mark.evaluate(el => el.getAnimations({subtree: true}).filter(a => a instanceof CSSAnimation && a.playState === 'running').length);
  await secondStep(page);
  await page.locator('summary').click();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(mark.locator('.piece').first()).toHaveCSS('transform', 'none');
  expect(await state()).toBe(0);
  await controls.getByRole('button', {name: 'Reiniciar animação'}).click(); // only when asked
  await expect(mark).toHaveJSProperty('state', 'playing');
  expect(await state()).toBeGreaterThan(0);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.reload();
  await expect(title).toHaveCSS('opacity', '1');
  await expect(controls).toBeHidden();
  expect(await state()).toBe(0);
});

test('on a phone the form comes first and the monogram waits to be seen', async ({page}) => {
  await page.setViewportSize({width: 390, height: 640});
  await page.goto('/cadastro');
  const mark = page.locator('cs-monograma');
  await expect(mark.locator('.piece')).toHaveCount(5);
  await expect(mark).not.toHaveClass(/seen/);
  expect((await mark.boundingBox()).y).toBeGreaterThan((await page.getByRole('button', {name: 'Continuar'}).boundingBox()).y);
  await mark.scrollIntoViewIfNeeded();
  await expect(mark).toHaveClass(/seen/);
});

test('the summary of the terms slides open and shut, and can be turned around on the way', async ({page}) => {
  await page.goto('/cadastro');
  await secondStep(page);
  const box = page.locator('details'), heading = box.locator('summary');
  const height = () => box.evaluate(el => el.offsetHeight);
  const closed = await height();
  await heading.click();
  expect(await box.evaluate(el => el.getAnimations().length)).toBe(1);
  await expect(box).not.toHaveClass(/moving/);
  await expect(box).toHaveAttribute('open', '');
  expect(await height()).toBeGreaterThan(closed + 100);
  await heading.click();
  await expect(box).not.toHaveAttribute('open');
  expect(await height()).toBe(closed);
  // Twice in a row ends shut; the keyboard works the same.
  await heading.click(); await heading.click();
  await expect(box).not.toHaveAttribute('open');
  await heading.press('Enter');
  await expect(box).toHaveAttribute('open', '');
  await page.emulateMedia({reducedMotion: 'reduce'});
  await heading.click();
  await expect(box).not.toHaveAttribute('open');
});

test('the company fields slide open and shut when the kind of business changes', async ({page}) => {
  await page.goto('/cadastro');
  const box = page.locator('#company');
  const person = page.getByRole('radio', {name: /Pessoa física/}), company = page.getByRole('radio', {name: /Pessoa jurídica/});
  const below = () => page.locator('#shopName').evaluate(el => el.getBoundingClientRect().top + scrollY);
  await person.check();
  await expect(box).toBeHidden();
  const closed = await below();
  await company.check();
  expect(await box.evaluate(el => el.getAnimations().length)).toBe(1);
  await expect(box).not.toHaveClass(/moving/);
  await expect(box).toBeVisible();
  expect(await below()).toBeGreaterThan(closed + 60);
  await person.check();
  await expect(box).toBeHidden();
  expect(await below()).toBe(closed);
  // Changed again on the way, it ends where the last choice says.
  await company.check(); await person.check();
  await expect(box).toBeHidden();
  await person.check(); await company.check();
  await expect(box).not.toHaveClass(/moving/);
  await expect(page.getByLabel('CNPJ', {exact: true})).toBeEditable();
  await page.emulateMedia({reducedMotion: 'reduce'});
  await person.check();
  expect(await box.evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(box).toBeHidden();
});
