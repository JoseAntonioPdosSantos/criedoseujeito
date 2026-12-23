// Building a product on a small phone: the views that make sense, and the
// drawing following each choice without being cut off.
import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';

test('the drawing on a small phone', async ({page, browser}) => {
  test.setTimeout(90_000);
  const problems = [];
  const stamp = Date.now().toString(36);
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Miúda ${stamp}`);
  await page.getByLabel('E-mail').fill(`montagem-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);
  const url = await page.evaluate(async () => {
    const keys = ['bolo-tradicional', 'bolo-caseiro', 'bolo-confeitado', 'bolo-baby'];
    for (const key of keys) await fetch(`/api/v1/shop/library/${key}/add`, {method: 'POST'});
    const {draft} = await (await fetch('/api/v1/shop/catalog')).json();
    for (const t of draft.document.productTypes) if (keys.includes(t.id)) t.active = true;
    // A product of the shop's own, sold by the hundred and divided in kinds.
    const kind = (id, name, position) => ({id, name, active: true, position, charge: 'fixed', priceCents: 0, edible: true,
      allergensReviewed: true, contains: ['gluten'], mayContain: []});
    draft.document.productTypes.push({id: 'cento-de-salgados', name: 'Cento de salgados', active: true, position: 9, baseCents: 12000,
      basePerKgCents: null, quantity: {min: 100, max: 500, step: 25}, points: 1, lot: {size: 100}, leadDays: 1,
      groups: [{id: 'montagem', name: 'Seu pedido', position: 0}], rules: [], attributes: [{id: 'salgados', groupId: 'montagem', name: 'Salgados',
        active: true, position: 0, interaction: 'split', required: true, min: 0, max: 0, split: {step: 25, minEach: 25, maxKinds: 4},
        options: [kind('coxinha', 'Coxinha', 0), kind('kibe', 'Kibe', 1), kind('esfiha', 'Esfiha', 2)]}]});
    await fetch('/api/v1/shop/catalog', {method: 'PUT', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({revision: draft.revision, document: draft.document})});
    const link = new URL((await (await fetch('/api/v1/shop/preview', {method: 'POST'})).json()).url);
    return link.pathname + link.hash;
  });

  const phone = await (await browser.newContext({viewport: {width: 360, height: 700}})).newPage();
  phone.on('pageerror', e => problems.push(e.message));
  const address = new URL(url, page.url()).href;
  const shot = name => process.env.SHOTS ? phone.screenshot({path: `${process.env.SHOTS}/${name}.png`}) : null;
  const pick = async name => {
    await phone.getByRole('radio', {name}).or(phone.getByRole('checkbox', {name})).first().check();
    await phone.waitForTimeout(700);
  };

  // With a filling there is a slice to see, but no stack of layers.
  await phone.goto(address);
  await phone.locator('#product-bolo-tradicional').click();
  await expect(phone.locator('#viewport')).toHaveAttribute('data-ready', '3d');
  await expect(phone.locator('.views')).toContainText('Corte');
  await expect(phone.locator('.views input[value=layers]')).toBeHidden();
  await pick(/^Por tamanho/);
  await pick(/^Médio/);
  for (let step = 1; step < 3; step++) {
    await phone.locator(`#step-${step}`).click();
    for (const [name, file] of [[/^Cenoura/, 'celular-massa'], [/^Morango/, 'celular-recheio'], [/^Chocolate$/, 'celular-cobertura']]) {
      const option = phone.getByRole('radio', {name}).or(phone.getByRole('checkbox', {name}));
      if (await option.count()) {
        await option.first().check();
        await phone.waitForTimeout(900);
        await phone.evaluate(() => scrollTo(0, 0));
        await shot(file);
      }
    }
  }

  // Nothing inside: no views at all, and the drawing follows every choice.
  await phone.goto(address);
  await phone.locator('#to-menu').click({timeout: 2000}).catch(() => {});
  await phone.locator('#product-bolo-caseiro').click();
  const canvas = phone.locator('.preview3d canvas');
  await expect(canvas).toHaveAttribute('data-frames', /[1-9]/);
  await expect(phone.locator('.views:visible')).toHaveCount(0);
  const frames = () => canvas.getAttribute('data-frames').then(Number);
  for (const [name, file] of [['Cenoura', 'caseiro-sabor'], [/^Açúcar e canela/, 'caseiro-canela'], [/^Passas/, 'caseiro-passas'], [/^Redondo/, 'caseiro-redondo']]) {
    const before = await frames();
    await pick(name);
    await expect.poll(frames).toBeGreaterThan(before);
    // The drawing stays on screen while the choices below are made.
    await expect(phone.locator('.preview3d')).toBeInViewport({ratio: .9});
    await shot(file);
  }

  await phone.goto(address);
  await phone.locator('#to-menu').click({timeout: 2000}).catch(() => {});
  await phone.locator('#product-bolo-confeitado').click();
  await expect(phone.locator('.views input[value=layers]')).toBeAttached();
  await expect(phone.locator('.views label:visible')).toHaveCount(3);

  // What is written goes on the cake as it is typed.
  await phone.goto(address);
  await phone.locator('#to-menu').click({timeout: 2000}).catch(() => {});
  await phone.locator('#product-bolo-baby').click();
  const cake = phone.locator('#viewport canvas');
  await expect(phone.locator('#viewport')).toHaveAttribute('data-ready', '3d');
  await pick(/^Médio/);
  const name = phone.getByRole('textbox', {name: /Nome do bebê/});
  for (let step = 1; step < 6 && !await name.isVisible(); step++) await phone.locator(`#step-${step}`).click();
  const written = Number(await cake.getAttribute('data-frames'));
  await name.pressSequentially('Alice');
  await expect.poll(async () => Number(await cake.getAttribute('data-frames'))).toBeGreaterThan(written);
  await phone.evaluate(() => scrollTo(0, 0));
  await shot('baby-nome');

  // The tray shows the kinds that were picked.
  await phone.goto(address);
  await phone.locator('#to-menu').click({timeout: 2000}).catch(() => {});
  await phone.locator('#product-cento-de-salgados').click();
  const tray = phone.locator('.preview3d canvas');
  await expect(tray).toHaveAttribute('data-frames', /[1-9]/);
  await shot('salgados-antes');
  const empty = Number(await tray.getAttribute('data-frames'));
  for (const kind of ['Coxinha', 'Kibe']) await phone.getByRole('button', {name: `Aumentar ${kind}`}).click();
  await expect.poll(async () => Number(await tray.getAttribute('data-frames'))).toBeGreaterThan(empty);
  await expect(phone.locator('.preview3d')).toBeInViewport({ratio: .9});
  await shot('salgados');
  expect(problems).toEqual([]);
});
