// Typing a price the way people do it here: with a comma, over what was there.
import {test, expect} from '@playwright/test';

test('a price is typed with a comma and replaces the old value', async ({page}) => {
  await page.goto('/painel');
  await page.evaluate(async () => {
    const res = await fetch('/api/v1/shop/auth/login', {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email: 'envio@exemplo.test', password: 'senha-de-teste-e2e'})});
    if (!res.ok) throw new Error(await res.text());
  });
  await page.goto('/painel/hoje');
  await expect(page.locator('#name')).toBeVisible(); // open while nothing is registered
  const price = page.getByLabel('Preço (R$)');
  const after = async (keys, shown) => {
    await page.locator('#name').click();
    await price.click();
    await page.keyboard.type(keys);
    await price.blur();
    await expect(price).toHaveValue(shown);
  };
  await after('60', '60,00');
  await after('85,5', '85,50'); // the old 60,00 is replaced, not appended to
  await after('1250', '1.250,00');
  await after('1.250,90', '1.250,90');
  await after('12.5', '12,50'); // who uses the dot is understood
  await after('R$ 7a,999', '7,99'); // letters and a third place are not taken
  expect(await page.evaluate(() => Dinheiro.parse(document.querySelector('#price').value))).toBe(799);
});
