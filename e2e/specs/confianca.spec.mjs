// Trust, publication and reputation, end to end: who sells, what appears to the public, what the customer
// confirms and says, and what the platform does about it.
import {readFileSync} from 'node:fs';
import {test, expect} from '@playwright/test';
import {fillSignup} from './cadastro-helper.mjs';

const PASSWORD = 'senha-de-teste-e2e';
const SIZES = [[1440, 900], [1280, 800], [768, 1024], [390, 844], [360, 800]];
const shot = async (page, name) => { if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/${name}.png`, fullPage: true}); };
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
// Every test watches the console and the server errors of its pages.
function watch(page, problems) {
  page.on('pageerror', e => problems.push(e.message));
  page.on('response', r => { if (r.status() >= 500 && !/publication\/phone|signup\/company/.test(r.url())) problems.push(`${r.status()} ${r.url()}`); });
}
const sent = async (dir, name) => {
  let code;
  await expect(async () => { code = readFileSync(`${dir}/${name}.txt`, 'utf8').match(/\b\d{6}\b/)[0]; }).toPass();
  return code;
};
const mailed = address => sent(process.env.MC_MAIL_DIR, address);
async function api(page, method, path, data) {
  const res = await page.request.fetch('/api/v1' + path, {method, headers: {'Content-Type': 'application/json'}, data});
  expect(res.ok(), `${method} ${path}: ${res.status()} ${await res.text()}`).toBeTruthy();
  return res.status() === 204 ? null : res.json();
}
async function fits(page, name) {
  for (const [width, height] of SIZES) {
    await page.setViewportSize({width, height});
    await page.waitForTimeout(150);
    expect(await sideways(page), `${name} em ${width}x${height}`).toBeLessThanOrEqual(0);
    await shot(page, `${name}-${width}`);
  }
  await page.setViewportSize({width: 390, height: 844});
}

test('a person opens a shop, sees what is missing and publishes it', async ({page, browser}) => {
  const problems = [];
  watch(page, problems);
  await page.goto('/cadastro');
  await fillSignup(page, {shop: 'Bolos da Bia', email: 'bia@exemplo.test'});
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  const card = page.locator('#publication');
  await expect(page.locator('#publication-state')).toHaveText('Loja privada');
  const step = name => page.locator('#steps').getByRole('button', {name: new RegExp(name)});

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto('/bolos-da-bia');
  await expect(visitor.getByRole('heading', {name: 'Loja não encontrada'})).toBeVisible();
  await step('Publicação').click();
  await expect(card.getByRole('button', {name: 'Publicar loja'})).toBeDisabled();
  await fits(page, 'publicacao-pendente');
  // Ready models are offered, never added by themselves.
  await step('Catálogo').click();
  await page.getByRole('button', {name: 'Explorar modelos'}).click();
  await page.getByLabel('O que você vende?').selectOption('confeitaria');
  await expect(page.locator('#suggested-list > li').first()).toBeVisible();
  await page.getByLabel('O que você vende?').selectOption('flores');
  await expect(page.locator('#suggested-list')).toContainText('Ainda não há modelos prontos');
  await expect(page.getByRole('link', {name: 'Criar do zero'})).toBeVisible();
  await fits(page, 'onboarding-modelos');

  await step('Identificação').click();
  await card.getByLabel('CPF do responsável pela loja').fill('111.111.111-11');
  await card.getByRole('button', {name: 'Salvar identificação'}).click();
  await expect(card.locator('#publication-message')).toContainText('CPF');
  await card.getByLabel('CPF do responsável pela loja').fill('529.982.247-25');
  await card.getByRole('button', {name: 'Salvar identificação'}).click();
  await expect(card.locator('#company-line')).toContainText('final');
  await card.getByLabel('Celular').fill('67 98111-2222');
  await card.getByRole('button', {name: 'Enviar código'}).click();
  await card.getByLabel('Código recebido').fill(await sent(process.env.MC_SMS_DIR, '5567981112222'));
  await card.getByRole('button', {name: 'Confirmar celular'}).click();
  await expect(card.getByRole('button', {name: 'Continuar'})).toBeVisible();
  await step('Publicação').click();
  await card.getByRole('button', {name: 'Publicar loja'}).click();
  await expect(page.locator('#publication-state')).toHaveText('Loja publicada');
  await shot(page, 'publicacao-publicada');
  await visitor.reload();
  await expect(visitor.locator('#shop')).toBeVisible();
  await expect(visitor.locator('#rep-summary')).toContainText('ainda não tem avaliações');
  expect(problems).toEqual([]);
});

test('each answer of the company register has its own words, and a new company of another trade is not held', async ({page}) => {
  test.setTimeout(90_000);
  const problems = [];
  watch(page, problems);
  await page.goto('/cadastro');
  await page.getByRole('radio', {name: /Pessoa jurídica/}).check();
  const cnpj = page.locator('#cnpj');
  const state = page.locator('#company');
  const look = async value => {
    await cnpj.fill(value);
    await cnpj.blur();
  };
  await look('11.222.333/0001-00');
  await expect(state).toContainText(/CNPJ inválido|não confere/i);
  await look('11.444.777/0001-61');
  await expect(state).toContainText(/não encontr/i);
  await look('11.222.333/0002-62');
  await expect(state).toContainText(/baixada/i);
  await look('12.345.678/0001-95');
  await expect(state).toContainText(/indisponível|não conseguimos|fora do ar/i, {timeout: 25_000});
  await look('11.222.333/0001-81');
  await expect(state).toContainText('DOCES DA ANA LTDA');
  await shot(page, 'cadastro-pj-encontrado');
  await fits(page, 'cadastro-pj');

  await look('45.448.325/0001-70');
  await expect(state).toContainText('BOLOS E SISTEMAS LTDA');
  await page.getByLabel('Nome da loja').fill('Sistema de Bolos');
  await page.getByRole('button', {name: 'Continuar'}).click();
  await page.getByLabel('Nome completo').fill('Caio Lima');
  await page.getByLabel('E-mail').fill('caio@exemplo.test');
  await page.getByLabel('Celular').fill('67 98222-3333');
  await page.getByLabel('Senha', {exact: true}).fill('uma-senha-bem-longa-7');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  await api(page, 'PUT', '/shop/publication/identity', {cpf: '52998224725'});
  await api(page, 'POST', '/shop/publication/phone/code', {phone: '67 98222-3333'});
  await api(page, 'POST', '/shop/publication/phone/confirm', {phone: '67 98222-3333', code: await sent(process.env.MC_SMS_DIR, '5567982223333')});
  const out = await api(page, 'POST', '/shop/publication/request');
  expect(['PUBLISHED', 'IN_REVIEW']).toContain(out.state);
  expect(out.state).toBe('PUBLISHED');
  expect(problems).toEqual([]);
});

// The customer's page, from the choice to the sending, as it was before.
async function order(phone) {
  await phone.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  const step = name => phone.locator('#steps').getByRole('button', {name});
  const radio = name => phone.getByRole('radio', {name});
  await radio(/^1 andar/).check();
  await phone.locator('#weight-more').click();
  await radio('Redondo').check();
  for (const [kind, name] of [['radio', /Chocolate/], ['checkbox', /Brigadeiro/], ['radio', /Chantilly/], ['radio', /Liso/]]) {
    await step(/Montagem/).click();
    await phone.getByRole(kind, {name}).check();
  }
  await step(/Data/).click();
  await phone.locator('.day input:enabled').first().check();
  await radio('09:00 às 12:00').check();
  await step(/Revisão/).click();
  await phone.getByRole('checkbox', {name: /Li o resumo/}).check();
  await phone.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(phone.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  return phone.locator('.protocol').textContent();
}

test('order, delivery, confirmation, reviews, reply, outside review, report and the trust center', async ({page, browser}) => {
  test.setTimeout(240_000);
  const problems = [];
  watch(page, problems);

  // The shop: catalogue in force, schedule and a customer's link.
  await api(page, 'POST', '/shop/auth/login', {email: 'confianca@exemplo.test', password: PASSWORD});
  let {draft} = await api(page, 'GET', '/shop/catalog');
  for (const o of draft.document.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
  }
  ({draft} = await api(page, 'PUT', '/shop/catalog', {revision: draft.revision, document: draft.document}));
  await api(page, 'POST', '/shop/catalog/publish', {revision: draft.revision});
  await api(page, 'PUT', '/shop/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
  const link = new URL((await api(page, 'POST', '/shop/links', {phone: '(81) 95555-0001', name: 'Joana'})).url);

  const context = await browser.newContext({viewport: {width: 390, height: 844}});
  const phone = await context.newPage();
  watch(phone, problems);
  await phone.goto(link.pathname + link.hash);
  const first = await order(phone);
  const orderID = async protocol => (await api(page, 'GET', '/shop/orders')).orders.find(o => o.protocol === protocol).id;
  await api(page, 'POST', `/shop/orders/${await orderID(first)}/decision`, {action: 'confirm', agreed: true});

  // The shop says it delivered: its word, shown as its word.
  await page.goto('/painel/pedidos');
  await page.getByRole('button', {name: 'Marcar como entregue'}).click();
  await expect(page.locator('.delivery')).toContainText('O cliente ainda não respondeu');
  await fits(page, 'pedidos-entrega');

  // The customer answers, confirms the contact and reviews.
  await phone.reload();
  await phone.getByText(/^Seus pedidos/).click();
  await phone.getByRole('button', {name: `Recebimento e avaliação do pedido ${first}`}).click();
  const box = phone.locator('.past-order').filter({hasText: first}).locator('.feedback');
  await box.getByText(/Confirmar com meu contato/).click();
  await box.getByLabel(/e-mail ou celular/i).fill('joana@exemplo.test');
  await box.getByRole('button', {name: 'Enviar código'}).click();
  await box.getByLabel('Código recebido').fill(await mailed('joana@exemplo.test'));
  await box.getByRole('button', {name: 'Sim, recebi minha encomenda'}).click();
  await expect(box).toContainText('Resposta registrada');
  await box.getByText('Avaliar a loja').click();
  await box.getByLabel('Sua nota').first().selectOption('5');
  await box.getByLabel('Comentário público (opcional)').first().fill('Bolo delicioso e no horário.');
  await box.getByLabel('Como quer aparecer (nome que todos veem)').first().fill('Joana');
  await box.getByRole('button', {name: 'Publicar avaliação'}).first().click();
  await expect(box).toContainText('Avaliação publicada');
  const product = box.locator('details').filter({hasText: /^Avaliar (?!a loja)/}).first();
  await product.locator('summary').click();
  await product.getByLabel('Sua nota').selectOption('4');
  await product.getByLabel('Como quer aparecer (nome que todos veem)').fill('Joana');
  await product.getByRole('button', {name: 'Publicar avaliação'}).click();
  await expect(box.getByText(/✓ Você já avaliou/)).toHaveCount(2);
  await shot(phone, 'app-avaliacao');
  expect(await sideways(phone)).toBeLessThanOrEqual(0);

  // Another order that did not arrive.
  await phone.goto(link.pathname);
  const second = await order(phone);
  await api(page, 'POST', `/shop/orders/${await orderID(second)}/decision`, {action: 'confirm', agreed: true});
  await api(page, 'POST', `/shop/orders/${await orderID(second)}/delivered`);
  await phone.reload();
  await phone.getByText(/^Seus pedidos/).click();
  await phone.getByRole('button', {name: `Recebimento e avaliação do pedido ${second}`}).click();
  const other = phone.locator('.past-order').filter({hasText: second}).locator('.feedback');
  await other.getByRole('button', {name: 'Ainda não recebi'}).click();
  await expect(other).toContainText('ainda não recebeu');

  // The storefront, then who bought outside arrives by the link of the QR code.
  const visitor = await (await browser.newContext({viewport: {width: 390, height: 844}})).newPage();
  watch(visitor, problems);
  await visitor.goto('/confianca#avaliar');
  const form = visitor.locator('#review-dialog');
  await expect(form).toBeVisible();
  await form.getByLabel(/e-mail ou celular/i).fill('marcos@exemplo.test');
  await form.getByRole('button', {name: 'Enviar código'}).click();
  await form.getByLabel('Código recebido').fill(await mailed('marcos@exemplo.test'));
  await form.getByRole('radio', {name: '3 ★'}).check();
  await form.getByLabel('Comentário (opcional)').fill('Comprei no balcão.');
  await form.getByLabel('Como quer aparecer').fill('Marcos');
  await form.getByRole('button', {name: 'Publicar avaliação'}).click();
  await expect(visitor.locator('#rep-list')).toContainText('Experiência externa — compra não verificada pela plataforma');
  await expect(visitor.locator('#rep-list')).toContainText('Encomenda feita pela plataforma e confirmada');
  await visitor.getByRole('button', {name: 'Externas'}).click();
  await expect(visitor.locator('#rep-list > li')).toHaveCount(1);
  await visitor.getByRole('button', {name: 'Todas'}).click();
  await visitor.locator('.sf-rating').first().click();
  await expect(visitor.locator('#pr-list')).toContainText('★★★★☆');
  await visitor.locator('#product-reviews').getByRole('button', {name: 'Fechar'}).click();
  await visitor.getByRole('button', {name: 'Denunciar esta loja'}).click();
  const report = visitor.locator('#report-dialog');
  await report.getByLabel('Motivo').selectOption('PRODUTO_DIFERENTE');
  await report.getByLabel('O que aconteceu?').fill('Veio um sabor diferente do que foi combinado.');
  await report.getByRole('button', {name: 'Enviar denúncia'}).click();
  await expect(report.locator('#report-message')).toContainText('Guarde o código');
  const code = (await report.locator('#report-message').textContent()).match(/: (\S+)$/)[1];
  await report.getByRole('button', {name: 'Fechar'}).click();
  await fits(visitor, 'vitrine-avaliacoes');

  // The shop's side: numbers, reply, contest and the QR code.
  await page.goto('/painel/reputacao');
  await expect(page.locator('#numbers')).toContainText('Externas');
  await expect(page.locator('#qr')).toBeVisible();
  await expect.poll(() => page.locator('#qr').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  const review = page.locator('#reviews .review').filter({hasText: 'Bolo delicioso'});
  await review.getByText('Responder').click();
  await review.getByLabel('Resposta pública').fill('Obrigada, Joana!');
  await review.getByRole('button', {name: 'Publicar resposta'}).click();
  await expect(page.locator('#message')).toHaveText('Resposta salva.');
  await fits(page, 'painel-reputacao');
  await expect(page.locator('#by-month')).toContainText('★');
  await page.locator('#rating').selectOption('3');
  await expect(page.locator('#reviews > li')).toHaveCount(1);
  await page.locator('#rating').selectOption('');
  await page.getByLabel(/Só as que esperam resposta/).check();
  await expect(page.locator('#reviews')).not.toContainText('Obrigada, Joana!');
  await page.getByLabel(/Só as que esperam resposta/).uncheck();
  // Printed, the page is only the poster of the code.
  await page.emulateMedia({media: 'print'});
  await expect(page.locator('#qr')).toBeVisible();
  await expect(page.locator('#reviews')).toBeHidden();
  await shot(page, 'qr-impressao');
  await page.emulateMedia({media: 'screen'});
  await visitor.reload();
  await expect(visitor.locator('#rep-list')).toContainText('Obrigada, Joana!');

  // The platform.
  const admin = await (await browser.newContext({viewport: {width: 1280, height: 800}})).newPage();
  watch(admin, problems);
  await api(admin, 'POST', '/admin/auth/login', {email: 'chefe@exemplo.test', password: PASSWORD});
  await admin.goto('/admin/confianca');
  await expect(admin.locator('#mode')).toContainText('Modo sombra');
  await fits(admin, 'central-geral');
  await admin.setViewportSize({width: 1280, height: 800});
  await admin.goto('/admin/confianca#cases');
  const complaint = admin.locator('#case-list > li').filter({hasText: 'Confeitaria Confiança'}).first();
  await expect(complaint).toBeVisible();
  await complaint.getByRole('button', {name: 'Ver a loja'}).click();
  const detail = admin.locator('#shop-detail');
  await detail.getByRole('button', {name: 'Reavaliar agora'}).click();
  await expect(admin.locator('#message')).toHaveText('Avaliação atualizada.');
  await expect(detail).toContainText('Sinais de confiança');
  await detail.getByLabel('O que foi feito (o denunciante lê)').first().fill('Conversamos com a loja e o caso foi resolvido.');
  await detail.getByLabel('Situação').first().selectOption('RESOLVED');
  await detail.getByRole('button', {name: 'Salvar'}).first().click();
  await expect(admin.locator('#message')).toHaveText('Denúncia atualizada.');
  await fits(admin, 'central-loja');
  await admin.setViewportSize({width: 1280, height: 800});

  await visitor.getByRole('button', {name: 'Acompanhar uma denúncia'}).click();
  await visitor.getByLabel('Código da denúncia').fill(code);
  await visitor.getByRole('button', {name: 'Consultar'}).click();
  await expect(visitor.locator('#follow-message')).toContainText('Resolvida');
  await visitor.locator('#follow-dialog').getByRole('button', {name: 'Fechar'}).click();

  // Take the shop down and give it back.
  await detail.getByLabel('Decisão sobre a publicação').selectOption('block');
  await detail.getByLabel('Motivo (fica na auditoria)').fill('Teste de bloqueio e retorno');
  await detail.getByRole('button', {name: 'Aplicar'}).click();
  await expect(admin.locator('#message')).toHaveText('Decisão registrada.');
  await visitor.reload();
  await expect(visitor.getByRole('heading', {name: 'Loja não encontrada'})).toBeVisible();
  // Off the air, the customer still has the orders, and the shop can contest.
  await phone.reload();
  await expect(phone.locator('#records')).toContainText(second);
  await shot(phone, 'app-loja-fora-do-ar');
  await page.goto('/painel/comecar');
  await page.getByLabel(/^Contestar/).fill('Entregamos a encomenda, temos o comprovante.');
  await page.getByRole('button', {name: 'Enviar contestação'}).click();
  await expect(page.locator('#publication-message')).toContainText('Contestação enviada');
  await fits(page, 'publicacao-contestacao');
  await detail.getByLabel('Decisão sobre a publicação').selectOption('unblock');
  await detail.getByLabel('Motivo (fica na auditoria)').fill('Fim do teste');
  await detail.getByRole('button', {name: 'Aplicar'}).click();
  await expect(admin.locator('#message')).toHaveText('Decisão registrada.');
  await visitor.reload();
  await expect(visitor.locator('#shop')).toBeVisible();

  await admin.goto('/admin/confianca#cases');
  await expect(admin.locator('#case-list')).toContainText('Contestação da loja');
  await admin.goto('/admin/confianca#simulator');
  await expect(admin.locator('#sim-result')).toContainText('Sugestão');
  await admin.getByLabel('Sinais de conta invadida').check();
  await expect(admin.locator('#sim-result')).toContainText('Revisar');
  await fits(admin, 'central-simulador');
  await admin.setViewportSize({width: 1280, height: 800});
  await admin.goto('/admin/confianca#policy');
  await expect(admin.locator('#versions')).toContainText('catálogo CNAE');
  await admin.goto('/admin/confianca#audit');
  await expect(admin.locator('#audit-list')).toContainText('shop.block');

  // Nobody else gets in: not the shop's owner, not an anonymous visitor.
  for (const who of [page, visitor]) {
    for (const path of ['/admin/trust/dashboard', '/admin/trust/cases', '/admin/trust/audit']) {
      expect((await who.request.get('/api/v1' + path)).status(), path).toBe(401);
    }
  }

  // Other shops, with their own colours, show only what is theirs.
  for (const slug of ['mosaico', 'modelos']) {
    await visitor.goto(`/${slug}`);
    await expect(visitor.locator('#rep-summary')).toBeVisible();
    await expect(visitor.locator('body')).not.toContainText('Comprei no balcão.');
    await expect(visitor.locator('body')).not.toContainText('Bolo delicioso');
    await fits(visitor, `vitrine-${slug}`);
  }
  expect(problems).toEqual([]);
});
