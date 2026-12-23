import {test, expect} from '@playwright/test';
import {readFileSync, mkdirSync} from 'node:fs';
import {openMenu, closeMenu} from './menu-helper.mjs';

// The new screens on the narrowest phones: nothing sticks out sideways, nothing
// is cut off and every control is large enough to touch. Set AUDIT_SHOTS=<dir>
// to also save a picture of each screen; AUDIT_SOFT=1 lists the findings
// instead of failing.
const link = readFileSync(new URL('../.server/link-padaria.txt', import.meta.url), 'utf8').trim();
const shots = process.env.AUDIT_SHOTS;
if (shots) mkdirSync(shots, {recursive: true});
const MIN = 40; // px, for a finger

async function audit(page, name, width) {
  const found = await page.evaluate(min => {
    const label = e => (e.getAttribute('aria-label') || e.id || e.textContent || (e.tagName + ':' + e.type + ':' + (e.name || e.placeholder || e.closest('label')?.textContent || ''))).trim().replace(/\s+/g, ' ').slice(0, 30);
    const visible = e => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    const out = [];
    const over = document.documentElement.scrollWidth - innerWidth;
    if (over > 0) out.push(`rolagem lateral de ${over}px`);
    for (const e of document.querySelectorAll('body *')) {
      if (!visible(e) || e.closest('[hidden]') || e.closest('.sr') || e.closest('details:not([open])')) continue;
      const r = e.getBoundingClientRect();
      if (r.right > innerWidth + 1 && !e.closest('.cake-stage,svg,canvas')) out.push(`passa da tela: ${e.tagName.toLowerCase()} "${label(e)}" (${Math.round(r.right)}px)`);
    }
    for (const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=radio],[role=button]')) {
      if (!visible(e) || e.closest('[hidden]') || e.closest('details:not([open])')) continue;
      // a checkbox or radio is touched through its label
      const target = e.matches('input[type=checkbox],input[type=radio]') ? (e.closest('label') || e) : e;
      const r = target.getBoundingClientRect();
      if (r.height < min || (r.width < min && !e.matches('input[type=checkbox],input[type=radio]'))) out.push(`alvo pequeno: ${e.tagName.toLowerCase()} "${label(e)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    return [...new Set(out)];
  }, MIN);
  if (shots) {
    // a sticky bar would be drawn over the page in a whole-page picture
    await page.evaluate(() => document.querySelectorAll('body *').forEach(e => {
      const p = getComputedStyle(e).position;
      if (p === 'sticky' || p === 'fixed') { e.dataset.was = p; e.style.position = 'static'; }
    }));
    await page.screenshot({path: `${shots}/${width}-${name.replace(/\W+/g, '-')}.png`, fullPage: true});
    await page.evaluate(() => document.querySelectorAll('[data-was]').forEach(e => { e.style.position = e.dataset.was; delete e.dataset.was; }));
  }
  return found.map(f => `[${width}px ${name}] ${f}`);
}

const plus = (page, name) => page.getByRole('button', {name: `Aumentar ${name}`});

for (const width of [320, 390]) {
  test(`customer screens at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await page.addInitScript(() => localStorage.setItem('cake.renderer', 'svg'));
    const findings = [];
    const check = async name => findings.push(...await audit(page, name, width));
    await page.goto(link);
    await expect(page.getByRole('heading', {name: 'Faça seu pedido'})).toBeVisible();
    await check('menu');
    await page.locator('#product-bolo-simples').click();
    await page.getByRole('radio', {name: /Fubá/}).check();
    await page.getByRole('radio', {name: /Grande/}).check();
    await page.getByRole('radio', {name: /Chocolate/}).check();
    await check('bolo simples');
    await page.locator('#add-line').click();
    await page.locator('#product-cento-de-salgados').click();
    await check('cento vazio');
    await plus(page, 'quantidade').click();
    await plus(page, 'quantidade').click();
    for (const n of ['Coxinha', 'Coxinha', 'Risole', 'Empada']) await plus(page, n).click();
    await check('cento completo');
    await page.locator('#add-line').click();
    await page.locator('#product-outros-produtos').click();
    await plus(page, 'Pão de queijo').click();
    await check('outros produtos');
    await page.locator('#add-line').click();
    await check('menu com pedido');
    await page.locator('#to-cart').click();
    await expect(page.getByRole('heading', {name: 'Revise e envie o pedido'})).toBeVisible();
    await check('revisao');
    await page.locator('#send').click();
    await check('revisao com aviso');
    if (process.env.AUDIT_SOFT) console.log(findings.join('\n') || 'sem achados');
    else expect(findings).toEqual([]);
  });

  test(`owner panel sections at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await page.goto('/painel');
    await page.getByLabel('E-mail').fill('padaria@exemplo.test');
    await page.getByLabel('Senha').fill('senha-de-teste-e2e');
    await page.getByRole('button', {name: 'Entrar'}).click();
    await openMenu(page);
    await expect(page.getByRole('link', {name: 'Pedidos', exact: true})).toBeVisible();
    await closeMenu(page);
    await page.goto('/painel/catalogo');
    await expect(page.getByRole('heading', {name: 'Meus produtos'})).toBeVisible();
    const findings = [];
    findings.push(...await audit(page, 'painel produtos', width));
    const entries = ['Configurar entrega'];
    for (const entry of entries) {
      await page.getByRole('button', {name: entry}).click();
      await expect(page.locator('#catnav')).toBeVisible(); // the section opens on the next tick
      const names = await page.evaluate(() => [...document.querySelectorAll('#tabs .nav-item')].map(e => e.textContent.trim()));
      for (const n of names) {
        const toggle = page.locator('#catnav-toggle');
        if (await toggle.isVisible() && (await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
        await page.locator('#tabs .nav-item', {hasText: n}).first().click();
        await page.waitForTimeout(150);
        findings.push(...await audit(page, `painel ${entry} ${n}`, width));
      }
      await page.locator('#back').click();
    }
    if (process.env.AUDIT_SOFT) console.log(findings.join('\n') || 'sem achados');
    else expect(findings).toEqual([]);
  });
}

for (const width of [320, 390]) {
  test(`signup, first steps and platform screens at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    const findings = [];
    await page.goto('/cadastro');
    await expect(page.getByRole('heading', {name: 'Crie a sua loja de encomendas'})).toBeVisible();
    findings.push(...await audit(page, 'cadastro', width));
    await page.getByRole('button', {name: 'Criar minha loja'}).click(); // the message of what is missing
    await page.locator('summary').click();
    findings.push(...await audit(page, 'cadastro com aviso', width));
    // The second step, where the code from the e-mail is typed.
    await page.getByLabel('Nome da sua loja').fill('Loja da auditoria');
    await page.getByLabel('E-mail').fill(`auditoria-${width}-${Date.now().toString(36)}@exemplo.test`);
    await page.getByLabel('Senha').fill('uma-senha-bem-longa');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', {name: 'Criar minha loja'}).click();
    await expect(page.locator('#code')).toBeVisible();
    findings.push(...await audit(page, 'cadastro código', width));

    await page.goto('/painel');
    await page.getByLabel('E-mail').fill('padaria@exemplo.test');
    await page.getByLabel('Senha').fill('senha-de-teste-e2e');
    await page.getByRole('button', {name: 'Entrar'}).click();
    await openMenu(page);
    await expect(page.getByRole('link', {name: 'Pedidos', exact: true})).toBeVisible();
    await closeMenu(page);
    findings.push(...await audit(page, 'painel com cinco abas', width));
    await page.goto('/painel/comecar');
    await expect(page.locator('#progress-text')).toBeVisible();
    findings.push(...await audit(page, 'primeiros passos', width));

    await page.goto('/admin');
    const login = page.locator('#login-form');
    await login.getByLabel('E-mail').fill('chefe@exemplo.test');
    await login.getByLabel('Senha').fill('senha-de-teste-e2e');
    await login.getByRole('button', {name: 'Entrar'}).click();
    await expect(page.getByRole('heading', {name: 'Empresas'})).toBeVisible();
    await expect(page.locator('.shop').first()).toBeVisible();
    findings.push(...await audit(page, 'plataforma', width));
    if (process.env.AUDIT_SOFT) console.log(findings.join('\n') || 'sem achados');
    else expect(findings).toEqual([]);
  });
}
