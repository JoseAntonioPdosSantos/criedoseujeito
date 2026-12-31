// Cadastro (máscaras, senha, endereço) e a jornada de primeiros passos até a conclusão.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {signUp, publishShop} from './cadastro-helper.mjs';

const stamp = Date.now().toString(36);
const WIDTHS = [360, 390, 430, 768, 1024, 1440, 1920];
const SHOTS = process.env.SHOTS_PASSOS;
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}: ${v.nodes[0]?.target}`);
const shot = async (page, name) => { if (SHOTS) await page.screenshot({path: `${SHOTS}/${name}.png`, fullPage: true}); };
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test('o cadastro formata os campos, mede a senha e diz o endereço que será mesmo usado', async ({page, browser}) => {
  await page.setViewportSize({width: 390, height: 800});
  await page.goto('/cadastro');
  await page.getByRole('radio', {name: /Pessoa jurídica/}).check();
  const cnpj = page.getByLabel('CNPJ', {exact: true});
  await cnpj.fill('1122233');
  await expect(cnpj).toHaveValue('11.222.33');
  await page.getByRole('button', {name: 'Continuar'}).click();
  await expect(page.getByRole('alert').or(page.locator('#message'))).toContainText('Informe o CNPJ completo.');
  await cnpj.fill('11222333000181');
  await expect(cnpj).toHaveValue('11.222.333/0001-81');
  await expect(page.locator('#message')).not.toContainText('Informe o CNPJ completo.');

  await page.getByRole('radio', {name: /Pessoa física/}).check();
  await page.getByLabel('Nome da loja').fill(`Doce Lua ${stamp}`);
  await expect(page.locator('.address-url')).toHaveText(`criedoseujeito.example/doce-lua-${stamp}`);
  await expect(page.locator('#address-state')).toHaveText('Endereço disponível');
  await page.getByRole('button', {name: 'Continuar'}).click();
  const phone = page.getByLabel('Celular');
  await expect(phone).toHaveAttribute('placeholder', '(99) 9 9999-9999');
  await phone.fill('67991117253');
  await expect(phone).toHaveValue('(67) 9 9111-7253');
  // Apagar não prende o cursor na pontuação.
  await phone.press('Backspace');
  await phone.press('Backspace');
  await expect(phone).toHaveValue('(67) 9 9111-72');

  const password = page.getByLabel('Senha', {exact: true});
  const meter = page.locator('.strength');
  await password.fill('1234567891');
  await expect(meter).toContainText('Força da senha: fraca');
  await password.fill('lua-123-doce');
  await expect(meter).toContainText('quase lá');
  await password.fill('lua-7a');
  await expect(meter).toContainText('Força da senha: boa');
  await password.fill('lua-7-de-mel!');
  await expect(meter).toContainText('Força da senha: forte');
  expect(await serious(page)).toEqual([]);
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  await shot(page, 'cadastro-senha-390');

  // O mesmo nome, depois de a loja existir: a prévia avisa e mostra o endereço livre.
  await page.getByLabel('Nome completo').fill('Ana Souza');
  await page.getByLabel('E-mail').fill(`lua-${stamp}@exemplo.test`);
  await phone.fill('67999991234');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  const other = await (await browser.newContext()).newPage();
  await other.goto('/cadastro');
  await other.getByLabel('Nome da loja').fill(`Doce Lua ${stamp}`);
  await expect(other.locator('#address-state')).toHaveText('Este endereço já está em uso.');
  await expect(other.locator('#address-suggestion')).toHaveText(`Sugestão: doce-lua-${stamp}-2`);
});

test('a jornada vai da loja nova à conclusão, só com o que aconteceu de verdade', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.setViewportSize({width: 1440, height: 900});
  await signUp(page, {shop: `Ateliê Passos ${stamp}`, email: `atelie-${stamp}@exemplo.test`}, {publish: false});
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Grandes negócios começam com boas escolhas.');
  await expect(page.locator('#progress-text')).toHaveText('0 de 5 etapas concluídas');
  await expect(page.locator('#publication-state')).toHaveText('Loja privada');
  await expect(page.locator('#requirements')).toContainText('Verificação de e-mail');
  await expect(page.locator('#requirements')).toContainText('Não obrigatória nesta etapa.');
  await expect(page.locator('#conclusion')).toBeHidden();
  await expect(page.locator('.step.locked')).toHaveCount(3);
  await expect(page.getByRole('button', {name: 'Publicar loja'})).toBeDisabled();
  await shot(page, 'inicial-1440');

  const cpf = page.getByLabel('CPF do responsável pela loja');
  await cpf.fill('11111111111');
  await expect(cpf).toHaveValue('111.111.111-11');
  await page.getByRole('button', {name: 'Salvar identificação'}).click();
  await expect(page.locator('#publication-message')).toHaveText('Informe um CPF válido.');
  await shot(page, 'erro-cpf-1440');
  // Falha de comunicação não vira sucesso.
  await page.route('**/api/v1/shop/publication/identity', r => r.abort());
  await cpf.fill('52998224725');
  await expect(page.locator('#publication-message')).toHaveText('');
  await page.getByRole('button', {name: 'Salvar identificação'}).click();
  await expect(page.locator('#publication-message')).toHaveText('Não foi possível salvar sua identificação. Tente novamente.');
  await page.unroute('**/api/v1/shop/publication/identity');
  await page.getByRole('button', {name: 'Salvar identificação'}).click();
  await expect(page.locator('#publication-message')).toHaveText('Identificação salva com sucesso.');

  await page.setViewportSize({width: 390, height: 844});
  await shot(page, 'inicial-390');
  for (const width of WIDTHS) {
    await page.setViewportSize({width, height: 900});
    expect(await sideways(page), `rolagem em ${width}`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({width: 390, height: 844});
  expect(await serious(page)).toEqual([]);
  expect(problems).toEqual([]);

  // Os estados seguintes, informados pelo servidor de verdade para cada tela: aqui trocamos só a resposta da jornada.
  const journey = over => page.route('**/api/v1/shop/onboarding', async route => {
    const real = await (await route.fetch()).json();
    await route.fulfill({json: {...real, ...over}});
  });
  const all = {products: true, ready: true, schedule: true, published: true, link: true, problemCount: 0, onSale: [{id: 'bolo', name: 'Bolo', pending: false}]};
  await journey({...all, visible: false});
  await page.reload();
  await expect(page.locator('#conclusion')).toContainText('A loja ainda não está visível ao público.');
  await expect(page.locator('#conclusion')).not.toContainText('Você deu forma');
  await page.unroute('**/api/v1/shop/onboarding');
  await journey({...all, visible: true, onSale: []});
  await page.reload();
  await expect(page.locator('#conclusion')).toContainText('Nenhum produto está à venda.');
  await page.unroute('**/api/v1/shop/onboarding');
  await journey({...all, visible: true});
  await page.reload();
  await expect(page.locator('#conclusion')).toContainText('Você deu forma ao seu negócio.');
  await expect(page.getByRole('link', {name: 'Ir para minha loja'})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Acessar painel de gestão'})).toBeVisible();
  await expect(page.locator('#progress-text')).toHaveText('5 de 5 etapas concluídas'); // o WhatsApp não conta
  expect(await serious(page)).toEqual([]);
  await shot(page, 'conclusao-390');
  await page.setViewportSize({width: 1440, height: 900});
  await shot(page, 'conclusao-1440');
  await page.unroute('**/api/v1/shop/onboarding');

  // Publicação de verdade: o estado muda na tela sem recarregar.
  await page.reload();
  await publishShop(page);
  await page.reload();
  await expect(page.locator('#publication-state')).toHaveText('Loja publicada');
  await expect(page.getByRole('link', {name: 'Visualizar minha loja'})).toBeVisible();
  await shot(page, 'publicada-1440');
});
