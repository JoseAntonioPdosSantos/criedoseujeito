// A dona corrige o nome e o endereço da loja (decisão 0044).
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {signUp, publishShop} from './cadastro-helper.mjs';

const stamp = Date.now().toString(36);
const serious = async page => (await new AxeBuilder({page}).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact));

test('a dona corrige o nome e o endereço, e o endereço que já saiu leva ao novo', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await signUp(page, {shop: `Doces da Mria ${stamp}`, email: `mria-${stamp}@exemplo.test`}, {publish: false});
  await page.goto('/painel/empresa');
  const form = page.locator('#identity-form');
  const name = form.getByLabel('Nome da loja');
  const address = form.getByLabel('Endereço da página');
  await expect(name).toHaveValue(`Doces da Mria ${stamp}`);
  expect(await serious(page)).toEqual([]);

  // Loja ainda não divulgada: salva direto, sem pergunta. Endereço reservado é recusado com o motivo.
  await expect(form).toContainText('Pode mudar à vontade');
  await address.fill('painel');
  await form.getByRole('button', {name: 'Salvar nome e endereço'}).click();
  await expect(form).toContainText('Alguns endereços são reservados');
  await name.fill(`Doces da Maria ${stamp}`);
  await address.fill(`maria-${stamp}`);
  await expect(form).toContainText(`/maria-${stamp}`);
  await form.getByRole('button', {name: 'Salvar nome e endereço'}).click();
  await expect(form).toContainText('Nome e endereço salvos.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  // Publicada e com link enviado, a mudança pede confirmação e o endereço antigo continua valendo.
  await publishShop(page);
  const sent = await page.request.post('/api/v1/shop/links', {data: {phone: '(67) 99999-0001', name: 'Cliente'}});
  expect(sent.ok()).toBeTruthy();
  const {url} = await sent.json();
  expect(url).toContain(`/maria-${stamp}/a#`);
  await page.reload();
  await expect(form).toContainText('uma vez a cada 30 dias');
  await address.fill(`doces-maria-${stamp}`);
  await form.getByRole('button', {name: 'Salvar nome e endereço'}).click();
  await expect(form).toContainText('a próxima só daqui a 30 dias');
  await form.getByRole('button', {name: 'Confirmar mudança'}).click();
  await expect(form).toContainText(`/maria-${stamp}`);
  await expect(form).toContainText('Poderá mudar de novo');
  if (process.env.SHOT_NOME) await page.screenshot({path: process.env.SHOT_NOME, fullPage: false});
  await expect(address).toBeDisabled();

  // O link que a cliente já recebeu abre no endereço novo, com a chave dele.
  await page.context().clearCookies();
  await page.goto(url);
  await expect(page).toHaveURL(new RegExp(`/doces-maria-${stamp}/a$`));
  await expect(page.locator('body')).toContainText(`Doces da Maria ${stamp}`);
});
