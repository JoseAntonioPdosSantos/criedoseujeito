import {test, expect} from '@playwright/test';
import {confirmEmail} from './signup-helper.mjs';
import AxeBuilder from '@axe-core/playwright';

// A biblioteca de temas (decisão 0035): a plataforma cria, publica e arquiva; a loja escolhe e recebe uma cópia.
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

let problems;
test.beforeEach(async ({page}) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

async function adminLogin(page) {
  await page.goto('/admin');
  const login = page.locator('#login-form');
  await login.getByLabel('E-mail').fill('chefe@exemplo.test');
  await login.getByLabel('Senha').fill('senha-de-teste-e2e');
  await login.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.getByRole('heading', {name: 'Empresas'})).toBeVisible();
}
const setColors = async (page, c) => { for (const [k, v] of Object.entries(c)) await page.locator(`#tc-t-${k}`).fill(v); };
const GOOD = {primary: '#3A2A14', secondary: '#7A5230', accent: '#D6A455', background: '#FFF9EE'};

test('a administração vê os temas, cria, bloqueia cores ruins, publica, edita e arquiva', async ({page}) => {
  const stamp = Date.now().toString(36);
  const name = `Tema ${stamp}`;
  await page.setViewportSize({width: 390, height: 800});
  await adminLogin(page);

  // Os quatro temas que acompanham o produto, publicados.
  const list = page.locator('#theme-list .theme-card');
  await expect(list.filter({hasText: 'Ametista'})).toContainText('versão 1');
  for (const n of ['Terrosa e clara', 'Verde', 'Violeta', 'Ametista']) await expect(list.filter({hasText: n}).first()).toBeVisible();
  await page.locator('#theme-q').fill('amet');
  await expect(list).toHaveCount(1);
  await page.locator('#theme-q').fill('');
  await page.locator('#theme-status').selectOption('ARCHIVED');
  await expect(page.locator('#theme-empty')).toBeVisible();
  await page.locator('#theme-status').selectOption('');
  await expect(list.first()).toBeVisible();

  // Novo tema com fundo escuro: salva como rascunho, mas não publica.
  await page.getByRole('button', {name: 'Novo tema'}).click();
  const form = page.locator('#theme-form');
  await form.locator('#theme-name').fill(name);
  await setColors(page, {...GOOD, background: '#222222'});
  await expect(page.locator('#theme-blocked')).toContainText('impede a publicação');
  await expect(form.getByRole('button', {name: 'Publicar'})).toBeHidden(); // só se publica o que já foi salvo
  await form.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(form.locator('#theme-state')).toContainText('Rascunho');
  await form.getByRole('button', {name: 'Publicar'}).click();
  await expect(page.locator('#message')).toContainText('impedem a publicação');
  await expect(form.locator('#theme-state')).toContainText('Rascunho');

  // Corrige: a verificação do servidor libera.
  await setColors(page, GOOD);
  await expect(page.locator('#theme-blocked')).toHaveText('As cores podem ser publicadas.');
  await form.getByRole('button', {name: 'Publicar'}).click();
  await expect(form.locator('#theme-state')).toContainText('Publicado (versão 1), sem alterações');
  await expect(list.filter({hasText: name})).toContainText('versão 1');
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);

  // Editar não tira a versão do catálogo: fica pendente até publicar.
  await form.locator('#tc-t-accent').fill('#C58B68');
  await form.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(form.locator('#theme-state')).toContainText('alterações não publicadas');
  await expect(list.filter({hasText: name})).toContainText('alterações não publicadas');
  await form.getByRole('button', {name: 'Publicar'}).click();
  await expect(form.locator('#theme-state')).toContainText('versão 2');
  await expect(page.locator('#theme-versions li')).toHaveCount(2);

  // O identificador não muda depois de criado.
  await expect(form.locator('#theme-slug')).toHaveJSProperty('readOnly', true);

  // Duplicar cria um rascunho; arquivar tira dos publicados e restaurar devolve.
  await form.getByRole('button', {name: 'Arquivar'}).click();
  await expect(form.locator('#theme-state')).toContainText('Arquivado');
  await expect(form.locator('#theme-save')).toBeDisabled();
  await form.getByRole('button', {name: 'Restaurar'}).click();
  await expect(form.locator('#theme-state')).toContainText('Publicado (versão 2)');
  await form.getByRole('button', {name: 'Duplicar'}).click();
  await expect(form.locator('#theme-name')).toHaveValue(`${name} (cópia)`);
  await expect(form.locator('#theme-state')).toContainText('Rascunho');
  await form.getByRole('button', {name: 'Arquivar'}).click();
  await form.getByRole('button', {name: 'Fechar'}).click();
});

test('a loja escolhe um tema, recebe uma cópia das cores e pode voltar ao padrão', async ({page}) => {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  await page.setViewportSize({width: 390, height: 800});
  await page.goto('/cadastro');
  await page.getByLabel('Nome da sua loja').fill(`Temas ${stamp}`);
  await page.getByLabel('E-mail').fill(`temas-${stamp}@exemplo.test`);
  await page.getByLabel('Senha').fill('uma-senha-bem-longa');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', {name: 'Criar minha loja'}).click();
  await confirmEmail(page);
  await expect(page).toHaveURL(/\/painel\/comecar$/);

  await page.goto('/painel/aparencia');
  const gallery = page.locator('#theme-pick');
  await expect(gallery.getByRole('button', {name: 'Em uso: Padrão da plataforma'})).toBeVisible();
  for (const n of ['Terrosa e clara', 'Verde', 'Violeta', 'Ametista']) await expect(gallery.locator('.theme-card', {hasText: n})).toBeVisible();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
  expect(await serious(page)).toEqual([]);

  // Escolher só preenche as quatro cores do rascunho; nada é publicado.
  await gallery.getByRole('button', {name: 'Usar este tema: Verde'}).click();
  await expect(page.locator('#message')).toContainText('Cores do tema Verde');
  await expect(page.locator('#t-primary')).toHaveValue('#285B45');
  await expect(page.locator('#t-secondary')).toHaveValue('#396852');
  await expect(page.locator('#t-accent')).toHaveValue('#D6A455');
  await expect(page.locator('#t-background')).toHaveValue('#F6FAF7');
  await expect(page.locator('#state')).toContainText('não salvas');
  await expect(gallery.locator('.theme-card[data-current=true]')).toContainText('Verde');

  // As cores ficam ajustáveis e a loja publica a própria cópia.
  await page.locator('#name').fill(`Loja ${stamp}`);
  await page.locator('#t-accent').fill('#C9A8F0');
  await expect(gallery.locator('.theme-card[data-current=true]')).toHaveCount(0);
  await page.getByRole('button', {name: 'Salvar rascunho'}).click();
  await expect(page.locator('#state')).not.toContainText('não salvas');
  await page.locator('#publish').click();
  await expect(page.locator('#publish')).toContainText('Confirmar');
  await page.locator('#publish').click();
  await expect(page.locator('#state')).toContainText('Publicado (versão 1)');
  await page.reload();
  await expect(page.locator('#t-primary')).toHaveValue('#285B45');
  await expect(page.locator('#t-accent')).toHaveValue('#C9A8F0');

  // Padrão da plataforma esvazia as quatro cores.
  await gallery.getByRole('button', {name: 'Usar este tema: Padrão da plataforma'}).click();
  for (const k of ['primary', 'secondary', 'accent', 'background']) await expect(page.locator(`#t-${k}`)).toHaveValue('');
  await expect(gallery.locator('.theme-card[data-current=true]')).toContainText('Padrão da plataforma');
});
