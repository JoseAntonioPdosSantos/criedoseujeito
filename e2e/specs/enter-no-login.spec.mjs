// Enter in any field of a sign-in screen presses "Entrar", once.
import {test, expect} from '@playwright/test';

const screens = [
  {path: '/login', email: '#login-email', password: '#login-password'},
  {path: '/admin', email: '#email', password: '#password'},
  {path: '/conta', email: '#login-email', password: '#login-password'},
];

for (const screen of screens) {
  test(`Enter signs in at ${screen.path}`, async ({page}) => {
    // Answered here: what matters is what the screen sends, and no real sign-in is spent.
    let sent = 0;
    await page.route(/\/login$/, route => {
      if (route.request().method() !== 'POST') return route.continue();
      sent++;
      return route.fulfill({status: 429, contentType: 'application/json', body: '{}'});
    });
    await page.goto(screen.path);
    await page.locator(screen.email).pressSequentially('alguem@exemplo.test');
    await page.locator(screen.password).pressSequentially('uma-senha-qualquer');
    for (const [times, field] of [screen.password, screen.email].entries()) {
      await page.locator(field).press('Enter');
      await expect.poll(() => sent).toBe(times + 1);
      await expect(page.locator('#login-form').getByRole('button', {name: /Entrar/})).toBeEnabled();
    }
    expect(sent).toBe(2);
  });
}
