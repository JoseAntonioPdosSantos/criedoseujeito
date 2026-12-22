// A choice that was made can be taken back: a size, a date and its time.
import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

// The seeded customer link: no login here, so the suite stays under the per-address limit.
const link = readFileSync(new URL('../.server/link.txt', import.meta.url), 'utf8').trim();

const radio = (page, name) => page.getByRole('radio', {name});
const step = (page, name) => page.locator('#steps').getByRole('button', {name});

test('a selection is cleared, not only swapped', async ({page}) => {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(link);

  // A required answer: there is nothing to clear until one is picked, then it can be.
  await expect(page.getByRole('heading', {name: 'Tamanho e formato'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Limpar seleção'})).toHaveCount(0);
  await radio(page, /^1 andar/).check();
  await radio(page, 'Redondo').check();
  await page.getByRole('button', {name: 'Limpar seleção'}).first().click();
  await expect(radio(page, 'Redondo')).not.toBeChecked();

  // The date and its time go together.
  await radio(page, 'Redondo').check();
  await step(page, /Data/).click();
  await page.locator('.day input:enabled').first().check();
  await radio(page, '09:00 às 12:00').check();
  await page.locator('#clear-date').click();
  await expect(page.locator('.day input:checked')).toHaveCount(0);
  await expect(radio(page, '09:00 às 12:00')).not.toBeChecked();
  await expect(page.locator('#clear-date')).toHaveCount(0);
  expect(problems).toEqual([]);
});
