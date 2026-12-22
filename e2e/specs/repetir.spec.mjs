// A customer who always orders the same thing finds the earlier order, orders it
// again, changes what they want and sends it like any other.
import {test, expect} from '@playwright/test';

const radio = (page, name) => page.getByRole('radio', {name});
const step = (page, name) => page.locator('#steps').getByRole('button', {name});

test('an earlier order is ordered again, with a change', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  // A customer of its own, so no other test's orders count against the limit.
  await page.goto('/painel');
  const link = await page.evaluate(async () => {
    const call = async (path, body) => {
      const res = await fetch('/api/v1/shop' + path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
      return res.json();
    };
    await call('/auth/login', {email: 'tela@exemplo.test', password: 'senha-de-teste-e2e'});
    const made = new URL((await call('/links', {phone: '(81) 90000-0777', name: 'Dona Rita'})).url);
    return made.pathname + made.hash;
  });
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(link);

  // The first order, built from nothing.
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
  await page.getByLabel('Frase no bolo (opcional)').fill('Parabéns, Rita');
  await page.getByRole('checkbox', {name: /Li o resumo/}).check();
  await page.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  const first = await page.locator('.protocol').textContent();

  // Back another day: the earlier order is there, with what was in it.
  await page.reload();
  await page.getByText(/Seus pedidos \(1\)/).click();
  const card = page.locator('.past-order').first();
  await expect(card).toContainText(first);
  await expect(card).toContainText('Chocolate');
  await card.getByRole('button', {name: /Pedir de novo/}).click();

  // It opens on the date, with everything else already chosen.
  await expect(page.locator('.again-note')).toContainText(`Pedido ${first} carregado`);
  await expect(page.getByRole('heading', {name: 'Data e entrega'})).toBeVisible();
  await expect(page.locator('.day input:checked')).toHaveCount(0); // the old date does not carry over
  await expect(page.locator('#price-value')).toContainText('R$');
  await page.screenshot({path: `${process.env.SHOTS || '/tmp'}/pedir-de-novo.png`, fullPage: true});

  // One thing changes: the filling.
  await step(page, /Montagem/).click();
  await expect(page.getByRole('checkbox', {name: /Brigadeiro/})).toBeChecked();
  await page.getByRole('checkbox', {name: /Brigadeiro/}).uncheck();
  await page.getByRole('checkbox', {name: /Beijinho|Doce de leite|Ninho/}).first().check();
  await step(page, /Data/).click();
  await page.locator('.day input:enabled').nth(1).check();
  await radio(page, '09:00 às 12:00').check();
  await step(page, /Revisão/).click();
  await expect(page.getByLabel('Frase no bolo (opcional)')).toHaveValue('Parabéns, Rita'); // kept from the first
  await page.getByRole('checkbox', {name: /Li o resumo/}).check();
  await page.getByRole('button', {name: 'Enviar pedido'}).click();
  await expect(page.getByRole('heading', {name: 'Pedido enviado com sucesso!'})).toBeVisible();
  const second = await page.locator('.protocol').textContent();
  expect(second).not.toBe(first);

  // Both are in the list, and the second is the changed one.
  await page.reload();
  await page.getByText(/Seus pedidos \(2\)/).click();
  await expect(page.locator('.past-order')).toHaveCount(2);
  await expect(page.locator('.past-order').first()).toContainText(second);
  await expect(page.locator('.past-order').first()).not.toContainText('Brigadeiro');
  expect(problems).toEqual([]);
});
