// The second step of the signup: the code that came by e-mail. In the tests the messages are files.
import {expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

export async function confirmEmail(page) {
  const box = page.locator('#code-email');
  await expect(box).toBeVisible();
  const email = (await box.textContent()).trim();
  const message = readFileSync(new URL(`../.server/mail/${email}.txt`, import.meta.url), 'utf8');
  await page.locator('#code').fill(message.match(/é (\d{6})/)[1]);
  await page.getByRole('button', {name: 'Confirmar e criar a loja'}).click();
}
