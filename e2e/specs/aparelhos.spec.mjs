// What automation can stand for of E-V2-15: Chrome emulating an Android phone, a small Android and an iPhone, upright
// and sideways, with the keyboard, reduced motion and axe. It is not Safari, not TalkBack and not VoiceOver: those
// stay in docs/prontidao/roteiro-aparelhos-e-leitor.md.
import {test, expect, devices} from './base.mjs';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync} from 'node:child_process';

const password = 'senha-de-teste-e2e';
const PHONES = ['Pixel 7', 'Galaxy S9+', 'iPhone 13'];
const sql = command => execFileSync('docker', ['compose', '--env-file', '../.env', '-f', '../infra/compose.yml', 'exec', '-T', 'db', 'psql',
  '-U', 'postgres', '-d', 'mc_e2e', '-v', 'ON_ERROR_STOP=1', '-c', command]);
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact))
  .map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(', '));

async function api(request, method, path, data) {
  const res = await request.fetch(`/api/v1/shop${path}`, {method, headers: {'Content-Type': 'application/json'}, data});
  expect(res.ok(), `${method} ${path}: ${res.status()} ${await res.text()}`).toBeTruthy();
  return res.status() === 204 ? null : res.json();
}

let link;
test.beforeAll(async ({playwright}) => {
  const request = await playwright.request.newContext({baseURL: 'http://127.0.0.1:8099'});
  await api(request, 'POST', '/auth/login', {email: 'aparelhos@exemplo.test', password});
  let {draft} = await api(request, 'GET', '/catalog');
  for (const o of draft.document.productTypes.flatMap(t => t.attributes.flatMap(a => a.options))) {
    if (o.edible) Object.assign(o, {allergensReviewed: true, contains: ['leite'], mayContain: []});
  }
  ({draft} = await api(request, 'PUT', '/catalog', {revision: draft.revision, document: draft.document}));
  // Run again after a failure, there is nothing new to publish.
  const published = await request.post('/api/v1/shop/catalog/publish', {data: {revision: draft.revision}});
  expect([200, 201, 204, 409]).toContain(published.status());
  await api(request, 'PUT', '/settings', {displayName: 'Loja Aparelhos', city: 'Recife', whatsapp: '(81) 91234-5678'});
  await api(request, 'PUT', '/schedule', {capacity: [20, 20, 20, 20, 20, 20, 20], windows: ['09:00-12:00'], horizonDays: 45, holdHours: 48});
  const url = new URL((await api(request, 'POST', '/links', {phone: '(81) 90000-7201', name: 'Lia'})).url);
  link = url.pathname + url.hash;
  await request.dispose();
  sql(`INSERT INTO customer_account (id, phone, name, email, password_hash, email_verified_at)
    SELECT id, '+5581900007201', 'Lia', 'aparelhos-cliente@exemplo.test', password_hash, now() FROM app_user WHERE email = 'aparelhos@exemplo.test'
    ON CONFLICT DO NOTHING`);
  sql(`UPDATE customer_link SET phone_verified = true, account_id = (SELECT id FROM customer_account WHERE phone = '+5581900007201') WHERE phone = '+5581900007201'`);
  sql(`INSERT INTO account_shop (account_id, tenant_id, link_id) SELECT account_id, tenant_id, id FROM customer_link WHERE phone = '+5581900007201' ON CONFLICT DO NOTHING`);
});

// Nothing sticks out, nothing serious for axe.
async function sound(page, where) {
  expect(await sideways(page), `${where}: sideways`).toBeLessThanOrEqual(0);
  expect(await serious(page), where).toEqual([]);
}

for (const name of PHONES) {
  for (const turned of [false, true]) {
    const {defaultBrowserType, ...device} = devices[turned ? `${name} landscape` : name];
    test(`emulated ${name}${turned ? ', sideways' : ''}: shop page, builder and account`, async ({browser}) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({...device, baseURL: 'http://127.0.0.1:8099', reducedMotion: 'reduce', timezoneId: 'America/Sao_Paulo'});
      const page = await context.newPage();
      const problems = [];
      page.on('pageerror', e => problems.push(e.message));
      await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));

      await page.goto('/aparelhos');
      await expect(page.locator('#grid .sf-tile').first()).toBeVisible();
      await sound(page, 'shop page');

      await page.goto(link); // a shop with one product opens straight on its builder
      await expect(page.locator('#steps')).toBeVisible();
      await expect(page.locator('#next')).toBeInViewport({ratio: 1});
      // The preview does not take the screen from the choices: one of them can be reached and touched.
      const choice = page.locator('#panel').getByRole('radio').first();
      await choice.scrollIntoViewIfNeeded();
      await choice.check();
      await expect(choice).toBeChecked();
      await sound(page, 'builder');

      expect((await page.request.post('/api/v1/account/login', {data: {email: 'aparelhos-cliente@exemplo.test', password}})).ok()).toBeTruthy();
      await page.goto('/conta#pedidos');
      await expect(page.getByRole('heading', {name: 'Meus pedidos'})).toBeVisible();
      await sound(page, 'my space');
      expect(problems).toEqual([]);
      await context.close();
    });
  }
}

// Walks the page with Tab and says what got the focus and whether it can be seen.
async function tabTo(page, wanted, limit = 60) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    const seen = await page.evaluate(() => {
      const e = document.activeElement, s = getComputedStyle(e), box = (e.closest('label') || e).getBoundingClientRect();
      const ring = x => x && (getComputedStyle(x).outlineStyle !== 'none' || getComputedStyle(x).boxShadow !== 'none');
      return {text: (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent || e.id).trim().replace(/\s+/g, ' '), id: e.id,
        ring: s.outlineStyle !== 'none' || ring(e) || ring(e.closest('label')), onScreen: box.bottom > 0 && box.top < innerHeight};
    });
    if (wanted(seen)) return seen;
  }
  throw new Error('not reached with Tab');
}

test('keyboard: the builder and the sign in are used without a pointer, with the focus in sight', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
  await page.goto(link);
  await expect(page.locator('#steps')).toBeVisible();
  let seen = await tabTo(page, s => s.id === 'next');
  expect(seen.ring && seen.onScreen, 'focus on "next"').toBe(true);

  await page.context().clearCookies();
  await page.goto('/conta?entrar=1');
  await expect(page.locator('#login-email')).toBeVisible();
  await tabTo(page, s => s.id === 'login-email');
  await page.keyboard.type('aparelhos-cliente@exemplo.test');
  await tabTo(page, s => s.id === 'login-password');
  await page.keyboard.type(password);
  await page.keyboard.press('Enter');
  await expect(page.locator('#signed, #space, main').first()).toBeVisible();
  await expect.poll(async () => (await page.request.get('/api/v1/account/me')).status()).toBe(200);
});
