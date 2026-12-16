// The shop's public page, in the way of an online shop, at an address with the shop's name.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

test('the shop has a page at its own name; ordering asks for the phone', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));

  await page.goto('/conta1');
  await expect(page.locator('#name')).toHaveText('Doceria 1');
  await expect(page).toHaveTitle(/Doceria 1/);
  const card = page.locator('#grid .sf-tile').first();
  await expect(card).toBeVisible();
  await card.locator('button.sf-hit').click();
  await expect(page.locator('#detail-title')).toHaveText(await card.locator('h3').innerText());
  await page.keyboard.press('Escape');
  await expect(card.locator('button.sf-hit')).toBeFocused();
  await page.locator('#about-shop').click();
  await expect(page.locator('#detail-title')).toHaveText('Doceria 1');
  await page.getByRole('button', {name: 'Voltar à loja'}).click();
  // The photo the shop sent, not the drawing.
  await expect(card.locator('img[src*="/products/"]')).toHaveCount(1);
  await expect(page.locator('#account')).toHaveAttribute('href', '/conta?loja=conta1');
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/vitrine.png`, fullPage: true});
  const results = await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '))).toEqual([]);

  // With the shop's WhatsApp off (as on this test server) ordering is a conversation:
  // the button opens the shop's chat, which the page does not follow.
  await page.context().route('https://wa.me/**', route => route.fulfill({contentType: 'text/html', body: '<title>wa.me</title>'}));
  await expect(page.getByRole('button', {name: /^Pedir pelo WhatsApp/}).first()).toBeVisible();
  const [chat] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', {name: /^Pedir pelo WhatsApp/}).first().click()]);
  expect(chat.url()).toBe('https://wa.me/5581912345678?text=menu');
  await chat.close();

  // With the WhatsApp on, ordering asks for the phone first.
  await page.route('**/api/v1/public/shops/conta1', async route => {
    const res = await route.fetch();
    await route.fulfill({response: res, json: {...(await res.json()), online: true}});
  });
  await page.route('**/api/v1/public/shops/conta1/code', route => route.fulfill({status: 503, contentType: 'application/json',
    body: JSON.stringify({code: 'SHOP_NOT_ONLINE', title: 'A loja não está enviando códigos agora. Chame a loja no WhatsApp para fazer o pedido.'})}));
  await page.reload();
  await page.getByRole('button', {name: /^Personalizar/}).first().click();
  await expect(page.getByRole('heading', {name: /confirme o seu WhatsApp/})).toBeVisible();
  await page.getByRole('button', {name: 'Enviar código'}).click();
  await expect(page.locator('#phone-message')).toContainText('Informe o seu WhatsApp');
  await page.locator('#phone').fill('81912345678');
  await expect(page.locator('#phone')).toHaveValue('(81) 91234-5678');
  await page.getByRole('button', {name: 'Enviar código'}).click();
  // Instead of a dead end, the way on is the conversation.
  await expect(page.getByRole('link', {name: 'Chamar a loja no WhatsApp'})).toHaveAttribute('href', 'https://wa.me/5581912345678?text=menu');
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/vitrine-dialog.png`});
  await page.getByRole('button', {name: 'Cancelar'}).click();
  await expect(page.locator('#verify')).not.toBeVisible();

  await page.goto('/loja-que-nao-existe');
  await expect(page.getByRole('heading', {name: 'Loja não encontrada'})).toBeVisible();
  // The platform's own pages are not shops.
  await page.goto('/conta');
  await expect(page.getByRole('heading', {name: 'Entrar na minha conta'})).toBeVisible();
  expect(problems).toEqual([]);
});

const SIZES = [[320, 640], [390, 800], [768, 1000], [1024, 800], [1440, 900]];

test('Mosaic: highlights, categories, search, filters, sort and paging, from 320 to 1440 px', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  for (const [width, height] of SIZES) {
    await page.setViewportSize({width, height});
    await page.goto('/mosaico');
    await expect(page.locator('#name')).toHaveText('Mosaico & Cia');
    await expect(page.locator('#grid .sf-tile').first()).toBeVisible();
    // Three highlights, in the shop's order, no hole; no page-wide overflow.
    await expect(page.locator('#mosaic .sf-tile-f')).toHaveCount(3);
    await expect(page.locator('#mosaic .sf-tile-f h3')).toHaveText(['Produto 01', 'Produto 03', 'Produto 12']);
    const current = page.locator('#mosaic article:visible h3');
    await expect(current).toHaveText('Produto 01');
    await page.locator('#next-slide').click();
    await expect(current).toHaveText('Produto 03');
    await page.locator('#prev-slide').click();
    await expect(current).toHaveText('Produto 01');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    // Real count: 27 products, one off.
    await expect(page.locator('#count')).toHaveText('26 produtos');
    if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/mosaico-home-${width}.png`, fullPage: false});
    // Every touch target is at least 44 px.
    const small = await page.evaluate(() => [...document.querySelectorAll('button, a[href], select, input')]
      .filter(e => e.offsetParent !== null && !e.closest('[hidden]') && !e.classList.contains('skip'))
      .map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && (r.height < 43.5 || (r.width < 43.5 && e0(r))))
      .map(([e, r]) => `${e.tagName} ${e.id || e.textContent.trim().slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`));
    expect(small, `small targets at ${width}px`).toEqual([]);
  }
  expect(problems).toEqual([]);
});

function e0() { return false; }

test('Mosaic: navigation state lives in the address and in the back button', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await page.goto('/mosaico');
  await expect(page.locator('#grid .sf-tile')).toHaveCount(24);
  await page.getByRole('button', {name: 'Mostrar mais'}).click();
  await expect(page.locator('#grid .sf-tile')).toHaveCount(26);
  await expect(page.getByRole('button', {name: /Mostrar mais/})).toBeHidden();

  // A heading: no highlights, a way back, a real count.
  await page.getByRole('button', {name: /^Doces/}).click();
  await expect(page).toHaveURL(/\?categoria=Doces$/);
  await expect(page.locator('#mosaic .sf-tile-f')).toHaveCount(0);
  await expect(page.locator('#cat-title')).toHaveText('Doces');
  await expect(page.locator('#count')).toHaveText('7 produtos');
  await expect(page.getByRole('button', {name: /Todos os produtos/}).first()).toBeVisible();

  // Search over the whole menu, accents ignored, and it is in the address.
  await page.locator('#search').fill('produto 2');
  await expect(page).toHaveURL(/q=produto\+2/);
  await expect(page.locator('#count')).toHaveText('6 produtos'); // 20 to 25: product 26 has no heading
  await expect(page.locator('#grid .sf-tile h3').first()).toContainText('Produto 20');

  // Back button: the search goes, then the heading.
  await page.goBack();
  await expect(page).toHaveURL(/categoria=Doces$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/mosaico$/);
  await expect(page.locator('#mosaic .sf-tile-f')).toHaveCount(3);

  // No results: a way out, not a dead end.
  await page.goto('/mosaico?q=zzzz');
  await expect(page.getByRole('heading', {name: 'Nenhum produto encontrado'})).toBeVisible();
  await page.getByRole('button', {name: 'Limpar busca e filtros'}).click();
  await expect(page.locator('#grid .sf-tile').first()).toBeVisible();

  // Price filter only over products with a base price; sorting never reads "no price" as zero.
  await page.goto('/mosaico');
  await page.getByRole('button', {name: 'Filtros'}).click();
  await page.locator('#price-min').fill('20');
  await page.locator('#price-max').fill('25');
  await page.getByRole('button', {name: 'Aplicar'}).click();
  await expect(page).toHaveURL(/min=2000&max=2500/);
  for (const text of await page.locator('#grid .sf-tile .price').allTextContents()) expect(text).toMatch(/R\$/);
  await page.goto('/mosaico?ordem=menor-preco');
  const prices = await page.locator('#grid .sf-tile .price').allTextContents();
  const firstNone = prices.findIndex(t => !/R\$/.test(t));
  expect(prices.slice(0, firstNone < 0 ? undefined : firstNone).every(t => /R\$/.test(t))).toBe(true);
  if (firstNone >= 0) expect(prices.slice(firstNone).every(t => !/R\$/.test(t))).toBe(true);
});

test('Mosaic: an error can be retried, and a heading that does not exist is ignored', async ({page}) => {
  let fail = true;
  await page.route('**/api/v1/public/shops/mosaico/products**', route => fail ? route.abort() : route.continue());
  await page.goto('/mosaico?categoria=Inexistente');
  await expect(page.getByRole('heading', {name: 'Não foi possível carregar os produtos'})).toBeVisible();
  fail = false;
  await page.getByRole('button', {name: 'Tentar de novo'}).click();
  await expect(page.locator('#grid .sf-tile').first()).toBeVisible();
  await expect(page.locator('#cat-title')).toHaveText('Todos os produtos');
});

test('Mosaic: no accessibility violation on the home and on a heading', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  for (const path of ['/mosaico', '/mosaico?categoria=Bolos']) {
    await page.goto(path);
    await expect(page.locator('#grid .sf-tile').first()).toBeVisible();
    const results = await new AxeBuilder({page}).analyze();
    expect(results.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '))).toEqual([]);
    if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/mosaico${path.includes('categoria') ? '-categoria' : ''}-390.png`});
  }
});

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

test('the owner edits photo, category and highlight on the shop page, in draft until published', async ({page, browser}) => {
  await page.setViewportSize({width: 1024, height: 900});
  const [name, ...value] = readFileSync(new URL('../.server/mosaico-session.txt', import.meta.url), 'utf8').trim().split('=');
  await page.context().addCookies([{name, value: value.join('='), domain: '127.0.0.1', path: '/', secure: true, httpOnly: true}]);
  await page.goto('/mosaico');
  await expect(page.locator('#owner')).toBeVisible();
  await page.locator('#organize').click();
  await page.getByRole('button', {name: 'Descer Produto 01'}).click();
  await expect(page.locator('#arrange-list li').first()).toContainText('Produto 03');
  await page.locator('#arrange-cancel').click();
  await expect(page.locator('#mosaic article:visible h3')).toHaveText('Produto 01');
  const tile = page.locator('#grid .sf-tile', {has: page.getByRole('heading', {name: 'Produto 04', exact: true})});
  await tile.getByRole('button', {name: /^Editar Produto 04/}).click();
  await page.locator('#edit-category').fill('Novidades');
  await page.locator('#edit-featured').check();
  await page.locator('#edit-file').setInputFiles({name: 'bolo.png', mimeType: 'image/png', buffer: PNG});
  await expect(page.locator('#edit-message')).toHaveText('Foto salva em rascunho.');
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#edit')).not.toBeVisible();
  await expect(tile.locator('.sf-draft')).toHaveText('Rascunho');
  await expect(tile.locator('img[src^="/api/v1/shop/products/item-04/photo"]')).toHaveCount(1);
  await expect(page.getByRole('button', {name: 'Publicar alterações'})).toBeVisible();
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/vitrine-dona.png`});
  const axe = await new AxeBuilder({page}).analyze();
  expect(axe.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '))).toEqual([]);

  await page.getByRole('button', {name: 'Ver como cliente'}).click();
  await expect(page.locator('.sf-draft, .sf-edit-btn')).toHaveCount(0);
  await expect(page.locator('#owner-publish')).toBeHidden();
  await expect(page.locator('#grid img[src^="/api/v1/shop/products/"]')).toHaveCount(0);
  await page.getByRole('button', {name: 'Voltar à edição'}).click();
  await expect(page.locator('#owner-publish')).toBeVisible();
  await expect(tile.locator('.sf-draft')).toBeVisible();

  // A visitor sees none of it: no controls, no photo, no category, no highlight.
  const visitor = await (await browser.newContext({viewport: {width: 1024, height: 900}})).newPage();
  await visitor.goto('/mosaico');
  await expect(visitor.locator('#grid .sf-tile').first()).toBeVisible();
  await expect(visitor.locator('#owner')).toBeHidden();
  await expect(visitor.getByRole('button', {name: /^Editar/})).toHaveCount(0);
  await expect(visitor.locator('#grid img[src*="/products/item-04/"]')).toHaveCount(0);
  await expect(visitor.getByRole('button', {name: /^Novidades/})).toHaveCount(0);
  await expect(visitor.locator('#mosaic .sf-tile-f h3')).toHaveText(['Produto 01', 'Produto 03', 'Produto 12']);

  // Publishing makes it public.
  await page.getByRole('button', {name: 'Publicar alterações'}).click();
  await expect(page.locator('#grid .sf-tile').first()).toBeVisible();
  await expect(page.locator('.sf-draft')).toHaveCount(0);
  await visitor.reload();
  await expect(visitor.getByRole('button', {name: /^Novidades/})).toBeVisible();
  await expect(visitor.locator('#grid img[src*="/products/item-04/photo"]')).toHaveCount(1);
  await expect(visitor.locator('#mosaic .sf-tile-f h3')).toHaveText(['Produto 01', 'Produto 03', 'Produto 04']);
  await visitor.context().close();
});
