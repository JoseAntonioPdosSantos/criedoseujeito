import {test, expect} from '@playwright/test';

// Cada pessoa vê os horários no próprio fuso (decisão 0039).
test.use({timezoneId: 'America/Manaus'});

test('the person chooses the zone and the screens follow it', async ({page}) => {
  await page.goto('/painel');
  await page.getByLabel('E-mail').fill('tela@exemplo.test');
  await page.getByLabel('Senha', {exact: true}).fill('senha-de-teste-e2e');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('#panel')).toBeVisible();

  await page.goto('/painel/empresa');
  const zone = page.getByLabel('Meu fuso horário');
  // Another test may already have filled it from its device: what was there is put back at the end.
  await expect(zone).not.toHaveValue('');
  const before = await zone.inputValue();
  // Saving reloads the page: the next step waits for the new one. Choosing what is chosen changes nothing.
  const choose = async name => {
    if (await zone.inputValue() === name) return;
    await Promise.all([page.waitForEvent('load'), zone.selectOption(name)]);
  };
  await choose('America/Manaus');
  await expect(page.getByLabel('Meu fuso horário')).toHaveValue('America/Manaus');
  const noon = () => page.evaluate(() => Fuso.dateTime('2026-03-10T12:00:00Z'));
  await expect.poll(noon).toContain('08:00');

  await choose('Europe/Lisbon');
  await expect(page.getByLabel('Meu fuso horário')).toHaveValue('Europe/Lisbon');
  await expect.poll(noon).toContain('12:00');

  // A escolha vale sobre o aparelho, mesmo sem nada guardado no navegador.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByLabel('Meu fuso horário')).toHaveValue('Europe/Lisbon');
  await choose(before);
  await expect(page.getByLabel('Meu fuso horário')).toHaveValue(before);
});
