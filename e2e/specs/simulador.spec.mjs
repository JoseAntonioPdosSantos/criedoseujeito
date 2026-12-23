// Each product has its own 3D drawing, and the shop sees its page as the
// customer will, with what it is still editing.
import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

test('the drawings and the phone simulator', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  const stamp = Date.now().toString(36);
  await page.setViewportSize({width: 1100, height: 900});
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Moldura ${stamp}`);
  await page.getByLabel('E-mail').fill(`sim-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  // Two models of different kinds, turned on and only saved: never published.
  await page.evaluate(async () => {
    for (const key of ['bolo-casamento', 'bolo-caseiro']) await fetch(`/api/v1/shop/library/${key}/add`, {method: 'POST'});
    const {draft} = await (await fetch('/api/v1/shop/catalog')).json();
    for (const t of draft.document.productTypes) if (['bolo-casamento', 'bolo-caseiro'].includes(t.id)) t.active = true;
    const res = await fetch('/api/v1/shop/catalog', {method: 'PUT', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({revision: draft.revision, document: draft.document})});
    if (!res.ok) throw new Error(await res.text());
  });

  // The panel shows each product with the picture of its drawing.
  await page.goto('/painel/catalogo');
  await expect(page.locator('#kind-bolo-casamento img.drawing')).toHaveAttribute('src', /wedding\.png$/);
  await expect(page.locator('#kind-bolo-caseiro img.drawing')).toHaveAttribute('src', /traditional\.png$/);
  expect(await page.locator('#kind-bolo-casamento img.drawing').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/catalogo-desenhos.png`});
  await page.goto('/painel/modelos/editar?id=bolo-caseiro');
  await page.getByRole('tab', {name: 'Produto'}).click();
  await page.getByLabel('Desenho 3D que o cliente vê').selectOption('sweets');
  await expect(page.locator('.drawing-field img')).toHaveAttribute('src', /sweets\.png$/);

  // The simulator shows the draft, inside the panel.
  await page.goto('/painel/simulador');
  const phone = page.frameLocator('#screen');
  await expect(phone.locator('.preview-note')).toContainText('rascunho');
  await expect(phone.locator('#product-bolo-casamento')).toContainText('Casamento');
  await expect(phone.locator('#product-bolo-caseiro img')).toHaveAttribute('src', /traditional\.png$/);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/simulador.png`});
  // A product that is not built in steps turns on its own screen.
  await phone.locator('#product-bolo-caseiro').click();
  await expect(phone.locator('.preview3d canvas')).toHaveAttribute('data-frames', /[1-9]/);
  if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/simulador-caseiro.png`});
  const check = await new AxeBuilder({page}).analyze();
  expect(check.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '))).toEqual([]);

  // Reloading starts over, and the shop keeps its session in the panel.
  await page.getByRole('button', {name: 'Atualizar'}).click();
  await expect(phone.locator('#product-bolo-casamento')).toBeVisible();
  await phone.locator('#product-bolo-casamento').click();
  await expect(phone.locator('#viewport')).toHaveAttribute('data-ready', '3d');
  if (process.env.SHOTS) {
    await page.waitForTimeout(800);
    await page.screenshot({path: `${process.env.SHOTS}/simulador-casamento.png`});
  }
  expect(problems).toEqual([]);
});
