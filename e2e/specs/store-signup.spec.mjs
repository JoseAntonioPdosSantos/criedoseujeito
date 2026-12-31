// The two steps of opening a shop: words, the public address, moving between steps and what is kept.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOTS = process.env.SHOTS_CADASTRO;
const stamp = Date.now().toString(36);
const DOMAIN = 'criedoseujeito.example';
const SECRET = 'uma-senha-bem-longa-7';

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  // A refused request is logged by the browser itself; the tests cause some on purpose.
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

const shot = async (page, name) => {
  if (!SHOTS) return;
  await page.evaluate(() => scrollTo(0, 0)); // the brand panel stays in view while scrolling
  await page.screenshot({path: `${SHOTS}/${name}.png`, fullPage: true});
};
const serious = async page => (await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze())
  .violations.map(v => `${v.id}: ${v.nodes[0]?.target}`);
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const name = page => page.getByLabel('Nome da loja');
const url = page => page.locator('.address-url');
const state = page => page.locator('#address-state');
const next = page => page.getByRole('button', {name: 'Continuar'});
const back = page => page.getByRole('button', {name: 'Voltar', exact: true});
// Every question about an address the page sends.
const asked = page => {
  const names = [];
  page.on('request', r => { if (r.url().includes('/signup/slug')) names.push(new URL(r.url()).searchParams.get('name')); });
  return names;
};
const fillAccess = async (page, email) => {
  await page.getByLabel('Nome completo').fill('Ana Souza');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Celular').fill('67999991234');
  await page.getByLabel('Senha', {exact: true}).fill(SECRET);
};
const create = async page => {
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
};

test('the header and the names are the agreed ones, on both steps', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/cadastro');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Crie sua loja');
  await expect(page.locator('.lead')).toHaveText('Transforme escolhas em pedidos. Do seu jeito.');
  await expect(page.getByRole('group', {name: 'Tipo de cadastro'})).toBeVisible();
  await expect(page.getByRole('radio', {name: 'Pessoa física Cadastro com CPF'})).toBeVisible();
  await expect(page.getByRole('radio', {name: 'Pessoa jurídica Cadastro com CNPJ, incluindo MEI'})).toBeVisible();
  await expect(name(page)).toHaveAttribute('placeholder', 'Informe o nome da sua loja');
  await expect(url(page)).toHaveText(`${DOMAIN}/nome-da-loja`);
  await expect(state(page)).toHaveText('Este será o endereço público da sua loja.');
  await expect(back(page)).toBeHidden();
  for (const gone of [/cartão de crédito/i, 'Como você vende?', 'Vendo no meu nome.', 'Endereço previsto', 'Seu nome completo', 'Voltar para Seu negócio']) {
    await expect(page.locator('main')).not.toContainText(gone);
  }
  await shot(page, '01-etapa1-desktop');
  expect(await serious(page)).toEqual([]);

  // The cards are radios: the whole card chooses, and the arrows move between them.
  await page.locator('.kind', {hasText: 'Pessoa física'}).click({position: {x: 8, y: 60}});
  await expect(page.getByRole('radio', {name: /Pessoa física/})).toBeChecked();
  await shot(page, '03-pessoa-fisica');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', {name: /Pessoa jurídica/})).toBeChecked();
  await expect(page.getByLabel('CNPJ', {exact: true})).toBeVisible();
  await shot(page, '04-pessoa-juridica');
});

test('the address follows the name, waits for the typing and says what it found', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  const names = asked(page);
  await page.goto('/cadastro');
  await name(page).pressSequentially('Ateliê da Maria & Estilo', {delay: 30});
  await expect(state(page)).toHaveText('Endereço disponível');
  await expect(url(page)).toHaveText(`${DOMAIN}/atelie-da-maria-estilo`);
  expect(names, 'one question, after the typing stopped').toEqual(['Ateliê da Maria & Estilo']);
  await shot(page, '05-endereco-disponivel');
  // Nothing is asked about a name that is not one.
  for (const bad of ['', '   ', '!!!', 'A']) {
    await name(page).fill(bad);
    await expect(url(page)).toHaveText(`${DOMAIN}/nome-da-loja`);
  }
  await page.waitForTimeout(600);
  expect(names).toHaveLength(1);
  await name(page).fill('Painel');
  await expect(url(page)).toHaveText(`${DOMAIN}/painel-doces`);
  await name(page).fill('Loja '.repeat(16));
  await expect(state(page)).toHaveText('Endereço disponível');
  expect((await url(page).textContent()).length).toBeLessThanOrEqual(DOMAIN.length + 1 + 50);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
});

test('a late answer about an old name is dropped', async ({page}) => {
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/signup/slug?*', async route => {
    if (route.request().url().includes('Primeira')) await held;
    await route.continue().catch(() => {}); // the page may have given the first one up
  });
  await page.goto('/cadastro');
  await name(page).fill('Primeira Loja');
  await expect(state(page)).toHaveText('Verificando disponibilidade...');
  await shot(page, '08-verificando');
  await page.waitForTimeout(500);
  await name(page).fill('Segunda Loja');
  await expect(url(page)).toHaveText(`${DOMAIN}/segunda-loja`);
  release();
  await page.waitForTimeout(400);
  await expect(url(page)).toHaveText(`${DOMAIN}/segunda-loja`);
});

test('a failure to ask is not a taken address, and can be tried again', async ({page}) => {
  await page.route('**/signup/slug?*', route => route.abort());
  await page.goto('/cadastro');
  await name(page).fill('Sem Rede');
  await expect(state(page)).toHaveText('Não foi possível verificar o endereço. Tente novamente.');
  await shot(page, '09-falha');
  await page.unroute('**/signup/slug?*');
  await page.getByRole('button', {name: 'Tentar novamente'}).click();
  await expect(state(page)).toHaveText('Endereço disponível');
});

test('a taken address blocks until the suggestion is accepted or the name changes; a race goes back to it', async ({page, browser}) => {
  const shop = `Meu Pedaço ${stamp}`, slug = `meu-pedaco-${stamp}`;
  await page.goto('/cadastro');
  await page.getByRole('radio', {name: /Pessoa física/}).check();
  await name(page).fill(shop);
  await expect(state(page)).toHaveText('Endereço disponível');
  await next(page).click();
  await fillAccess(page, `primeira-${stamp}@exemplo.test`);

  // Someone else opens a shop of the same name while this one is on the second step.
  const other = await (await browser.newContext()).newPage();
  await other.goto('/cadastro');
  await other.getByRole('radio', {name: /Pessoa física/}).check();
  await name(other).fill(shop);
  await expect(state(other)).toHaveText('Endereço disponível');
  await next(other).click();
  await fillAccess(other, `outra-${stamp}@exemplo.test`);
  await create(other);
  await expect(other).toHaveURL(/\/painel\/comecar$/);

  await create(page);
  await expect(page.locator('#step-1')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveText('Este endereço acabou de ser usado por outra loja. Escolha outro.');
  await expect(state(page)).toHaveText('Este endereço já está em uso.');
  await expect(page.locator('#address-suggestion')).toHaveText(`Sugestão: ${slug}-2`);
  await shot(page, '06-endereco-em-uso-com-sugestao');
  await next(page).click();
  await expect(page.locator('#step-1')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Usar este endereço'})).toBeFocused();
  await page.getByRole('button', {name: 'Usar este endereço'}).click();
  await expect(url(page)).toHaveText(`${DOMAIN}/${slug}-2`);
  await expect(state(page)).toHaveText('Endereço disponível');
  await expect(name(page)).toHaveValue(shop); // the name is not the address
  await shot(page, '07-sugestao-aceita');
  await next(page).click();
  await expect(page.getByLabel('E-mail')).toHaveValue(`primeira-${stamp}@exemplo.test`);
  const sent = page.waitForRequest(r => r.url().endsWith('/api/v1/public/signup') && r.method() === 'POST');
  await create(page);
  expect((await sent).postDataJSON().slug).toBe(`${slug}-2`);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  const identity = await (await page.request.get('/api/v1/shop/identity')).json();
  expect([identity.name, identity.slug]).toEqual([shop, `${slug}-2`]);
});

test('back and forth: both ways back keep everything, send nothing and never skip a check', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/cadastro');
  const marker = page.getByRole('list', {name: 'Etapas do cadastro'});
  const first = marker.locator('li').first();
  await expect(first).toHaveAttribute('aria-current', 'step');
  await expect(marker.getByRole('button')).toBeDisabled(); // the second step is not a way in
  await page.getByRole('radio', {name: /Pessoa física/}).check();
  await name(page).fill(`Ida e Volta ${stamp}`);
  await expect(state(page)).toHaveText('Endereço disponível');
  await next(page).click();
  await expect(page.getByLabel('Nome completo')).toBeFocused();
  await expect(marker.locator('li').nth(1)).toHaveAttribute('aria-current', 'step');
  await fillAccess(page, `ida-${stamp}@exemplo.test`);
  await page.getByRole('checkbox').check();
  await shot(page, '10-etapa2-desktop');
  expect(await serious(page)).toEqual([]);

  const posts = [];
  page.on('request', r => { if (r.method() === 'POST') posts.push(r.url()); });
  await back(page).click();
  await expect(name(page)).toBeFocused();
  await expect(name(page)).toHaveValue(`Ida e Volta ${stamp}`);
  await next(page).click();
  const done = marker.getByRole('button', {name: 'Seu negócio, etapa concluída: voltar'});
  await shot(page, '13-etapa-concluida');
  await done.focus();
  await page.keyboard.press('Enter'); // the marker works from the keyboard
  await expect(page.locator('#step-1')).toBeVisible();
  await shot(page, '14-retorno');
  await expect(page.getByRole('radio', {name: /Pessoa física/})).toBeChecked();
  // What changed on the first step is checked again.
  await name(page).fill('!');
  await next(page).click();
  await expect(page.locator('#step-2')).toBeHidden();
  await name(page).fill(`Ida e Volta Outra ${stamp}`);
  await next(page).click();
  await expect(page.locator('#step-2')).toBeVisible();
  for (const [label, value] of [['Nome completo', 'Ana Souza'], ['E-mail', `ida-${stamp}@exemplo.test`], ['Celular', '(67) 9 9999-1234']]) {
    await expect(page.getByLabel(label)).toHaveValue(value);
  }
  await expect(page.getByLabel('Senha', {exact: true})).toHaveValue(SECRET);
  await expect(page.getByRole('checkbox')).toBeChecked();
  expect(posts).toEqual([]);
  // The password is nowhere but in its field.
  expect(await page.evaluate(() => JSON.stringify([{...localStorage}, {...sessionStorage}, document.cookie, location.href]))).not.toContain(SECRET);
  expect(await page.locator('.back-row + .fields label').first().textContent()).toBe('Nome completo');
  await shot(page, '12-voltar');
});

test('a company signs up with its registration, and the card shows it', async ({page}) => {
  await page.goto('/cadastro');
  await page.getByRole('radio', {name: /Pessoa jurídica/}).check();
  await page.getByLabel('CNPJ', {exact: true}).fill('11222333000181');
  await expect(page.locator('#company')).toContainText('DOCES DA ANA LTDA');
  await expect(name(page)).toHaveValue('Doces da Ana'); // from the register, and its address is asked too
  await name(page).fill(`Empresa Card ${stamp}`);
  await expect(state(page)).toHaveText('Endereço disponível');
  await next(page).click();
  await fillAccess(page, `empresa-${stamp}@exemplo.test`);
  await create(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await shot(page, '15-loja-criada');
});

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`both steps fit ${width}px, with room to touch and a long name`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await page.goto('/cadastro');
    await page.getByRole('radio', {name: /Pessoa física/}).check();
    await name(page).fill('Confeitaria Extraordinariamente Comprida de Bolos Artesanais');
    await expect(state(page)).toHaveText('Endereço disponível');
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    for (const card of await page.locator('.kind').all()) expect((await card.boundingBox()).height).toBeGreaterThanOrEqual(64);
    const heights = await page.locator('.kind').evaluateAll(cards => cards.map(c => c.getBoundingClientRect().height));
    if (width >= 340) expect(Math.abs(heights[0] - heights[1])).toBeLessThanOrEqual(1);
    if (width === 390) await shot(page, '02-etapa1-celular');
    expect(await serious(page)).toEqual([]);
    await next(page).click();
    await expect(back(page)).toBeInViewport();
    expect((await back(page).boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    if (width === 390) await shot(page, '11-etapa2-celular');
    expect(await serious(page)).toEqual([]);
  });
}

test('who asks for less movement changes step without it', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/cadastro');
  await page.getByRole('radio', {name: /Pessoa física/}).check();
  await name(page).fill('Sem Movimento');
  await next(page).click();
  await expect(page.locator('#step-2')).toBeVisible();
  expect(await page.locator('#step-2').evaluate(n => getComputedStyle(n).animationName)).toBe('none');
});
